/**
 * src/rules/WeaponBuildsAndSmithingSystem.js
 * 《烬冠之门》(Chronicles of the Cinder Crown) — V14 百兵谱 12 系多分支建造锻造、实体三维微体素炉火铁匠锻造工坊建筑与物理三点炉火 3D 武器检视转台体系
 *
 * 核心职责：
 * 1. 覆盖 12 大武器系别 x 3~4 种截然不同的【建造流派（Construction Builds）】，共计 44 款差异化实战兵刃；
 * 2. 四大建造流派机制完整落地：
 *    - 【轻羽迅捷建造】(agile): 灵巧 Finesse、移动速度 +1.5m、暴击范围扩大 (19-20) 与迅捷战技
 *    - 【重装破甲建造】(heavy): 高额架势削韧倍率 (Poise Break x1.65)、命中削弱目标护甲 AC -2 与破甲战技
 *    - 【符文导魔建造】(runic): 青纹银晶核附加 1d6 元素伤害、法术豁免 DC +1 与导魔战技
 *    - 【锯齿泣血建造】(serrated): 附加持续流血/淬毒创伤、对破势 (BREAK!) 敌人 +50% 处决伤害与泣血战技
 * 3. 实体三维微体素【炉火铁匠锻造工坊建筑（buildMasterBlacksmithForgeBuilding3D）】：
 *    - 体量 10.20m x 8.40m x 8.025m（自带 -1.35m 找平毛石地基裙座，坡地零悬空）
 *    - 包含粗石砌筑双风箱赤红高炉与火星微光高烟囱、敞轩重木梁锻造前廊、树墩锻钢大铁砧、
 *      冒着水汽的石砌淬火水槽、悬挂大剑/战锤/长戟真 3D 样品的胡桃木陈列百兵架、
 *      正门上方立体的【交叉锻锤与铁砧黄铜行会徽记】，以及克制的暖橙炉膛局部点光源 (distance: 6.8m, decay: 2.0)
 * 4. 物理级高反差三点炉火金属布光 3D 武器检视转台（WeaponTurntableRenderer3D）：
 *    - 压降平光 AmbientLight 至 0.16，配置暖金锻炉主光 (intensity: 2.8) + 冷蓝钢锋背侧轮廓光 (Rim Light: 0.85)
 *      与深暗吸光背景底台，强化剑刃金属 (metalness: 0.85, roughness: 0.22) 与皮革剑柄 (roughness: 0.65) 明暗质感。
 *
 * 纯 ES Module，全文件严格 0 Unicode Emoji，0 带空格中圆点。
 */

import * as THREE from 'three';
import {
  MicroVoxelVolume,
  buildVoxelMeshGroup,
  createVoxelPBRMaterial,
  createVoxelEmissiveMaterial,
  GLOBAL_VOXEL_LIGHTING_UNIFORMS,
  GLOBAL_SEASON_SHADER_UNIFORMS,
  MAT_MATTE,
  MAT_METAL,
  MAT_EMISSIVE
} from '../engine/VoxelMesherAndShaders.js';
import { HeroicMiniatureSculptor3D } from '../world/HeroicMiniatureSculptor3D.js';
import {
  METALLURGY_CASTING_16_CATALOG,
  METALLURGY_CASTINGS_BY_ID,
  TACTICAL_OILS_AND_SAPPER_TOOLS_12
} from '../systems/MiningMetallurgyAndAlchemy3D.js';
import { resolveTerm } from '../i18n/index.js';

export const WEAPON_VOXEL_RESOLUTION_M = 0.032;

export const WEAPON_BUILD_TYPES = Object.freeze({
  AGILE: 'agile',
  HEAVY: 'heavy',
  RUNIC: 'runic',
  SERRATED: 'serrated'
});

export const WEAPON_BUILD_ARCHETYPES = Object.freeze({
  agile: {
    id: 'agile',
    code: 'AGILE_FEATHER',
    titleZh: '轻羽迅捷建造',
    shortLabelZh: '轻羽迅捷',
    enTitle: 'Agile Feather-Forged Build',
    badgeColorHex: '#38bdf8',
    oilIconKey: 'sprint_dash',
    finesse: true,
    moveSpeedBonusM: 1.5,
    critRangeMin: 19,
    poiseBreakMultiplier: 1.0,
    onHitTargetAcPenalty: 0,
    spellSaveDcBonus: 0,
    breakExecutionBonus: 0,
    traitPillListZh: [
      '赋予灵巧 Finesse（取力量或敏捷较高值检定）',
      '行进速度 +1.5m',
      '暴击阈值扩大至 19-20'
    ],
    shortSummaryZh: '镂空减重轻刃，迅若惊燕游走高暴',
    coreBadgesZh: Object.freeze(['灵巧迅捷', '移速提升', '扩暴先手']),
    defaultVfxKind: 'slash_gale',
    craftPhilosophyZh: '开血槽镂空减重或采用反曲复合轻臂，令出招迅若惊燕，专精游走暴击与先手连段。'
  },
  heavy: {
    id: 'heavy',
    code: 'HEAVY_SUNDERING',
    titleZh: '重装破甲建造',
    shortLabelZh: '重装破甲',
    enTitle: 'Heavy Sundering Build',
    badgeColorHex: '#f59e0b',
    oilIconKey: 'gauntlet_shove',
    finesse: false,
    moveSpeedBonusM: 0,
    critRangeMin: 20,
    poiseBreakMultiplier: 1.65,
    onHitTargetAcPenalty: -2,
    spellSaveDcBonus: 0,
    breakExecutionBonus: 0,
    traitPillListZh: [
      '架势削韧倍率 x1.65（极易打出 BREAK!）',
      '命中震裂甲片：目标护甲 AC -2（持续 2 回合）',
      '重铸加厚脊刃与配重锤首，基础伤害骰提升'
    ],
    shortSummaryZh: '厚脊重锤配重，碾碎重甲轰塌架势',
    coreBadgesZh: Object.freeze(['重击裂甲', '高额削韧', '震碎护甲']),
    defaultVfxKind: 'earth_shatter',
    craftPhilosophyZh: '加厚玄铁脊刃、双层钢臂或巨型配重锤首，以绝对质量碾碎重甲与盾墙架势。'
  },
  runic: {
    id: 'runic',
    code: 'RUNIC_CONDUIT',
    titleZh: '符文导魔建造',
    shortLabelZh: '符文导魔',
    enTitle: 'Runic Conduit Build',
    badgeColorHex: '#a855f7',
    oilIconKey: 'sys_rune_stone',
    finesse: false,
    moveSpeedBonusM: 0,
    critRangeMin: 20,
    poiseBreakMultiplier: 1.15,
    onHitTargetAcPenalty: 0,
    spellSaveDcBonus: 1,
    breakExecutionBonus: 0,
    traitPillListZh: [
      '剑脊嵌青纹银导魔晶核：命中附加 +1d6 元素伤害',
      '装备者法术与战技豁免 DC +1',
      '铭刻发光以太符文槽，可触发元素弱点破势'
    ],
    shortSummaryZh: '青纹银镂刻符槽，星核激荡元素剑罡',
    coreBadgesZh: Object.freeze(['元素导魔', '豁免增幅', '符文破势']),
    defaultVfxKind: 'arcane_blade_wave',
    craftPhilosophyZh: '以深脉青纹银镂刻导魔回路并镶嵌星界晶核，令每一次挥击与齐射皆激荡元素洪流。'
  },
  serrated: {
    id: 'serrated',
    code: 'SERRATED_CRIMSON',
    titleZh: '锯齿泣血建造',
    shortLabelZh: '锯齿泣血',
    enTitle: 'Serrated Crimson Build',
    badgeColorHex: '#ef4444',
    oilIconKey: 'flame_cleave',
    finesse: false,
    moveSpeedBonusM: 0,
    critRangeMin: 20,
    poiseBreakMultiplier: 1.2,
    onHitTargetAcPenalty: 0,
    spellSaveDcBonus: 0,
    breakExecutionBonus: 0.5,
    traitPillListZh: [
      '波纹焰形刃或倒钩狼牙：附加持续流血或淬毒创伤（1d4/回合）',
      '对破势（BREAK!）目标处决伤害额外 +50%',
      '撕裂创口阻止受创目标自然回血'
    ],
    shortSummaryZh: '波纹焰刃倒钩，撕裂泣血破势处决',
    coreBadgesZh: Object.freeze(['撕裂泣血', '破势处决', '创口禁疗']),
    defaultVfxKind: 'crimson_whirlwind',
    craftPhilosophyZh: '锻打出 S 形波纹焰刃或密布狼牙倒钩，撕开难以愈合的泣血创口并在破势瞬间完成血腥处决。'
  }
});

export const SMITHING_MATERIALS_CATALOG = Object.freeze({
  iron_ingot: {
    id: 'iron_ingot',
    nameZh: '冷铁精锭',
    enName: 'Cold-Iron Ingot',
    unitGoldCost: 15,
    starterQty: 20,
    oilIconKey: 'sys_trade_scales',
    descZh: `${resolveTerm('region.longbay_coast')}矿脉百炼锻打的标准冷铁锭，是一切实战兵刃的骨架基石。`
  },
  mithral_ingot: {
    id: 'mithral_ingot',
    nameZh: `深脉${resolveTerm('material.veinsilver')}锭`,
    enName: `Deepvein ${resolveTerm('material.veinsilver', { locale: 'en-US' })} Ingot`,
    unitGoldCost: 28,
    starterQty: 12,
    oilIconKey: 'sys_rune_stone',
    descZh: '铜须矮人深层熔炉提纯的银蓝轻金属，兼具羽量级轻盈与卓绝导魔性。'
  },
  seasoned_ash: {
    id: 'seasoned_ash',
    nameZh: '陈年白蜡韧木',
    enName: 'Seasoned White-Ash Timber',
    unitGoldCost: 14,
    starterQty: 16,
    oilIconKey: 'sys_homestead_barn',
    descZh: '经火油浸润阴干三载的高弹韧木，专供复合弓臂、弩托与长柄枪杆。'
  },
  aether_crystal: {
    id: 'aether_crystal',
    nameZh: '星界导魔晶核',
    enName: 'Astral Conduit Core',
    unitGoldCost: 34,
    starterQty: 10,
    oilIconKey: 'labyrinth_portal',
    descZh: '凝结以太微光的棱柱晶簇，镶入符文槽后可将武技转化为元素震爆。'
  },
  crimson_fang: {
    id: 'crimson_fang',
    nameZh: '裂齿魔兽尖牙',
    enName: 'Serrated Beast Fang',
    unitGoldCost: 22,
    starterQty: 12,
    oilIconKey: 'spell_hunters_mark',
    descZh: '荒原凶兽带有天然血槽的倒钩利齿，常与锯齿钢刃共冶以赋予泣血创伤。'
  },
  cured_oxhide: {
    id: 'cured_oxhide',
    nameZh: '油鞣重韧牛皮',
    enName: 'Oil-Cured Heavy Oxhide',
    unitGoldCost: 16,
    starterQty: 14,
    oilIconKey: 'sys_homestead_barn',
    descZh: '经蜂蜡与鱼油反复浸鞣的双层厚牛皮，专用于锻造疾风行旅马鞍、驮驴防劫货篓与青纹银马铠衬里。'
  },
  hostile_boss_trophy: {
    id: 'hostile_boss_trophy',
    nameZh: '暗域讨伐首领战利徽核',
    enName: 'Hostile Overlord Trophy Core',
    unitGoldCost: 56,
    starterQty: 5,
    oilIconKey: 'flame_cleave',
    descZh: '讨伐五大敌对势力首领缴获的暗黑战利品残核，唯有宗师熔炉方可将其重铸为传奇神兵。'
  }
});

export function createStarterSmithingMaterials(overrides = {}) {
  const bag = {};
  for (const [matId, def] of Object.entries(SMITHING_MATERIALS_CATALOG)) {
    bag[matId] = Math.max(0, Number(overrides[matId] ?? def.starterQty));
  }
  return bag;
}

export const WEAPON_FAMILIES_12 = Object.freeze([
  {
    id: 'longswords',
    order: 1,
    nameZh: '直剑系',
    subtitleZh: '骑士制式长剑与导魔阔剑',
    enName: 'Longswords',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_sword',
    defaultSlot: 'mainHand',
    twoHanded: false,
    categoryLabelZh: '单手均衡兵刃',
    overviewZh: '攻守兼备的长湾正统主手兵刃，可与副手纹章盾协同推进，亦可依锻造流派化为迅捷刺斩或重脊破甲利器。'
  },
  {
    id: 'greatswords_nodachi',
    order: 2,
    nameZh: '双手巨剑与东国太刀系',
    subtitleZh: '重斩大剑、焰形巨剑与绯红野太刀',
    enName: 'Greatswords & Nodachi',
    oilIconKey: 'flame_cleave',
    svgIconKey: 'icon_sword',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '双手重型斩舰刃',
    overviewZh: '舍弃盾牌换取压倒性的挥砍弧度与削韧冲击，涵盖东国修长居合野太刀、矮人重斩剑、星陨圣约巨剑与波纹焰形大剑。'
  },
  {
    id: 'rapiers',
    order: 3,
    nameZh: '决斗刺剑系',
    subtitleZh: '花篮护手刺剑、破甲重刺剑与咏唱剑',
    enName: 'Rapiers & Estocs',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_sword',
    defaultSlot: 'mainHand',
    twoHanded: false,
    categoryLabelZh: '单手精准穿刺',
    overviewZh: '贵族决斗家与奥术剑咏者的挚爱，以极小迎风截面直取甲胄缝隙，兼具滑步机动与致命要害暴击。'
  },
  {
    id: 'twin_daggers',
    order: 4,
    nameZh: '暗影双匕系',
    subtitleZh: '反握夜鸦双匕、破甲叉匕与淬毒蛇牙',
    enName: 'Twin Daggers',
    oilIconKey: 'twin_daggers',
    svgIconKey: 'icon_sword',
    defaultSlot: 'dualHands',
    twoHanded: true,
    categoryLabelZh: '左右双手成对快刃',
    overviewZh: '成对锻造的主副手双持短刃，一次披挂同时武装左右双掌，以暴风骤雨般的交叉连刺与背袭泣血瓦解强敌。'
  },
  {
    id: 'battleaxes_greataxes',
    order: 5,
    nameZh: '战斧与狂战巨斧系',
    subtitleZh: `胡须飞跃斧、${resolveTerm('race.ridgeborn')}双刃斧与雷鸣战斧`,
    enName: 'Battleaxes & Greataxes',
    oilIconKey: 'flame_cleave',
    svgIconKey: 'icon_sword',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '双手狂战劈砍',
    overviewZh: '将全身动能汇聚于弧形刃口的前置重心凶器，暴击与破势处决收益冠绝近战百兵。'
  },
  {
    id: 'warhammers_maces',
    order: 6,
    nameZh: '战锤与破甲钝器系',
    subtitleZh: '鸦喙骑士锤、攻城重锤与圣焰六翼锤',
    enName: 'Warhammers & Flanged Maces',
    oilIconKey: 'gauntlet_shove',
    svgIconKey: 'icon_anvil',
    defaultSlot: 'mainHand',
    twoHanded: false,
    categoryLabelZh: '破甲震击钝器',
    overviewZh: '无视板甲倾角直接传递震荡内伤的破甲专家，对重甲骑士、骸骨亡灵与构装魔像具备毁灭性削韧压制。'
  },
  {
    id: 'polearms',
    order: 7,
    nameZh: '长柄兵器系',
    subtitleZh: '银月关刀、狮鹫长戟、螺旋骑枪与钩镰戟',
    enName: 'Halberds, Glaives & War-Spears',
    oilIconKey: 'winged_jump',
    svgIconKey: 'icon_sword',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '3.0m 超距长柄控场',
    overviewZh: '拥有 3.0m 超长近战触及范围的战线支柱，可在敌军短兵触及之前完成横扫、贯刺与钩镰拉拽。'
  },
  {
    id: 'bows',
    order: 8,
    nameZh: '复合长弓与游侠猎弓系',
    subtitleZh: '翠林反曲轻弓、龙骨重挽弓与星弦导魔弓',
    enName: 'Recurve & Hunting Bows',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '双手远程曲射长弓',
    overviewZh: '左手执弓、右手控弦的经典游侠远程主武，兼顾高地抛射射程与灵巧连珠箭术。'
  },
  {
    id: 'crossbows',
    order: 9,
    nameZh: '矮人齿轮重弩与连发手弩系',
    subtitleZh: '棘轮连发弩、齿轮绞盘攻城弩与磁轨导魔弩',
    enName: 'Mechanical Crossbows',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '精密机械直瞄弩具',
    overviewZh: '依托矮人棘轮发条与精钢横臂储蓄惊人初速，无需高额臂力即可洞穿重甲或倾泻连发箭雨。'
  },
  {
    id: 'staves',
    order: 10,
    nameZh: '奥术盘龙法杖与自然古杖系',
    subtitleZh: '翡翠活木古杖、黑曜铁箍战杖与盘龙晶球杖',
    enName: 'Arcane & Druidic Staves',
    oilIconKey: 'spell_magic_missile',
    svgIconKey: 'icon_eldritch',
    defaultSlot: 'mainHand',
    twoHanded: true,
    categoryLabelZh: '双手奥术与自然长杖',
    overviewZh: '施法者的以太增幅中枢，既可远距投射星辉法球与复苏灵风，亦能以玄铁杖箍近身震碎敌阵。'
  },
  {
    id: 'wands_censers',
    order: 11,
    nameZh: '星界魔导短杖与神圣链锤系',
    subtitleZh: '青纹银棱镜短杖、修道院圣钟锤与炽天香炉锤',
    enName: 'Runic Wands & Sacred Censers',
    oilIconKey: 'spell_sacred_flame',
    svgIconKey: 'icon_heal',
    defaultSlot: 'mainHand',
    twoHanded: false,
    categoryLabelZh: '单手魔导器与圣仪链锤',
    overviewZh: '可与副手盾牌同时披挂的单手施法与圣战礼器，兼顾瞬发射线、重钟碎魂与圣火涤罪领域。'
  },
  {
    id: 'shields',
    order: 12,
    nameZh: '纹章盾与重装塔盾系',
    subtitleZh: '决斗破剑小圆盾、铜须重型方塔盾与圣印鸢盾',
    enName: 'Bucklers, Kite & Tower Shields',
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    defaultSlot: 'offHand',
    twoHanded: false,
    categoryLabelZh: '副手格挡与盾击壁垒',
    overviewZh: '挂载于左臂的副手钢铁防线，不仅显著抬升护甲等级 AC，更赋予弹反破绽、铁壁冲撞与折光护障战技。'
  }
]);

export const WEAPON_FAMILY_BY_ID = Object.freeze(
  Object.fromEntries(WEAPON_FAMILIES_12.map((f) => [f.id, f]))
);

/**
 * 内部辅助：规范化构造每一把兵刃蓝图，保证 44 款兵刃字段齐整、零缺漏。
 */
function defineBlueprint(spec) {
  const family = WEAPON_FAMILY_BY_ID[spec.familyId];
  const build = WEAPON_BUILD_ARCHETYPES[spec.buildType];
  const slot = spec.slot || family.defaultSlot;
  const twoHanded = spec.twoHanded !== undefined ? Boolean(spec.twoHanded) : Boolean(family.twoHanded);

  return Object.freeze({
    id: spec.id,
    familyId: spec.familyId,
    familyNameZh: family.nameZh,
    buildType: spec.buildType,
    buildTitleZh: build.titleZh,
    buildShortZh: build.shortLabelZh,
    buildBadgeColor: build.badgeColorHex,
    nameZh: spec.nameZh,
    enName: spec.enName,
    rarity: spec.rarity || 'rare',
    slot,
    twoHanded,
    oilIconKey: spec.oilIconKey || family.oilIconKey,
    svgIconKey: spec.svgIconKey || family.svgIconKey,
    shortSummaryZh: spec.shortSummaryZh || build.shortSummaryZh,
    coreBadgesZh: Object.freeze(
      Array.isArray(spec.coreBadgesZh) && spec.coreBadgesZh.length >= 2
        ? spec.coreBadgesZh.slice(0, 3)
        : [...build.coreBadgesZh]
    ),
    structuralDescZh: spec.structuralDescZh,
    tacticalSummaryZh: spec.tacticalSummaryZh,
    baseDamageDice: spec.baseDamageDice,
    damageType: spec.damageType,
    attackMode: spec.attackMode || 'melee', // 'melee' | 'ranged' | 'spell'
    rangeMeters: Number(spec.rangeMeters ?? 1.5),
    basePoiseBreak: Number(spec.basePoiseBreak ?? 16),
    poiseBreakMultiplier: Number(spec.poiseBreakMultiplier ?? build.poiseBreakMultiplier),
    finesse: Boolean(spec.finesse ?? build.finesse),
    moveSpeedBonusM: Number(spec.moveSpeedBonusM ?? build.moveSpeedBonusM),
    critRangeMin: Number(spec.critRangeMin ?? build.critRangeMin),
    onHitTargetAcPenalty: Number(spec.onHitTargetAcPenalty ?? build.onHitTargetAcPenalty),
    spellSaveDcBonus: Number(spec.spellSaveDcBonus ?? build.spellSaveDcBonus),
    breakExecutionBonus: Number(spec.breakExecutionBonus ?? build.breakExecutionBonus),
    acBonus: Number(spec.acBonus ?? 0),
    elementalBonus: spec.elementalBonus ? Object.freeze({ ...spec.elementalBonus }) : null,
    woundEffect: spec.woundEffect ? Object.freeze({ ...spec.woundEffect }) : null,
    recipe: Object.freeze({
      goldCost: Number(spec.recipe.goldCost),
      materials: Object.freeze({ ...spec.recipe.materials })
    }),
    weaponArt: Object.freeze({
      id: spec.weaponArt.id,
      name: spec.weaponArt.name,
      enName: spec.weaponArt.enName,
      oilIconKey: spec.weaponArt.oilIconKey,
      icon: spec.weaponArt.icon || spec.svgIconKey || family.svgIconKey,
      costType: spec.weaponArt.costType || 'action',
      damage: spec.weaponArt.damage,
      damageType: spec.weaponArt.damageType || spec.damageType,
      range: spec.weaponArt.range || (spec.rangeMeters > 3 ? `远程 ${spec.rangeMeters}m` : `近战 ${spec.rangeMeters}m`),
      rangeMeters: Number(spec.weaponArt.rangeMeters ?? spec.rangeMeters ?? 1.5),
      poiseBreak: Number(spec.weaponArt.poiseBreak ?? Math.round((spec.basePoiseBreak || 16) * (spec.poiseBreakMultiplier ?? build.poiseBreakMultiplier) * 1.25)),
      save: spec.weaponArt.save || '武器攻击检定',
      school: spec.weaponArt.school || `${family.nameZh}战技`,
      description: spec.weaponArt.description,
      vfxKind: spec.weaponArt.vfxKind || build.defaultVfxKind,
      buildType: spec.buildType,
      isWeaponArt: true,
      sourceWeaponId: spec.id
    }),
    isHostileBossTrophy: Boolean(spec.isHostileBossTrophy),
    hostileFactionId: spec.hostileFactionId || null,
    hostileFactionNameZh: spec.hostileFactionNameZh || null,
    bossTrophySourceZh: spec.bossTrophySourceZh || null,
    visualSculptSpec: Object.freeze({
      sculptId: spec.visualSculptSpec.sculptId,
      trophyCustomSculptId: spec.visualSculptSpec.trophyCustomSculptId || null,
      familyId: spec.familyId,
      buildType: spec.buildType,
      voxelSize: WEAPON_VOXEL_RESOLUTION_M,
      handSlot: spec.visualSculptSpec.handSlot || (slot === 'offHand' ? 'left' : slot === 'dualHands' ? 'both' : spec.familyId === 'bows' ? 'left_bow' : 'right'),
      combatStyle: spec.visualSculptSpec.combatStyle || 'shield_melee',
      primaryMetalHex: spec.visualSculptSpec.primaryMetalHex,
      secondaryHex: spec.visualSculptSpec.secondaryHex,
      trimHex: spec.visualSculptSpec.trimHex,
      gripHex: spec.visualSculptSpec.gripHex ?? 0x451a03,
      glowHex: spec.visualSculptSpec.glowHex ?? 0,
      offhandSculptId: spec.visualSculptSpec.offhandSculptId || null
    })
  });
}

/* ============================================================================
 * 12 大武器系别 × 3~4 建造分支 = 44 款差异化实战兵刃蓝图总表
 * ========================================================================== */

export const ALL_44_WEAPON_BLUEPRINTS = Object.freeze([
  // =========================================================================
  // 1) 直剑系 (Longswords) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_longsword_agile',
    familyId: 'longswords',
    buildType: 'agile',
    nameZh: '银燕开槽迅捷剑',
    enName: 'Silver-Swallow Fullered Longsword',
    rarity: 'rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '开槽青纹银细阔刃，燕翼护手轻若掠水',
    coreBadgesZh: ['灵巧迅捷', '扩暴游走', '燕返脱战'],
    structuralDescZh: '双面深开减重血槽的青纹银钢细阔刃，配燕翼上扬护手与蓝宝配重球，挥剑轻若掠水银燕。',
    tacticalSummaryZh: '灵巧直剑，移速 +1.5m 且 19-20 即可暴击，适合游走切入与盾剑敏捷流。',
    baseDamageDice: '1d8',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 15,
    recipe: { goldCost: 75, materials: { iron_ingot: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_swallow_slash',
      name: '燕返疾斩',
      enName: 'Swallow Reversal Slash',
      oilIconKey: 'melee_slash',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d8+敏捷',
      description: '旋身踏步二连疾斩，本击暴击范围扩大至 18-20，命中后本回合脱战不触发借机攻击。'
    },
    visualSculptSpec: {
      sculptId: 'longsword_agile',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xf1f5f9,
      secondaryHex: 0x64748b,
      trimHex: 0x38bdf8,
      gripHex: 0x1e293b,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_longsword_heavy',
    familyId: 'longswords',
    buildType: 'heavy',
    nameZh: '铜须阔脊破甲剑',
    enName: 'Bronzebeard Broad-Spine Sword',
    rarity: 'rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '铆铜厚脊矮人直剑，八角锤首势沉',
    coreBadgesZh: ['重击裂甲', '高额削韧', '震裂护甲'],
    structuralDescZh: '剑身加宽并铆接黄铜加强中脊的矮人重型直剑，方形铁砧十字格与八角重锤剑首赋予惊人劈砸惯性。',
    tacticalSummaryZh: '单手即可打出 x1.65 削韧倍率并震裂敌方护甲 AC -2，正面对抗重甲卫兵利器。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 20,
    recipe: { goldCost: 85, materials: { iron_ingot: 3, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_armor_rend_cleave',
      name: '裂甲重劈',
      enName: 'Armor-Rending Cleave',
      oilIconKey: 'flame_cleave',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '2d10+力量',
      description: '以加厚剑脊全力竖劈目标肩甲，造成巨额架势削韧并令目标护甲 AC -2、移动受阻 2 回合。'
    },
    visualSculptSpec: {
      sculptId: 'longsword_heavy',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x3f3f46,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_longsword_runic',
    familyId: 'longswords',
    buildType: 'runic',
    nameZh: '青纹银寒星导魔剑',
    enName: 'Mithral Froststar Conduit Blade',
    rarity: 'very_rare',
    oilIconKey: 'spell_ice_cone',
    shortSummaryZh: '剑根嵌冰蓝星核，寒霜符槽贯剑尖',
    coreBadgesZh: ['寒霜导魔', '豁免增幅', '凛霜剑罡'],
    structuralDescZh: '剑根镶嵌冰蓝星界晶核，青纹银剑脊内镌刻贯穿至剑尖的发光寒霜符文导槽。',
    tacticalSummaryZh: '每次斩击附加 +1d6 寒霜伤害并令法术豁免 DC +1，魔剑士与圣武士首选。',
    baseDamageDice: '1d8',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 17,
    elementalBonus: { dice: '1d6', typeZh: '寒霜', typeId: 'cold' },
    recipe: { goldCost: 110, materials: { mithral_ingot: 2, aether_crystal: 1 } },
    weaponArt: {
      id: 'ws_froststar_aura',
      name: '凛霜剑罡',
      enName: 'Froststar Blade Wave',
      oilIconKey: 'spell_ice_cone',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d8 挥砍 + 1d8 寒霜',
      range: '剑气 6m',
      rangeMeters: 6.0,
      save: '体质豁免',
      description: '挥出一道 6m 冰晶剑罡斩击直线目标，体质豁免失败者被霜冻减速且架势受创。'
    },
    visualSculptSpec: {
      sculptId: 'longsword_runic',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfbbf24,
      gripHex: 0x1e1b4b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_longsword_serrated',
    familyId: 'longswords',
    buildType: 'serrated',
    nameZh: '荆棘泣血蛇纹剑',
    enName: 'Briar-Weep Serrated Longsword',
    rarity: 'very_rare',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '暗赤冷铁荆棘倒刺，深红血槽狰狞',
    coreBadgesZh: ['撕裂泣血', '破势处决', '连刺爆血'],
    structuralDescZh: '暗赤冷铁剑刃两侧锻出交错荆棘狼牙倒刺，剑腹暗红血槽可令伤口持续崩裂。',
    tacticalSummaryZh: '命中附加持续裂伤流血，对进入 BREAK! 破势状态的敌人爆发 +50% 处决伤害。',
    baseDamageDice: '1d8',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 17,
    woundEffect: { statusId: 'bleeding', labelZh: '裂伤流血', dotDice: '1d4', turns: 3 },
    recipe: { goldCost: 95, materials: { iron_ingot: 2, crimson_fang: 2 } },
    weaponArt: {
      id: 'ws_crimson_flurry',
      name: '泣血连环刺',
      enName: 'Crimson Briar Flurry',
      oilIconKey: 'twin_daggers',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d8+4 挥砍',
      description: '以倒刺剑刃切入并猛烈抽拔，立即引爆一层流血创伤，若目标处于 BREAK! 则伤害翻倍。'
    },
    visualSculptSpec: {
      sculptId: 'longsword_serrated',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x71717a,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xb91c1c,
      gripHex: 0x27272a,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 2) 双手巨剑与东国太刀系 (Greatswords & Nodachi) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_greatsword_agile',
    familyId: 'greatswords_nodachi',
    buildType: 'agile',
    nameZh: '绯红修罗野太刀',
    enName: 'Crimson Ashura Nodachi',
    rarity: 'very_rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '修长微弯百炼长刀，雪刃配鎏金镡',
    coreBadgesZh: ['灵巧迅捷', '双手快刀', '居合瞬斩'],
    structuralDescZh: '修长微弯的东国百炼单刃野太刀，绯红菱格柄绳配雕花鎏金圆形刀镡，刃口烧刃雪白如霜。',
    tacticalSummaryZh: '罕见拥有灵巧属性的双手长刀！移速 +1.5m、19-20 暴击，敏捷剑豪与猎魔人绝配。',
    baseDamageDice: '2d6',
    damageType: '挥砍',
    rangeMeters: 2.0,
    basePoiseBreak: 18,
    recipe: { goldCost: 115, materials: { iron_ingot: 2, mithral_ingot: 2 } },
    weaponArt: {
      id: 'ws_iai_mist_sever',
      name: '居合霞断',
      enName: 'Iai Mist-Severing Draw',
      oilIconKey: 'sprint_dash',
      vfxKind: 'iaido_flash',
      costType: 'action',
      damage: '3d6+敏捷',
      range: '突进 4.5m',
      rangeMeters: 4.5,
      description: '踏步瞬身掠过目标身后收刀入鞘，高概率触发暴击并斩断敌方反应动作。'
    },
    visualSculptSpec: {
      sculptId: 'greatsword_nodachi_agile',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xf8fafc,
      secondaryHex: 0x991b1b,
      trimHex: 0xfbbf24,
      gripHex: 0xb91c1c,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_greatsword_heavy',
    familyId: 'greatswords_nodachi',
    buildType: 'heavy',
    nameZh: '矮人玄铁重斩大剑',
    enName: 'Dwarven Black-Iron Executioner',
    rarity: 'very_rare',
    oilIconKey: 'gauntlet_shove',
    shortSummaryZh: '无尖平头宽厚玄铁，双层青铜护颈',
    coreBadgesZh: ['重击裂甲', '极限削韧', '崩山击倒'],
    structuralDescZh: '宽厚沉稳的无尖平头玄铁重斩大剑，双层青铜护颈与重型圆环剑首专为斩断重装骑兵甲胄而铸。',
    tacticalSummaryZh: '高达 2d8 基础挥砍与 x1.65 极限削韧倍率，两剑即可轰塌巨魔与重甲首领的架势条。',
    baseDamageDice: '2d8',
    damageType: '挥砍',
    rangeMeters: 2.0,
    basePoiseBreak: 26,
    recipe: { goldCost: 120, materials: { iron_ingot: 4, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_mountain_sunder',
      name: '断岳崩山斩',
      enName: 'Mountain-Sundering Slam',
      oilIconKey: 'gauntlet_shove',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '3d8+力量',
      description: '双手高举玄铁重剑砸落地面，造成超高削韧冲击、目标护甲 AC -2 并附带力量豁免击倒。'
    },
    visualSculptSpec: {
      sculptId: 'greatsword_executioner_heavy',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x52525b,
      secondaryHex: 0x27272a,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_greatsword_runic',
    familyId: 'greatswords_nodachi',
    buildType: 'runic',
    nameZh: '星陨圣约符文巨剑',
    enName: 'Starfall Covenant Runic Greatsword',
    rarity: 'legendary',
    oilIconKey: 'divine_smite',
    shortSummaryZh: '音叉阔刃嵌苍蓝晶槽，展翼圣金格',
    coreBadgesZh: ['圣焰导魔', '豁免增幅', '炽焰剑罡'],
    structuralDescZh: '中分音叉式青纹银阔剑身内嵌整列炽亮苍蓝星陨符文晶槽，展翼圣金十字剑格流淌神圣光辉。',
    tacticalSummaryZh: '挥砍附带 +1d6 光耀烈焰伤害，法术豁免 DC +1，兼具巨剑范围压制与神圣爆破。',
    baseDamageDice: '2d6',
    damageType: '挥砍',
    rangeMeters: 2.0,
    basePoiseBreak: 22,
    elementalBonus: { dice: '1d6', typeZh: '光耀', typeId: 'radiant' },
    recipe: { goldCost: 145, materials: { mithral_ingot: 2, aether_crystal: 2, iron_ingot: 1 } },
    weaponArt: {
      id: 'ws_blazing_sword_wave',
      name: '炽焰剑罡',
      enName: 'Starfall Radiant Arc',
      oilIconKey: 'divine_smite',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d6 挥砍 + 2d6 光耀',
      range: '扇形 4.5m',
      rangeMeters: 4.5,
      description: '引燃剑脊星陨晶槽横扫前方扇形区域，对亡灵与深渊魔物造成额外破势重创。'
    },
    visualSculptSpec: {
      sculptId: 'greatsword_starfall_runic',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfbbf24,
      gripHex: 0x1e293b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_greatsword_serrated',
    familyId: 'greatswords_nodachi',
    buildType: 'serrated',
    nameZh: '赤潮双手焰形巨剑',
    enName: 'Red-Tide Zweihander Flamberge',
    rarity: 'legendary',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '双侧招架铁钩，波浪焰刃泛动余烬',
    coreBadgesZh: ['焰刃泣血', '破势处决', '旋风群斩'],
    structuralDescZh: '裹皮副握剑根前设双侧招架铁钩，整段剑刃锻为真实 S 形起伏波浪焰刃，边缘泛动暗红余烬。',
    tacticalSummaryZh: '标志性波纹焰形大剑，大范围挂流血并对破势敌人倾泻 +50% 毁灭性处决斩击。',
    baseDamageDice: '2d6',
    damageType: '挥砍',
    rangeMeters: 2.2,
    basePoiseBreak: 22,
    woundEffect: { statusId: 'bleeding', labelZh: '焰刃撕裂流血', dotDice: '1d6', turns: 3 },
    recipe: { goldCost: 135, materials: { iron_ingot: 3, crimson_fang: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_flamberge_whirlwind',
      name: '焰纹旋风斩',
      enName: 'Flamberge Crimson Whirlwind',
      oilIconKey: 'flame_cleave',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d6+4 挥砍（周身范围）',
      range: '周身 2.5m',
      rangeMeters: 2.5,
      description: '借波纹巨剑离心力旋斩周身全部敌军，全员施加撕裂流血，对破势目标额外 +50% 伤害。'
    },
    visualSculptSpec: {
      sculptId: 'greatsword_flamberge_serrated',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xd4d4d8,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xf59e0b,
      gripHex: 0x7f1d1d,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 3) 决斗刺剑系 (Rapiers) — 3 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_rapier_agile',
    familyId: 'rapiers',
    buildType: 'agile',
    nameZh: '长湾蔷薇护手刺剑',
    enName: 'Longbay Rose Swept Rapier',
    rarity: 'rare',
    oilIconKey: 'sprint_dash',
    shortSummaryZh: '赤金蔷薇镂空护手，细剑快逾闪电',
    coreBadgesZh: ['灵巧迅捷', '致命穿刺', '滑步封喉'],
    structuralDescZh: '赤金蔷薇镂空杯状花篮护手，剑身修长纤细如银针，重心紧贴虎口，出剑快逾闪电。',
    tacticalSummaryZh: '极致灵巧决斗剑，移速 +1.5m、19-20 暴击，吟游诗人与游荡剑客首选。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 14,
    recipe: { goldCost: 80, materials: { iron_ingot: 1, mithral_ingot: 2 } },
    weaponArt: {
      id: 'ws_gliding_lunge',
      name: '滑步剑突',
      enName: 'Rose-Waltz Gliding Lunge',
      oilIconKey: 'sprint_dash',
      vfxKind: 'iaido_flash',
      costType: 'action',
      damage: '2d8+敏捷',
      range: '突刺 3.5m',
      rangeMeters: 3.5,
      description: '优雅滑步欺近 3.5m 一剑封喉，攻击检定获得优势且命中后自身本回合 AC +2。'
    },
    visualSculptSpec: {
      sculptId: 'rapier_rose_agile',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xf8fafc,
      secondaryHex: 0x9f1239,
      trimHex: 0xfbbf24,
      gripHex: 0x881337,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_rapier_heavy',
    familyId: 'rapiers',
    buildType: 'heavy',
    nameZh: '审判庭破甲重刺剑',
    enName: 'Inquisitor Armor-Piercing Estoc',
    rarity: 'rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '无刃刚性四棱钢锥，专凿重甲缝隙',
    coreBadgesZh: ['重击裂甲', '无视盾防', '寸劲贯甲'],
    structuralDescZh: '无开刃刚性四棱菱形重钢剑身（Estoc），毫不弯曲，可将全身冲力集中于一点凿穿板甲锁子甲。',
    tacticalSummaryZh: '以刚性穿甲棱锥换取 x1.65 削韧倍率与命中破甲 AC -2，专克高护甲铁罐头。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 1.8,
    basePoiseBreak: 19,
    recipe: { goldCost: 90, materials: { iron_ingot: 3, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_estoc_impale',
      name: '贯甲寸劲刺',
      enName: 'Inquisitor Estoc Impale',
      oilIconKey: 'melee_slash',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d10+力量',
      description: '双手抵住十字剑格全力前顶，无视目标盾牌加值并直接削减目标 AC -2 与高额架势。'
    },
    visualSculptSpec: {
      sculptId: 'rapier_estoc_heavy',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x27272a,
      trimHex: 0xd4af37,
      gripHex: 0x18181b,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_rapier_runic',
    familyId: 'rapiers',
    buildType: 'runic',
    nameZh: '星辉青纹银咏唱刺剑',
    enName: 'Starlight Spellsinger Rapier',
    rarity: 'very_rare',
    oilIconKey: 'spell_misty_step',
    shortSummaryZh: '护手悬青纹银音叉环，晶刃共鸣星芒',
    coreBadgesZh: ['力场导魔', '灵巧剑咏', '跃迁突刺'],
    structuralDescZh: '护手外侧悬浮一圈青纹银奥术音叉光环，三棱晶化剑身随咒文吟唱共鸣出紫青星芒。',
    tacticalSummaryZh: '兼顾灵巧检定、+1d6 力场伤害与法术豁免 DC +1，奥法骑士与剑咏法师本命佩剑。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 16,
    finesse: true,
    elementalBonus: { dice: '1d6', typeZh: '力场', typeId: 'force' },
    recipe: { goldCost: 118, materials: { mithral_ingot: 2, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_arcane_blink_thrust',
      name: '奥术跃迁突刺',
      enName: 'Spellsinger Blink Thrust',
      oilIconKey: 'spell_misty_step',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '1d8 穿刺 + 2d6 力场',
      range: '闪烁 6m',
      rangeMeters: 6.0,
      description: '化作星芒闪烁至 6m 内目标身侧刺出音叉剑芒，无视借机攻击并引发奥术共振破势。'
    },
    visualSculptSpec: {
      sculptId: 'rapier_spellsinger_runic',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x4c1d95,
      trimHex: 0x38bdf8,
      gripHex: 0x312e81,
      glowHex: 0xc084fc
    }
  }),

  // =========================================================================
  // 4) 暗影双匕系 (Twin Daggers) — 4 款 (成对左右双持!)
  // =========================================================================
  defineBlueprint({
    id: 'wpn_daggers_agile',
    familyId: 'twin_daggers',
    buildType: 'agile',
    nameZh: '夜鸦反握双刃短匕',
    enName: 'Nightcrow Reverse-Grip Twin Daggers',
    rarity: 'rare',
    oilIconKey: 'twin_daggers',
    shortSummaryZh: '乌钢反握成对短匕，柄尾设旋转环',
    coreBadgesZh: ['灵巧迅捷', '双持快刃', '十字瞬斩'],
    structuralDescZh: '成对乌钢反握短匕，柄尾设食指战术旋转指环，刃面镂空如夜鸦黑羽，双持挥舞密不透风。',
    tacticalSummaryZh: '双持灵巧快刃，移速 +1.5m 且 19-20 暴击，单次攻击即可打出左右双刃交叉伤害。',
    baseDamageDice: '2d4',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 14,
    recipe: { goldCost: 78, materials: { iron_ingot: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_shadow_cross_flash',
      name: '影袭十字闪',
      enName: 'Nightcrow Cross-Slash',
      oilIconKey: 'twin_daggers',
      vfxKind: 'iaido_flash',
      costType: 'action',
      damage: '4d4+敏捷',
      description: '左右反握双匕瞬间交错四连斩，若处于高地、夹击或潜行状态则必定触发暴击。'
    },
    visualSculptSpec: {
      sculptId: 'dagger_nightcrow_main',
      offhandSculptId: 'dagger_nightcrow_off',
      handSlot: 'both',
      combatStyle: 'dual_wield',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x18181b,
      trimHex: 0x38bdf8,
      gripHex: 0x0f172a,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_daggers_heavy',
    familyId: 'twin_daggers',
    buildType: 'heavy',
    nameZh: '碎甲棱刺左轮格挡匕',
    enName: 'Mailbreaker Rondel & Sai Pair',
    rarity: 'rare',
    oilIconKey: 'thieves_tools',
    shortSummaryZh: '圆盘三棱破甲锥，配三叉格挡铁尺',
    coreBadgesZh: ['重击裂甲', '双持招架', '锁刃折腕'],
    structuralDescZh: '主手为圆盘护手三棱破甲锥匕（Rondel），副手为三叉锁刃格挡铁尺（Sai），专为锁死敌刃并撬碎甲缝设计。',
    tacticalSummaryZh: '赋予双匕罕见的 x1.65 削韧倍率与破甲 AC -2，兼获副手叉匕 +1 招架护甲加值。',
    baseDamageDice: '2d4',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 18,
    finesse: true,
    acBonus: 1,
    recipe: { goldCost: 86, materials: { iron_ingot: 3, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_joint_breaker',
      name: '卸甲折腕刺',
      enName: 'Mailbreaker Joint-Lock Stab',
      oilIconKey: 'thieves_tools',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '3d4+力量或敏捷',
      description: '副手三叉匕卡死敌兵腕甲，主手破甲锥直刺关节缝隙，削减目标 AC -2 并大幅削韧。'
    },
    visualSculptSpec: {
      sculptId: 'dagger_rondel_heavy_main',
      offhandSculptId: 'dagger_sai_heavy_off',
      handSlot: 'both',
      combatStyle: 'dual_wield',
      primaryMetalHex: 0xcbd5e1,
      secondaryHex: 0x3f3f46,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_daggers_runic',
    familyId: 'twin_daggers',
    buildType: 'runic',
    nameZh: '幽影紫晶噬魂双匕',
    enName: 'Umbral Amethyst Soul-Twin Daggers',
    rarity: 'very_rare',
    oilIconKey: 'stealth_hood',
    shortSummaryZh: '弯月青纹银嵌幽紫晶，挥刃拖曳冥影',
    coreBadgesZh: ['黯蚀导魔', '暗影瞬步', '汲魂双刺'],
    structuralDescZh: '弯月青纹银刃芯镶嵌幽暗紫晶导魔棱体，挥动时拖曳出幽紫冥界残影。',
    tacticalSummaryZh: '双持灵巧并附加 +1d6 黯蚀灵魂伤害，法术豁免 DC +1，诡术刺客与暗影武僧绝配。',
    baseDamageDice: '2d4',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 15,
    finesse: true,
    elementalBonus: { dice: '1d6', typeZh: '黯蚀', typeId: 'necrotic' },
    recipe: { goldCost: 112, materials: { mithral_ingot: 2, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_umbral_ambush',
      name: '暗影迷雾瞬狱',
      enName: 'Umbral Shadow-Meld Strike',
      oilIconKey: 'stealth_hood',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d4 穿刺 + 2d6 黯蚀',
      range: '暗影步 5m',
      rangeMeters: 5.0,
      description: '融入紫晶暗影瞬移至目标背后双刃齐刺，汲取生命恢复自身 1d6 HP 并进入半隐匿态。'
    },
    visualSculptSpec: {
      sculptId: 'dagger_umbral_runic_main',
      offhandSculptId: 'dagger_umbral_runic_off',
      handSlot: 'both',
      combatStyle: 'dual_wield',
      primaryMetalHex: 0xcbd5e1,
      secondaryHex: 0x3b0764,
      trimHex: 0xc084fc,
      gripHex: 0x1e1b4b,
      glowHex: 0xa855f7
    }
  }),
  defineBlueprint({
    id: 'wpn_daggers_serrated',
    familyId: 'twin_daggers',
    buildType: 'serrated',
    nameZh: '泣血苔原淬毒蛇牙匕',
    enName: 'Weeping-Tundra Venom Kris Pair',
    rarity: 'very_rare',
    oilIconKey: 'sys_alchemy_flask',
    shortSummaryZh: '波浪蛇牙双持短匕，刃沟常渗翠毒',
    coreBadgesZh: ['淬毒泣血', '破势处决', '蛇牙割喉'],
    structuralDescZh: '仿毒蛇毒牙锻造的波浪形双持蛇纹匕（Kris），刃沟常年渗出翠绿炼金神经毒素与倒钩血痕。',
    tacticalSummaryZh: '灵巧双持，命中同时注入持续剧毒创伤，对破势（BREAK!）目标处决伤害暴涨 +50%。',
    baseDamageDice: '2d4',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 16,
    finesse: true,
    woundEffect: { statusId: 'poisoned', labelZh: '蛇牙淬毒泣血', dotDice: '1d6', turns: 3 },
    recipe: { goldCost: 102, materials: { iron_ingot: 1, crimson_fang: 3 } },
    weaponArt: {
      id: 'ws_venom_throat_reap',
      name: '钩毒割喉',
      enName: 'Venom-Fang Throat Reap',
      oilIconKey: 'sys_alchemy_flask',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '3d4 穿刺 + 1d6 毒素',
      description: '双侧蛇纹匕交叉割裂要害，施加中毒劣势与持续毒伤，对破势敌人造成 +50% 致命处决。'
    },
    visualSculptSpec: {
      sculptId: 'dagger_venom_serrated_main',
      offhandSculptId: 'dagger_venom_serrated_off',
      handSlot: 'both',
      combatStyle: 'dual_wield',
      primaryMetalHex: 0xa1a1aa,
      secondaryHex: 0x14532d,
      trimHex: 0xd97706,
      gripHex: 0x1c1917,
      glowHex: 0x22c55e
    }
  }),

  // =========================================================================
  // 5) 战斧与狂战巨斧系 (Battleaxes & Greataxes) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_axe_agile',
    familyId: 'battleaxes_greataxes',
    buildType: 'agile',
    nameZh: '霜狼胡须飞跃轻斧',
    enName: 'Frostwolf Bearded Skirmish Axe',
    rarity: 'rare',
    oilIconKey: 'winged_jump',
    shortSummaryZh: '心形镂空减重斧身，白蜡柄缠狼皮',
    coreBadgesZh: ['灵巧迅捷', '轻盈快斧', '腾空跳劈'],
    structuralDescZh: '斧心大面积心形镂空减重的北地胡须战斧，下延钩状斧须可勾拽敌盾，白蜡轻木柄缠绕狼皮防滑带。',
    tacticalSummaryZh: '突破巨斧笨重桎梏的灵巧快斧，移速 +1.5m、19-20 暴击，兼具高爆发 1d10 斩击骰。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 17,
    recipe: { goldCost: 82, materials: { iron_ingot: 2, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_leaping_tomahawk',
      name: '跃步旋斧劈',
      enName: 'Frostwolf Leaping Cleave',
      oilIconKey: 'winged_jump',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d10+力量或敏捷',
      range: '跳劈 4m',
      rangeMeters: 4.0,
      description: '腾空跃向 4m 内敌军当头劈落，借助高空坠落惯性获得 19-20 暴击与高地命中优势。'
    },
    visualSculptSpec: {
      sculptId: 'axe_bearded_agile',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x475569,
      trimHex: 0x38bdf8,
      gripHex: 0x78350f,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_axe_heavy',
    familyId: 'battleaxes_greataxes',
    buildType: 'heavy',
    nameZh: `${resolveTerm('race.ridgeborn')}双刃裂地巨斧`,
    enName: 'Ridgeborn Double-Bit Labrys Greataxe',
    rarity: 'very_rare',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '对称超宽双刃玄铁，黄铜脊配顶锥',
    coreBadgesZh: ['重击裂甲', '狂暴削韧', '裂地崩甲'],
    structuralDescZh: '对称锻打的双侧超宽半月玄铁巨斧（Labrys），中央铆接黄铜脊梁与破甲顶锥，重逾四十磅。',
    tacticalSummaryZh: '1d12 狂暴巨骰配 x1.65 恐怖削韧倍率与破甲 AC -2，一斧足以劈开重盾防线。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 2.0,
    basePoiseBreak: 27,
    recipe: { goldCost: 118, materials: { iron_ingot: 4, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_earthsplitter_cleave',
      name: '裂地崩甲斩',
      enName: 'Earthsplitter Sundering Axe',
      oilIconKey: 'flame_cleave',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '2d12+力量',
      description: '双刃巨斧卷起碎石风暴砸击前方，造成毁灭级削韧并震碎目标护甲 AC -2。'
    },
    visualSculptSpec: {
      sculptId: 'axe_labrys_heavy',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x27272a,
      trimHex: 0xd97706,
      gripHex: 0x5c2d0c,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_axe_runic',
    familyId: 'battleaxes_greataxes',
    buildType: 'runic',
    nameZh: '雷鸣风暴符文战斧',
    enName: 'Thunderhead Runic Storm-Axe',
    rarity: 'very_rare',
    oilIconKey: 'spell_lightning',
    shortSummaryZh: '新月青纹银悬苍雷核，斧面电弧跃动',
    coreBadgesZh: ['苍雷导魔', '豁免增幅', '落雷麻痹'],
    structuralDescZh: '新月青纹银斧身内悬嵌一颗跃动电弧的苍雷晶核，斧面雷纹导槽在挥砍时炸响滚滚闷雷。',
    tacticalSummaryZh: '1d12 挥砍之上附加 +1d6 苍雷电击，法术与战技豁免 DC +1，对潮湿与金属甲目标奇效。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 1.8,
    basePoiseBreak: 21,
    elementalBonus: { dice: '1d6', typeZh: '苍雷', typeId: 'lightning' },
    recipe: { goldCost: 132, materials: { mithral_ingot: 2, aether_crystal: 2, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_thunder_crash_axe',
      name: '雷霆震落劈',
      enName: 'Thunderhead Storm Crash',
      oilIconKey: 'spell_lightning',
      vfxKind: 'thunder_lance',
      costType: 'action',
      damage: '1d12 挥砍 + 2d6 苍雷',
      range: '雷暴震击 3m',
      rangeMeters: 3.0,
      save: '体质豁免',
      description: '引落天雷灌注斧刃轰击地面，激起 3m 连锁电弧麻痹周围敌军并削夺其反应。'
    },
    visualSculptSpec: {
      sculptId: 'axe_storm_runic',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfacc15,
      gripHex: 0x1e293b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_axe_serrated',
    familyId: 'battleaxes_greataxes',
    buildType: 'serrated',
    nameZh: '血颅倒钩新月斩斧',
    enName: 'Gore-Crescent Barbed Execution Axe',
    rarity: 'very_rare',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '赤黑阔斧满布狼牙，斧背反伸铁钩',
    coreBadgesZh: ['锯齿泣血', '破势处决', '断筋回钩'],
    structuralDescZh: '赤黑弧形阔斧外缘布满粗大狼牙锯齿，斧背反向延伸一枚凶戾断筋铁钩。',
    tacticalSummaryZh: '狂战士处决神器：劈砍挂重度流血，对 BREAK! 破势敌人倾泻 +50% 嗜血处决伤害。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 1.8,
    basePoiseBreak: 22,
    woundEffect: { statusId: 'bleeding', labelZh: '断筋动脉流血', dotDice: '1d6', turns: 3 },
    recipe: { goldCost: 115, materials: { iron_ingot: 3, crimson_fang: 2, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_hamstring_rampage',
      name: '断筋狂澜斩',
      enName: 'Barbed Hamstring Rampage',
      oilIconKey: 'flame_cleave',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d12+4 挥砍',
      description: '以锯齿斧刃横拉敌腿再猛然回钩，造成重度流血与移速减半，破势处决伤害额外 +50%。'
    },
    visualSculptSpec: {
      sculptId: 'axe_gore_serrated',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x71717a,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xdc2626,
      gripHex: 0x291d12,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 6) 战锤与破甲钝器系 (Warhammers & Flanged Maces) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_hammer_agile',
    familyId: 'warhammers_maces',
    buildType: 'agile',
    nameZh: '鸦喙疾袭骑士战锤',
    enName: 'Raven-Beak Horsemans Warhammer',
    rarity: 'rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '紧凑精钢方锤首，反伸微弯穿甲喙',
    coreBadgesZh: ['灵巧迅捷', '单手破甲', '鸦喙疾啄'],
    structuralDescZh: '紧凑精钢方锤首另一侧延伸出修长微弯的穿甲鸦喙尖刺，重心轻捷，支持单手快速挥啄。',
    tacticalSummaryZh: '灵巧型单手骑士破甲锤，移速 +1.5m、19-20 暴击，可配副手盾牌高速游击。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 18,
    recipe: { goldCost: 78, materials: { iron_ingot: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_raven_beak_strike',
      name: '啄甲迅击',
      enName: 'Raven-Beak Visor Strike',
      oilIconKey: 'melee_slash',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d8+力量或敏捷',
      description: '反转锤头以锋锐鸦喙疾啄目标面甲缝隙，高暴击率并令目标陷入短暂目眩失衡。'
    },
    visualSculptSpec: {
      sculptId: 'hammer_ravenbeak_agile',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x334155,
      trimHex: 0x38bdf8,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_hammer_heavy',
    familyId: 'warhammers_maces',
    buildType: 'heavy',
    nameZh: '铜须熔炉攻城重战锤',
    enName: 'Copperbeard Forge Siege Maul',
    rarity: 'very_rare',
    oilIconKey: 'gauntlet_shove',
    shortSummaryZh: '八角玄铁攻城锤首，三道黄铜铆箍',
    coreBadgesZh: ['重击裂甲', '霸道削韧', '碎盾震退'],
    structuralDescZh: '整块矮人玄铁锻打的巨型八角柱状攻城锤首，外箍三道黄铜铆钉圈，挥落如山崩地裂。',
    tacticalSummaryZh: '全百兵谱最高单发削韧！2d6 钝击 + x1.65 削韧倍率 + 破甲 AC -2，盾墙与骷髅克星。',
    baseDamageDice: '2d6',
    damageType: '钝击',
    twoHanded: true,
    rangeMeters: 1.8,
    basePoiseBreak: 30,
    recipe: { goldCost: 115, materials: { iron_ingot: 4, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_shieldbreaker_quake',
      name: '碎盾震击',
      enName: 'Shieldbreaker Anvil Quake',
      oilIconKey: 'gauntlet_shove',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '3d6+力量',
      description: '重锤轰击敌盾与地面，瞬间蒸发巨量架势值，震裂目标护甲 AC -2 并击退 2m。'
    },
    visualSculptSpec: {
      sculptId: 'hammer_siege_heavy',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x71717a,
      secondaryHex: 0x27272a,
      trimHex: 0xf59e0b,
      gripHex: 0x5c2d0c,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_hammer_runic',
    familyId: 'warhammers_maces',
    buildType: 'runic',
    nameZh: '晨曦圣焰六翼页锤',
    enName: 'Dawnfire Six-Flanged Sacred Mace',
    rarity: 'very_rare',
    oilIconKey: 'divine_smite',
    shortSummaryZh: '鎏金六翼破甲锤页，环抱晨曦圣核',
    coreBadgesZh: ['圣焰导魔', '豁免增幅', '裁决圣光'],
    structuralDescZh: '鎏金青铜六片放射状破甲锤翼环抱一颗熊熊燃烧的晨曦圣火晶核，可与圣盾同持。',
    tacticalSummaryZh: '单手 1d8 钝击 + 1d6 光耀圣焰，法术豁免 DC +1，牧师与圣武士镇魂圣器。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 20,
    elementalBonus: { dice: '1d6', typeZh: '光耀', typeId: 'radiant' },
    recipe: { goldCost: 116, materials: { mithral_ingot: 2, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_dawnfire_smite_blow',
      name: '圣耀裁决锤',
      enName: 'Dawnfire Judgment Smite',
      oilIconKey: 'divine_smite',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '1d8 钝击 + 2d8 光耀',
      description: '高举六翼圣锤引落晨曦光柱砸向目标，释放耀目圣焰爆破并为周身盟友恢复 1d4 生命。'
    },
    visualSculptSpec: {
      sculptId: 'hammer_flanged_runic',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xfbbf24,
      secondaryHex: 0xb45309,
      trimHex: 0xfef08a,
      gripHex: 0x78350f,
      glowHex: 0xfde047
    }
  }),
  defineBlueprint({
    id: 'wpn_hammer_serrated',
    familyId: 'warhammers_maces',
    buildType: 'serrated',
    nameZh: '黑曜狼牙晨星重锤',
    enName: 'Obsidian Spiked Morningstar',
    rarity: 'very_rare',
    oilIconKey: 'spell_shatter',
    shortSummaryZh: '黑曜铁球焊满尖刺，钝震撕裂兼备',
    coreBadgesZh: ['狼牙泣血', '破势处决', '碎骨重创'],
    structuralDescZh: '沉重黑曜铸铁圆球锤首四面八方焊满十余根带血槽的精钢狼牙尖刺，兼备钝击震荡与穿刺撕裂。',
    tacticalSummaryZh: '每一次砸击均撕开流血创口，对陷入 BREAK! 眩晕的敌人造成 +50% 碎骨处决重击。',
    baseDamageDice: '1d10',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 21,
    woundEffect: { statusId: 'bleeding', labelZh: '狼牙碎骨流血', dotDice: '1d4', turns: 3 },
    recipe: { goldCost: 98, materials: { iron_ingot: 2, crimson_fang: 2 } },
    weaponArt: {
      id: 'ws_bonecrusher_shock',
      name: '碎骨血震',
      enName: 'Morningstar Bonecrusher',
      oilIconKey: 'spell_shatter',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d10+4 钝击',
      description: '狼牙铁球轰击躯干引发内外双重创伤，施加流血与攻击检定劣势，破势目标额外 +50% 伤害。'
    },
    visualSculptSpec: {
      sculptId: 'hammer_morningstar_serrated',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x3f3f46,
      secondaryHex: 0xe2e8f0,
      trimHex: 0xb91c1c,
      gripHex: 0x27272a,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 7) 长柄兵器系 (Halberds, Glaives & War-Spears) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_polearm_agile',
    familyId: 'polearms',
    buildType: 'agile',
    nameZh: '银月流云弧刃关刀',
    enName: 'Silver-Moon Sweeping Glaive',
    rarity: 'very_rare',
    oilIconKey: 'melee_slash',
    shortSummaryZh: '白蜡长杆配青纹银偃月，鎏金吞口绯穗',
    coreBadgesZh: ['灵巧迅捷', '超距控场', '满月环扫'],
    structuralDescZh: '韧性白蜡长杆顶端装配修长微弧青纹银偃月刀刃，吞口雕鎏金龙纹并垂挂随风翻飞的绯红刀穗。',
    tacticalSummaryZh: '3.0m 超长触及灵巧长刀！移速 +1.5m、19-20 暴击，在中距离风筝近战敌群游刃有余。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 3.0,
    basePoiseBreak: 18,
    recipe: { goldCost: 108, materials: { mithral_ingot: 2, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_crescent_sweep',
      name: '回风扫月斩',
      enName: 'Silver-Moon Crescent Sweep',
      oilIconKey: 'melee_slash',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d10+力量或敏捷',
      range: '环扫 3.0m',
      rangeMeters: 3.0,
      description: '舞动银月长刀画满月圆弧横扫 3m 内复数敌军，享 19-20 暴击并在命中后后撤半步。'
    },
    visualSculptSpec: {
      sculptId: 'polearm_glaive_agile',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xf8fafc,
      secondaryHex: 0xdc2626,
      trimHex: 0xfbbf24,
      gripHex: 0x7f1d1d,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_polearm_heavy',
    familyId: 'polearms',
    buildType: 'heavy',
    nameZh: '狮鹫卫队破城长戟',
    enName: 'Griffon-Guard Siege Halberd',
    rarity: 'very_rare',
    oilIconKey: 'gauntlet_shove',
    shortSummaryZh: '斧刃长矛鹰钩一体，铁箍裹杆坚固',
    coreBadgesZh: ['重击裂甲', '超距封锁', '冲刺贯甲'],
    structuralDescZh: '集前向宽阔战斧刃、顶部长棱破甲矛尖与背侧穿甲鹰钩于一体的皇家重装长戟，铁箍裹杆坚不可摧。',
    tacticalSummaryZh: '3.0m 触及配合 x1.65 削韧倍率与破甲 AC -2，正面封锁隘口与走廊的绝对防线核心。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 3.0,
    basePoiseBreak: 25,
    recipe: { goldCost: 115, materials: { iron_ingot: 3, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_pike_charge_impale',
      name: '贯骑破城刺',
      enName: 'Siege Halberd Impaling Charge',
      oilIconKey: 'winged_jump',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d12+力量',
      range: '冲刺贯刺 4.5m',
      rangeMeters: 4.5,
      description: '平端长戟突进贯刺再以背钩猛砸，打出巨额架势削韧并令目标护甲 AC -2。'
    },
    visualSculptSpec: {
      sculptId: 'polearm_halberd_heavy',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xcbd5e1,
      secondaryHex: 0x475569,
      trimHex: 0xd97706,
      gripHex: 0x5c2d0c,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_polearm_runic',
    familyId: 'polearms',
    buildType: 'runic',
    nameZh: '星穹螺旋龙骑重枪',
    enName: 'Astral Spiral Dragon-Lance',
    rarity: 'legendary',
    oilIconKey: 'spell_lightning',
    shortSummaryZh: '圆锥护伞配螺旋青纹银枪，枪尖盘雷',
    coreBadgesZh: ['苍雷导魔', '超距穿刺', '雷枪俯冲'],
    structuralDescZh: '握柄前设圆锥护手铁伞（Vamplate），圆锥螺旋开槽的青纹银重骑枪尖内盘旋着耀眼苍雷星芒。',
    tacticalSummaryZh: '3.2m 极远穿刺触及 + 1d6 苍雷电击 + 豁免 DC +1，配合坐骑或高空跳跃威力倍增。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 3.2,
    basePoiseBreak: 21,
    elementalBonus: { dice: '1d6', typeZh: '苍雷', typeId: 'lightning' },
    recipe: { goldCost: 140, materials: { mithral_ingot: 3, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_astral_lance_dive',
      name: '苍穹雷枪突',
      enName: 'Astral Dragon-Lance Dive',
      oilIconKey: 'spell_lightning',
      vfxKind: 'thunder_lance',
      costType: 'action',
      damage: '2d10 穿刺 + 2d6 苍雷',
      range: '跳跃坠刺 6m',
      rangeMeters: 6.0,
      description: '携苍雷螺旋枪芒高跃俯冲刺入敌阵中心，落地激起环形雷暴冲击波。'
    },
    visualSculptSpec: {
      sculptId: 'polearm_lance_runic',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfbbf24,
      gripHex: 0x1e293b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_polearm_serrated',
    familyId: 'polearms',
    buildType: 'serrated',
    nameZh: '泣血倒钩夺命钩镰戟',
    enName: 'Crimson Barbed Billhook Guisarme',
    rarity: 'very_rare',
    oilIconKey: 'spell_entangle',
    shortSummaryZh: '内弯鸦镰满锻逆齿，颈出分叉血刺',
    coreBadgesZh: ['钩镰泣血', '破势处决', '夺命拉拽'],
    structuralDescZh: '戟首内弯如巨鸦镰刀并锻满逆向放血锯齿，颈部两侧斜出两枚分叉狼牙血刺。',
    tacticalSummaryZh: '3.0m 触及控场凶兵，附加撕裂流血，并可将远处破势敌人强行拉拽至面前 +50% 处决。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 3.0,
    basePoiseBreak: 20,
    woundEffect: { statusId: 'bleeding', labelZh: '钩镰撕裂流血', dotDice: '1d6', turns: 3 },
    recipe: { goldCost: 112, materials: { iron_ingot: 2, crimson_fang: 2, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_billhook_reap_pull',
      name: '钩镰夺命拉拽',
      enName: 'Guisarme Crimson Hook-Pull',
      oilIconKey: 'spell_entangle',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d10+4 挥砍',
      range: '钩拽 4.0m',
      rangeMeters: 4.0,
      description: '探出倒钩镰刃钩住 4m 内敌军猛力拽向身前，施加流血失衡，对破势目标额外 +50% 伤害。'
    },
    visualSculptSpec: {
      sculptId: 'polearm_billhook_serrated',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xb91c1c,
      gripHex: 0x3e2723,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 8) 复合长弓与游侠猎弓系 (Recurve & Hunting Bows) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_bow_agile',
    familyId: 'bows',
    buildType: 'agile',
    nameZh: '翠林反曲轻羽猎弓',
    enName: 'Sylvan Feather-Recurve Bow',
    rarity: 'rare',
    attackMode: 'ranged',
    oilIconKey: 'ranged_bow',
    shortSummaryZh: '双曲白蜡轻复合臂，翠藤把配白羽',
    coreBadgesZh: ['灵巧迅捷', '游走速射', '双箭连珠'],
    structuralDescZh: '木精灵双曲白蜡轻量化复合弓臂，翠绿藤皮裹把配雪白鹅羽轻箭，挽弓走位毫无迟滞。',
    tacticalSummaryZh: '18m 灵巧速射弓，移速 +1.5m、19-20 暴击，边打边撤的高机动游侠首选。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 18.0,
    basePoiseBreak: 13,
    recipe: { goldCost: 80, materials: { seasoned_ash: 3, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_rapid_volley_shot',
      name: '连珠速射',
      enName: 'Sylvan Twin-Feather Volley',
      oilIconKey: 'ranged_bow',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d8+敏捷',
      range: '远程 18m',
      rangeMeters: 18.0,
      description: '一息之间搭扣双箭连珠疾射，两箭皆享 19-20 扩大暴击率，命中后自身移速再增。'
    },
    visualSculptSpec: {
      sculptId: 'bow_recurve_agile',
      handSlot: 'left_bow',
      combatStyle: 'archer',
      primaryMetalHex: 0x16a34a,
      secondaryHex: 0x78350f,
      trimHex: 0xfbbf24,
      gripHex: 0x14532d,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_bow_heavy',
    familyId: 'bows',
    buildType: 'heavy',
    nameZh: '龙骨牛角重挽长弓',
    enName: 'Dragonbone Great Warbow',
    rarity: 'very_rare',
    attackMode: 'ranged',
    oilIconKey: 'ranged_bow',
    shortSummaryZh: '巨兽肋骨层压牛角，搭三棱破甲箭',
    coreBadgesZh: ['重击裂甲', '极远狙击', '重矢破盾'],
    structuralDescZh: '以巨兽肋骨与黑牛角层压胶合的超长重挽战弓，黄铜包梢，搭扣三棱重钢破甲长箭。',
    tacticalSummaryZh: '22m 极远射程！1d10 重箭配 x1.65 削韧倍率与远距破甲 AC -2，远程亦可轰碎敌方架势。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 22.0,
    basePoiseBreak: 21,
    recipe: { goldCost: 110, materials: { seasoned_ash: 3, iron_ingot: 2, crimson_fang: 1 } },
    weaponArt: {
      id: 'ws_bodkin_pierce_shot',
      name: '穿甲重钧矢',
      enName: 'Dragonbone Bodkin Sundering Shot',
      oilIconKey: 'ranged_bow',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d10+敏捷或力量',
      range: '超远 22m',
      rangeMeters: 22.0,
      description: '满弓拉至耳后射出破甲重矢，贯穿重盾使目标护甲 AC -2 并造成巨额远程削韧。'
    },
    visualSculptSpec: {
      sculptId: 'bow_dragonbone_heavy',
      handSlot: 'left_bow',
      combatStyle: 'archer',
      primaryMetalHex: 0xd6c7b2,
      secondaryHex: 0x27272a,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_bow_runic',
    familyId: 'bows',
    buildType: 'runic',
    nameZh: '苍雷星弦导魔长弓',
    enName: 'Azure-Thunder Astral Bow',
    rarity: 'legendary',
    attackMode: 'ranged',
    oilIconKey: 'spell_lightning',
    shortSummaryZh: '青纹银弓梢悬电弧晶，挽弓凝雷成弦',
    coreBadgesZh: ['苍雷导魔', '凝雷成矢', '落雷溅射'],
    structuralDescZh: '银蓝青纹银流线弓臂两端悬浮电弧星晶，无实体麻弦，唯有拉弓时骤然亮起的纯能量闪电光弦。',
    tacticalSummaryZh: '20m 射程，箭矢自带 +1d6 苍雷电击且豁免 DC +1，无须消耗普通箭袋即可凝雷成矢。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 20.0,
    basePoiseBreak: 17,
    finesse: true,
    elementalBonus: { dice: '1d6', typeZh: '苍雷', typeId: 'lightning' },
    recipe: { goldCost: 142, materials: { mithral_ingot: 2, aether_crystal: 2, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_thundercloud_arrow',
      name: '苍雷穿云矢',
      enName: 'Thundercloud Piercing Bolt-Arrow',
      oilIconKey: 'spell_lightning',
      vfxKind: 'thunder_lance',
      costType: 'action',
      damage: '1d8 穿刺 + 2d6 苍雷',
      range: '远程 20m',
      rangeMeters: 20.0,
      save: '敏捷豁免',
      description: '凝聚整条雷光弓弦化作雷霆贯云矢，命中点炸开半径 2.5m 落雷电弧溅射周边敌军。'
    },
    visualSculptSpec: {
      sculptId: 'bow_astral_runic',
      handSlot: 'left_bow',
      combatStyle: 'archer',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfbbf24,
      gripHex: 0x1e1b4b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_bow_serrated',
    familyId: 'bows',
    buildType: 'serrated',
    nameZh: '荆棘骨刺泣血猎弓',
    enName: 'Thorn-Bone Barbed Hunting Bow',
    rarity: 'very_rare',
    attackMode: 'ranged',
    oilIconKey: 'spell_hunters_mark',
    shortSummaryZh: '暗红弓背密布骨刺，装双倒钩血箭',
    coreBadgesZh: ['倒钩泣血', '破势处决', '钉影定身'],
    structuralDescZh: '暗红硬木弓背密布朝外排布的凶兽锯齿骨刺，箭台装填双倒钩放血猎箭。',
    tacticalSummaryZh: '远程挂持续流血创伤，并对已被前排打出 BREAK! 破势的首领造成 +50% 远程狙杀处决。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 18.0,
    basePoiseBreak: 16,
    finesse: true,
    woundEffect: { statusId: 'bleeding', labelZh: '倒钩箭创流血', dotDice: '1d4', turns: 3 },
    recipe: { goldCost: 105, materials: { seasoned_ash: 2, crimson_fang: 3 } },
    weaponArt: {
      id: 'ws_barbed_pinning_arrow',
      name: '泣血钉影箭',
      enName: 'Barbed Shadow-Pinning Shot',
      oilIconKey: 'spell_hunters_mark',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d8+4 穿刺',
      range: '远程 18m',
      rangeMeters: 18.0,
      description: '倒钩血箭钉穿目标足影，令其定身流血 2 回合，若目标处于 BREAK! 则额外触发 +50% 处决。'
    },
    visualSculptSpec: {
      sculptId: 'bow_thornbone_serrated',
      handSlot: 'left_bow',
      combatStyle: 'archer',
      primaryMetalHex: 0xd6c7b2,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xb91c1c,
      gripHex: 0x291d12,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 9) 矮人齿轮重弩与连发手弩系 (Mechanical Crossbows) — 4 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_crossbow_agile',
    familyId: 'crossbows',
    buildType: 'agile',
    nameZh: '钟表匠棘轮连发手弩',
    enName: 'Clockwork Ratchet Repeating Crossbow',
    rarity: 'rare',
    attackMode: 'ranged',
    twoHanded: false,
    oilIconKey: 'ranged_bow',
    shortSummaryZh: '胡桃木弹匣配黄铜棘轮，单手连发',
    coreBadgesZh: ['灵巧迅捷', '单手连弩', '暴雨三连'],
    structuralDescZh: '弩身顶部搭载胡桃木供弹匣盒与黄铜棘轮连动拨杆，紧凑轻便，单手即可高速连射并空出副手。',
    tacticalSummaryZh: '可配盾牌的单手灵巧连弩！移速 +1.5m、19-20 暴击，无装填迟滞的高频火力压制。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 15.0,
    basePoiseBreak: 14,
    recipe: { goldCost: 88, materials: { seasoned_ash: 2, iron_ingot: 2 } },
    weaponArt: {
      id: 'ws_repeating_burst',
      name: '暴雨三连矢',
      enName: 'Clockwork Triple-Bolt Burst',
      oilIconKey: 'ranged_bow',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '3d6+敏捷',
      range: '连射 15m',
      rangeMeters: 15.0,
      description: '飞速扳动棘轮拨杆在瞬息间倾泻三枚短弩矢，每枚均享 19-20 暴击判定。'
    },
    visualSculptSpec: {
      sculptId: 'crossbow_repeater_agile',
      combatStyle: 'crossbow',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x78350f,
      trimHex: 0xfbbf24,
      gripHex: 0x5c2d0c,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_crossbow_heavy',
    familyId: 'crossbows',
    buildType: 'heavy',
    nameZh: '深脉齿轮绞盘攻城重弩',
    enName: 'Deepvein Gear-Winch Siege Arbalest',
    rarity: 'very_rare',
    attackMode: 'ranged',
    oilIconKey: 'alchemist_bomb',
    shortSummaryZh: '双层钢臂配脚踏镫，双铜齿轮绞盘',
    coreBadgesZh: ['重击裂甲', '直瞄重炮', '轰穿重盾'],
    structuralDescZh: '前端设脚踏铁镫与双层加厚精钢横弓臂，弩托尾部装配精密咬合的双黄铜齿轮摇把绞盘。',
    tacticalSummaryZh: '2d6 直瞄穿甲巨力 + x1.65 削韧倍率 + 命中破甲 AC -2，如同单兵携带的攻城床弩。',
    baseDamageDice: '2d6',
    damageType: '穿刺',
    rangeMeters: 20.0,
    basePoiseBreak: 25,
    recipe: { goldCost: 122, materials: { iron_ingot: 3, seasoned_ash: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_siege_arbalest_bolt',
      name: '破城重弩炮',
      enName: 'Deepvein Siege-Cracker Bolt',
      oilIconKey: 'alchemist_bomb',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '3d6+4 穿刺',
      range: '直瞄 20m',
      rangeMeters: 20.0,
      description: '绞盘满蓄力发射攻城重钢锥弩，直接轰穿掩体与重盾，削减目标 AC -2 并击退 1.5m。'
    },
    visualSculptSpec: {
      sculptId: 'crossbow_arbalest_heavy',
      combatStyle: 'crossbow',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x3f3f46,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_crossbow_runic',
    familyId: 'crossbows',
    buildType: 'runic',
    nameZh: '青纹银电弧磁轨导魔弩',
    enName: 'Mithral Arc-Rail Conduit Crossbow',
    rarity: 'legendary',
    attackMode: 'ranged',
    oilIconKey: 'spell_ice_cone',
    shortSummaryZh: '平行发光青纹银磁轨，晶簇弓臂加速',
    coreBadgesZh: ['寒霜导魔', '磁轨极速', '霜径贯穿'],
    structuralDescZh: '弩身中央延伸两条平行发光青纹银导魔磁轨，横向晶簇弓臂以冰雷以太场将弩矢加速至音爆极速。',
    tacticalSummaryZh: '1d10 穿刺 + 1d6 寒霜电弧，法术与战技豁免 DC +1，奇械师与奥术射手梦幻武装。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 22.0,
    basePoiseBreak: 19,
    finesse: true,
    elementalBonus: { dice: '1d6', typeZh: '寒霜', typeId: 'cold' },
    recipe: { goldCost: 145, materials: { mithral_ingot: 3, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_cryo_rail_shot',
      name: '极寒磁轨穿射',
      enName: 'Cryo-Rail Hypervelocity Pierce',
      oilIconKey: 'spell_ice_cone',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d8 穿刺 + 2d6 寒霜',
      range: '贯穿直线 20m',
      rangeMeters: 20.0,
      save: '敏捷豁免',
      description: '磁轨过载射出一道极寒冰晶光束矢，贯穿直线上所有敌军并留下冻结减速霜径。'
    },
    visualSculptSpec: {
      sculptId: 'crossbow_arcrail_runic',
      combatStyle: 'crossbow',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x1e3a8a,
      trimHex: 0x38bdf8,
      gripHex: 0x0f172a,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_crossbow_serrated',
    familyId: 'crossbows',
    buildType: 'serrated',
    nameZh: '黑铁锯齿猎龙钩索弩',
    enName: 'Black-Iron Harpoon Barbed Crossbow',
    rarity: 'very_rare',
    attackMode: 'ranged',
    oilIconKey: 'spell_hunters_mark',
    shortSummaryZh: '鲨齿护翼悬钢索轮，装倒刺鱼叉箭',
    coreBadgesZh: ['钩索泣血', '破势处决', '鱼叉裂肉'],
    structuralDescZh: '弓臂外缘焊有鲨鱼锯齿护翼，弩托下方悬挂钢索线轮，发射带张开式血槽倒刺的猎龙鱼叉弩箭。',
    tacticalSummaryZh: '命中撕开重度流血创口，对处于 BREAK! 破势状态的巨兽与首领造成 +50% 猎龙处决伤害。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 18.0,
    basePoiseBreak: 19,
    finesse: true,
    woundEffect: { statusId: 'bleeding', labelZh: '鱼叉倒钩流血', dotDice: '1d6', turns: 3 },
    recipe: { goldCost: 114, materials: { iron_ingot: 2, crimson_fang: 2, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_harpoon_bleed_bolt',
      name: '裂肉钩索射',
      enName: 'Dragon-Harpoon Tearing Shot',
      oilIconKey: 'spell_hunters_mark',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d10+4 穿刺',
      range: '钩射 18m',
      rangeMeters: 18.0,
      description: '射出带钢索的锯齿鱼叉锚定敌躯并猛收绞轮，引爆重度流血，对破势目标额外 +50% 杀伤。'
    },
    visualSculptSpec: {
      sculptId: 'crossbow_harpoon_serrated',
      combatStyle: 'crossbow',
      primaryMetalHex: 0x71717a,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xdc2626,
      gripHex: 0x27272a,
      glowHex: 0xef4444
    }
  }),

  // =========================================================================
  // 10) 奥术盘龙法杖与自然古杖系 (Arcane & Druidic Staves) — 3 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_staff_agile',
    familyId: 'staves',
    buildType: 'agile',
    nameZh: '翡翠活木灵风古杖',
    enName: 'Emerald Living-Bough Wind Staff',
    rarity: 'rare',
    attackMode: 'spell',
    oilIconKey: 'spell_healing_lotus',
    shortSummaryZh: '古橡活藤交织杖冠，枝间悬碧风珠',
    coreBadgesZh: ['灵巧迅捷', '法术扩暴', '灵风愈友'],
    structuralDescZh: '永不枯萎的翡翠古橡藤蔓螺旋交织成轻盈杖冠，枝桠间悬浮一颗澄澈碧绿的微风灵珠与新芽嫩叶。',
    tacticalSummaryZh: '施法者移速 +1.5m、法术攻击检定享 19-20 暴击，德鲁伊与自然牧师游走控场至宝。',
    baseDamageDice: '1d8',
    damageType: '力场',
    rangeMeters: 18.0,
    basePoiseBreak: 14,
    recipe: { goldCost: 88, materials: { seasoned_ash: 3, aether_crystal: 1 } },
    weaponArt: {
      id: 'ws_verdant_gale_pulse',
      name: '灵风迅捷咏',
      enName: 'Verdant Gale Renewal Pulse',
      oilIconKey: 'spell_healing_lotus',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2d8 自然风刃 + 盟友治疗 1d6',
      range: '灵风 15m',
      rangeMeters: 15.0,
      description: '催动活木灵珠卷起翡翠旋风切割敌军，同时为周身盟友恢复 1d6 生命并提升 1.5m 移速。'
    },
    visualSculptSpec: {
      sculptId: 'staff_living_agile',
      combatStyle: 'caster',
      primaryMetalHex: 0x22c55e,
      secondaryHex: 0x5c2d0c,
      trimHex: 0xfbbf24,
      gripHex: 0x3f6212,
      glowHex: 0x34d399
    }
  }),
  defineBlueprint({
    id: 'wpn_staff_heavy',
    familyId: 'staves',
    buildType: 'heavy',
    nameZh: '黑曜镇渊铁箍重战杖',
    enName: 'Obsidian Pillar Iron-Shod Battle-Staff',
    rarity: 'very_rare',
    attackMode: 'melee',
    oilIconKey: 'spell_shatter',
    shortSummaryZh: '粗壮铁木包玄铁箍，配黄铜镇魂环',
    coreBadgesZh: ['重击裂甲', '近战重杖', '音波震地'],
    structuralDescZh: '黑铁木粗壮杖身首尾均包覆八棱玄铁重锤套箍与黄铜镇魂环，既是导魔法器亦是致命近战重长棍。',
    tacticalSummaryZh: '近战武僧与战斗法师利器：1d10 钝击 + x1.65 削韧倍率 + 震裂护甲 AC -2。',
    baseDamageDice: '1d10',
    damageType: '钝击',
    rangeMeters: 2.0,
    basePoiseBreak: 23,
    recipe: { goldCost: 105, materials: { seasoned_ash: 2, iron_ingot: 3 } },
    weaponArt: {
      id: 'ws_obsidian_pillar_slam',
      name: '镇渊震地击',
      enName: 'Obsidian Pillar Sonic Slam',
      oilIconKey: 'spell_shatter',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '2d10 钝击 + 1d6 雷鸣',
      range: '震波 3.0m',
      rangeMeters: 3.0,
      save: '体质豁免',
      description: '玄铁杖底重顿大地激起音波震爆，重创周身 3m 敌军架势并削减其护甲 AC -2。'
    },
    visualSculptSpec: {
      sculptId: 'staff_pillar_heavy',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x52525b,
      secondaryHex: 0x18181b,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0xf59e0b
    }
  }),
  defineBlueprint({
    id: 'wpn_staff_runic',
    familyId: 'staves',
    buildType: 'runic',
    nameZh: '星界盘龙悬浮晶球杖',
    enName: 'Astral Coiled-Dragon Floating-Orb Staff',
    rarity: 'legendary',
    attackMode: 'spell',
    oilIconKey: 'spell_magic_missile',
    shortSummaryZh: '乌木杖顶盘鎏金龙，龙爪虚拢星球',
    coreBadgesZh: ['星辉导魔', '豁免增幅', '必中星弹'],
    structuralDescZh: '乌木镶金长杖顶端盘绕一尊展翼鎏金巨龙，龙爪虚拢之间悬浮着一颗流转星河辉光的奥术晶球。',
    tacticalSummaryZh: '正统大法师至高权杖：法术与普攻附加 +1d6 奥术力场伤害，全部法术豁免 DC +1。',
    baseDamageDice: '1d8',
    damageType: '力场',
    rangeMeters: 18.0,
    basePoiseBreak: 17,
    elementalBonus: { dice: '1d6', typeZh: '力场', typeId: 'force' },
    recipe: { goldCost: 148, materials: { mithral_ingot: 2, aether_crystal: 3, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_astral_arcane_surge',
      name: '星辉奥术涌流',
      enName: 'Astral Dragon-Orb Barrage',
      oilIconKey: 'spell_magic_missile',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '3d6+智力/魅力 力场',
      range: '远程 18m',
      rangeMeters: 18.0,
      description: '盘龙晶球绽放星河光辉，连续射出三枚必中追踪星辉飞弹轰击目标并穿透掩体。'
    },
    visualSculptSpec: {
      sculptId: 'staff_dragon_runic',
      combatStyle: 'caster',
      primaryMetalHex: 0xfbbf24,
      secondaryHex: 0x312e81,
      trimHex: 0x38bdf8,
      gripHex: 0x1e1b4b,
      glowHex: 0x38bdf8
    }
  }),

  // =========================================================================
  // 11) 星界魔导短杖与神圣链锤系 (Runic Wands & Sacred Censers) — 3 款
  // =========================================================================
  defineBlueprint({
    id: 'wpn_wand_agile',
    familyId: 'wands_censers',
    buildType: 'agile',
    nameZh: '星辰青纹银导魔短杖',
    enName: 'Starlight Mithral Prism Wand',
    rarity: 'rare',
    attackMode: 'spell',
    oilIconKey: 'spell_eldritch_blast',
    shortSummaryZh: '双螺旋青纹银细杖身，杖尖悬八面晶',
    coreBadgesZh: ['灵巧迅捷', '单手魔导', '附赠星束'],
    structuralDescZh: '纤细双螺旋青纹银导魔短杖，护手嵌星盘铜环，杖尖悬浮一枚八面切割的紫青以太棱镜。',
    tacticalSummaryZh: '可与盾牌同持的单手魔导器！移速 +1.5m、射线 19-20 暴击，术士与邪术师高机动炮台。',
    baseDamageDice: '1d8',
    damageType: '力场',
    rangeMeters: 18.0,
    basePoiseBreak: 13,
    recipe: { goldCost: 86, materials: { mithral_ingot: 2, aether_crystal: 1 } },
    weaponArt: {
      id: 'ws_quick_star_ray',
      name: '瞬发星芒束',
      enName: 'Quickened Starlight Beam',
      oilIconKey: 'spell_eldritch_blast',
      vfxKind: 'arcane_blade_wave',
      costType: 'bonus',
      damage: '2d6+施法调整值 力场',
      range: '瞬发 18m',
      rangeMeters: 18.0,
      description: '仅消耗【附赠动作】即可自棱镜尖端瞬发一道高暴击星芒射线，完美衔接主手施法连段！'
    },
    visualSculptSpec: {
      sculptId: 'wand_prism_agile',
      combatStyle: 'caster',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x4c1d95,
      trimHex: 0xfbbf24,
      gripHex: 0x1e1b4b,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_censer_heavy',
    familyId: 'wands_censers',
    buildType: 'heavy',
    nameZh: '修道院重铸圣钟链锤',
    enName: 'Abbey Cast-Bronze Thurible Flail',
    rarity: 'very_rare',
    attackMode: 'melee',
    oilIconKey: 'divine_smite',
    shortSummaryZh: '乌铁短柄悬粗钢链，吊六棱铜圣钟',
    coreBadgesZh: ['重击裂甲', '绕盾钝击', '钟鸣断法'],
    structuralDescZh: '乌铁短权柄顶端以粗重精钢锁链悬挂一口厚壁六棱青铜修道院圣钟，挥击时钟声震魂夺魄。',
    tacticalSummaryZh: '单手绕盾链锤，无视敌盾格挡并具备 x1.65 削韧倍率与命中破甲 AC -2。',
    baseDamageDice: '1d10',
    damageType: '钝击',
    rangeMeters: 1.8,
    basePoiseBreak: 22,
    recipe: { goldCost: 98, materials: { iron_ingot: 3, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_thurible_bell_crush',
      name: '震魂钟鸣击',
      enName: 'Abbey Bell Soul-Toll',
      oilIconKey: 'divine_smite',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d10+力量 钝击',
      description: '甩动青铜圣钟越过敌方盾缘重砸头盔，轰鸣音波打断目标施法专注并令其护甲 AC -2。'
    },
    visualSculptSpec: {
      sculptId: 'censer_bell_heavy',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xd97706,
      secondaryHex: 0x52525b,
      trimHex: 0xfbbf24,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_censer_runic',
    familyId: 'wands_censers',
    buildType: 'runic',
    nameZh: '炽天圣火镂空香炉锤',
    enName: 'Seraphic Sacred-Flame Censer Flail',
    rarity: 'legendary',
    attackMode: 'melee',
    oilIconKey: 'spell_sacred_flame',
    shortSummaryZh: '青纹银链吊镂空金炉，炉孔翻涌圣火',
    coreBadgesZh: ['圣火导魔', '豁免增幅', '涤罪驱散'],
    structuralDescZh: '雕花金铜权杖通过青纹银锁链悬吊一尊镂空圣仪球形香炉，炉孔内翻涌着永不熄灭的炽白圣火。',
    tacticalSummaryZh: '单手钝击 + 1d6 圣火光耀伤害，法术豁免 DC +1，圣职者攻防一体的神圣礼器。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.8,
    basePoiseBreak: 18,
    elementalBonus: { dice: '1d6', typeZh: '光耀', typeId: 'radiant' },
    recipe: { goldCost: 132, materials: { mithral_ingot: 2, aether_crystal: 2 } },
    weaponArt: {
      id: 'ws_sacred_censer_wave',
      name: '圣火涤罪潮',
      enName: 'Seraphic Censer Purging Wave',
      oilIconKey: 'spell_sacred_flame',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '1d8 钝击 + 2d6 光耀',
      range: '圣火环 3.0m',
      rangeMeters: 3.0,
      save: '敏捷豁免',
      description: '挥旋镂空香炉洒出一圈炽白圣火浪潮，灼烧周身敌军并驱散我方一名盟友的中毒或诅咒状态。'
    },
    visualSculptSpec: {
      sculptId: 'censer_flame_runic',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xfbbf24,
      secondaryHex: 0xe2e8f0,
      trimHex: 0xf59e0b,
      gripHex: 0x78350f,
      glowHex: 0xfef08a
    }
  }),

  // =========================================================================
  // 12) 纹章盾与重装塔盾系 (Bucklers, Kite Shields & Tower Shields) — 3 款 (副手!)
  // =========================================================================
  defineBlueprint({
    id: 'wpn_shield_agile',
    familyId: 'shields',
    buildType: 'agile',
    slot: 'offHand',
    twoHanded: false,
    nameZh: '长湾决斗精钢小圆盾',
    enName: 'Duelist Bossed Steel Buckler',
    rarity: 'rare',
    oilIconKey: 'shield_bash',
    shortSummaryZh: '放射棱纹精钢圆盾，凸起破剑铁脐',
    coreBadgesZh: ['灵巧迅捷', '轻盾扩暴', '附赠弹反'],
    structuralDescZh: '直径紧凑的放射棱纹精钢小圆盾（Buckler），中央凸起一枚圆锥破剑铁脐，丝毫不碍步法闪转。',
    tacticalSummaryZh: '副手护甲 AC +1、移速 +1.5m、主手武器同享 19-20 暴击扩大，并解锁附赠动作弹反战技！',
    baseDamageDice: '1d6',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 15,
    acBonus: 1,
    recipe: { goldCost: 72, materials: { iron_ingot: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_buckler_parry_riposte',
      name: '弹反破绽击',
      enName: 'Buckler Boss Parry-Riposte',
      oilIconKey: 'shield_bash',
      vfxKind: 'slash_gale',
      costType: 'bonus',
      damage: '1d6+敏捷 钝击',
      description: '以【附赠动作】用圆盾凸脐格开敌刃并反砸其面门，削减敌方架势并使你下一次主手攻击获优势。'
    },
    visualSculptSpec: {
      sculptId: 'shield_buckler_agile',
      handSlot: 'left',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x475569,
      trimHex: 0xfbbf24,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_shield_heavy',
    familyId: 'shields',
    buildType: 'heavy',
    slot: 'offHand',
    twoHanded: false,
    nameZh: '铜须壁垒重装方塔盾',
    enName: 'Bronzebeard Fortress Pavise Tower Shield',
    rarity: 'very_rare',
    oilIconKey: 'shield_bash',
    shortSummaryZh: '齐肩玄铁城垛方盾，浮雕铜砧皇冠',
    coreBadgesZh: ['重装铁壁', '重击裂甲', '盾冲撞退'],
    structuralDescZh: '高齐肩颈的微弧矩形矮人玄铁重方塔盾，顶缘设城垛观察视窗，正面浮雕黄铜铁砧皇冠巨徽。',
    tacticalSummaryZh: '副手最高护甲 AC +3！盾击享 x1.65 削韧倍率并撞碎目标护甲 AC -2，移动的钢铁城墙。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 24,
    acBonus: 3,
    recipe: { goldCost: 112, materials: { iron_ingot: 4, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_tower_fortress_ram',
      name: '铁壁撞击',
      enName: 'Fortress Tower-Shield Ram',
      oilIconKey: 'shield_bash',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d8+力量 钝击',
      description: '全身抵住方塔盾向前猛冲撞击，造成极高架势削韧、目标 AC -2 并将其强行撞退 2.5m。'
    },
    visualSculptSpec: {
      sculptId: 'shield_tower_heavy',
      handSlot: 'left',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x52525b,
      secondaryHex: 0x1e293b,
      trimHex: 0xd97706,
      gripHex: 0x451a03,
      glowHex: 0
    }
  }),
  defineBlueprint({
    id: 'wpn_shield_runic',
    familyId: 'shields',
    buildType: 'runic',
    slot: 'offHand',
    twoHanded: false,
    nameZh: '烬冠圣印鸢形骑士盾',
    enName: 'Cinder-Crest Runic Kite Shield',
    rarity: 'legendary',
    oilIconKey: 'spell_arcane_shield',
    shortSummaryZh: '深蓝珐琅鎏金鸢盾，盾心嵌折光核',
    coreBadgesZh: ['力场导魔', '豁免增幅', '折光反震'],
    structuralDescZh: '优雅流线弧面皇家鸢形骑士盾，深蓝珐琅盾面嵌鎏金十字圣印，盾心镶嵌发光苍蓝折光护界晶核。',
    tacticalSummaryZh: '副手护甲 AC +2、法术豁免 DC +1、盾击附带 +1d6 力场反震，攻防施法三位一体。',
    baseDamageDice: '1d6',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 18,
    acBonus: 2,
    elementalBonus: { dice: '1d6', typeZh: '力场', typeId: 'force' },
    recipe: { goldCost: 136, materials: { mithral_ingot: 2, aether_crystal: 2, iron_ingot: 1 } },
    weaponArt: {
      id: 'ws_runic_aegis_pulse',
      name: '圣盾折光障',
      enName: 'Runic Kite-Shield Aegis Ward',
      oilIconKey: 'spell_arcane_shield',
      vfxKind: 'arcane_blade_wave',
      costType: 'bonus',
      damage: '护盾 +2 AC 且反震 1d6 力场',
      description: '激活盾心晶核展开折光圣障：直至下回合开始前自身额外 AC +2，并对近战攻击者反震 1d6 力场伤害。'
    },
    visualSculptSpec: {
      sculptId: 'shield_kite_runic',
      handSlot: 'left',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0x1e3a8a,
      secondaryHex: 0xe2e8f0,
      trimHex: 0xfbbf24,
      gripHex: 0x451a03,
      glowHex: 0x38bdf8
    }
  }),

  // =========================================================================
  // 13) 五大敌对势力首领讨伐战利品暗黑传奇神兵 (5 Hostile Overlord Trophy Weapons)
  // =========================================================================
  defineBlueprint({
    id: 'wpn_trophy_cinder_obsidian_greatsword',
    familyId: 'greatswords_nodachi',
    buildType: 'runic',
    isHostileBossTrophy: true,
    hostileFactionId: 'faction_cinder_crown_cult',
    hostileFactionNameZh: '烬冠教团',
    bossTrophySourceZh: '讨伐烬冠教团黑曜裂炎大祭司解锁',
    nameZh: '烬冠黑曜裂炎巨剑',
    enName: 'Cinder-Crown Obsidian Fissure Greatsword',
    rarity: 'legendary',
    oilIconKey: 'flame_cleave',
    shortSummaryZh: '火山黑曜裂纹巨刃，剑脊涌动暗红熔岩',
    coreBadgesZh: ['烬冠首领战利', '熔岩裂甲', '冥炎震爆'],
    structuralDescZh: '以活火山祭坛黑曜玄武岩与陨铁共冶的阔脊斩舰巨剑，剑身布满六棱柱状暗红裂炎脉络，护手铸成破碎黑曜王冠之形。',
    tacticalSummaryZh: '双手 2d6 挥砍附加 +1d6 熔岩火焰伤害，法术与战技豁免 DC +1，重劈在地面撕开持续灼烧的裂炎火径。',
    baseDamageDice: '2d6',
    damageType: '挥砍',
    rangeMeters: 2.2,
    basePoiseBreak: 34,
    elementalBonus: { dice: '1d6', typeZh: '火焰', typeId: 'fire' },
    recipe: {
      goldCost: 220,
      materials: { hostile_boss_trophy: 1, mithral_ingot: 2, aether_crystal: 2, iron_ingot: 2 }
    },
    weaponArt: {
      id: 'ws_trophy_cinder_obsidian_eruption',
      name: '烬冠裂地冥炎斩',
      enName: 'Cinder-Crown Obsidian Magma Cleave',
      oilIconKey: 'flame_cleave',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '2d6 挥砍 + 2d6 熔岩火焰',
      description: '高举黑曜巨剑贯入大地引爆暗红熔脉：对前方 4.5m 扇形造成巨额挥砍与火焰爆发，并令命中目标护甲熔蚀 AC -2。'
    },
    visualSculptSpec: {
      sculptId: 'greatsword_flamberge_serrated',
      trophyCustomSculptId: 'trophy_cinder_obsidian_greatsword',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x1c1917,
      secondaryHex: 0x451a14,
      trimHex: 0xd97706,
      gripHex: 0x27130c,
      glowHex: 0xff5514
    }
  }),
  defineBlueprint({
    id: 'wpn_trophy_sunken_soulreaper_scythe',
    familyId: 'polearms',
    buildType: 'serrated',
    isHostileBossTrophy: true,
    hostileFactionId: 'faction_sunken_bell_scourge',
    hostileFactionNameZh: '沉钟亡灵天灾',
    bossTrophySourceZh: '讨伐沉钟修道院亡灵骸骨领主解锁',
    nameZh: '沉钟冥魂夺魄镰',
    enName: 'Sunken-Bell Soulreaper War-Scythe',
    rarity: 'legendary',
    oilIconKey: 'winged_jump',
    shortSummaryZh: '古铜残钟幽冥弯镰，泣血禁疗收割残魂',
    coreBadgesZh: ['天灾首领战利', '冥魂禁疗', '破势处决'],
    structuralDescZh: '以沉钟沼泽青铜丧钟残片与寒铁锻接的 3.0m 长柄大弯镰，镰颈悬挂微鸣镇魂铜铃，弧刃流淌幽绿冥火。',
    tacticalSummaryZh: '3.0m 触及 1d12 挥砍附加 +1d6 黯蚀与持续流血禁疗（1d4/回合），对破势 BREAK 目标处决伤害提升 +50%。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 3.0,
    basePoiseBreak: 28,
    elementalBonus: { dice: '1d6', typeZh: '黯蚀', typeId: 'necrotic' },
    woundEffect: { dice: '1d4', typeZh: '冥魂泣血', preventHeal: true, durationTurns: 3 },
    recipe: {
      goldCost: 210,
      materials: { hostile_boss_trophy: 1, mithral_ingot: 2, crimson_fang: 2, seasoned_ash: 2 }
    },
    weaponArt: {
      id: 'ws_trophy_sunken_bell_reap',
      name: '沉钟葬魂回旋割',
      enName: 'Sunken-Bell Phantom Harvest Sweep',
      oilIconKey: 'crimson_whirlwind',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '1d12 挥砍 + 1d8 黯蚀并汲取生命',
      description: '敲响镰颈丧钟横扫周身 3.0m 敌群：施加冥魂禁疗创口，并将造成黯蚀伤害的 50% 转化为自身临时生命。'
    },
    visualSculptSpec: {
      sculptId: 'polearm_billhook_serrated',
      trophyCustomSculptId: 'trophy_sunken_soulreaper_scythe',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x334155,
      secondaryHex: 0x111827,
      trimHex: 0x5eead4,
      gripHex: 0x1f1b18,
      glowHex: 0x10b981
    }
  }),
  defineBlueprint({
    id: 'wpn_trophy_crimson_fang_siege_axe',
    familyId: 'battleaxes_greataxes',
    buildType: 'heavy',
    isHostileBossTrophy: true,
    hostileFactionId: 'faction_crimson_fang_warband',
    hostileFactionNameZh: '赤牙地精战帮',
    bossTrophySourceZh: '讨伐赤牙荒原座狼大督军解锁',
    nameZh: '赤牙碎城重战斧',
    enName: 'Crimson-Fang Siegebreaker Greataxe',
    rarity: 'legendary',
    oilIconKey: 'gauntlet_shove',
    shortSummaryZh: '巨兽尖牙配重宽斧，轰塌城盾碾碎重甲',
    coreBadgesZh: ['赤牙首领战利', '极高削韧', '裂甲震击'],
    structuralDescZh: '以劫掠攻城锤黑铁与荒原巨型座狼赤红尖牙铆接的超重型双翼战斧，斧背配重破城铁锤桩，挥动如雷霆压顶。',
    tacticalSummaryZh: '双手 2d6 挥砍，架势削韧倍率高达 x1.65，命中直接震裂目标护甲 AC -2，是正面轰碎塔盾重甲的攻城凶器。',
    baseDamageDice: '2d6',
    damageType: '挥砍',
    rangeMeters: 1.8,
    basePoiseBreak: 36,
    recipe: {
      goldCost: 198,
      materials: { hostile_boss_trophy: 1, iron_ingot: 4, crimson_fang: 3, seasoned_ash: 1 }
    },
    weaponArt: {
      id: 'ws_trophy_crimson_fang_siege_cleave',
      name: '赤牙破城裂盾劈',
      enName: 'Crimson-Fang Ramming Sundering Slam',
      oilIconKey: 'gauntlet_shove',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '2d8 挥砍 + 双倍削韧破盾',
      description: '跃起全力劈落碎城巨斧：造成双倍架势削韧冲击，若目标持盾或处于防御姿态则直接轰至 BREAK 失衡。'
    },
    visualSculptSpec: {
      sculptId: 'axe_labrys_heavy',
      trophyCustomSculptId: 'trophy_crimson_fang_siege_axe',
      combatStyle: 'heavy_twohand',
      primaryMetalHex: 0x52525b,
      secondaryHex: 0x7f1d1d,
      trimHex: 0xd97706,
      gripHex: 0x3b1d0e,
      glowHex: 0xef4444
    }
  }),
  defineBlueprint({
    id: 'wpn_trophy_frostbone_crystal_longbow',
    familyId: 'bows',
    buildType: 'runic',
    attackMode: 'ranged',
    isHostileBossTrophy: true,
    hostileFactionId: 'faction_frostbone_clan',
    hostileFactionNameZh: '霜骸冰原氏族',
    bossTrophySourceZh: '讨伐霜骸雪山巨魔霜王解锁',
    nameZh: '霜骸极寒冰晶长弓',
    enName: 'Frostbone Glacial Crystal Longbow',
    rarity: 'legendary',
    oilIconKey: 'ranged_bow',
    shortSummaryZh: '万年寒冰棱晶反曲弓，冰封迟缓超距贯射',
    coreBadgesZh: ['霜骸首领战利', '极寒冻伤', '超距狙杀'],
    structuralDescZh: '以极寒雪山猛犸古骨与不化冰川棱晶嵌合的反曲大长弓，弓梢凝结剔透霜蓝冰簇，松弦时卷起刺骨暴雪尾迹。',
    tacticalSummaryZh: '28m 超远射程 1d10 穿刺附加 +1d6 极寒冰霜伤害，法术与战技豁免 DC +1，箭矢命中挂附霜冻减速。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 28,
    basePoiseBreak: 20,
    elementalBonus: { dice: '1d6', typeZh: '寒冰', typeId: 'cold' },
    recipe: {
      goldCost: 206,
      materials: { hostile_boss_trophy: 1, mithral_ingot: 2, aether_crystal: 2, seasoned_ash: 2 }
    },
    weaponArt: {
      id: 'ws_trophy_frostbone_glacial_volley',
      name: '霜骸冰封贯星矢',
      enName: 'Frostbone Permafrost Piercing Arrow',
      oilIconKey: 'ranged_bow',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '1d10 穿刺 + 2d6 极寒冰霜并冻结移速',
      description: '挽满冰晶弓弦射出极寒霜棱巨箭：贯穿直线上首个强敌并炸裂冰雾，令目标下回合移动速度减半。'
    },
    visualSculptSpec: {
      sculptId: 'bow_astral_runic',
      trophyCustomSculptId: 'trophy_frostbone_crystal_longbow',
      handSlot: 'left_bow',
      combatStyle: 'archer',
      primaryMetalHex: 0xbae6fd,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xf8fafc,
      gripHex: 0x334155,
      glowHex: 0x38bdf8
    }
  }),
  defineBlueprint({
    id: 'wpn_trophy_blackwake_storm_rapier',
    familyId: 'rapiers',
    buildType: 'agile',
    isHostileBossTrophy: true,
    hostileFactionId: 'faction_blackwake_corsairs',
    hostileFactionNameZh: '黑帆走私海盗团',
    bossTrophySourceZh: '讨伐黑帆暗礁旗舰潮汐舰长解锁',
    nameZh: '黑帆风暴刺剑',
    enName: 'Blackwake Tempest Basket-Hilt Rapier',
    rarity: 'legendary',
    oilIconKey: 'sprint_dash',
    shortSummaryZh: '鎏金海锚花篮护手，迅雷滑步扩暴连刺',
    coreBadgesZh: ['黑帆首领战利', '怒潮电弧', '19-20扩暴'],
    structuralDescZh: '海盗舰长佩用的深海青纹银决斗细剑，鎏金黄铜护手雕成盘绕海锚与怒涛涡流，三棱血槽内跃动青白风暴电弧。',
    tacticalSummaryZh: '单手灵巧 Finesse 1d8 穿刺附加 +1d6 闪电伤害，移速 +1.5m 且暴击阈值扩大至 19-20，游走突刺凌厉无匹。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 1.8,
    basePoiseBreak: 18,
    elementalBonus: { dice: '1d6', typeZh: '闪电', typeId: 'lightning' },
    recipe: {
      goldCost: 204,
      materials: { hostile_boss_trophy: 1, mithral_ingot: 3, aether_crystal: 1, iron_ingot: 1 }
    },
    weaponArt: {
      id: 'ws_trophy_blackwake_tempest_flurry',
      name: '黑帆怒潮电光连刺',
      enName: 'Blackwake Storm-Surge Lunging Flurry',
      oilIconKey: 'sprint_dash',
      vfxKind: 'slash_gale',
      costType: 'action',
      damage: '2 次灵巧穿刺 + 1d6 雷电跳跃',
      description: '借风暴迅步突进 3.0m 连出两记致命剑芒：暴击率翻倍，且电弧可弹射至目标身旁另一名敌人。'
    },
    visualSculptSpec: {
      sculptId: 'rapier_rose_agile',
      trophyCustomSculptId: 'trophy_blackwake_storm_rapier',
      combatStyle: 'shield_melee',
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x0f172a,
      trimHex: 0xfacc15,
      gripHex: 0x172554,
      glowHex: 0x60a5fa
    }
  })
]);

export const HOSTILE_TROPHY_WEAPON_BLUEPRINTS = Object.freeze(
  ALL_44_WEAPON_BLUEPRINTS.filter((bp) => bp.isHostileBossTrophy)
);

/* ============================================================================
 * 交通坐骑与随行役畜功能鞍具/马铠锻造配方库 (Mount Tack, Panniers & Barding)
 * 对应野马、灰耳驮驴、重装战马与高崖狮鹫的实用交通/负重/冲锋/攀升闭环
 * ========================================================================== */

export const MOUNT_TACK_AND_BARDING_RECIPES = Object.freeze({
  tack_light_gale_travel_saddle: Object.freeze({
    id: 'tack_light_gale_travel_saddle',
    category: 'mount_saddle',
    nameZh: '轻骑行旅疾风马鞍',
    enName: 'Light-Cavalry Gale Travel Saddle',
    rarity: 'rare',
    oilIconKey: 'sprint_dash',
    svgIconKey: 'icon_anvil',
    targetMountTypes: Object.freeze(['wild_mustang_herd', 'riding_horse', 'courser_steed']),
    targetMountLabelZh: '骏马与轻骑乘马',
    shortSummaryZh: '减重青纹银马镫与流线油鞣鞍座，官道疾驰移速再 +15%',
    structuralDescZh: '采用阴干白蜡木鞍桥、油鞣小牛皮鞍垫与镂空青纹银减重马镫制成，大幅贴合骏马脊背并减少长途奔袭风阻。',
    effects: Object.freeze({
      highwaySpeedBonusPct: 0.15,
      roadTravelSpeedMultiplier: 1.15,
      mountStaminaDrainReductionPct: 0.15,
      mountedInitiativeBonus: 1
    }),
    effectBadgesZh: Object.freeze(['官道移速 +15%', '奔袭耐力省 15%', '骑乘先攻 +1']),
    recipe: Object.freeze({
      goldCost: 96,
      materials: Object.freeze({ cured_oxhide: 3, mithral_ingot: 1, seasoned_ash: 1 })
    }),
    visualSculptSpec: Object.freeze({
      sculptId: 'tack_light_gale_travel_saddle',
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x7c3f1d,
      trimHex: 0xfbbf24,
      gripHex: 0x451a03,
      glowHex: 0x38bdf8
    })
  }),
  tack_donkey_reinforced_leather_panniers: Object.freeze({
    id: 'tack_donkey_reinforced_leather_panniers',
    category: 'pack_panniers',
    nameZh: '灰耳驮驴加固双层皮货篓',
    enName: 'Grey-Ear Donkey Reinforced Double-Leather Panniers',
    rarity: 'rare',
    oilIconKey: 'sys_trade_scales',
    svgIconKey: 'icon_anvil',
    targetMountTypes: Object.freeze(['meadow_donkey', 'pack_donkey', 'plateau_woolly_yak']),
    targetMountLabelZh: '草甸灰耳驮驴与高原驮牛',
    shortSummaryZh: '包铁暗扣双层牛皮驮篓，队伍负重再 +40 kg 且跑商防劫损',
    structuralDescZh: '专为随行灰耳毛驴量身打造的对侧平衡白蜡木架双层厚皮货篓，内衬防潮油布与熟铁防盗暗锁，山路颠簸与强盗劫掠皆不易损毁物资。',
    effects: Object.freeze({
      carryCapacityBonusKg: 40,
      antiRaidCargoProtectionPct: 0.65,
      preventBanditSpoilLoss: true,
      extraCaravanCargoSlots: 4
    }),
    effectBadgesZh: Object.freeze(['队伍负重 +40 kg', '跑商防劫损 65%', '商队货槽 +4']),
    recipe: Object.freeze({
      goldCost: 88,
      materials: Object.freeze({ cured_oxhide: 4, seasoned_ash: 2, iron_ingot: 1 })
    }),
    visualSculptSpec: Object.freeze({
      sculptId: 'tack_donkey_reinforced_leather_panniers',
      primaryMetalHex: 0x475569,
      secondaryHex: 0x6b3e22,
      trimHex: 0xd97706,
      gripHex: 0x3b2313,
      glowHex: 0
    })
  }),
  tack_morningstar_mithral_barding: Object.freeze({
    id: 'tack_morningstar_mithral_barding',
    category: 'warhorse_barding',
    nameZh: '晨星青纹银重装马铠',
    enName: 'Morningstar Mithral Full Plate Barding',
    rarity: 'legendary',
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    targetMountTypes: Object.freeze(['warhorse', 'wild_mustang_herd', 'knight_destrier']),
    targetMountLabelZh: '重装战马与铁骑坐骑',
    shortSummaryZh: '全覆式青纹银棱面马面甲与胸甲，铁骑冲锋护甲倍增',
    structuralDescZh: '由晨星王领皇家甲匠锻造的全套铰接青纹银马面甲、护颈鳞片与倾角胸铠，在不压垮战马步幅的前提下提供铜墙铁壁般的迎矢防护。',
    effects: Object.freeze({
      cavalryChargeArmorMultiplier: 2.0,
      mountArmorBonusAc: 4,
      chargeImpactPoiseMultiplier: 1.5,
      rangedArrowMitigationPct: 0.45
    }),
    effectBadgesZh: Object.freeze(['铁骑冲锋护甲 x2.0', '坐骑 AC +4', '冲锋削韧 x1.5']),
    recipe: Object.freeze({
      goldCost: 172,
      materials: Object.freeze({ mithral_ingot: 4, iron_ingot: 3, cured_oxhide: 2 })
    }),
    visualSculptSpec: Object.freeze({
      sculptId: 'tack_morningstar_mithral_barding',
      primaryMetalHex: 0xdbeafe,
      secondaryHex: 0x1e3a8a,
      trimHex: 0xfacc15,
      gripHex: 0x451a03,
      glowHex: 0x60a5fa
    })
  }),
  tack_royal_griffon_windrider_gold_saddle: Object.freeze({
    id: 'tack_royal_griffon_windrider_gold_saddle',
    category: 'aerial_griffon_saddle',
    nameZh: '皇家狮鹫御风金鞍',
    enName: 'Royal Griffon Windrider Gilded-Rune Saddle',
    rarity: 'legendary',
    oilIconKey: 'winged_jump',
    svgIconKey: 'icon_eldritch',
    targetMountTypes: Object.freeze(['wild_cliff_griffon', 'royal_griffon']),
    targetMountLabelZh: '高崖狮鹫与皇家飞骑',
    shortSummaryZh: '嵌风灵晶核鎏金羽翼鞍，高空攀升能耗直接减半',
    structuralDescZh: '贴合狮鹫肩胛振翼肌群的镂空鎏金青纹银飞骑鞍，鞍首镶嵌导风以太晶核与防坠锁扣，借上升气流托举骑手与狮鹫直上雪峰云海。',
    effects: Object.freeze({
      climbStaminaCostMultiplier: 0.5,
      highAltitudeAscentEnergySavePct: 0.50,
      aerialGlideSpeedBonusPct: 0.20,
      galeTurbulenceStabilityBonus: 0.55
    }),
    effectBadgesZh: Object.freeze(['高空攀升能耗减半', '滑翔巡航 +20%', '高山抗乱流 +55%']),
    recipe: Object.freeze({
      goldCost: 215,
      materials: Object.freeze({ mithral_ingot: 3, aether_crystal: 2, cured_oxhide: 3 })
    }),
    visualSculptSpec: Object.freeze({
      sculptId: 'tack_royal_griffon_windrider_gold_saddle',
      primaryMetalHex: 0xfacc15,
      secondaryHex: 0x1e293b,
      trimHex: 0xf8fafc,
      gripHex: 0x581c1c,
      glowHex: 0x38bdf8
    })
  })
});

/* ============================================================================
 * V18 Wave-3 (R3-03): 异世界 F~SSS 八阶魔石/魔核凹槽镶嵌、魔物素材淬炼、
 * 16 套传奇四件套 (3+1 虚拟套装共鸣全兼容) 与 12 件异界/《地下料理》传世神兵锻造体系
 * ========================================================================== */

export const ISEKAI_MONSTER_CORE_RANKS_8 = Object.freeze(['F', 'E', 'D', 'C', 'B', 'A', 'S', 'SSS']);

export const ISEKAI_MONSTER_CORES_8_TIERS = Object.freeze({
  monster_core_f_cracked_slime_shard: Object.freeze({
    id: 'monster_core_f_cracked_slime_shard',
    aliasIds: Object.freeze(['core_f_slime_water', 'azure_slime_water_core', 'F']),
    coreRank: 'F',
    rankOrder: 1,
    nameZh: '苍蓝史莱姆水核（F阶碎魔晶）',
    enName: 'Rank-F Azure Slime Hydro-Core',
    rarity: 'common',
    sourceMonsterZh: '迷宫水渠苍蓝史莱姆/翠露史莱姆',
    inlayGoldCost: 25,
    socketGlowHex: 0x38bdf8,
    attackBonus: 0,
    damageBonus: 1,
    poiseBreakBonus: 2,
    acBonus: 0,
    critChanceBonusPct: 0,
    spellSaveDcBonus: 0,
    fireResistancePct: 5,
    petrifyImmune: false,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '1d4', damageType: 'Acid', typeZh: '水润酸蚀' }),
    passiveTraitZh: '水胶导魔：武器命中附加 1d4 水润酸蚀微伤，并赋予 5% 火焰抗性。'
  }),
  monster_core_e_spore_shroom_stone: Object.freeze({
    id: 'monster_core_e_spore_shroom_stone',
    aliasIds: Object.freeze(['core_e_spore_shroom', 'walking_mushroom_spore_core', 'E']),
    coreRank: 'E',
    rankOrder: 2,
    nameZh: '走路菇翠孢灵核（E阶青铜魔石）',
    enName: 'Rank-E Walking-Mushroom Spore Core',
    rarity: 'common',
    sourceMonsterZh: '地下森林走路菇/巨伞孢子蕈',
    inlayGoldCost: 42,
    socketGlowHex: 0x4ade80,
    attackBonus: 1,
    damageBonus: 1,
    poiseBreakBonus: 3,
    acBonus: 0,
    critChanceBonusPct: 0,
    spellSaveDcBonus: 0,
    fireResistancePct: 0,
    poisonSaveBonus: 2,
    shortRestHealBonus: 4,
    petrifyImmune: false,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '1d4', damageType: 'Poison', typeZh: '眠孢毒素' }),
    passiveTraitZh: '松茸生机：命中 +1、伤害 +1，毒素豁免 +2，短休野炊额外恢复 4 点生命。'
  }),
  monster_core_d_crimson_fang_core: Object.freeze({
    id: 'monster_core_d_crimson_fang_core',
    aliasIds: Object.freeze(['core_d_crimson_fang', 'dire_wolf_blood_core', 'D']),
    coreRank: 'D',
    rankOrder: 3,
    nameZh: '狂狼血晶兽魔核（D阶赤钢魔石）',
    enName: 'Rank-D Dire-Wolf Blood-Crystal Core',
    rarity: 'uncommon',
    sourceMonsterZh: '荒原凶暴魔狼/赤牙座狼骑兵',
    inlayGoldCost: 68,
    socketGlowHex: 0xef4444,
    attackBonus: 1,
    damageBonus: 2,
    poiseBreakBonus: 5,
    acBonus: 0,
    critChanceBonusPct: 3,
    spellSaveDcBonus: 0,
    fireResistancePct: 0,
    petrifyImmune: false,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: null,
    passiveTraitZh: '嗜血猎杀：武器命中 +1、物理伤害 +2、削韧 +5，暴击率 +3%。'
  }),
  monster_core_c_living_armor_soulstone: Object.freeze({
    id: 'monster_core_c_living_armor_soulstone',
    aliasIds: Object.freeze(['core_c_living_armor_amber', 'living_armor_amber_core', 'C']),
    coreRank: 'C',
    rankOrder: 4,
    nameZh: '活动铠甲琥珀核（C阶精银魂核）',
    enName: 'Rank-C Living-Armor Colonial Amber Core',
    rarity: 'uncommon',
    sourceMonsterZh: '迷宫长廊群生软体活动铠甲',
    inlayGoldCost: 95,
    socketGlowHex: 0xf59e0b,
    attackBonus: 1,
    damageBonus: 2,
    poiseBreakBonus: 10,
    acBonus: 1,
    critChanceBonusPct: 0,
    spellSaveDcBonus: 0,
    fireResistancePct: 0,
    petrifyImmune: false,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '1d4', damageType: 'Force', typeZh: '拟态肌震' }),
    passiveTraitZh: '群生甲壳共鸣：护甲等级 AC +1、架势削韧 +10，命中附带 1d4 拟态肌震冲击。'
  }),
  monster_core_b_cockatrice_petrify_gem: Object.freeze({
    id: 'monster_core_b_cockatrice_petrify_gem',
    aliasIds: Object.freeze(['core_b_cockatrice_petrify', 'cockatrice_petrify_core', 'B']),
    coreRank: 'B',
    rankOrder: 5,
    nameZh: '鸡蛇兽石化晶核（B阶耀金魔眼晶）',
    enName: 'Rank-B Cockatrice Petrify-Eye Gem Core',
    rarity: 'rare',
    sourceMonsterZh: '迷宫岩窟灾害种鸡蛇兽/石化蜥蜴',
    inlayGoldCost: 135,
    socketGlowHex: 0xeab308,
    attackBonus: 2,
    damageBonus: 2,
    poiseBreakBonus: 8,
    acBonus: 0,
    critChanceBonusPct: 4,
    spellSaveDcBonus: 1,
    fireResistancePct: 0,
    petrifyImmune: true,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '1d6', damageType: 'Thunder', typeZh: '石化震荡' }),
    passiveTraitZh: '魔眼折光：持有者完全免疫石化凝视，命中 +2 并附加 1d6 石化脆裂震荡伤害。'
  }),
  monster_core_a_mimic_spatial_heart: Object.freeze({
    id: 'monster_core_a_mimic_spatial_heart',
    aliasIds: Object.freeze(['core_a_mimic_mithril', 'mimic_mithril_core', 'A']),
    coreRank: 'A',
    rankOrder: 6,
    nameZh: '宝箱怪青纹银核（A阶次元折叠心晶）',
    enName: 'Rank-A Golden-Mimic Spatial Veinsilver Core',
    rarity: 'rare',
    sourceMonsterZh: '黄金乡深层拟态大宝箱怪',
    inlayGoldCost: 185,
    socketGlowHex: 0xc084fc,
    attackBonus: 2,
    damageBonus: 3,
    poiseBreakBonus: 10,
    acBonus: 1,
    critChanceBonusPct: 5,
    spellSaveDcBonus: 1,
    fireResistancePct: 0,
    petrifyImmune: false,
    carryCapacityBonusKg: 35,
    goldDropBonusPct: 25,
    onHitElemental: Object.freeze({ dice: '1d6', damageType: 'Force', typeZh: '次元咬合' }),
    passiveTraitZh: '次元青纹银减重：命中 +2、伤害 +3、暴击率 +5%，队伍负重上限 +35kg 且金币掉落 +25%。'
  }),
  monster_core_s_dullahan_nether_core: Object.freeze({
    id: 'monster_core_s_dullahan_nether_core',
    aliasIds: Object.freeze(['core_s_dullahan_netherfire', 'dullahan_netherfire_core', 'S']),
    coreRank: 'S',
    rankOrder: 7,
    nameZh: '杜拉汉冥火核（S阶精金魂炉结晶）',
    enName: 'Rank-S Dullahan Netherfire Soul-Furnace Core',
    rarity: 'legendary',
    sourceMonsterZh: '沉钟深渊领主无头骑士杜拉汉',
    inlayGoldCost: 260,
    socketGlowHex: 0x2dd4bf,
    attackBonus: 2,
    damageBonus: 4,
    poiseBreakBonus: 12,
    acBonus: 1,
    critChanceBonusPct: 6,
    spellSaveDcBonus: 1,
    fireResistancePct: 15,
    necroticResistancePct: 30,
    petrifyImmune: false,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '1d8', damageType: 'Necrotic', typeZh: '幽青冥火' }),
    passiveTraitZh: '守夜魂炉：命中 +2、伤害 +4、削韧 +12，斩击附带 1d8 幽青冥火并获 30% 黯蚀抗性。'
  }),
  monster_core_sss_flame_dragon_heart: Object.freeze({
    id: 'monster_core_sss_flame_dragon_heart',
    aliasIds: Object.freeze(['core_sss_abyss_dragon_hearth', 'abyss_flame_dragon_true_core', 'SSS']),
    coreRank: 'SSS',
    rankOrder: 8,
    nameZh: '深渊炎龙炉心真魔核（SSS阶神代山铜核）',
    enName: 'Rank-SSS Abyssal Red-Dragon Furnace True-Core',
    rarity: 'legendary',
    sourceMonsterZh: '迷宫底层黄金乡太古深渊炎龙',
    inlayGoldCost: 380,
    socketGlowHex: 0xff6b1a,
    attackBonus: 3,
    damageBonus: 5,
    poiseBreakBonus: 16,
    acBonus: 2,
    critChanceBonusPct: 8,
    spellSaveDcBonus: 2,
    fireResistancePct: 35,
    petrifyImmune: true,
    carryCapacityBonusKg: 0,
    goldDropBonusPct: 0,
    onHitElemental: Object.freeze({ dice: '2d6', damageType: 'Fire', typeZh: '太古龙炎' }),
    passiveTraitZh: '神代龙炉觉醒：命中 +3、伤害 +5、削韧 +16、暴击率 +8%、火抗 +35%，攻击迸发 2d6 太古龙炎！'
  })
});

const MONSTER_CORE_LOOKUP_MAP = (() => {
  const map = new Map();
  for (const core of Object.values(ISEKAI_MONSTER_CORES_8_TIERS)) {
    map.set(core.id, core);
    map.set(core.coreRank, core);
    map.set(core.coreRank.toLowerCase(), core);
    for (const alias of core.aliasIds) {
      map.set(alias, core);
      map.set(String(alias).toLowerCase(), core);
    }
  }
  return map;
})();

export function resolveIsekaiMonsterCoreSpec(coreIdOrObj) {
  if (!coreIdOrObj) return null;
  if (typeof coreIdOrObj === 'string') {
    return MONSTER_CORE_LOOKUP_MAP.get(coreIdOrObj) || MONSTER_CORE_LOOKUP_MAP.get(coreIdOrObj.trim().toLowerCase()) || null;
  }
  if (typeof coreIdOrObj === 'object') {
    const byId =
      MONSTER_CORE_LOOKUP_MAP.get(coreIdOrObj.id) ||
      MONSTER_CORE_LOOKUP_MAP.get(coreIdOrObj.coreId) ||
      MONSTER_CORE_LOOKUP_MAP.get(coreIdOrObj.coreRank);
    if (byId) return byId;
  }
  return null;
}

export const ISEKAI_MONSTER_QUENCH_MATERIALS_CATALOG = Object.freeze({
  adamantite_wok_plate: Object.freeze({
    id: 'adamantite_wok_plate',
    nameZh: '矮人秘传精金锅底板',
    unitGoldCost: 65,
    sourceZh: '矮人地热铁匠石屋百年养护精金原材'
  }),
  red_dragon_reverse_scale: Object.freeze({
    id: 'red_dragon_reverse_scale',
    nameZh: '深渊炎龙喉下逆鳞',
    unitGoldCost: 120,
    sourceZh: '迷宫深层太古炎龙讨伐剥离素材'
  }),
  azure_slime_gel_membrane: Object.freeze({
    id: 'azure_slime_gel_membrane',
    nameZh: '高纯苍蓝史莱姆凝缩胶膜',
    unitGoldCost: 26,
    sourceZh: '苍蓝史莱姆无损离心萃炼素材'
  }),
  living_armor_amber_sinew: Object.freeze({
    id: 'living_armor_amber_sinew',
    nameZh: '群生铠甲琥珀活体肌腱',
    unitGoldCost: 48,
    sourceZh: '活动铠甲甲缝剥离软体群生虫束'
  }),
  cockatrice_mercury_gizzard: Object.freeze({
    id: 'cockatrice_mercury_gizzard',
    nameZh: '鸡蛇兽水银镜砂囊石',
    unitGoldCost: 58,
    sourceZh: '鸡蛇兽胃囊高反射矿化砂晶'
  }),
  dullahan_nether_spine: Object.freeze({
    id: 'dullahan_nether_spine',
    nameZh: '杜拉汉幽青冥火脊骨',
    unitGoldCost: 92,
    sourceZh: '无头骑士杜拉汉战利遗骸'
  }),
  mimic_hermit_carapace: Object.freeze({
    id: 'mimic_hermit_carapace',
    nameZh: '大宝箱怪赤红巨螯甲壳',
    unitGoldCost: 64,
    sourceZh: '拟态宝箱怪硬化几丁质前螯'
  }),
  barometz_emerald_vine: Object.freeze({
    id: 'barometz_emerald_vine',
    nameZh: '植物羊巴罗梅茨翠藤棘条',
    unitGoldCost: 54,
    sourceZh: '迷宫果园巴罗梅茨共生主藤'
  }),
  mandrake_soothing_bell_root: Object.freeze({
    id: 'mandrake_soothing_bell_root',
    nameZh: '曼德拉草安魂吸音球根',
    unitGoldCost: 50,
    sourceZh: '安全拔除的成熟曼德拉草主根'
  }),
  orichalcum_star_ingot: Object.freeze({
    id: 'orichalcum_star_ingot',
    nameZh: '神代山铜星铁精锭',
    unitGoldCost: 110,
    sourceZh: '黄金乡古熔炉与星陨矿脉共冶神铁'
  })
});

/**
 * V18 Full 16 Legendary 4-Piece Set Resonance Registry (12 V17 Faction Sets + 4 R3-01 Isekai Sets):
 * Supports Tier-3 Bedrock Inscription +1 Virtual Set Piece (3 Armor/Relic pieces + 1 Weapon = 4pc Awakening!)
 */
export const LEGENDARY_4PC_SETS_V18_16 = Object.freeze({
  set_morningstar_royal_paladin: Object.freeze({ id: 'set_morningstar_royal_paladin', nameZh: '晨辉圣冠皇家禁卫套', twoPieceBonus: { acBonus: 2, saveBonus: 1 }, fourPieceBonus: { attackBonus: 2, maxHpBonus: 16, poiseDamageBonus: 10, onHitDice: '1d8 Radiant' } }),
  set_ironthorn_frostgate_legion: Object.freeze({ id: 'set_ironthorn_frostgate_legion', nameZh: '铁荆霜关破阵军团套', twoPieceBonus: { damageBonus: 2, poiseDamageBonus: 8 }, fourPieceBonus: { acBonus: 2, maxHpBonus: 15, damageBonus: 3, onHitDice: '1d6 Cold' } }),
  set_silvermoon_bladesinger: Object.freeze({ id: 'set_silvermoon_bladesinger', nameZh: '白桦银月咏剑游侠套', twoPieceBonus: { attackBonus: 2, moveSpeedBonus: 1.5 }, fourPieceBonus: { acBonus: 2, spellDcBonus: 1, critChanceBonusPct: 8, onHitDice: '1d6 Force' } }),
  set_mistfen_venom_apothecary: Object.freeze({ id: 'set_mistfen_venom_apothecary', nameZh: '草泽百草炼金毒师套', twoPieceBonus: { spellDcBonus: 1, damageBonus: 2 }, fourPieceBonus: { spellDcBonus: 1, lifeStealOnHit: 3, onHitDice: '1d6 Acid' } }),
  set_cindercrown_abyss_inquisitor: Object.freeze({ id: 'set_cindercrown_abyss_inquisitor', nameZh: '烬冠裂渊猎魔审判套', twoPieceBonus: { attackBonus: 2 }, fourPieceBonus: { damageBonus: 4, poiseDamageBonus: 14, critChanceBonusPct: 8, onHitDice: '1d8 Radiant' } }),
  set_ironvein_redanvil_plate: Object.freeze({ id: 'set_ironvein_redanvil_plate', nameZh: '铁脉赤砧符文重铠', twoPieceBonus: { acBonus: 2, poiseDamageBonus: 10 }, fourPieceBonus: { maxHpBonus: 18, saveBonus: 1, damageBonus: 3 } }),
  set_caravanserai_wayfarer_escort: Object.freeze({ id: 'set_caravanserai_wayfarer_escort', nameZh: '自由驿盟万里通镖套', twoPieceBonus: { acBonus: 1, moveSpeedBonus: 2.0 }, fourPieceBonus: { attackBonus: 2, damageBonus: 3, poiseDamageBonus: 12 } }),
  set_chile_skywolf_nomad: Object.freeze({ id: 'set_chile_skywolf_nomad', nameZh: '敕勒苍狼游牧猎套', twoPieceBonus: { attackBonus: 2, moveSpeedBonus: 1.5 }, fourPieceBonus: { critChanceBonusPct: 10, damageBonus: 4 } }),
  set_mithril_clockwork_artificer: Object.freeze({ id: 'set_mithril_clockwork_artificer', nameZh: '青纹银发条机巧师套', twoPieceBonus: { attackBonus: 2, initiativeBonus: 2 }, fourPieceBonus: { damageBonus: 4, acBonus: 1, onHitDice: '1d6 Lightning' } }),
  set_ancient_oak_symbiosis: Object.freeze({ id: 'set_ancient_oak_symbiosis', nameZh: '古橡翡翠共生灵套', twoPieceBonus: { maxHpBonus: 12, saveBonus: 1 }, fourPieceBonus: { spellDcBonus: 2, acBonus: 1, regenPerTurn: 4 } }),
  set_cloudpeak_astral_ascetic: Object.freeze({ id: 'set_cloudpeak_astral_ascetic', nameZh: '云顶星穹苦修禅衣', twoPieceBonus: { saveBonus: 2, moveSpeedBonus: 1.5 }, fourPieceBonus: { spellDcBonus: 2, spellAttackBonus: 2, acBonus: 1 } }),
  set_greyhaven_stormwake_corsair: Object.freeze({ id: 'set_greyhaven_stormwake_corsair', nameZh: '灰港远洋私掠猎潮套', twoPieceBonus: { initiativeBonus: 3, attackBonus: 2 }, fourPieceBonus: { damageBonus: 4, critChanceBonusPct: 8, onHitDice: '1d6 Lightning' } }),
  // 4 New V18 R3-01 Legendary 4-Piece Sets
  set_golden_country_gourmet: Object.freeze({
    id: 'set_golden_country_gourmet',
    aliases: Object.freeze(['set_golden_kingdom_gourmet_god', 'set_delicious_gourmet_god', 'golden_kingdom_gourmet']),
    nameZh: '黄金乡食神套',
    twoPieceBonus: Object.freeze({ maxHpBonus: 14, mealBuffPotencyPct: 25, fireResistancePct: 20 }),
    fourPieceBonus: Object.freeze({ attackBonus: 2, damageBonus: 4, mealBuffPotencyPct: 50, monsterIngredientYieldPct: 35, regenOnWellFed: 5 })
  }),
  set_otherworlder_stargazer: Object.freeze({
    id: 'set_otherworlder_stargazer',
    aliases: Object.freeze(['set_isekai_astrolabe_stargazer', 'set_otherworld_stargazer', 'set_astrolabe_stargazer', 'isekai_stargazer']),
    nameZh: '异界观星者套',
    twoPieceBonus: Object.freeze({ initiativeBonus: 3, spellDcBonus: 1, critChanceBonusPct: 5 }),
    fourPieceBonus: Object.freeze({ attackBonus: 2, spellDcBonus: 2, critChanceBonusPct: 10, onHitDice: '1d8 Force' })
  }),
  set_orichalcum_guild_grandmaster: Object.freeze({
    id: 'set_orichalcum_guild_grandmaster',
    aliases: Object.freeze(['set_orichalcum_grandmaster_forge', 'set_orichalcum_master', 'set_orichalcum_grandmaster', 'orichalcum_grandmaster']),
    nameZh: '山铜宗师套',
    twoPieceBonus: Object.freeze({ acBonus: 2, poiseDamageBonus: 12 }),
    fourPieceBonus: Object.freeze({ attackBonus: 3, damageBonus: 5, poiseDamageBonus: 18, monsterCoreSocketAmplifyPct: 25 })
  }),
  set_dullahan_twilight_oath: Object.freeze({
    id: 'set_dullahan_twilight_oath',
    aliases: Object.freeze(['set_nightwatch_covenant_vigil', 'set_nightwatch_oath', 'set_sunken_bell_inquisitor', 'set_sunkenbell_vigil_inquisitor', 'nightwatch_covenant']),
    nameZh: '守夜誓约套',
    twoPieceBonus: Object.freeze({ acBonus: 1, saveBonus: 2, necroticResistancePct: 30 }),
    fourPieceBonus: Object.freeze({ attackBonus: 2, damageBonus: 4, spellDcBonus: 1, undyingVigilTempHp: 18, onHitDice: '1d8 Necrotic' })
  })
});

export function resolveLegendarySetDefinitionV18(setId) {
  if (!setId) return null;
  if (LEGENDARY_4PC_SETS_V18_16[setId]) return LEGENDARY_4PC_SETS_V18_16[setId];
  const norm = String(setId).trim().toLowerCase();
  for (const def of Object.values(LEGENDARY_4PC_SETS_V18_16)) {
    if (def.id.toLowerCase() === norm) return def;
    if (Array.isArray(def.aliases) && def.aliases.some((a) => a.toLowerCase() === norm)) return def;
  }
  return null;
}

function defineIsekaiSignatureWeaponV18(spec) {
  const baseBp = defineBlueprint({
    ...spec,
    rarity: spec.rarity || 'legendary',
    visualSculptSpec: {
      sculptId: spec.id,
      familyId: spec.familyId,
      buildType: spec.buildType,
      handSlot: spec.handSlot || (spec.slot === 'offHand' ? 'left' : 'right'),
      combatStyle: spec.combatStyle || (spec.slot === 'offHand' ? 'shield_melee' : spec.twoHanded ? 'heavy_twohand' : 'shield_melee'),
      primaryMetalHex: spec.visualSculptSpec.primaryMetalHex,
      secondaryHex: spec.visualSculptSpec.secondaryHex,
      trimHex: spec.visualSculptSpec.trimHex,
      gripHex: spec.visualSculptSpec.gripHex ?? 0x4a2f1d,
      glowHex: spec.visualSculptSpec.glowHex ?? 0
    }
  });

  return Object.freeze({
    ...baseBp,
    isIsekaiSignatureWeaponV18: true,
    isekaiOriginTag: spec.isekaiOriginTag || 'dungeon_meshi_and_isekai',
    defaultResonantSetId: spec.defaultResonantSetId,
    recommendedCoreId: spec.recommendedCoreId,
    fireResistancePct: Number(spec.fireResistancePct ?? 0),
    petrifyImmune: Boolean(spec.petrifyImmune),
    sonicScreamImmune: Boolean(spec.sonicScreamImmune),
    doublesAsCampCookingWok: Boolean(spec.doublesAsCampCookingWok),
    monsterAnatomyDropBonusPct: Number(spec.monsterAnatomyDropBonusPct ?? 0),
    monsterCoreSlots: 1,
    isekaiForgeRecipe: Object.freeze({
      goldCost: Number(spec.recipe.goldCost),
      requiredCoreId: spec.recommendedCoreId,
      monsterMaterials: Object.freeze({ ...(spec.monsterMaterials || {}) }),
      smithingMaterials: Object.freeze({ ...spec.recipe.materials })
    }),
    passiveSkill: Object.freeze({
      id: spec.passiveSkill.id,
      nameZh: spec.passiveSkill.nameZh,
      enName: spec.passiveSkill.enName,
      triggerZh: spec.passiveSkill.triggerZh,
      effectSummaryZh: spec.passiveSkill.effectSummaryZh,
      modifiers: Object.freeze({ ...(spec.passiveSkill.modifiers || {}) })
    })
  });
}

export const ISEKAI_SIGNATURE_WEAPONS_V18 = Object.freeze([
  // 1) 森西的秘传精金大铁锅盾
  defineIsekaiSignatureWeaponV18({
    id: 'senshi_adamantite_wok_shield',
    familyId: 'shields',
    buildType: 'heavy',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    nameZh: `${resolveTerm('npc.fran_maret')}传世玄铁炒锅盾`,
    enName: "Fran Maret's Heirloom Blackiron Wok-Shield",
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    shortSummaryZh: '乌黑油润精金弧底大炒锅，铆钉双耳木包铁柄，挡龙息兼烹百味',
    coreBadgesZh: ['火抗 +35%', '精金锅盾', '野炊神锅'],
    structuralDescZh: '以矮人古法千锤百炼并以魔物油脂常年养锅的乌黑弧底精金大炒锅，锅沿铆接精钢双耳与胡桃木包铁隔热长柄。',
    tacticalSummaryZh: '副手提供 AC +3 与 +35% 火焰抗性硬抗炎龙吐息；卸下即可直接作为顶级魔物料理铁锅使料理增益 +35%。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 24,
    acBonus: 3,
    fireResistancePct: 35,
    doublesAsCampCookingWok: true,
    defaultResonantSetId: 'set_golden_country_gourmet',
    recommendedCoreId: 'monster_core_sss_flame_dragon_heart',
    monsterMaterials: { adamantite_wok_plate: 2, red_dragon_reverse_scale: 1 },
    recipe: { goldCost: 260, materials: { iron_ingot: 3, mithral_ingot: 2, seasoned_ash: 1 } },
    passiveSkill: {
      id: 'passive_senshi_adamantite_wok',
      nameZh: '秘传百味养锅术',
      enName: 'Seasoned Adamantite Culinary Bulwark',
      triggerZh: '常驻格挡与营地野炊双态触发',
      effectSummaryZh: '火焰伤害减免 +35%，格挡龙息不损耐久；营地烹饪魔物食材时饱腹与全属性料理增益额外提升 +35%。',
      modifiers: { fireResistancePct: 35, campCookingBuffBonusPct: 35, acBonus: 3 }
    },
    weaponArt: {
      id: 'ws_senshi_flaming_wok_slam',
      name: '颠勺回火震盾击',
      enName: 'Wok-Toss Dragonbreath Deflection',
      oilIconKey: 'shield_bash',
      vfxKind: 'earth_shatter',
      costType: 'bonus_action',
      damage: '2d8 钝击 + 1d6 热油火焰',
      description: '猛振滚烫精金锅底弹开面前强敌并泼洒炽热锅气，造成高额削韧并在本回合对全队张开抗火壁垒。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x22262e,
      secondaryHex: 0x353c47,
      trimHex: 0xc28e46,
      gripHex: 0x5c3a21,
      glowHex: 0xf97316
    }
  }),

  // 2) 矮人青纹银庖丁宽刃厨刀
  defineIsekaiSignatureWeaponV18({
    id: 'senshi_mithril_chef_cleaver',
    familyId: 'longswords',
    buildType: 'agile',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    critRangeMin: 18,
    nameZh: '矮人青纹银庖丁宽刃厨刀',
    enName: 'Dwarven Veinsilver Damascus Chef Cleaver',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '银蓝水波纹厚背青纹银料理刀，顺筋解骨瞬破魔物弱点',
    coreBadgesZh: ['庖丁解剖', '扩暴 18-20', '珍稀食材 +40%'],
    structuralDescZh: '折叠百炼青纹银与冷铁锻出银蓝流水波纹的厚背宽刃主厨刀，刀头设挂锅圆孔，胡桃木柄嵌三枚黄铜铆钉。',
    tacticalSummaryZh: '灵巧单手料理神刃，暴击阈值扩大至 18-20，攻击魔物自动触发庖丁弱点解剖并大幅提高完好食材剥离率。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 1.5,
    basePoiseBreak: 18,
    monsterAnatomyDropBonusPct: 40,
    defaultResonantSetId: 'set_golden_country_gourmet',
    recommendedCoreId: 'monster_core_a_mimic_spatial_heart',
    monsterMaterials: { adamantite_wok_plate: 1, living_armor_amber_sinew: 1 },
    recipe: { goldCost: 230, materials: { mithral_ingot: 3, iron_ingot: 2 } },
    passiveSkill: {
      id: 'passive_dwarven_butcher_anatomy',
      nameZh: '庖丁魔物弱点解剖',
      enName: 'Gourmet Monster Anatomy Dissection',
      triggerZh: '命中魔物、野兽、龙类与植物系单位时自动触发',
      effectSummaryZh: '顺着魔物甲壳与肌理缝隙落刀，对非人魔物伤害 +25%，暴击范围扩至 18-20，战后完好食材与魔核掉落率 +40%。',
      modifiers: { vsMonsterDamageBonusPct: 25, critRangeMin: 18, monsterIngredientDropPct: 40 }
    },
    weaponArt: {
      id: 'ws_mithril_cleaver_fillet_flash',
      name: '顺筋剔骨三连斩',
      enName: 'Veinsilver Fillet Weakpoint Triple-Cut',
      oilIconKey: 'melee_slash',
      vfxKind: 'iaido_flash',
      costType: 'action',
      damage: '3d8+敏捷',
      description: '沿着魔物关节筋膜疾切三刀，无视目标天然甲壳减伤并令其护甲 AC -2。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xdbeafe,
      secondaryHex: 0x64748b,
      trimHex: 0xc28e46,
      gripHex: 0x5c3820,
      glowHex: 0x60a5fa
    }
  }),

  // 3) 封印勇者圣剑·晓光
  defineIsekaiSignatureWeaponV18({
    id: 'holy_sword_dawnlight_excalibur',
    familyId: 'longswords',
    buildType: 'runic',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    nameZh: '封印勇者圣剑·晓光',
    enName: 'Sealed Hero Holy Sword: Dawnlight',
    oilIconKey: 'divine_smite',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '十字金翼护手嵌苍蓝星核，圣纹双刃破除深渊暗霭',
    coreBadgesZh: ['破晓圣印', '光耀星核', '亡灵克星'],
    structuralDescZh: '自圣殿封印石台拔出的古誓约佩剑，十字鎏金展翼护手中央嵌有一颗澄澈苍蓝星核，双刃青纹银剑脊流淌微光圣纹。',
    tacticalSummaryZh: '斩击附带 1d8 光耀星辉，法术豁免 DC +1，对亡灵与恶魔灾厄削韧提升 35% 并庇护周身盟友。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 1.6,
    basePoiseBreak: 21,
    elementalBonus: { dice: '1d8', typeZh: '光耀', damageType: 'Radiant', typeId: 'radiant' },
    defaultResonantSetId: 'set_morningstar_royal_paladin',
    recommendedCoreId: 'monster_core_sss_flame_dragon_heart',
    monsterMaterials: { orichalcum_star_ingot: 2 },
    recipe: { goldCost: 320, materials: { mithral_ingot: 3, aether_crystal: 2, hostile_boss_trophy: 1 } },
    passiveSkill: {
      id: 'passive_dawnlight_seal_awakening',
      nameZh: '破晓勇者圣印共鸣',
      enName: 'Dawnlight Heroic Seal Aura',
      triggerZh: '拔剑作战常驻光环',
      effectSummaryZh: '每次命中迸发 1d8 光耀圣芒，对暗域亡灵与深渊首领削韧 +35%，并令 6m 内友军全豁免检定 +1。',
      modifiers: { allyAuraSaveBonus: 1, undeadPoiseMultiplier: 1.35, spellSaveDcBonus: 1 }
    },
    weaponArt: {
      id: 'ws_dawnlight_excalibur_ray',
      name: '晓光星穹破邪斩',
      enName: 'Dawnlight Astral Excalibur Slash',
      oilIconKey: 'divine_smite',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d10 挥砍 + 2d8 光耀',
      range: '圣光剑罡 8m',
      rangeMeters: 8.0,
      description: '解除第一道勇者圣印挥出 8m 璀璨苍金剑罡，涤荡直线暗域死瘴并重创邪祟架势。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xf1f5f9,
      secondaryHex: 0x3b82f6,
      trimHex: 0xeab308,
      gripHex: 0x1e3a8a,
      glowHex: 0x38bdf8
    }
  }),

  // 4) 托比亚斯凹面水银反射圆盾
  defineIsekaiSignatureWeaponV18({
    id: 'tobias_concave_silver_mirror_buckler',
    familyId: 'shields',
    buildType: 'runic',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    nameZh: '托比亚斯凹面水银反射圆盾',
    enName: 'Tobias Concave Mercury-Mirror Buckler',
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    shortSummaryZh: '水银镜面内凹聚焦反光圆盾，橡叶铜缘专克石化射线',
    coreBadgesZh: ['石化免疫', '射线反制', '水银镜盾'],
    structuralDescZh: '采用青纹银水银齐聚抛光工艺锻出的内凹聚焦镜面圆盾，古青铜包边细腻錾刻一圈交叠橡叶浮雕。',
    tacticalSummaryZh: '副手提供 AC +2，彻底免疫鸡蛇兽与蛇发女妖石化凝视，格挡射线时可聚焦反射致盲与石化束流。',
    baseDamageDice: '1d6',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 19,
    acBonus: 2,
    petrifyImmune: true,
    defaultResonantSetId: 'set_orichalcum_guild_grandmaster',
    recommendedCoreId: 'monster_core_b_cockatrice_petrify_gem',
    monsterMaterials: { cockatrice_mercury_gizzard: 2 },
    recipe: { goldCost: 245, materials: { mithral_ingot: 3, aether_crystal: 1 } },
    passiveSkill: {
      id: 'passive_tobias_mercury_gaze_reflect',
      nameZh: '凹面水银折光反制',
      enName: 'Concave Mercury Gaze-Reversal',
      triggerZh: '遭受石化凝视、魔眼射线或光束法术时自动触发',
      effectSummaryZh: '100% 免疫石化与强光致盲；受到鸡蛇兽或魔眼射线攻击时将光束聚焦反射回施术者使其陷入石化僵直。',
      modifiers: { petrifyImmune: true, reflectGazeRayPct: 100, acBonus: 2 }
    },
    weaponArt: {
      id: 'ws_tobias_mirror_flash_parry',
      name: '水银聚光炫目反',
      enName: 'Concave Mirror Solar-Flare Parry',
      oilIconKey: 'shield_bash',
      vfxKind: 'arcane_blade_wave',
      costType: 'bonus_action',
      damage: '2d6 光耀折光',
      range: '折光锥 5m',
      rangeMeters: 5.0,
      description: '举起凹面镜盾折射强光灼刺前方 5m 扇形魔物双目，令其攻击检定陷入劣势并暴露破势弱点。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x94a3b8,
      trimHex: 0xa68246,
      gripHex: 0x4a3525,
      glowHex: 0xe0f2fe
    }
  }),

  // 5) 深渊炎龙逆鳞熔炉巨剑
  defineIsekaiSignatureWeaponV18({
    id: 'red_dragon_reverse_scale_greatsword',
    familyId: 'greatswords_nodachi',
    buildType: 'heavy',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    nameZh: '深渊炎龙逆鳞熔炉巨剑',
    enName: 'Abyssal Red-Dragon Reverse-Scale Furnace Greatsword',
    oilIconKey: 'flame_cleave',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '赤红层叠龙鳞剑脊嵌暗金熔脉，一剑焚岳轰塌龙威',
    coreBadgesZh: ['炎龙逆鳞', '熔核裂甲', '禁绝再生'],
    structuralDescZh: '将太古炎龙喉下赤红逆鳞层叠铆入黑曜精钢剑脊，剑芯贯通滚烫暗金熔岩脉络，龙角熔炉护手吞吐硫磺热浪。',
    tacticalSummaryZh: '2d8 重型挥砍附加 1d10 龙炎爆燃，x1.65 削韧倍率并震裂目标护甲 AC -2，彻底焚断巨魔再生。',
    baseDamageDice: '2d8',
    damageType: '挥砍',
    rangeMeters: 2.2,
    basePoiseBreak: 28,
    elementalBonus: { dice: '1d10', typeZh: '火焰', damageType: 'Fire', typeId: 'fire' },
    defaultResonantSetId: 'set_orichalcum_guild_grandmaster',
    recommendedCoreId: 'monster_core_sss_flame_dragon_heart',
    monsterMaterials: { red_dragon_reverse_scale: 2, orichalcum_star_ingot: 1 },
    recipe: { goldCost: 350, materials: { iron_ingot: 4, mithral_ingot: 2, hostile_boss_trophy: 1 } },
    passiveSkill: {
      id: 'passive_dragon_reverse_scale_furnace',
      nameZh: '炎龙逆鳞熔炉过载',
      enName: 'Reverse-Scale Dragonheart Overdrive',
      triggerZh: '命中燃烧目标或施放重击时触发',
      effectSummaryZh: '攻击彻底封绝目标生命再生；命中处于灼烧状态的敌人时额外追加 +6 熔火破甲伤害与 +10 架势削韧。',
      modifiers: { bonusDamageVsBurning: 6, bonusPoiseVsBurning: 10, disableTargetRegen: true }
    },
    weaponArt: {
      id: 'ws_reverse_scale_calamity_cleave',
      name: '逆鳞焚天熔炉斩',
      enName: 'Reverse-Scale Dragonfurnace Calamity',
      oilIconKey: 'flame_cleave',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '3d8 挥砍 + 2d8 龙炎',
      range: '熔岩火浪 5.5m',
      rangeMeters: 5.5,
      description: '引爆剑脊炎龙逆鳞全部热能劈出 5.5m 暗金火浪，轰塌前方群敌架势并留下灼热熔岩裂隙。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x363a42,
      secondaryHex: 0x991b1b,
      trimHex: 0xd97706,
      gripHex: 0x3b1d16,
      glowHex: 0xf97316
    }
  }),

  // 6) 悬浮苍蓝史莱姆魔核法杖
  defineIsekaiSignatureWeaponV18({
    id: 'slime_core_alchemical_staff',
    familyId: 'staves',
    buildType: 'runic',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    attackMode: 'spell',
    nameZh: '悬浮苍蓝史莱姆魔核法杖',
    enName: 'Levitating Azure-Slime Octahedron Core Staff',
    oilIconKey: 'spell_magic_missile',
    svgIconKey: 'icon_eldritch',
    shortSummaryZh: '盘曲古藤杖首托举苍蓝果冻胶质，内悬自转发光八面体魔核',
    coreBadgesZh: ['果冻缓冲', '法术 DC +2', '自转水魔核'],
    structuralDescZh: '千年魔导曲木藤杖顶端弯成螺旋木笼，笼内悬浮一团澄澈苍蓝史莱姆浓缩果冻，果冻核心缓缓自转着发光八面体魔核。',
    tacticalSummaryZh: '远程 18m 导魔攻击，法术豁免 DC +2，施法时史莱姆胶体自动转化以太余波为弹性临时护盾。',
    baseDamageDice: '1d10',
    damageType: '酸蚀/奥术',
    rangeMeters: 18.0,
    basePoiseBreak: 17,
    spellSaveDcBonus: 2,
    elementalBonus: { dice: '1d6', typeZh: '寒水酸蚀', damageType: 'Acid', typeId: 'acid' },
    defaultResonantSetId: 'set_ancient_oak_symbiosis',
    recommendedCoreId: 'monster_core_f_cracked_slime_shard',
    monsterMaterials: { azure_slime_gel_membrane: 3 },
    recipe: { goldCost: 225, materials: { seasoned_ash: 3, aether_crystal: 2 } },
    passiveSkill: {
      id: 'passive_slime_jelly_mana_cushion',
      nameZh: '史莱姆胶质魔力缓冲',
      enName: 'Slime-Gelatin Elastic Mana Buffer',
      triggerZh: '每次施放法术或战技后自动触发',
      effectSummaryZh: '法术豁免 DC 额外提升至 +2；每次施法由果冻胶膜回流凝结 8 点弹性护盾，并减免 25% 钝击跌落伤害。',
      modifiers: { spellSaveDcBonus: 2, tempHpOnCast: 8, bludgeoningMitigationPct: 25 }
    },
    weaponArt: {
      id: 'ws_slime_prism_hydro_burst',
      name: '苍蓝胶核棱镜弹',
      enName: 'Azure Slime-Core Prism Ricochet',
      oilIconKey: 'spell_magic_missile',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '3d8 酸蚀水爆',
      range: '远程弹射 18m',
      rangeMeters: 18.0,
      description: '激发八面体魔核射出高弹苍蓝水胶法球，在至多三名敌人之间弹跳爆裂并施加黏滞减速。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x38bdf8,
      secondaryHex: 0x0284c7,
      trimHex: 0x5c8a4d,
      gripHex: 0x5c3d24,
      glowHex: 0x7dd3fc
    }
  }),

  // 7) 群生铠甲琥珀节肢战戟
  defineIsekaiSignatureWeaponV18({
    id: 'living_armor_mollusk_halberd',
    familyId: 'polearms',
    buildType: 'heavy',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    nameZh: '群生铠甲琥珀节肢战戟',
    enName: 'Colonial Living-Armor Amber-Sinew Halberd',
    oilIconKey: 'winged_jump',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '哥特黑钢节肢戟刃交织发光琥珀软体肌腱，瞬缩弹刺破重甲',
    coreBadgesZh: ['3.5m 伸缩戟', '琥珀肌腱', '穿缝裂甲'],
    structuralDescZh: '以迷宫活动铠甲的哥特黑钢甲片分段锻造戟首，钢片铰接处保留经炼金固化的发光琥珀色群生软体肌腱束。',
    tacticalSummaryZh: '拥有 3.5m 超远伸缩触及与 x1.65 削韧倍率，挥击时琥珀肌腱猛然收缩加速，专凿重甲关节死角。',
    baseDamageDice: '1d12',
    damageType: '挥砍',
    rangeMeters: 3.5,
    basePoiseBreak: 26,
    elementalBonus: { dice: '1d6', typeZh: '力场肌震', damageType: 'Force', typeId: 'force' },
    defaultResonantSetId: 'set_orichalcum_guild_grandmaster',
    recommendedCoreId: 'monster_core_c_living_armor_soulstone',
    monsterMaterials: { living_armor_amber_sinew: 3 },
    recipe: { goldCost: 265, materials: { iron_ingot: 3, mithral_ingot: 2, seasoned_ash: 1 } },
    passiveSkill: {
      id: 'passive_living_armor_colonial_reflex',
      nameZh: '群生琥珀拟态瞬缩',
      enName: 'Colonial Mollusk Reflex Contraction',
      triggerZh: '长柄近战挥击及借机迎击时触发',
      effectSummaryZh: '触及范围扩展至 3.5m；命中板甲或构装体时无视 2 点护甲 AC，并在敌军踏入触及圈时自动获一次借机迎刺优势。',
      modifiers: { reachMeters: 3.5, armorPenetrationAc: 2, sentinelOpportunityAdvantage: true }
    },
    weaponArt: {
      id: 'ws_living_armor_sinew_snap',
      name: '琥珀节肢裂甲鞭戟',
      enName: 'Amber-Sinew Articulated Whip-Cleave',
      oilIconKey: 'winged_jump',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '2d12+力量',
      range: '伸缩横扫 3.8m',
      rangeMeters: 3.8,
      description: '催动戟首琥珀肌腱瞬间伸展弹射横扫，轰碎前方扇形敌军架势并令目标 AC -2。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x2c3038,
      secondaryHex: 0x525866,
      trimHex: 0xd97706,
      gripHex: 0x3b2a1e,
      glowHex: 0xf59e0b
    }
  }),

  // 8) 无头骑士杜拉汉·守夜冥焰魔剑
  defineIsekaiSignatureWeaponV18({
    id: 'dullahan_twilight_spine_blade',
    familyId: 'longswords',
    buildType: 'serrated',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    nameZh: '无头骑士杜拉汉·守夜冥焰魔剑',
    enName: 'Dullahan Twilight Vigil Netherfire Spine-Blade',
    oilIconKey: 'flame_cleave',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '黑铁白百合护手配节状脊刃，幽青守夜冥火冷冽燃魂',
    coreBadgesZh: ['白百合护手', '幽青冥火', '守夜汲魂'],
    structuralDescZh: '沉渊黑铁剑格精雕两朵素白墓园百合，剑身呈冷冽暗钢椎骨节状排布，双侧刃口跳动着不灭幽青守夜冥火。',
    tacticalSummaryZh: '单手 1d10 挥砍附加 1d8 幽青冥焰，对破势目标 +50% 处决伤害，夜间与迷宫底层作战命中与吸血大增。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 1.65,
    basePoiseBreak: 20,
    elementalBonus: { dice: '1d8', typeZh: '黯蚀冥火', damageType: 'Necrotic', typeId: 'necrotic' },
    woundEffect: { statusId: 'netherfire_chill', labelZh: '冥火冻魂裂伤', dotDice: '1d6', turns: 3 },
    defaultResonantSetId: 'set_dullahan_twilight_oath',
    recommendedCoreId: 'monster_core_s_dullahan_nether_core',
    monsterMaterials: { dullahan_nether_spine: 2 },
    recipe: { goldCost: 310, materials: { iron_ingot: 3, mithral_ingot: 2, crimson_fang: 2 } },
    passiveSkill: {
      id: 'passive_dullahan_lily_vigil',
      nameZh: '白百合守夜魂炉',
      enName: 'White-Lily Nightwatch Soul-Siphon',
      triggerZh: '地下迷宫或夜晚战斗常驻，处决敌人额外触发',
      effectSummaryZh: '在地下迷宫与夜间获得命中 +2、黯蚀抗性 +30%；对破势或倒地敌人完成处决时吸收冥火恢复 1d8+2 生命。',
      modifiers: { nightAndDungeonAttackBonus: 2, necroticResistancePct: 30, healOnKillOrBreak: 6 }
    },
    weaponArt: {
      id: 'ws_dullahan_phantom_cavalry_slash',
      name: '冥骑守夜断魂斩',
      enName: 'Dullahan Phantom Nightwatch Sever',
      oilIconKey: 'flame_cleave',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d10 挥砍 + 2d8 黯蚀冥火',
      range: '冥影突斩 4.5m',
      rangeMeters: 4.5,
      description: '裹挟幽青冥火踏影突进 4.5m 横剑斩首，施加冻魂禁疗，对 BREAK! 破势目标额外爆发 +50% 处决伤害。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x333842,
      secondaryHex: 0xf1f5f9,
      trimHex: 0x64748b,
      gripHex: 0x1e242b,
      glowHex: 0x2dd4bf
    }
  }),

  // 9) 异界观星者·十九石齿轮刺剑
  defineIsekaiSignatureWeaponV18({
    id: 'hoshino_astrolabe_rapier',
    familyId: 'rapiers',
    buildType: 'agile',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    critRangeMin: 18,
    nameZh: '观星者十九石齿轮刺剑',
    enName: 'Stargazer 19-Jewel Astrolabe Rapier',
    oilIconKey: 'sprint_dash',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '黄铜星盘与十九枚宝石轴承齿轮花篮护手，细长星钢瞬刺命门',
    coreBadgesZh: ['十九石擒纵', '星盘护手', '扩暴先攻'],
    structuralDescZh: '古星盘钟表技艺与星象学结晶，黄铜浑天仪双环与十九石红蓝宝石擒纵齿轮交织成镂空篮式护手，剑身细长如寒星光针。',
    tacticalSummaryZh: '灵巧穿刺神兵，移速 +1.5m、先攻 +3、18-20 暴击，每次闪避招架驱动齿轮蓄能，下一剑迸发星轨力场。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 1.65,
    basePoiseBreak: 17,
    spellSaveDcBonus: 1,
    elementalBonus: { dice: '1d6', typeZh: '星轨力场', damageType: 'Force', typeId: 'force' },
    defaultResonantSetId: 'set_otherworlder_stargazer',
    recommendedCoreId: 'monster_core_a_mimic_spatial_heart',
    monsterMaterials: { orichalcum_star_ingot: 2 },
    recipe: { goldCost: 285, materials: { mithral_ingot: 3, aether_crystal: 2 } },
    passiveSkill: {
      id: 'passive_hoshino_19jewel_escapement',
      nameZh: '十九石星轨擒纵机芯',
      enName: 'Nineteen-Jewel Astrolabe Escapement',
      triggerZh: '开战先攻检定与闪避/暴击时触发',
      effectSummaryZh: '先攻检定 +3，暴击范围扩大至 18-20；成功闪避攻击或打出暴击时校准星轨，令下一次攻击必中且附 1d8 力场穿刺。',
      modifiers: { initiativeBonus: 3, critRangeMin: 18, bonusForceOnRiposte: '1d8' }
    },
    weaponArt: {
      id: 'ws_hoshino_celestial_transit_flurry',
      name: '星盘凌日六连刺',
      enName: 'Astrolabe Celestial Transit Six-Thrust',
      oilIconKey: 'sprint_dash',
      vfxKind: 'iaido_flash',
      costType: 'action',
      damage: '3d8+敏捷 + 1d8 力场',
      range: '折跃突刺 4.5m',
      rangeMeters: 4.5,
      description: '拨转护手星盘齿轮锁定目标六处命门穴位，疾步掠出六道寒星残影并在收剑时后撤脱战。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xe2e8f0,
      secondaryHex: 0x9a7230,
      trimHex: 0xd4a64a,
      gripHex: 0x263147,
      glowHex: 0x38bdf8
    }
  }),

  // 10) 宝箱怪巨螯破甲重弩
  defineIsekaiSignatureWeaponV18({
    id: 'mimic_chitin_heavy_crossbow',
    familyId: 'crossbows',
    buildType: 'heavy',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    attackMode: 'ranged',
    nameZh: '宝箱怪巨螯破甲重弩',
    enName: 'Golden-Mimic Hermit-Claw Siege Crossbow',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    shortSummaryZh: '橡木铁箍宝箱纹弩身配赤红寄居蟹巨螯弓臂，重矢咬碎重铠',
    coreBadgesZh: ['巨螯破甲', '宝箱寻宝 +30%', '远程裂盾'],
    structuralDescZh: '保留老橡木铁箍宝箱伪装纹理的厚重弩托，前端对称嫁接大宝箱怪赤红带齿寄居蟹几丁质巨螯作高弹弓臂，金锁扣即扳机。',
    tacticalSummaryZh: '24m 重型破甲直瞄弩，2d8 穿刺配 x1.65 削韧倍率与命中破甲 AC -2，探索迷宫宝箱金币与珍品率 +30%。',
    baseDamageDice: '2d8',
    damageType: '穿刺',
    rangeMeters: 24.0,
    basePoiseBreak: 25,
    defaultResonantSetId: 'set_mithril_clockwork_artificer',
    recommendedCoreId: 'monster_core_a_mimic_spatial_heart',
    monsterMaterials: { mimic_hermit_carapace: 2 },
    recipe: { goldCost: 275, materials: { seasoned_ash: 3, iron_ingot: 3, mithral_ingot: 1 } },
    passiveSkill: {
      id: 'passive_mimic_claw_treasure_bite',
      nameZh: '拟态巨螯破甲与贪婪嗅觉',
      enName: 'Mimic Pincer Armor-Crunch & Hoard Sense',
      triggerZh: '远程命中与开启迷宫宝箱时触发',
      effectSummaryZh: '弩矢命中震裂甲壳使目标 AC -2；自动识破 12m 内拟态宝箱怪伏击，且开启宝箱战利品金币额外 +30%。',
      modifiers: { onHitTargetAcPenalty: -2, detectMimicRadiusM: 12, chestGoldBonusPct: 30 }
    },
    weaponArt: {
      id: 'ws_mimic_guillotine_claw_bolt',
      name: '巨螯合拢碎甲重矢',
      enName: 'Mimic Pincer Snap Siege-Bolt',
      oilIconKey: 'ranged_bow',
      vfxKind: 'sunder_shockwave',
      costType: 'action',
      damage: '3d8+敏捷或力量',
      range: '远程贯甲 24m',
      rangeMeters: 24.0,
      description: '两只赤红蟹螯弓臂轰然内夹弹射旋转锯齿重矢，洞穿重盾防线并将目标钉入原地定身 1 回合。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x9e3428,
      secondaryHex: 0x5c3a21,
      trimHex: 0xd97706,
      gripHex: 0x3b2415,
      glowHex: 0xc084fc
    }
  }),

  // 11) 植物羊巴罗梅茨翠藤棘刃
  defineIsekaiSignatureWeaponV18({
    id: 'barometz_vine_thorn_whip_blade',
    familyId: 'rapiers',
    buildType: 'serrated',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    nameZh: '植物羊巴罗梅茨翠藤棘刃',
    enName: 'Barometz Fleece-Hilt Emerald Vine-Thorn Whip-Blade',
    oilIconKey: 'spell_entangle',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '绵羊毛绒护柄嵌金果琥珀，活体翠藤串联七节蔷薇棘刃',
    coreBadgesZh: ['2.8m 藤鞭剑', '棘刺缠足', '果香回春'],
    structuralDescZh: '剑柄包裹温软蓬松的巴罗梅茨白羊毛绒并镶金果琥珀护手，剑身由柔韧活体翠藤串联七节精钢蔷薇棘刺刃片。',
    tacticalSummaryZh: '2.8m 中距灵巧鞭刃，挥抽挂持续棘刺流血与缠足减速，对破势目标 +50% 处决，短休散发果香疗愈同伴。',
    baseDamageDice: '1d8',
    damageType: '挥砍',
    rangeMeters: 2.8,
    basePoiseBreak: 17,
    woundEffect: { statusId: 'thorn_bleed', labelZh: '巴罗梅茨棘刺缠血', dotDice: '1d6', turns: 3 },
    defaultResonantSetId: 'set_golden_country_gourmet',
    recommendedCoreId: 'monster_core_e_spore_shroom_stone',
    monsterMaterials: { barometz_emerald_vine: 2 },
    recipe: { goldCost: 235, materials: { mithral_ingot: 2, seasoned_ash: 2, crimson_fang: 1 } },
    passiveSkill: {
      id: 'passive_barometz_fleece_and_nectar',
      nameZh: '植物羊甘果棘缚与绒暖',
      enName: 'Barometz Thorn-Snare & Orchard Aroma',
      triggerZh: '鞭刃命中与队伍短休野炊时触发',
      effectSummaryZh: '命中自动缠绕敌足使其移速降低 50%；短休时巴罗梅茨果香令全队额外恢复 6 点生命并解除疲劳。',
      modifiers: { onHitSlowPct: 50, partyShortRestHealBonus: 6 }
    },
    weaponArt: {
      id: 'ws_barometz_emerald_lash_reap',
      name: '翠藤卷棘抽蕊斩',
      enName: 'Barometz Emerald Vine-Lash Reap',
      oilIconKey: 'spell_entangle',
      vfxKind: 'crimson_whirlwind',
      costType: 'action',
      damage: '2d8+敏捷 挥砍',
      range: '鞭扫扇形 3.2m',
      rangeMeters: 3.2,
      description: '甩出七节翠藤棘刃扇形抽打 3.2m 内群敌，全员施加棘刺流血与定身缠绕，破势处决伤害 +50%。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xd4dce4,
      secondaryHex: 0x457342,
      trimHex: 0xd98a3c,
      gripHex: 0xeae3d2,
      glowHex: 0x4ade80
    }
  }),

  // 12) 静谧药师·安魂铜铃权杖
  defineIsekaiSignatureWeaponV18({
    id: 'mandrake_resonance_earmuff_mace',
    familyId: 'wands_censers',
    buildType: 'runic',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    sonicScreamImmune: true,
    nameZh: '静谧药师·安魂铜铃权杖',
    enName: 'Silent Apothecary Earmuff-Aegis & Soulbell Mace',
    oilIconKey: 'spell_sacred_flame',
    svgIconKey: 'icon_heal',
    shortSummaryZh: '隔音毛毡耳罩青铜护翼拱卫安魂古铜铃，免疫尖啸净除狂乱',
    coreBadgesZh: ['尖啸免疫', '沉默禁咒', '安魂清铃'],
    structuralDescZh: '药师白蜡短权杖顶端左右张开一对内衬厚羊毛毡的隔音耳罩式青铜护翼，拱心垂挂篆刻消音卢恩的古青铜安魂铃。',
    tacticalSummaryZh: '单手圣仪魔导权杖，法术豁免 DC +1，令全队免疫曼德拉草致死尖啸与音波震慑，叩铃可沉默敌方施法者。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.8,
    basePoiseBreak: 19,
    spellSaveDcBonus: 1,
    elementalBonus: { dice: '1d6', typeZh: '安魂雷鸣', damageType: 'Thunder', typeId: 'thunder' },
    defaultResonantSetId: 'set_dullahan_twilight_oath',
    recommendedCoreId: 'monster_core_e_spore_shroom_stone',
    monsterMaterials: { mandrake_soothing_bell_root: 2 },
    recipe: { goldCost: 240, materials: { mithral_ingot: 2, seasoned_ash: 2, aether_crystal: 1 } },
    passiveSkill: {
      id: 'passive_mandrake_earmuff_sanctuary',
      nameZh: '静谧耳罩隔音结界',
      enName: 'Acoustic Earmuff Mandrake-Scream Ward',
      triggerZh: '常驻结界与采集曼德拉草时自动生效',
      effectSummaryZh: '自身与 4.5m 内同伴 100% 免疫曼德拉草致死尖啸、音波耳鸣、恐惧与精神魅惑；采集曼德拉草必定无损大成功。',
      modifiers: { mandrakeScreamImmune: true, allyAuraRadiusM: 4.5, psychicAndThunderResistPct: 35 }
    },
    weaponArt: {
      id: 'ws_apothecary_hush_bell_tolling',
      name: '安魂止鸣镇咒杵',
      enName: 'Soulbell Hush-Resonance Tolling',
      oilIconKey: 'spell_sacred_flame',
      vfxKind: 'arcane_blade_wave',
      costType: 'action',
      damage: '2d8 钝击 + 1d8 雷鸣',
      range: '静谧音波 5m',
      rangeMeters: 5.0,
      save: '感知豁免',
      description: '振响安魂铜铃释放反相消音结界，沉默 5m 内敌方施法者 1 回合并净化友军恐惧或狂乱状态。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xb58d46,
      secondaryHex: 0x4b5563,
      trimHex: 0xd6cbb5,
      gripHex: 0x5c4028,
      glowHex: 0x6ee7b7
    }
  })
]);

export const ISEKAI_SIGNATURE_WEAPONS_BY_ID = Object.freeze(
  Object.fromEntries(ISEKAI_SIGNATURE_WEAPONS_V18.map((w) => [w.id, w]))
);

/* ============================================================================
 * V19 R2-08: 18 款写实冷兵器、远程猎具、盾牌与探险副手扩充（百兵谱 73 -> 91）
 * ========================================================================== */

function defineRealisticArmoryWeaponV19(spec) {
  const baseBp = defineBlueprint({
    ...spec,
    rarity: spec.rarity || 'common',
    visualSculptSpec: {
      sculptId: spec.id,
      familyId: spec.familyId,
      buildType: spec.buildType,
      handSlot: spec.handSlot || (spec.slot === 'offHand' ? 'left' : 'right'),
      combatStyle:
        spec.combatStyle ||
        (spec.slot === 'offHand'
          ? 'shield_melee'
          : spec.attackMode === 'ranged'
            ? 'archer'
            : spec.twoHanded
              ? 'heavy_twohand'
              : 'shield_melee'),
      primaryMetalHex: spec.visualSculptSpec.primaryMetalHex,
      secondaryHex: spec.visualSculptSpec.secondaryHex,
      trimHex: spec.visualSculptSpec.trimHex,
      gripHex: spec.visualSculptSpec.gripHex ?? 0x4a311e,
      glowHex: spec.visualSculptSpec.glowHex ?? 0
    }
  });

  return Object.freeze({
    ...baseBp,
    isV19PracticalArmoryWeapon: true,
    v19ArmoryGroup: spec.v19ArmoryGroup || 'melee_cold_steel',
    lightRadiusMeters: Number(spec.lightRadiusMeters ?? 0),
    doublesAsFishingRod: Boolean(spec.doublesAsFishingRod),
    throwableRangeMeters: Number(spec.throwableRangeMeters ?? 0),
    monsterCoreSlots: 1,
    defaultResonantSetId:
      spec.defaultResonantSetId ||
      (WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12_DEFAULT_SET_MAP[spec.familyId] || 'set_caravanserai_wayfarer_escort')
  });
}

const WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12_DEFAULT_SET_MAP = Object.freeze({
  longswords: 'set_morningstar_royal_paladin',
  greatswords_nodachi: 'set_ironthorn_frostgate_legion',
  rapiers: 'set_silvermoon_bladesinger',
  twin_daggers: 'set_mistfen_venom_apothecary',
  battleaxes_greataxes: 'set_cindercrown_abyss_inquisitor',
  warhammers_maces: 'set_ironvein_redanvil_plate',
  polearms: 'set_caravanserai_wayfarer_escort',
  bows: 'set_chile_skywolf_nomad',
  crossbows: 'set_mithril_clockwork_artificer',
  staves: 'set_ancient_oak_symbiosis',
  wands_censers: 'set_cloudpeak_astral_ascetic',
  shields: 'set_greyhaven_stormwake_corsair'
});

export const V19_REALISTIC_ARMORY_WEAPONS_18 = Object.freeze([
  // 1) 护手细刺剑 (Duelist Cup-Hilt Rapier)
  defineRealisticArmoryWeaponV19({
    id: 'duelist_rapier',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'rapiers',
    buildType: 'agile',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    nameZh: '护手细刺剑',
    enName: 'Cup-Hilt Duelist Rapier',
    oilIconKey: 'melee_thrust',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '镂空钢碗护指格与菱形细剑脊，专精甲缝精准突刺',
    coreBadgesZh: ['灵巧突刺', '护指钢杯', '先手迎击'],
    structuralDescZh: '高碳弹簧钢锻打的菱形截面细长刺刃，配镂空碗状护手杯与扫掠护指弓，兼顾手腕防护与出剑速度。',
    tacticalSummaryZh: '标准灵巧单手刺剑（1d8 穿刺），可取敏捷或力量较高值结算命中与伤害，适合游侠与决斗剑士。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 1.8,
    basePoiseBreak: 14,
    recipe: { goldCost: 32, materials: { iron_ingot: 2, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_duelist_lunge',
      name: '垫步穿喉刺',
      enName: 'Stop-Thrust Lunge',
      oilIconKey: 'melee_thrust',
      vfxKind: 'rapier_flurry',
      costType: 'action',
      damage: '1d8+4 穿刺',
      range: '突刺 2.2m',
      rangeMeters: 2.2,
      description: '垫步直刺目标护甲缝隙，本次攻击检定获得 +2 命中加值并在命中后无偿后撤 1.5m。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xdbe3ec,
      secondaryHex: 0x64748b,
      trimHex: 0xb8893a,
      gripHex: 0x2c241e,
      glowHex: 0
    }
  }),

  // 2) 水手新月弯刀 (Mariner Boarding Cutlass)
  defineRealisticArmoryWeaponV19({
    id: 'boarding_cutlass',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'longswords',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    nameZh: '水手新月弯刀',
    enName: 'Brass-Guard Boarding Cutlass',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '黄铜半篮护手配厚背微弧短弯刃，狭窄船舱挥砍不卡索具',
    coreBadgesZh: ['接舷海战', '灵巧挥砍', '断索利刃'],
    structuralDescZh: '防盐蚀黑油淬火的单刃微弧厚背弯刀，配防脱手黄铜半篮护手，专为摇晃甲板与船舱接舷战打造。',
    tacticalSummaryZh: '轻快灵巧的单手航海弯刀（1d6 挥砍），在船甲板与潮湿地表作战时不会因滑倒受劣势影响。',
    baseDamageDice: '1d6',
    damageType: '挥砍',
    rangeMeters: 1.6,
    basePoiseBreak: 15,
    recipe: { goldCost: 26, materials: { iron_ingot: 2, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_boarding_sweep',
      name: '斩缆接舷斩',
      enName: 'Rigging-Cleaver Sweep',
      oilIconKey: 'melee_slash',
      vfxKind: 'crescent_slash',
      costType: 'action',
      damage: '1d6+3 挥砍',
      range: '扇面 1.8m',
      rangeMeters: 1.8,
      description: '贴身横掠劈砍面前敌军并斩断缠绕索网，解除自身束缚或减速状态。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xc8d2dc,
      secondaryHex: 0x475569,
      trimHex: 0xc28e3a,
      gripHex: 0x3b2618,
      glowHex: 0
    }
  }),

  // 3) 重装长柄战戟 (Infantry Steel Halberd)
  defineRealisticArmoryWeaponV19({
    id: 'steel_halberd',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'polearms',
    buildType: 'heavy',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    nameZh: '重装长柄战戟',
    enName: 'Infantry Ash-Shaft Steel Halberd',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '新月宽斧刃、四棱顶枪尖与破甲背钩三合一的步兵制式长戟',
    coreBadgesZh: ['3.0m 触及', '钩拽下马', '列阵拒骑'],
    structuralDescZh: '两米白蜡木包铁长杆顶端铆合新月阔斧刃、四棱攒刺长尖与下弯钩骑背刺，可劈可刺亦可钩倒盾兵。',
    tacticalSummaryZh: '双手重型长柄兵器（1d10 挥砍，3.0m 触及），有效封锁窄巷与城门通道并对冲锋骑乘目标造成高削韧。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 3.0,
    basePoiseBreak: 22,
    recipe: { goldCost: 48, materials: { iron_ingot: 3, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_v19_halberd_hook_chop',
      name: '钩盾断阵劈',
      enName: 'Shield-Hook Halberd Cleave',
      oilIconKey: 'melee_slash',
      vfxKind: 'heavy_cleave',
      costType: 'action',
      damage: '1d10+4 挥砍',
      range: '长柄 3.0m',
      rangeMeters: 3.0,
      description: '以戟背铁钩扯开敌方盾牌再顺势重劈，令目标本回合持盾 AC 加值失效。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x9aa6b5,
      secondaryHex: 0x3f4854,
      trimHex: 0x8b6938,
      gripHex: 0x593d25,
      glowHex: 0
    }
  }),

  // 4) 铁刺链枷 (Spiked Iron Flail)
  defineRealisticArmoryWeaponV19({
    id: 'spiked_flail',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'warhammers_maces',
    buildType: 'heavy',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    nameZh: '铁刺链枷',
    enName: 'Three-Link Spiked Iron Flail',
    oilIconKey: 'melee_blunt',
    svgIconKey: 'icon_anvil',
    shortSummaryZh: '橡木包铁握柄连三环锻铁短链与棱刺铁锤球，绕盾重砸肩背',
    coreBadgesZh: ['绕盾打击', '重钝破韧', '单手链锤'],
    structuralDescZh: '结实橡木短柄顶端设旋转铁环，经三节粗锻铁链悬挂一颗焊有八枚短锥刺的生铁重球。',
    tacticalSummaryZh: '单手重钝器（1d8 钝击），软链摆击可越过盾牌上缘，攻击持盾敌人时忽略其 1 点盾牌 AC 加值。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 1.8,
    basePoiseBreak: 21,
    recipe: { goldCost: 36, materials: { iron_ingot: 3, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_v19_flail_over_shield',
      name: '越盾甩锤击',
      enName: 'Over-Guard Chain Smash',
      oilIconKey: 'melee_blunt',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '1d8+4 钝击',
      range: '摆锤 1.8m',
      rangeMeters: 1.8,
      description: '借离心力甩动刺球绕过盾缘猛砸敌方锁骨，无视目标盾牌格挡并追加高额架势削韧。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x6b7482,
      secondaryHex: 0x2d333d,
      trimHex: 0x8c6836,
      gripHex: 0x4a311d,
      glowHex: 0
    }
  }),

  // 5) 双刃伐木战斧 (Woodsman Double-Bit Broadaxe)
  defineRealisticArmoryWeaponV19({
    id: 'woodsman_broadaxe',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'battleaxes_greataxes',
    buildType: 'heavy',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    nameZh: '双刃伐木战斧',
    enName: 'Woodsman Double-Bit Broadaxe',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_anvil',
    shortSummaryZh: '对称双面宽弧冷铁斧刃配胡桃木长柄，劈木破栅一斧两断',
    coreBadgesZh: ['双手重劈', '破木拆障', '林场实用'],
    structuralDescZh: '北境林场与边塞工兵通用的对称双面宽弧大斧，一面开薄刃斩肉劈枝，一面开厚钝刃破门碎木。',
    tacticalSummaryZh: '扎实可靠的双手重斧（1d10 挥砍），对木盾、路障、树精与藤蔓类目标造成额外破障削韧。',
    baseDamageDice: '1d10',
    damageType: '挥砍',
    rangeMeters: 2.0,
    basePoiseBreak: 23,
    recipe: { goldCost: 34, materials: { iron_ingot: 3, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_v19_broadaxe_timber_split',
      name: '裂木断栅斩',
      enName: 'Timber-Splitter Heavy Hew',
      oilIconKey: 'melee_slash',
      vfxKind: 'heavy_cleave',
      costType: 'action',
      damage: '1d10+4 挥砍',
      range: '重劈 2.0m',
      rangeMeters: 2.0,
      description: '双手抡圆双刃宽斧全力劈落，对持木盾或木质掩体后方的目标造成高额破防杀伤。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x8893a2,
      secondaryHex: 0x3b424d,
      trimHex: 0x7d5c32,
      gripHex: 0x5c3b22,
      glowHex: 0
    }
  }),

  // 6) 破甲鹤嘴锤 (Armor-Piercing Bec de Corbin)
  defineRealisticArmoryWeaponV19({
    id: 'bec_de_corbin',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'polearms',
    buildType: 'heavy',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    onHitTargetAcPenalty: -1,
    nameZh: '破甲鹤嘴锤',
    enName: 'Armor-Piercing Bec de Corbin',
    oilIconKey: 'melee_blunt',
    svgIconKey: 'icon_anvil',
    shortSummaryZh: '下弯淬硬精钢鹤嘴尖喙配四爪碎甲锤面，专克全身板甲与构装体',
    coreBadgesZh: ['板甲克星', '凿甲 AC-1', '2.8m 长锤'],
    structuralDescZh: '铁箍白蜡长杆顶端前伸一枚厚实下弯的淬火鹤嘴钢喙，后侧配四齿方锤头与短菱顶刺，专为撬穿重铠钢板设计。',
    tacticalSummaryZh: '双手破甲长柄锤（1d10 穿刺，2.8m 触及），命中重甲或甲壳单位时凿穿板甲令目标 AC -1。',
    baseDamageDice: '1d10',
    damageType: '穿刺',
    rangeMeters: 2.8,
    basePoiseBreak: 24,
    recipe: { goldCost: 52, materials: { iron_ingot: 3, seasoned_ash: 2, mithral_ingot: 1 } },
    weaponArt: {
      id: 'ws_v19_corbin_plate_puncture',
      name: '鹤喙穿铠凿',
      enName: 'Crow-Beak Plate Puncture',
      oilIconKey: 'melee_blunt',
      vfxKind: 'earth_shatter',
      costType: 'action',
      damage: '1d10+4 穿刺',
      range: '凿击 2.8m',
      rangeMeters: 2.8,
      description: '将全身重量压于鹤嘴钢喙猛凿重甲胸板，令目标护甲 AC -2 持续 2 回合。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x7d8897,
      secondaryHex: 0x2f3640,
      trimHex: 0x9e7738,
      gripHex: 0x4d3420,
      glowHex: 0
    }
  }),

  // 7) 猎人分叉野猪矛 (Boar-Stopper Winged Hunting Spear)
  defineRealisticArmoryWeaponV19({
    id: 'boar_hunting_spear',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'polearms',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    nameZh: '猎人分叉野猪矛',
    enName: 'Winged Boar-Hunting Spear',
    oilIconKey: 'melee_thrust',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '柳叶宽血槽矛头下设横向止冲双翼叉耳，架地可止狂兽扑击',
    coreBadgesZh: ['止冲横翼', '猎兽长矛', '迎击架矛'],
    structuralDescZh: '缠绕防滑粗麻绳的坚韧梣木猎矛，宽阔柳叶钢矛头根部锻有两道横向分叉护翼，防止中矛猛兽顺杆前扑伤人。',
    tacticalSummaryZh: '实用双手猎矛（1d8 穿刺，2.6m 触及），迎击冲锋野兽与魔物时获得稳定架势与额外削韧。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 2.6,
    basePoiseBreak: 17,
    recipe: { goldCost: 24, materials: { iron_ingot: 2, seasoned_ash: 2 } },
    weaponArt: {
      id: 'ws_v19_boar_spear_brace',
      name: '架矛止冲刺',
      enName: 'Winged-Lug Charge Brace',
      oilIconKey: 'melee_thrust',
      vfxKind: 'spear_impale',
      costType: 'action',
      damage: '1d8+3 穿刺',
      range: '迎刺 2.6m',
      rangeMeters: 2.6,
      description: '沉腰抵足挺出分叉猎矛，命中大型野兽或冲锋敌人时打断其突进并推阻于矛翼之外。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xb8c4d0,
      secondaryHex: 0x4b5563,
      trimHex: 0x856236,
      gripHex: 0x63452b,
      glowHex: 0
    }
  }),

  // 8) 短柄投掷手斧 (Balanced Throwing Hatchet)
  defineRealisticArmoryWeaponV19({
    id: 'throwing_hatchet',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'battleaxes_greataxes',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    throwableRangeMeters: 6.0,
    nameZh: '短柄投掷手斧',
    enName: 'Balanced Ash-Handle Throwing Hatchet',
    oilIconKey: 'melee_slash',
    svgIconKey: 'icon_anvil',
    shortSummaryZh: '重心前移的轻便白蜡木短柄手斧，近砍远掷皆宜的荒野随身利器',
    coreBadgesZh: ['6m 飞斧', '轻便单手', '营地劈柴'],
    structuralDescZh: '经旋转配重校准的前倾冷铁小斧头与微弯白蜡短柄，可单手贴身劈砍，亦可脱手旋掷打击中近距目标。',
    tacticalSummaryZh: '轻巧单手飞斧（1d6 挥砍，近战或 6.0m 投掷），兼顾近身肉搏、中距追击与野外削木开路。',
    baseDamageDice: '1d6',
    damageType: '挥砍',
    rangeMeters: 6.0,
    basePoiseBreak: 14,
    recipe: { goldCost: 14, materials: { iron_ingot: 1, seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_v19_spinning_hatchet_toss',
      name: '旋腕飞斧掷',
      enName: 'Spinning Hatchet Throw',
      oilIconKey: 'melee_slash',
      vfxKind: 'crescent_slash',
      costType: 'action',
      damage: '1d6+3 挥砍',
      range: '投掷 6.0m',
      rangeMeters: 6.0,
      description: '抖腕掷出高速旋转的短柄飞斧劈入 6.0m 内目标肩甲，令其移动速度降低 1.5m。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x9aa5b4,
      secondaryHex: 0x47505d,
      trimHex: 0x7c5a32,
      gripHex: 0x6b4b2e,
      glowHex: 0
    }
  }),

  // 9) 橡木齐眉棍 (Iron-Shod Oak Quarterstaff)
  defineRealisticArmoryWeaponV19({
    id: 'oak_quarterstaff',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'staves',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: true,
    attackMode: 'melee',
    nameZh: '橡木齐眉棍',
    enName: 'Iron-Shod Seasoned Oak Quarterstaff',
    oilIconKey: 'melee_blunt',
    svgIconKey: 'icon_anvil',
    shortSummaryZh: '桐油浸润陈年白橡木六尺长棍，首尾包铁铜箍，攻守圆转',
    coreBadgesZh: ['武僧行者', '首尾连击', '朴实耐用'],
    structuralDescZh: '取阴干三年的纹理致密老橡木车制而成，棍身以桐油反复盘润，中段缠防滑麻线，首尾套锻铁护箍。',
    tacticalSummaryZh: '朴实顺手的双手齐眉长棍（1d8 钝击，2.2m 触及），旅人、武僧与学徒皆宜的防身利器。',
    baseDamageDice: '1d8',
    damageType: '钝击',
    rangeMeters: 2.2,
    basePoiseBreak: 16,
    recipe: { goldCost: 10, materials: { seasoned_ash: 2, iron_ingot: 1 } },
    weaponArt: {
      id: 'ws_v19_quarterstaff_double_end',
      name: '连环拨草扫棍',
      enName: 'Double-End Quarterstaff Sweep',
      oilIconKey: 'melee_blunt',
      vfxKind: 'crescent_slash',
      costType: 'action',
      damage: '1d8+3 钝击',
      range: '扫棍 2.2m',
      rangeMeters: 2.2,
      description: '棍首点腕、棍尾扫踝连出两击，削减目标架势并使其下一次近战攻击检定承受 -1 减值。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x5b6470,
      secondaryHex: 0x755233,
      trimHex: 0x9c763c,
      gripHex: 0x5c3e24,
      glowHex: 0
    }
  }),

  // 10) 水手登船短剑 (Mariner Brass-Hilt Naval Dirk)
  defineRealisticArmoryWeaponV19({
    id: 'mariner_dirk',
    v19ArmoryGroup: 'melee_polearms_10',
    familyId: 'twin_daggers',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    nameZh: '水手登船短剑',
    enName: 'Mariner Brass-Hilt Naval Dirk',
    oilIconKey: 'melee_thrust',
    svgIconKey: 'icon_sword',
    shortSummaryZh: '鲨鱼皮防滑握柄配双血槽直刺短刃，攀桅割索与贴身防卫必备',
    coreBadgesZh: ['轻巧贴身', '海上防身', '迅捷反刺'],
    structuralDescZh: '水手与见习军官随身斜插腰带的窄直双刃短剑，裹粗粒鲛鱼皮防海水打滑，配小巧黄铜S形短护格。',
    tacticalSummaryZh: '极轻便的灵巧单手短剑（1d4 穿刺，暴击 19-20），主副手皆可顺畅挥刺且不占负重。',
    baseDamageDice: '1d4',
    damageType: '穿刺',
    rangeMeters: 1.5,
    basePoiseBreak: 11,
    critRangeMin: 19,
    recipe: { goldCost: 16, materials: { iron_ingot: 1, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_dirk_close_riposte',
      name: '贴身挑腕刺',
      enName: 'Close-Quarters Dirk Riposte',
      oilIconKey: 'melee_thrust',
      vfxKind: 'rapier_flurry',
      costType: 'bonus_action',
      damage: '1d4+3 穿刺',
      range: '贴身 1.5m',
      rangeMeters: 1.5,
      description: '借附赠动作迅速补刺近身敌人手腕破绽，轻巧利落不耗主动作。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xd1dae4,
      secondaryHex: 0x4b5563,
      trimHex: 0xc29240,
      gripHex: 0x262c34,
      glowHex: 0
    }
  }),

  // 11) 轻便单手手弩 (Compact One-Handed Pistol Crossbow)
  defineRealisticArmoryWeaponV19({
    id: 'hand_crossbow',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'crossbows',
    buildType: 'agile',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    attackMode: 'ranged',
    nameZh: '轻便单手手弩',
    enName: 'Compact Walnut-Stock Hand Crossbow',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    shortSummaryZh: '胡桃木单手弯柄配高弹钢短弩臂，单手举射腾出副手提灯或持盾',
    coreBadgesZh: ['12m 单手射', '主副百搭', '游荡快射'],
    structuralDescZh: '胡桃木雕琢的紧凑单手握把弩托，前端嵌淬火弹簧钢短弓臂与黄铜卡弦机括，单手即可稳定瞄准扣发。',
    tacticalSummaryZh: '单手轻便远程手弩（1d6 穿刺，12.0m 射程），允许另一只手同时装备防风提灯、火把或圆木盾。',
    baseDamageDice: '1d6',
    damageType: '穿刺',
    rangeMeters: 12.0,
    basePoiseBreak: 12,
    recipe: { goldCost: 45, materials: { iron_ingot: 2, seasoned_ash: 1, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_hand_crossbow_snap',
      name: '抬手速射矢',
      enName: 'Quick-Draw Snap Bolt',
      oilIconKey: 'ranged_bow',
      vfxKind: 'piercing_arrow',
      costType: 'action',
      damage: '1d6+3 穿刺',
      range: '速射 12.0m',
      rangeMeters: 12.0,
      description: '无需屏息架枪直接抬腕速射 12.0m 内目标，射击后本回合仍可自由移动不触发借机减速。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x8e99a8,
      secondaryHex: 0x3b424c,
      trimHex: 0xc4923e,
      gripHex: 0x593a22,
      glowHex: 0
    }
  }),

  // 12) 牧羊人皮革投石索 (Shepherd Braided-Leather Sling)
  defineRealisticArmoryWeaponV19({
    id: 'shepherd_sling',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'bows',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    attackMode: 'ranged',
    nameZh: '牧羊人皮革投石索',
    enName: 'Shepherd Braided-Hemp & Leather Sling',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    shortSummaryZh: '双股编织麻绳连油鞣牛皮兜囊，河滩鹅卵石即可化作破颅飞丸',
    coreBadgesZh: ['10m 飞石', '零重便携', '单手投索'],
    structuralDescZh: '高原牧羊人与少年猎手常备的双股精编麻绳索带，中段缝制菱形厚牛皮石兜，回旋甩出河卵石威力惊人。',
    tacticalSummaryZh: '单手轻便远程投石索（1d4 钝击，10.0m 射程），造价低廉且对骷髅类脆骨亡灵具备可靠钝击杀伤。',
    baseDamageDice: '1d4',
    damageType: '钝击',
    rangeMeters: 10.0,
    basePoiseBreak: 13,
    recipe: { goldCost: 8, materials: { cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_sling_brow_stone',
      name: '旋索飞石击额',
      enName: 'Whirling River-Stone Crack',
      oilIconKey: 'ranged_bow',
      vfxKind: 'piercing_arrow',
      costType: 'action',
      damage: '1d4+3 钝击',
      range: '飞石 10.0m',
      rangeMeters: 10.0,
      description: '高速回旋皮索甩出鹅卵重石直击敌方额角，命中时额外削减目标架势并干扰施法专注。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x8b929a,
      secondaryHex: 0x6e4e32,
      trimHex: 0xb08c5a,
      gripHex: 0x543a22,
      glowHex: 0
    }
  }),

  // 13) 加固紫衫复合猎弓 (Reinforced Yew Composite Hunting Bow)
  defineRealisticArmoryWeaponV19({
    id: 'yew_hunting_bow',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'bows',
    buildType: 'agile',
    rarity: 'uncommon',
    slot: 'mainHand',
    handSlot: 'left_bow',
    twoHanded: true,
    finesse: true,
    attackMode: 'ranged',
    nameZh: '加固紫衫复合猎弓',
    enName: 'Horn-Nocked Yew Composite Hunting Bow',
    oilIconKey: 'ranged_bow',
    svgIconKey: 'icon_bow',
    shortSummaryZh: '高山紫衫双色弓身贴牛角腹片与鹿筋背层，满弓稳健穿透厚皮',
    coreBadgesZh: ['20m 远射', '牛角弓梢', '山林巡猎'],
    structuralDescZh: '选用向阳高山老紫衫木顺着心材与边材天然纹理削制，内腹贴水牛角片、外背敷熟鹿筋并涂蜂蜡防潮。',
    tacticalSummaryZh: '均衡强韧的双手复合猎弓（1d8 穿刺，20.0m 射程），适合野外狩猎大型走兽与高地精准狙射。',
    baseDamageDice: '1d8',
    damageType: '穿刺',
    rangeMeters: 20.0,
    basePoiseBreak: 14,
    recipe: { goldCost: 42, materials: { seasoned_ash: 2, cured_hide: 2 } },
    weaponArt: {
      id: 'ws_v19_yew_heartseeker_shot',
      name: '满弦贯肋箭',
      enName: 'Full-Draw Heartseeker Arrow',
      oilIconKey: 'ranged_bow',
      vfxKind: 'piercing_arrow',
      costType: 'action',
      damage: '1d8+4 穿刺',
      range: '狙射 20.0m',
      rangeMeters: 20.0,
      description: '屏息拉满紫衫复合弓直射猎物肋间要害，忽略半身掩体带来的命中减值。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xc29352,
      secondaryHex: 0x7c4a27,
      trimHex: 0x3b322c,
      gripHex: 0x472d1b,
      glowHex: 0
    }
  }),

  // 14) 包铁圆木盾 (Iron-Rimmed Oak Buckler)
  defineRealisticArmoryWeaponV19({
    id: 'iron_rimmed_buckler',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'shields',
    buildType: 'agile',
    rarity: 'common',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    acBonus: 1,
    nameZh: '包铁圆木盾',
    enName: 'Iron-Rimmed Oak Targe Buckler',
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    shortSummaryZh: '双层交错白橡木板外箍锻铁铆圈与半球铁盾脐，轻便好卸力',
    coreBadgesZh: ['AC +1', '轻便格挡', '反手磕刃'],
    structuralDescZh: '以两层横竖交错的厚橡木板胶合防裂，边缘包一圈铆钉熟铁护箍，正中锻打凸起铁盾脐用以磕偏劈刺。',
    tacticalSummaryZh: '轻巧耐用的副手包铁圆木盾（AC +1），不拖累闪避身法，适合剑盾冒险者、水手与民兵。',
    baseDamageDice: '1d4',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 15,
    recipe: { goldCost: 18, materials: { seasoned_ash: 1, iron_ingot: 1 } },
    weaponArt: {
      id: 'ws_v19_buckler_deflect_knock',
      name: '圆盾磕刃撞',
      enName: 'Iron-Boss Blade Knock',
      oilIconKey: 'shield_bash',
      vfxKind: 'earth_shatter',
      costType: 'bonus_action',
      damage: '1d4+2 钝击',
      range: '顶撞 1.5m',
      rangeMeters: 1.5,
      description: '用中央铁盾脐猛磕近身敌军手腕，造成少量钝击并令其下一次攻击命中 -1。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x737d8c,
      secondaryHex: 0x734f2f,
      trimHex: 0x47505d,
      gripHex: 0x422b19,
      glowHex: 0
    }
  }),

  // 15) 重步兵塔盾 (Heavy Infantry Pavise Tower Shield)
  defineRealisticArmoryWeaponV19({
    id: 'pavise_tower_shield',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'shields',
    buildType: 'heavy',
    rarity: 'uncommon',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    acBonus: 2,
    moveSpeedBonusM: -0.5,
    nameZh: '重步兵塔盾',
    enName: 'Heavy Infantry Steel-Faced Pavise Tower Shield',
    oilIconKey: 'shield_bash',
    svgIconKey: 'icon_shield',
    shortSummaryZh: '半人高弧面木胎覆钢重型方塔盾，中脊凸棱可硬挡强弩齐射',
    coreBadgesZh: ['AC +2', '防箭掩体', '重装前卫'],
    structuralDescZh: '高逾四尺的微弧形木胎覆钢板重步兵大盾，中央纵贯一道加强钢脊，上沿留观察窄口，底缘带驻地铁尖。',
    tacticalSummaryZh: '坚不可摧的副手重步兵塔盾（AC +2），立盾推进时能为自身与身后同伴提供极佳的防远程掩护。',
    baseDamageDice: '1d6',
    damageType: '钝击',
    rangeMeters: 1.5,
    basePoiseBreak: 22,
    recipe: { goldCost: 58, materials: { iron_ingot: 3, seasoned_ash: 2, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_pavise_bulwark_plant',
      name: '驻盾拒矢墙',
      enName: 'Pavise Bulwark Plant',
      oilIconKey: 'shield_bash',
      vfxKind: 'earth_shatter',
      costType: 'bonus_action',
      damage: '1d6+3 钝击',
      range: '撞击 1.5m',
      rangeMeters: 1.5,
      description: '将塔盾底端铁尖顿入地面震退身前敌军，并在本回合获得针对远程射击的 +2 额外掩护 AC。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x646f7d,
      secondaryHex: 0x3b434f,
      trimHex: 0xa37c3b,
      gripHex: 0x452e1b,
      glowHex: 0
    }
  }),

  // 16) 防风提灯副手 (Brass Storm-Proof Oil Lantern Offhand)
  defineRealisticArmoryWeaponV19({
    id: 'storm_oil_lantern',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'wands_censers',
    buildType: 'runic',
    rarity: 'common',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    attackMode: 'melee',
    lightRadiusMeters: 12.0,
    nameZh: '防风提灯副手',
    enName: 'Brass Storm-Proof Oil Lantern',
    oilIconKey: 'spell_sacred_flame',
    svgIconKey: 'icon_fireball',
    shortSummaryZh: '四柱铁框护罩与黄铜储油底座防风提灯，暴风雨与深洞中恒亮不灭',
    coreBadgesZh: ['12m 恒亮照明', '防风防雨', '副手探险'],
    structuralDescZh: '密封黄铜储油底座配四根黑铁防撞护条与云母防风玻璃罩，暴雨海风与地下穿堂风中依然散发温暖黄光。',
    tacticalSummaryZh: '实用探险副手提灯（提供半径 12.0m 稳定照明，防暴风熄灭），紧急时可挥击灼烧近身魔物（1d4 钝击 + 1d4 火焰）。',
    baseDamageDice: '1d4',
    damageType: '钝击',
    elementalBonus: { dice: '1d4', typeZh: '火焰', damageType: 'Fire', typeId: 'fire' },
    rangeMeters: 1.5,
    basePoiseBreak: 10,
    recipe: { goldCost: 22, materials: { iron_ingot: 1, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_lantern_glare_sweep',
      name: '提灯驱暗晃目',
      enName: 'Storm-Lantern Blinding Flare',
      oilIconKey: 'spell_sacred_flame',
      vfxKind: 'flame_arc',
      costType: 'bonus_action',
      damage: '1d4 火焰',
      range: '强光 3.0m',
      rangeMeters: 3.0,
      description: '旋开提灯风门激起明亮暖焰照亮暗角潜伏者，破除 3.0m 内敌军隐匿并灼伤畏光魔物。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xc4923a,
      secondaryHex: 0x2f353f,
      trimHex: 0x9c722c,
      gripHex: 0x3a2819,
      glowHex: 0xffb347
    }
  }),

  // 17) 探险火把副手 (Pitch-Pine Expedition Torch Offhand)
  defineRealisticArmoryWeaponV19({
    id: 'pitch_pine_torch',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'wands_censers',
    buildType: 'agile',
    rarity: 'common',
    slot: 'offHand',
    handSlot: 'left',
    twoHanded: false,
    attackMode: 'melee',
    lightRadiusMeters: 9.0,
    nameZh: '探险火把副手',
    enName: 'Pitch-Soaked Pine Expedition Torch',
    oilIconKey: 'spell_fire_bolt',
    svgIconKey: 'icon_fireball',
    shortSummaryZh: '白蜡木柄顶端铁箍紧束浸满松脂沥青的粗麻头，照明驱兽兼引燃火油',
    coreBadgesZh: ['9m 火光照明', '驱狼畏火', '引燃火油'],
    structuralDescZh: '结实白蜡木短棒顶端以十字铁箍扎紧浸渍松脂与蜂蜡的厚麻布团，点燃后跃动明亮橘红火舌并噼啪爆出火星。',
    tacticalSummaryZh: '最经典的地下城探险副手火把（半径 9.0m 暖火照明），挥击附带 1d4 火焰伤害并可直接引爆油桶或驱散野狼蛛群。',
    baseDamageDice: '1d4',
    damageType: '钝击',
    elementalBonus: { dice: '1d4', typeZh: '火焰', damageType: 'Fire', typeId: 'fire' },
    rangeMeters: 1.5,
    basePoiseBreak: 11,
    recipe: { goldCost: 4, materials: { seasoned_ash: 1 } },
    weaponArt: {
      id: 'ws_v19_torch_brand_thrust',
      name: '火把燎面击',
      enName: 'Pitch-Torch Brand Jab',
      oilIconKey: 'spell_fire_bolt',
      vfxKind: 'flame_arc',
      costType: 'bonus_action',
      damage: '1d4+2 火焰',
      range: '挥燎 1.5m',
      rangeMeters: 1.5,
      description: '将燃烧的松脂火把猛捅向近身野兽或蛛网，点燃易燃地表并迫使畏火野兽退缩。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0x4b525c,
      secondaryHex: 0x3b281a,
      trimHex: 0x261b13,
      gripHex: 0x6b4c30,
      glowHex: 0xff7b24
    }
  }),

  // 18) 老渔夫精竹钓竿 (Old Angler Seasoned-Bamboo Fishing Rod)
  defineRealisticArmoryWeaponV19({
    id: 'bamboo_angler_rod',
    v19ArmoryGroup: 'ranged_shields_offhand_8',
    familyId: 'polearms',
    buildType: 'agile',
    rarity: 'common',
    slot: 'mainHand',
    handSlot: 'right',
    twoHanded: false,
    finesse: true,
    doublesAsFishingRod: true,
    nameZh: '老渔夫精竹钓竿',
    enName: 'Old Angler Brass-Reel Bamboo Fishing Rod',
    oilIconKey: 'melee_thrust',
    svgIconKey: 'icon_pack',
    shortSummaryZh: '火烤校直三年老青竹竿配黄铜手摇线轮与朱白浮漂，河海垂钓趁手家伙',
    coreBadgesZh: ['河海垂钓', '韧竹弹力', '黄铜线轮'],
    structuralDescZh: '精选三年陈山涧苦竹经炭火烘烤校直，节骨分明、竿梢柔韧，手把缠细麻绳并铆装一只顺滑的小巧黄铜绕线轮。',
    tacticalSummaryZh: '兼具生活垂钓与应急抽打的精竹长竿（1d4 钝击，3.5m 触及），装备后可在溪流、海岸与远洋船舷直接抛竿钓鱼。',
    baseDamageDice: '1d4',
    damageType: '钝击',
    rangeMeters: 3.5,
    basePoiseBreak: 9,
    recipe: { goldCost: 12, materials: { seasoned_ash: 1, cured_hide: 1 } },
    weaponArt: {
      id: 'ws_v19_angler_hook_snag',
      name: '甩竿巧钩物',
      enName: 'Angler Whip-Cast Snag',
      oilIconKey: 'melee_thrust',
      vfxKind: 'rapier_flurry',
      costType: 'action',
      damage: '1d4+2 钝击',
      range: '甩钩 4.0m',
      rangeMeters: 4.0,
      description: '抖腕甩出鱼钩抽打 4.0m 内目标手背或钩回散落小物件，兼具趣味与实用。'
    },
    visualSculptSpec: {
      primaryMetalHex: 0xc99842,
      secondaryHex: 0x7c8c4a,
      trimHex: 0xd9483b,
      gripHex: 0x4f3822,
      glowHex: 0
    }
  })
]);

export const V19_REALISTIC_ARMORY_BY_ID = Object.freeze(
  Object.fromEntries(V19_REALISTIC_ARMORY_WEAPONS_18.map((w) => [w.id, w]))
);

export const ALL_WEAPON_BLUEPRINTS_V18 = Object.freeze([
  ...ALL_44_WEAPON_BLUEPRINTS,
  ...ISEKAI_SIGNATURE_WEAPONS_V18
]);

export const ALL_WEAPON_BLUEPRINTS_V19 = Object.freeze([
  ...ALL_WEAPON_BLUEPRINTS_V18,
  ...V19_REALISTIC_ARMORY_WEAPONS_18
]);

export const WEAPON_BLUEPRINTS_BY_ID = Object.freeze({
  ...Object.fromEntries(ALL_44_WEAPON_BLUEPRINTS.map((bp) => [bp.id, bp])),
  ...ISEKAI_SIGNATURE_WEAPONS_BY_ID,
  ...V19_REALISTIC_ARMORY_BY_ID
});

const BUILTIN_V16_12_FALLBACK_SPECS = [
  ['wpn_v16_chile_horn_recurve_bow', 'bows', 'agile', '敕勒苍狼反曲复合角弓', 'Chile Steppe Wolf-Horn Composite Recurve Bow', 'legendary', 'mainHand', true, '1d10+2', '穿刺', 'ranged', 32, 18, 0, 420, { iron_ingot: 1, mithral_ingot: 2 }, 'ws_chile_skywolf_volley', '苍狼追风三连射', '3d8+敏捷', 'recurve_horn_bow'],
  ['wpn_v16_druid_livingwood_jade_staff', 'staves', 'runic', '古橡翡翠活木灵契长杖', 'Ancient-Oak Livingwood Emerald Pact Staff', 'legendary', 'mainHand', true, '1d8+2', '自然钝击', 'spell', 18, 16, 0, 440, { mithral_ingot: 2 }, 'ws_druid_emerald_rootbind', '万木春生缚灵阵', '2d8+感知', 'livingwood_jade_staff'],
  ['wpn_v16_astral_sixring_bronze_khakkhara', 'polearms', 'runic', '云顶镇魂六环青铜禅杖', 'Cloudpeak Six-Ring Astral Bronze Khakkhara', 'legendary', 'mainHand', true, '1d10+2', '钝击/圣音', 'melee', 2.6, 26, 0, 450, { iron_ingot: 2, mithral_ingot: 2 }, 'ws_astral_sixring_peal', '六环震岳涤魂杵', '3d8+力量', 'sixring_bronze_khakkhara'],
  ['wpn_v16_clockwork_mithril_gear_arbalest', 'crossbows', 'heavy', '发条青纹银双簧齿轮重弩', 'Clockwork Veinsilver Twin-Mainspring Gear Arbalest', 'legendary', 'mainHand', true, '2d6+2', '穿刺', 'ranged', 30, 28, 0, 480, { iron_ingot: 2, mithral_ingot: 3 }, 'ws_clockwork_siege_piercer', '擒纵满弦贯甲矢', '4d6+敏捷', 'clockwork_mithril_arbalest'],
  ['wpn_v16_mistfen_venom_blowpipe_dirk', 'twin_daggers', 'agile', '草泽大鲵淬毒吹箭双短刃', 'Mistfen Salamander-Venom Blowpipe & Fang-Dirk', 'epic', 'dualHands', true, '2d4+2', '穿刺/毒素', 'melee', 1.8, 14, 0, 390, { iron_ingot: 2, mithral_ingot: 1 }, 'ws_mistfen_dart_and_fang', '雾影吹针断脉刺', '3d6+敏捷', 'venom_blowpipe_dirk'],
  ['wpn_v16_league_caravan_goosequill_saber', 'longswords', 'agile', '自由驿盟百炼雁翎护镖刀', 'Caravanserai Folded-Steel Goosequill Escort Saber', 'epic', 'mainHand', false, '1d8+2', '挥砍', 'melee', 1.65, 19, 0, 380, { iron_ingot: 3, mithral_ingot: 1 }, 'ws_league_escort_counterdraw', '通镖拔刀破围斩', '2d10+力量或敏捷', 'goosequill_escort_saber'],
  ['wpn_v16_blacksail_brass_flintlock_rapier', 'rapiers', 'agile', '黑帆黄铜燧发刺剑铳', 'Blacksail Brass Flintlock Gun-Rapier', 'legendary', 'mainHand', false, '1d8+2', '穿刺/火药', 'melee', 4.5, 21, 0, 490, { iron_ingot: 2, mithral_ingot: 2 }, 'ws_blacksail_lunge_and_blast', '滑步穿心零距铳爆', '2d8穿刺+2d6火焰', 'brass_flintlock_rapier'],
  ['wpn_v16_sunken_executioner_guillotine_greataxe', 'battleaxes_greataxes', 'heavy', '沉钟断头处决冷铁巨钺', 'Sunken-Bell Guillotine Executioner Greataxe', 'legendary', 'mainHand', true, '1d12+3', '挥砍', 'melee', 2.1, 32, 0, 510, { iron_ingot: 4, mithral_ingot: 2 }, 'ws_sunken_guillotine_drop', '沉钟断罪斩首劈', '3d12+力量', 'guillotine_executioner_greataxe'],
  ['wpn_v16_cinder_magmacore_obsidian_greatsword', 'greatswords_nodachi', 'runic', '裂冠熔核黑曜重巨剑', 'Cindercrown Magma-Core Obsidian Greatsword', 'legendary', 'mainHand', true, '2d6+3', '挥砍/火焰', 'melee', 2.3, 30, 0, 540, { iron_ingot: 3, mithral_ingot: 3 }, 'ws_cinder_fissure_cleave', '烬冠裂渊熔火斩', '3d10+力量', 'magmacore_obsidian_greatsword'],
  ['wpn_v16_redfang_skullcrusher_iron_maul', 'warhammers_maces', 'heavy', '赤牙碎颅包铁狼首重锤', 'Redfang Skullcrusher Iron-Banded Wolf Maul', 'epic', 'mainHand', false, '2d6+2', '钝击', 'melee', 2.0, 36, 0, 460, { iron_ingot: 4, mithral_ingot: 1 }, 'ws_redfang_earthshatter_slam', '碎颅裂地破城砸', '3d10+力量', 'redfang_wolf_iron_maul'],
  ['wpn_v16_frostbone_tuskhorn_soulbell_censer', 'wands_censers', 'runic', '霜骸猛犸寒玉震魂链炉', 'Frostbone Mammoth-Ivory & Rime-Jade Flail Censer', 'legendary', 'mainHand', false, '1d8+3', '钝击/寒冷', 'melee', 3.2, 22, 0, 475, { iron_ingot: 2, mithral_ingot: 2 }, 'ws_frostbone_glacier_whirl', '极北冰斗霜环旋击', '3d8+感知或智力', 'mammoth_rime_flail_censer'],
  ['wpn_v16_quarry_runic_basalt_tower_aegis', 'shields', 'heavy', '古矮人符文玄武岩重装塔盾', 'Ancient Dwarven Runic-Basalt Tower Aegis', 'legendary', 'offHand', false, '1d8+2', '钝击', 'melee', 1.5, 27, 3, 465, { iron_ingot: 3, mithral_ingot: 2 }, 'ws_quarry_spring_shield_ram', '山岳发条震退盾击', '2d8+力量', 'runic_basalt_tower_shield']
];

const EXTERNAL_EXPANSION_BLUEPRINTS_MAP = new Map();
for (const [
  id, familyId, buildType, nameZh, enName, rarity, slot, twoHanded,
  baseDamageDice, damageType, attackMode, rangeMeters, basePoiseBreak, acBonus,
  goldCost, materials, artId, artName, artDmg, sculptId
] of BUILTIN_V16_12_FALLBACK_SPECS) {
  const fam = WEAPON_FAMILY_BY_ID[familyId] || WEAPON_FAMILIES_12[0];
  const arch = WEAPON_BUILD_ARCHETYPES[buildType] || WEAPON_BUILD_ARCHETYPES.agile;
  EXTERNAL_EXPANSION_BLUEPRINTS_MAP.set(id, Object.freeze({
    id,
    familyId,
    familyNameZh: fam.nameZh,
    buildType,
    buildTitleZh: arch.titleZh,
    buildShortZh: arch.shortLabelZh,
    buildBadgeColor: arch.badgeColorHex,
    nameZh,
    enName,
    rarity,
    slot,
    twoHanded,
    isV16LegendaryExpansion: true,
    oilIconKey: fam.oilIconKey,
    svgIconKey: fam.svgIconKey,
    shortSummaryZh: arch.shortSummaryZh,
    coreBadgesZh: arch.coreBadgesZh,
    structuralDescZh: `${nameZh}，由铁砧百炼合金精锻而成。`,
    tacticalSummaryZh: `${fam.nameZh}传世兵刃，严格遵循有界精度强化规范。`,
    baseDamageDice,
    damageType,
    attackMode,
    rangeMeters,
    basePoiseBreak,
    poiseBreakMultiplier: arch.poiseBreakMultiplier,
    finesse: arch.finesse,
    moveSpeedBonusM: arch.moveSpeedBonusM,
    critRangeMin: arch.critRangeMin,
    onHitTargetAcPenalty: arch.onHitTargetAcPenalty,
    spellSaveDcBonus: arch.spellSaveDcBonus,
    breakExecutionBonus: arch.breakExecutionBonus,
    acBonus,
    armorClassBonus: acBonus,
    recipe: Object.freeze({ goldCost, materials: Object.freeze({ ...materials }) }),
    weaponArt: Object.freeze({
      id: artId,
      name: artName,
      enName: artId,
      oilIconKey: fam.oilIconKey,
      icon: fam.svgIconKey,
      costType: 'action',
      damage: artDmg,
      damageType,
      rangeMeters,
      poiseBreak: Math.round(basePoiseBreak * 1.25),
      description: `施展${nameZh}专属战技【${artName}】。`
    }),
    visualSculptSpec: Object.freeze({
      sculptId,
      familyId,
      buildType,
      voxelSize: WEAPON_VOXEL_RESOLUTION_M,
      primaryMetalHex: 0x94a3b8,
      secondaryHex: 0x475569,
      trimHex: 0xd97706,
      gripHex: 0x3b2313,
      glowHex: 0
    })
  }));
}

export function listAllRegisteredWeaponBlueprintsV19() {
  const byId = new Map();
  for (const bp of ALL_WEAPON_BLUEPRINTS_V19) byId.set(bp.id, bp);
  for (const [id, bp] of EXTERNAL_EXPANSION_BLUEPRINTS_MAP.entries()) {
    byId.set(id, bp);
  }
  return [...byId.values()];
}

export function registerExternalWeaponBlueprints(blueprints = []) {
  if (!Array.isArray(blueprints)) return 0;
  let added = 0;
  for (const bp of blueprints) {
    if (bp && typeof bp === 'object' && bp.id) {
      EXTERNAL_EXPANSION_BLUEPRINTS_MAP.set(bp.id, bp);
      added++;
    }
  }
  return added;
}

export function resolveWeaponBlueprintById(weaponId) {
  if (!weaponId) return null;
  if (typeof weaponId === 'object') {
    const k = weaponId.blueprintId || weaponId.id || '';
    return (
      WEAPON_BLUEPRINTS_BY_ID[k] ||
      ISEKAI_SIGNATURE_WEAPONS_BY_ID?.[k] ||
      V19_REALISTIC_ARMORY_BY_ID?.[k] ||
      MOUNT_TACK_AND_BARDING_RECIPES?.[k] ||
      EXTERNAL_EXPANSION_BLUEPRINTS_MAP.get(k) ||
      weaponId
    );
  }
  return (
    WEAPON_BLUEPRINTS_BY_ID[weaponId] ||
    ISEKAI_SIGNATURE_WEAPONS_BY_ID?.[weaponId] ||
    V19_REALISTIC_ARMORY_BY_ID?.[weaponId] ||
    MOUNT_TACK_AND_BARDING_RECIPES?.[weaponId] ||
    EXTERNAL_EXPANSION_BLUEPRINTS_MAP.get(weaponId) ||
    null
  );
}

export const WEAPON_BLUEPRINTS_BY_FAMILY = Object.freeze(
  Object.fromEntries(
    WEAPON_FAMILIES_12.map((fam) => [
      fam.id,
      Object.freeze(
        [...ALL_44_WEAPON_BLUEPRINTS, ...V19_REALISTIC_ARMORY_WEAPONS_18].filter((bp) => bp.familyId === fam.id)
      )
    ])
  )
);

/* ============================================================================
 * 角色五版属性修正与战斗数值实时计算器 (D&D 5e + JRPG BREAK! Poise Math)
 * ========================================================================== */

function calcMod(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return 2;
  return Math.floor((n - 10) / 2);
}

function resolveCharacterAbilityScores(character = {}) {
  const raw =
    (character?.abilities && !Array.isArray(character.abilities) && typeof character.abilities === 'object'
      ? character.abilities
      : null) ||
    (character?.abilityScores && typeof character.abilityScores === 'object' ? character.abilityScores : null) ||
    { STR: 16, DEX: 14, CON: 14, INT: 12, WIS: 13, CHA: 11 };

  return {
    STR: Number(raw.STR ?? raw.str ?? 16),
    DEX: Number(raw.DEX ?? raw.dex ?? 14),
    CON: Number(raw.CON ?? raw.con ?? 14),
    INT: Number(raw.INT ?? raw.int ?? 12),
    WIS: Number(raw.WIS ?? raw.wis ?? 13),
    CHA: Number(raw.CHA ?? raw.cha ?? 11)
  };
}

function resolveProficiencyBonus(character = {}) {
  if (Number.isFinite(Number(character?.proficiencyBonus))) {
    return Number(character.proficiencyBonus);
  }
  const lv = Math.max(1, Number(character?.level ?? 3));
  return 2 + Math.floor((lv - 1) / 4);
}

/**
 * 计算角色装备指定主手/副手建造兵刃后的完整实战参数：
 * 命中加值、攻击检定骰、完整伤害骰公式、有效射程、实际架势削韧值、暴击范围、移速、护甲与专属战技。
 */
/* ============================================================================
 * V17 Wave-11: 12 系百兵三阶【母岩铭文淬炼与阵营套装共鸣】体系
 * (3-Tier Bedrock Inscription Tempering & 12-Faction Set Resonance)
 * ========================================================================== */

export const BEDROCK_INSCRIPTION_TIERS_3 = Object.freeze({
  1: Object.freeze({
    tier: 1,
    code: 'BEDROCK_ETCHING',
    nameZh: '一阶母岩刻铭',
    enName: 'Tier I: Bedrock Rune Etching',
    attackBonus: 1,
    damageBonus: 2,
    poiseBreakBonus: 4,
    critChanceBonusPct: 0,
    critRangeDelta: 0,
    acBonusForShield: 1,
    spellDcBonusForCaster: 0,
    activatesElementalRune: false,
    virtualSetPieceBonus: 0,
    goldCost: 45,
    materials: Object.freeze({ iron_ingot: 2, mithral_ingot: 1 }),
    summaryZh: '以矮人深脉刻刀凿入初阶母岩铭槽：命中 +1、伤害 +2、削韧 +4，并开启 12 大阵营传奇套装共鸣回路。'
  }),
  2: Object.freeze({
    tier: 2,
    code: 'BEDROCK_QUENCHING',
    nameZh: '二阶深脉淬火',
    enName: 'Tier II: Deepvein Astral Quenching',
    attackBonus: 2,
    damageBonus: 3,
    poiseBreakBonus: 8,
    critChanceBonusPct: 5,
    critRangeDelta: 0,
    acBonusForShield: 1,
    spellDcBonusForCaster: 1,
    activatesElementalRune: true,
    virtualSetPieceBonus: 0,
    goldCost: 95,
    materials: Object.freeze({ mithral_ingot: 2, aether_crystal: 1 }),
    summaryZh: '注入星界晶核二次母岩淬火：命中 +2、伤害 +3、削韧 +8、暴击率 +5%（法器法术 DC +1），唤醒本系专属 1d6 母岩元素附伤。'
  }),
  3: Object.freeze({
    tier: 3,
    code: 'BEDROCK_AWAKENING',
    nameZh: '三阶母岩觉醒共鸣',
    enName: 'Tier III: Sovereign Bedrock Resonance',
    attackBonus: 3,
    damageBonus: 5,
    poiseBreakBonus: 14,
    critChanceBonusPct: 8,
    critRangeDelta: -1,
    acBonusForShield: 2,
    spellDcBonusForCaster: 1,
    activatesElementalRune: true,
    virtualSetPieceBonus: 1,
    goldCost: 180,
    materials: Object.freeze({ mithral_ingot: 3, aether_crystal: 2, hostile_boss_trophy: 1 }),
    summaryZh: '以暗域首领战利徽核贯通母岩真名：命中 +3、伤害 +5、削韧 +14、暴击阈值扩大 1 点（+8% 暴击率），且在套装结算中额外提供 +1 虚拟套装件数（3+1 即可圆满激活 4 件套史诗共鸣）！'
  })
});

/* ============================================================================
 * V19 R2-08: D&D 5e 有界精度铁匠强化（+1~+3）、防膨胀数值封顶与实体铁砧邻近校验
 * ========================================================================== */

export const PHYSICAL_ANVIL_PROXIMITY_MAX_METERS = 4.5;

export const V19_ANTI_INFLATION_CAPS = Object.freeze({
  maxEnhancementPlus: 3,
  maxSingleSourceAttackBonus: 3,
  maxSingleSourceDamageBonus: 5,
  maxCombinedUpgradeAttackBonus: 5,
  maxCombinedUpgradeDamageBonus: 5,
  maxShieldAndCoreAcBonus: 5,
  maxWeaponSpellDcBonus: 3,
  maxCritChanceBonusPct: 15,
  maxPoiseBreakTotal: 64
});

export const BLACKSMITH_ENHANCEMENT_TIERS_V19 = Object.freeze({
  1: Object.freeze({
    plusLevel: 1,
    code: 'FINE_FORGED_PLUS_1',
    nameZh: '+1 精锻开锋',
    enName: '+1 Fine-Forged Edge',
    attackBonus: 1,
    damageBonus: 1,
    poiseBreakBonus: 2,
    goldCost: 35,
    materials: Object.freeze({ iron_ingot: 2 }),
    summaryZh: '铁砧反复折叠去杂开锋：命中 +1、基础伤害 +1、削韧 +2。'
  }),
  2: Object.freeze({
    plusLevel: 2,
    code: 'MASTERWORK_TEMPERED_PLUS_2',
    nameZh: '+2 大师淬钢',
    enName: '+2 Masterwork Oil-Tempered',
    attackBonus: 2,
    damageBonus: 2,
    poiseBreakBonus: 4,
    goldCost: 85,
    materials: Object.freeze({ iron_ingot: 2, mithral_ingot: 1 }),
    summaryZh: '青纹银渗碳油浴双淬：命中 +2、基础伤害 +2、削韧 +4。'
  }),
  3: Object.freeze({
    plusLevel: 3,
    code: 'HEIRLOOM_SOVEREIGN_PLUS_3',
    nameZh: '+3 传世百炼',
    enName: '+3 Heirloom Sovereign Forge',
    attackBonus: 3,
    damageBonus: 3,
    poiseBreakBonus: 6,
    goldCost: 165,
    materials: Object.freeze({ mithral_ingot: 2, aether_crystal: 1 }),
    summaryZh: '严格遵循五版有界精度的最高强化品阶：命中 +3、基础伤害 +3、削韧 +6。'
  })
});

/**
 * Validates whether the player / party stands beside a physical Blacksmith Anvil or Dwarven Forge
 * whenever `options.requiresPhysicalAnvilProximity === true` is enforced by world interaction rules.
 */
export function verifyPhysicalAnvilProximity(options = {}) {
  if (!options || options.requiresPhysicalAnvilProximity !== true) {
    return { ok: true, enforced: false, distanceM: 0 };
  }
  const maxDistM = Number(options.maxAnvilDistanceM ?? PHYSICAL_ANVIL_PROXIMITY_MAX_METERS);
  if (options.isAtPhysicalAnvil === true) {
    return { ok: true, enforced: true, distanceM: 0, maxDistanceM: maxDistM };
  }
  if (Number.isFinite(Number(options.anvilDistanceM))) {
    const dist = Math.max(0, Number(options.anvilDistanceM));
    if (dist <= maxDistM) {
      return { ok: true, enforced: true, distanceM: dist, maxDistanceM: maxDistM };
    }
    return {
      ok: false,
      enforced: true,
      reason: 'MUST_STAND_AT_PHYSICAL_ANVIL',
      distanceM: dist,
      maxDistanceM: maxDistM,
      errorZh: `距离铁匠铺实体铁砧过远（当前 ${dist.toFixed(1)}m，需在 ${maxDistM.toFixed(1)}m 内方可开炉锻造、强化或镶嵌魔核）`
    };
  }
  if (
    options.playerPosition &&
    options.anvilPosition &&
    Number.isFinite(Number(options.playerPosition.x)) &&
    Number.isFinite(Number(options.anvilPosition.x))
  ) {
    const dx = Number(options.playerPosition.x) - Number(options.anvilPosition.x);
    const dy = Number(options.playerPosition.y || 0) - Number(options.anvilPosition.y || 0);
    const dz = Number(options.playerPosition.z || 0) - Number(options.anvilPosition.z || 0);
    const dist = Math.hypot(dx, dy, dz);
    if (dist <= maxDistM) {
      return { ok: true, enforced: true, distanceM: dist, maxDistanceM: maxDistM };
    }
    return {
      ok: false,
      enforced: true,
      reason: 'MUST_STAND_AT_PHYSICAL_ANVIL',
      distanceM: dist,
      maxDistanceM: maxDistM,
      errorZh: `距离铁匠铺实体铁砧过远（当前 ${dist.toFixed(1)}m，需在 ${maxDistM.toFixed(1)}m 内方可开炉锻造、强化或镶嵌魔核）`
    };
  }
  return {
    ok: false,
    enforced: true,
    reason: 'MUST_STAND_AT_PHYSICAL_ANVIL',
    distanceM: Infinity,
    maxDistanceM: maxDistM,
    errorZh: `必须在城镇铁匠铺或矮人锻坊的实体铁砧旁（${maxDistM.toFixed(1)}m 内）方可进行锻造、强化或镶嵌魔核`
  };
}

/**
 * Enhances a weapon to +1 / +2 / +3 under D&D 5e bounded accuracy rules, enforcing physical anvil proximity when requested.
 */
export function enhanceWeaponAtPhysicalAnvil(weaponObj, targetPlusLevel = 1, options = {}) {
  const anvilCheck = verifyPhysicalAnvilProximity(options);
  if (!anvilCheck.ok) return anvilCheck;
  if (!weaponObj || typeof weaponObj !== 'object') {
    return { ok: false, reason: 'INVALID_WEAPON_OBJECT', errorZh: '无效的武器实例，无法在铁砧上强化' };
  }
  const clampedPlus = Math.max(1, Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, Math.round(Number(targetPlusLevel) || 1)));
  const tierSpec = BLACKSMITH_ENHANCEMENT_TIERS_V19[clampedPlus];
  const partyCtx = options.partyContext || options.externalData || null;
  const freeEnhance = Boolean(options.freeTrialEnhance ?? options.freeEnhance ?? !partyCtx);
  if (!freeEnhance && partyCtx && typeof partyCtx === 'object') {
    const curGold = Number(partyCtx.gold ?? tierSpec.goldCost);
    if (curGold < tierSpec.goldCost) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_GOLD',
        errorZh: `强化至【${tierSpec.nameZh}】需 ${tierSpec.goldCost} 金镑，当前持有 ${curGold} 金镑`
      };
    }
    if (typeof partyCtx.gold === 'number') {
      partyCtx.gold = Math.max(0, curGold - tierSpec.goldCost);
    }
  }
  weaponObj.enhanceLevel = clampedPlus;
  weaponObj.enhancementTierMeta = { ...tierSpec };
  const boundedTotals = recomputeBoundedWeaponTotalBonusesV19(weaponObj);
  return {
    ok: true,
    enhanceLevel: clampedPlus,
    tierSpec,
    weapon: weaponObj,
    totalWeaponAttackBonus: boundedTotals.totalWeaponAttackBonus,
    totalWeaponDamageBonus: boundedTotals.totalWeaponDamageBonus,
    antiInflationClamped: boundedTotals.antiInflationClamped,
    goldSpent: freeEnhance ? 0 : tierSpec.goldCost,
    messageZh: `铁砧锤炼完成！【${weaponObj.nameZh || weaponObj.name || weaponObj.id}】已晋升至 ${tierSpec.nameZh}（总武器命中加值 +${boundedTotals.totalWeaponAttackBonus}，总武器伤害加值 +${boundedTotals.totalWeaponDamageBonus}，有界封顶 <= +5）。`
  };
}

function splitBaseDiceAndIntrinsicBonus(diceStr) {
  const raw = String(diceStr || '1d6').trim();
  const m = raw.match(/^(\d+d\d+)\s*([+-]\s*\d+)?$/i);
  if (!m) return { cleanDice: raw, intrinsicFlatBonus: 0 };
  const flat = m[2] ? Number(m[2].replace(/\s+/g, '')) : 0;
  return {
    cleanDice: m[1],
    intrinsicFlatBonus: Number.isFinite(flat) ? flat : 0
  };
}

export function recomputeBoundedWeaponTotalBonusesV19(weaponObj) {
  if (!weaponObj || typeof weaponObj !== 'object') {
    return { totalWeaponAttackBonus: 0, totalWeaponDamageBonus: 0, antiInflationClamped: false };
  }
  const bp = resolveWeaponBlueprintById(weaponObj.blueprintId || weaponObj.id) || weaponObj;
  const { intrinsicFlatBonus } = splitBaseDiceAndIntrinsicBonus(bp?.baseDamageDice || weaponObj.baseDamageDice);
  const plusBonus = Math.max(
    0,
    Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, Math.floor(Number(weaponObj.enhanceLevel || 0)))
  );
  const metalAtk = Math.max(0, Number(weaponObj.metallurgyAttackBonus || 0));
  const metalDmg = Math.max(0, Number(weaponObj.metallurgyDamageBonus || 0));
  const honingDmg = Math.max(0, Number(weaponObj.honingOilDamageBonus || 0));
  const bedrockAtk = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus,
    Math.max(0, Number(weaponObj.bedrockInscription?.attackBonus || 0))
  );
  const bedrockDmg = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus,
    Math.max(0, Number(weaponObj.bedrockInscription?.damageBonus || 0))
  );
  const coreAtk = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus,
    Math.max(0, Number(weaponObj.inlaidMonsterCore?.attackBonus || 0))
  );
  const coreDmg = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus,
    Math.max(0, Number(weaponObj.inlaidMonsterCore?.damageBonus || 0))
  );

  const rawAtk = plusBonus + metalAtk + bedrockAtk + coreAtk;
  const rawDmg = Math.max(0, intrinsicFlatBonus) + plusBonus + metalDmg + honingDmg + bedrockDmg + coreDmg;

  const totalWeaponAttackBonus = Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus, rawAtk);
  const totalWeaponDamageBonus = Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus, rawDmg);
  const antiInflationClamped = rawAtk > totalWeaponAttackBonus || rawDmg > totalWeaponDamageBonus;

  weaponObj.totalWeaponAttackBonus = totalWeaponAttackBonus;
  weaponObj.totalWeaponDamageBonus = totalWeaponDamageBonus;
  weaponObj.attackBonus = totalWeaponAttackBonus;
  weaponObj.damageBonus = totalWeaponDamageBonus;
  weaponObj.antiInflationClamped = antiInflationClamped;

  return {
    rawAtk,
    rawDmg,
    intrinsicFlatBonus,
    totalWeaponAttackBonus,
    totalWeaponDamageBonus,
    antiInflationClamped
  };
}

export const WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12 = Object.freeze({
  longswords: Object.freeze({
    familyId: 'longswords',
    inscriptionId: 'bedrock_morningstar_oath',
    inscriptionNameZh: '晨辉圣誓母岩铭',
    defaultResonantSetId: 'set_morningstar_royal_paladin',
    defaultResonantSetNameZh: '晨辉圣冠皇家禁卫套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Radiant', typeZh: '光耀' }),
    tacticalTraitZh: '圣剑正统共鸣：二阶起命中迸发 1d6 光耀圣焰，契合皇家禁卫圣骑士战线。'
  }),
  greatswords_nodachi: Object.freeze({
    familyId: 'greatswords_nodachi',
    inscriptionId: 'bedrock_frostgate_cleaver',
    inscriptionNameZh: '霜关断冰母岩铭',
    defaultResonantSetId: 'set_ironthorn_frostgate_legion',
    defaultResonantSetNameZh: '铁荆霜关破阵军团套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Cold', typeZh: '冷冻' }),
    tacticalTraitZh: '极北寒钢共鸣：二阶起挥砍附带 1d6 凛冬寒霜，配合重锤碎冰连携威力倍增。'
  }),
  rapiers: Object.freeze({
    familyId: 'rapiers',
    inscriptionId: 'bedrock_silvermoon_starstring',
    inscriptionNameZh: '银月星弦母岩铭',
    defaultResonantSetId: 'set_silvermoon_bladesinger',
    defaultResonantSetNameZh: '白桦银月咏剑游侠套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Force', typeZh: '力场' }),
    tacticalTraitZh: '精灵剑咏共鸣：二阶起刺击附带 1d6 星辉力场刃芒，兼顾法剑双修精准暴击。'
  }),
  twin_daggers: Object.freeze({
    familyId: 'twin_daggers',
    inscriptionId: 'bedrock_mistfen_viper',
    inscriptionNameZh: '草泽蝮牙母岩铭',
    defaultResonantSetId: 'set_mistfen_venom_apothecary',
    defaultResonantSetNameZh: '草泽百草炼金毒师套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Acid', typeZh: '强酸' }),
    tacticalTraitZh: '百草毒理共鸣：二阶起双刃交错附带 1d6 蚀甲强酸，侧翼背袭极具毁灭性。'
  }),
  battleaxes_greataxes: Object.freeze({
    familyId: 'battleaxes_greataxes',
    inscriptionId: 'bedrock_cindercrown_executioner',
    inscriptionNameZh: '烬冠猎魔母岩铭',
    defaultResonantSetId: 'set_cindercrown_abyss_inquisitor',
    defaultResonantSetNameZh: '烬冠裂渊猎魔审判套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Fire', typeZh: '火焰' }),
    tacticalTraitZh: '裂渊讨伐共鸣：二阶起劈砍燃起 1d6 涤罪烈焰，引爆松脂火油并对首领形成压制。'
  }),
  warhammers_maces: Object.freeze({
    familyId: 'warhammers_maces',
    inscriptionId: 'bedrock_ironvein_earthbreaker',
    inscriptionNameZh: '铁脉赤砧母岩铭',
    defaultResonantSetId: 'set_ironvein_redanvil_plate',
    defaultResonantSetNameZh: '铁脉赤砧符文重铠',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Thunder', typeZh: '雷鸣' }),
    tacticalTraitZh: '赤砧破甲共鸣：二阶起钝击震荡 1d6 雷鸣冲击，轰击冰封地表必触发碎冰裂甲。'
  }),
  polearms: Object.freeze({
    familyId: 'polearms',
    inscriptionId: 'bedrock_caravanserai_halberd',
    inscriptionNameZh: '驿盟镇关母岩铭',
    defaultResonantSetId: 'set_caravanserai_wayfarer_escort',
    defaultResonantSetNameZh: '自由驿盟万里通镖套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Piercing', typeZh: '穿刺' }),
    tacticalTraitZh: '万里护镖共鸣：二阶起长柄贯刺追加 1d6 破风穿刺，固守矮墙掩体稳如磐石。'
  }),
  bows: Object.freeze({
    familyId: 'bows',
    inscriptionId: 'bedrock_chile_skywolf',
    inscriptionNameZh: '敕勒苍狼母岩铭',
    defaultResonantSetId: 'set_chile_skywolf_nomad',
    defaultResonantSetNameZh: '敕勒苍狼游牧猎套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Piercing', typeZh: '疾风穿刺' }),
    tacticalTraitZh: '瀚海骑射共鸣：二阶起箭矢缠绕 1d6 苍风穿刺，占据高地俯射暴击率大幅跃升。'
  }),
  crossbows: Object.freeze({
    familyId: 'crossbows',
    inscriptionId: 'bedrock_mithril_rail',
    inscriptionNameZh: '青纹银磁轨母岩铭',
    defaultResonantSetId: 'set_mithril_clockwork_artificer',
    defaultResonantSetNameZh: '青纹银发条机巧师套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Lightning', typeZh: '闪电' }),
    tacticalTraitZh: '发条导雷共鸣：二阶起弩矢携 1d6 高压电弧，射入积水瞬间触发全场导电麻痹。'
  }),
  staves: Object.freeze({
    familyId: 'staves',
    inscriptionId: 'bedrock_ancient_oak_heart',
    inscriptionNameZh: '古橡万木母岩铭',
    defaultResonantSetId: 'set_ancient_oak_symbiosis',
    defaultResonantSetNameZh: '古橡翡翠共生灵套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Poison', typeZh: '自然藤毒' }),
    tacticalTraitZh: '翡翠共生共鸣：二阶起提升法术豁免 DC +1 并附 1d6 自然藤毒，强化生灵护盾。'
  }),
  wands_censers: Object.freeze({
    familyId: 'wands_censers',
    inscriptionId: 'bedrock_cloudpeak_bell',
    inscriptionNameZh: '云顶梵钟母岩铭',
    defaultResonantSetId: 'set_cloudpeak_astral_ascetic',
    defaultResonantSetNameZh: '云顶星穹苦修禅衣',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Radiant', typeZh: '星穹圣光' }),
    tacticalTraitZh: '星穹镇魂共鸣：二阶起法术 DC +1 并附 1d6 圣光，触发死灵毒瘴净化圣炎反噬。'
  }),
  shields: Object.freeze({
    familyId: 'shields',
    inscriptionId: 'bedrock_greyhaven_bulwark',
    inscriptionNameZh: '灰港怒潮母岩铭',
    defaultResonantSetId: 'set_greyhaven_stormwake_corsair',
    defaultResonantSetNameZh: '灰港远洋私掠猎潮套',
    elementalBonus: Object.freeze({ dice: '1d6', damageType: 'Lightning', typeZh: '风暴电弧' }),
    tacticalTraitZh: '猎潮舰盾共鸣：护甲等级额外 +1~+2 AC，并在潮湿雷暴战局中凝聚电弧反制。'
  })
});

/**
 * Standalone & Workshop helper: applies Tier 1~3 Bedrock Inscription & Faction Set Resonance onto a weapon object.
 */
export function applyBedrockInscriptionToWeapon(weaponObj, targetTier = 1, customSetId = null, options = {}) {
  const anvilCheck = verifyPhysicalAnvilProximity(options);
  if (!anvilCheck.ok) return anvilCheck;
  if (!weaponObj || typeof weaponObj !== 'object') {
    return { ok: false, errorZh: '无效的兵刃实例，无法进行母岩铭文淬炼' };
  }
  const clampedTier = Math.max(1, Math.min(3, Math.round(Number(targetTier) || 1)));
  const tierSpec = BEDROCK_INSCRIPTION_TIERS_3[clampedTier];
  const bp = resolveWeaponBlueprintById(weaponObj.blueprintId || weaponObj.id);
  const familyId = weaponObj.familyId || bp?.familyId || 'longswords';
  const famInsc =
    WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12[familyId] ||
    WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12.longswords;

  const resolvedSetDef = resolveLegendarySetDefinitionV18(
    customSetId || weaponObj.bedrockResonance?.setId || bp?.defaultResonantSetId || famInsc.defaultResonantSetId
  );
  const resonantSetId =
    customSetId ||
    resolvedSetDef?.id ||
    weaponObj.bedrockResonance?.setId ||
    bp?.defaultResonantSetId ||
    famInsc.defaultResonantSetId;
  const resonantSetNameZh = resolvedSetDef?.nameZh || famInsc.defaultResonantSetNameZh;
  const isCasterFamily = familyId === 'staves' || familyId === 'wands_censers';
  const isShieldFamily = familyId === 'shields' || weaponObj.slot === 'offHand';

  const inscriptionPayload = {
    tier: clampedTier,
    tierCode: tierSpec.code,
    tierNameZh: tierSpec.nameZh,
    inscriptionId: famInsc.inscriptionId,
    inscriptionNameZh: famInsc.inscriptionNameZh,
    familyId,
    attackBonus: tierSpec.attackBonus,
    damageBonus: tierSpec.damageBonus,
    poiseBreakBonus: tierSpec.poiseBreakBonus,
    critChanceBonusPct: tierSpec.critChanceBonusPct,
    critRangeDelta: tierSpec.critRangeDelta,
    acBonus: isShieldFamily ? tierSpec.acBonusForShield : 0,
    spellSaveDcBonus: isCasterFamily ? tierSpec.spellDcBonusForCaster : 0,
    elementalBonus: tierSpec.activatesElementalRune ? { ...famInsc.elementalBonus } : null,
    summaryZh: tierSpec.summaryZh,
    tacticalTraitZh: famInsc.tacticalTraitZh
  };

  const resonancePayload = {
    setId: resonantSetId,
    setNameZh: resonantSetNameZh,
    tier: clampedTier,
    virtualSetPieceBonus: tierSpec.virtualSetPieceBonus,
    totalSetPieceContribution: 1 + tierSpec.virtualSetPieceBonus,
    inscriptionNameZh: famInsc.inscriptionNameZh
  };

  weaponObj.bedrockInscription = inscriptionPayload;
  weaponObj.bedrockResonance = resonancePayload;
  weaponObj.setId = resonantSetId;

  return {
    ok: true,
    tier: clampedTier,
    weapon: weaponObj,
    bedrockInscription: inscriptionPayload,
    bedrockResonance: resonancePayload
  };
}

/**
 * V18 R3-03: Inlays an F~SSS 8-rank Isekai Monster Core into a weapon's socket at a Dwarven Geothermal
 * Stone Forge or City Smithy, stacking cleanly with V17 Tier-3 Bedrock `3+1` Set Resonance across all 16 Legendary Sets!
 */
export function inlayMonsterCoreIntoWeapon(weaponObj, coreIdOrObj, options = {}) {
  const anvilCheck = verifyPhysicalAnvilProximity(options);
  if (!anvilCheck.ok) return anvilCheck;
  if (!weaponObj || typeof weaponObj !== 'object') {
    return { ok: false, errorZh: '无效的兵刃实例，无法镶嵌异界魔核' };
  }
  const coreSpec = resolveIsekaiMonsterCoreSpec(coreIdOrObj);
  if (!coreSpec) {
    return { ok: false, errorZh: `无法识别的魔石/魔核品阶或 ID：${String(coreIdOrObj)}` };
  }

  const forgeSite = options.forgeType || options.forgeSite || 'dwarven_geothermal_forge';
  const isGeothermalForge = String(forgeSite).includes('dwarven') || String(forgeSite).includes('geothermal');
  const geothermalBonusDmg = isGeothermalForge && coreSpec.rankOrder >= 6 ? 1 : 0;
  const geothermalBonusPoise = isGeothermalForge && coreSpec.rankOrder >= 5 ? 2 : 0;

  const partyCtx = options.partyContext || options.externalData || null;
  const freeInlay = Boolean(options.freeTrialInlay ?? options.freeInlay ?? !partyCtx);
  const goldCost = coreSpec.inlayGoldCost;

  if (!freeInlay && partyCtx && typeof partyCtx === 'object') {
    const curGold = Number(partyCtx.gold ?? goldCost);
    if (curGold < goldCost) {
      return { ok: false, errorZh: `镶嵌【${coreSpec.nameZh}】需 ${goldCost} 金镑，当前持有 ${curGold} 金镑` };
    }
    if (typeof partyCtx.gold === 'number') {
      partyCtx.gold = Math.max(0, curGold - goldCost);
    }
    if (partyCtx.monsterCores && typeof partyCtx.monsterCores === 'object' && partyCtx.monsterCores[coreSpec.id] > 0) {
      partyCtx.monsterCores[coreSpec.id] -= 1;
    }
  }

  const previousCore = weaponObj.inlaidMonsterCore || null;
  const socketPayload = {
    coreId: coreSpec.id,
    coreRank: coreSpec.coreRank,
    rankOrder: coreSpec.rankOrder,
    nameZh: coreSpec.nameZh,
    enName: coreSpec.enName,
    forgeSite: isGeothermalForge ? 'dwarven_geothermal_forge' : 'city_smithy',
    geothermalQuenched: isGeothermalForge,
    socketGlowHex: coreSpec.socketGlowHex,
    attackBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus, coreSpec.attackBonus),
    damageBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus, coreSpec.damageBonus + geothermalBonusDmg),
    poiseBreakBonus: coreSpec.poiseBreakBonus + geothermalBonusPoise,
    acBonus: coreSpec.acBonus,
    critChanceBonusPct: coreSpec.critChanceBonusPct,
    spellSaveDcBonus: coreSpec.spellSaveDcBonus,
    fireResistancePct: coreSpec.fireResistancePct || 0,
    necroticResistancePct: coreSpec.necroticResistancePct || 0,
    petrifyImmune: Boolean(coreSpec.petrifyImmune),
    carryCapacityBonusKg: coreSpec.carryCapacityBonusKg || 0,
    goldDropBonusPct: coreSpec.goldDropBonusPct || 0,
    onHitElemental: coreSpec.onHitElemental ? { ...coreSpec.onHitElemental } : null,
    passiveTraitZh: coreSpec.passiveTraitZh
  };

  weaponObj.inlaidMonsterCore = socketPayload;
  weaponObj.monsterCoreSocket = socketPayload;
  if (weaponObj.visualSculptSpec && typeof weaponObj.visualSculptSpec === 'object') {
    weaponObj.visualSculptSpec = {
      ...weaponObj.visualSculptSpec,
      inlaidCoreId: coreSpec.id,
      inlaidCoreRank: coreSpec.coreRank,
      glowHex: coreSpec.socketGlowHex
    };
  }

  // Optional convenience: simultaneously bind or upgrade Bedrock 3+1 Set Resonance if requested
  if (options.bedrockTier || options.resonantSetId) {
    const nextTier = Number(options.bedrockTier || weaponObj.bedrockInscription?.tier || 3);
    applyBedrockInscriptionToWeapon(weaponObj, nextTier, options.resonantSetId || weaponObj.setId || null);
  }

  return {
    ok: true,
    weapon: weaponObj,
    inlaidMonsterCore: socketPayload,
    replacedCore: previousCore,
    bedrockResonance: weaponObj.bedrockResonance || null,
    goldSpent: freeInlay ? 0 : goldCost,
    messageZh: `已于${isGeothermalForge ? '矮人地热铁匠石屋' : '城邦铁匠铺'}将【${coreSpec.nameZh}】镶入【${weaponObj.nameZh || weaponObj.name || weaponObj.id}】魔核凹槽！`
  };
}

/**
 * Evaluates full V18 Set Resonance combining equipped Armor/Relic pieces + Weapon Tier-3 Bedrock `3+1` Virtual Set Piece
 * + Inlaid Monster Core (`山铜宗师套` +25% Monster Core socket amplification!) across all 16 Legendary 4-Piece Sets.
 */
export function evaluateWeaponBedrockAndCoreSetResonance(equippedArmorAndRelicSetIds = [], mainWeapon = null, offhandWeapon = null) {
  const counts = new Map();
  const bump = (sid, delta) => {
    if (!sid || delta <= 0) return;
    const def = resolveLegendarySetDefinitionV18(sid);
    const canonicalId = def ? def.id : sid;
    counts.set(canonicalId, (counts.get(canonicalId) || 0) + delta);
  };

  for (const itemOrSetId of equippedArmorAndRelicSetIds) {
    const sid = typeof itemOrSetId === 'string' ? itemOrSetId : itemOrSetId?.setId;
    bump(sid, 1);
  }

  for (const wpn of [mainWeapon, offhandWeapon]) {
    if (!wpn || typeof wpn !== 'object') continue;
    const wSetId = wpn.bedrockResonance?.setId || wpn.setId || null;
    if (!wSetId) continue;
    const virtualBonus = Number(wpn.bedrockResonance?.virtualSetPieceBonus || (wpn.bedrockInscription?.tier === 3 ? 1 : 0));
    // If armor pieces already give 3 pieces and weapon has Tier-3 Bedrock virtualSetPieceBonus = 1 -> 3 + 1 = 4 pieces!
    // Notice: in 3-armor + 1-virtual-weapon setup, either weapon counts as +1 virtual piece onto a 3-piece armor set (3+1=4),
    // or if weapon itself is the 3rd physical piece + 1 virtual bonus (2 armor + weapon(1+1) = 4).
    const alreadyCountedInList = Array.isArray(equippedArmorAndRelicSetIds) && equippedArmorAndRelicSetIds.includes(wpn);
    const basePiece = alreadyCountedInList ? 0 : 1;
    // Standard 3+1 rule: 3 non-weapon set pieces + Tier-3 Bedrock weapon attuned to that set => 3 + 1 = 4pc!
    // Or 2 non-weapon set pieces + Tier-3 Bedrock weapon (1 physical + 1 virtual) => 4pc!
    const currentNonWeapon = counts.get(resolveLegendarySetDefinitionV18(wSetId)?.id || wSetId) || 0;
    const addPieces = currentNonWeapon >= 3 ? Math.max(1, virtualBonus) : basePiece + virtualBonus;
    bump(wSetId, addPieces);
  }

  const activeSets = [];
  let coreSocketAmplifyMultiplier = 1.0;
  for (const [setId, effectivePieces] of counts.entries()) {
    const def = resolveLegendarySetDefinitionV18(setId);
    const twoPieceActive = effectivePieces >= 2;
    const fourPieceActive = effectivePieces >= 4;
    if (fourPieceActive && def?.fourPieceBonus?.monsterCoreSocketAmplifyPct) {
      coreSocketAmplifyMultiplier = 1 + def.fourPieceBonus.monsterCoreSocketAmplifyPct / 100;
    }
    activeSets.push({
      setId,
      setNameZh: def?.nameZh || setId,
      effectivePieces,
      twoPieceActive,
      fourPieceActive,
      twoPieceBonus: twoPieceActive ? def?.twoPieceBonus || null : null,
      fourPieceBonus: fourPieceActive ? def?.fourPieceBonus || null : null
    });
  }

  return {
    activeSets,
    fourPieceAwakenedSetIds: activeSets.filter((s) => s.fourPieceActive).map((s) => s.setId),
    coreSocketAmplifyMultiplier
  };
}

export function computeWeaponCombatProfile(character = {}, mainWeaponOrId = null, offhandWeaponOrId = null) {
  const mainBp =
    typeof mainWeaponOrId === 'string'
      ? resolveWeaponBlueprintById(mainWeaponOrId)
      : mainWeaponOrId?.blueprintId
        ? resolveWeaponBlueprintById(mainWeaponOrId.blueprintId)
        : mainWeaponOrId && (WEAPON_BLUEPRINTS_BY_ID[mainWeaponOrId.id] || mainWeaponOrId.baseDamageDice)
          ? resolveWeaponBlueprintById(mainWeaponOrId.id) || mainWeaponOrId
          : null;

  const offBp =
    typeof offhandWeaponOrId === 'string'
      ? resolveWeaponBlueprintById(offhandWeaponOrId)
      : offhandWeaponOrId?.blueprintId
        ? resolveWeaponBlueprintById(offhandWeaponOrId.blueprintId)
        : offhandWeaponOrId && (WEAPON_BLUEPRINTS_BY_ID[offhandWeaponOrId.id] || offhandWeaponOrId.baseDamageDice)
          ? resolveWeaponBlueprintById(offhandWeaponOrId.id) || offhandWeaponOrId
          : null;

  const activePrimary = mainBp || offBp;
  if (!activePrimary) {
    return null;
  }

  const scores = resolveCharacterAbilityScores(character);
  const prof = resolveProficiencyBonus(character);
  const strMod = calcMod(scores.STR);
  const dexMod = calcMod(scores.DEX);
  const spellAbilityKey = String(character?.spellcastingAbility || '').toUpperCase();
  const bestMentalKey = ['INT', 'WIS', 'CHA'].includes(spellAbilityKey)
    ? spellAbilityKey
    : scores.INT >= scores.WIS && scores.INT >= scores.CHA
      ? 'INT'
      : scores.WIS >= scores.CHA
        ? 'WIS'
        : 'CHA';
  const mentalMod = calcMod(scores[bestMentalKey]);

  let governingAbility = 'STR';
  let governingMod = strMod;

  if (activePrimary.attackMode === 'spell') {
    governingAbility = bestMentalKey;
    governingMod = mentalMod;
  } else if (activePrimary.attackMode === 'ranged') {
    governingAbility = activePrimary.buildType === 'heavy' && strMod > dexMod ? 'STR' : 'DEX';
    governingMod = governingAbility === 'STR' ? strMod : dexMod;
  } else if (activePrimary.finesse) {
    if (dexMod >= strMod) {
      governingAbility = 'DEX';
      governingMod = dexMod;
    } else {
      governingAbility = 'STR';
      governingMod = strMod;
    }
  }

  const rawEnhanceMain = Number(mainWeaponOrId?.enhanceLevel ?? 0) || 0;
  const rawEnhanceOff = !mainBp ? (Number(offhandWeaponOrId?.enhanceLevel ?? 0) || 0) : 0;
  const reforgeBonus = Math.max(
    0,
    Math.min(V19_ANTI_INFLATION_CAPS.maxEnhancementPlus, Math.floor(Math.max(rawEnhanceMain, rawEnhanceOff)))
  );
  const mainBedrock =
    (typeof mainWeaponOrId === 'object' && mainWeaponOrId?.bedrockInscription) ||
    character?._equippedBedrockInscriptions?.mainHand ||
    null;
  const offBedrock =
    (typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.bedrockInscription) ||
    character?._equippedBedrockInscriptions?.offHand ||
    null;
  const activeBedrock = mainBedrock || offBedrock;
  const activeBedrockResonance =
    (typeof mainWeaponOrId === 'object' && mainWeaponOrId?.bedrockResonance) ||
    (typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.bedrockResonance) ||
    character?._equippedBedrockResonance ||
    null;

  const savantAtk = activeBedrock ? Number(character?.featFlags?.bedrockWeaponAttackBonus || 0) : 0;
  const savantDmg = activeBedrock ? Number(character?.featFlags?.bedrockWeaponDamageBonus || 0) : 0;
  const savantPoise = activeBedrock ? Number(character?.featFlags?.bedrockWeaponPoiseBonus || 0) : 0;

  const mainCore =
    (typeof mainWeaponOrId === 'object' && mainWeaponOrId?.inlaidMonsterCore) ||
    character?._equippedMonsterCores?.mainHand ||
    null;
  const offCore =
    (typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.inlaidMonsterCore) ||
    character?._equippedMonsterCores?.offHand ||
    null;
  const activeCore = mainCore || offCore;
  const coreAmp = Math.max(1.0, Math.min(1.25, Number(character?.orichalcumCoreSocketMultiplier || 1.0)));

  const coreAtk = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus,
    Math.round((Number(mainCore?.attackBonus || 0) + (offCore && offCore !== mainCore ? Number(offCore?.attackBonus || 0) : 0)) * coreAmp)
  );
  const coreDmg = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus,
    Math.round((Number(mainCore?.damageBonus || 0) + (offCore && offCore !== mainCore ? Number(offCore?.damageBonus || 0) : 0)) * coreAmp)
  );
  const corePoise = Math.round((Number(mainCore?.poiseBreakBonus || 0) + (offCore && offCore !== mainCore ? Number(offCore?.poiseBreakBonus || 0) : 0)) * coreAmp);
  const coreAc = Math.min(2, Number(mainCore?.acBonus || 0) + (offCore && offCore !== mainCore ? Number(offCore?.acBonus || 0) : 0));
  const coreSpellDc = Math.min(2, Number(mainCore?.spellSaveDcBonus || 0) + (offCore && offCore !== mainCore ? Number(offCore?.spellSaveDcBonus || 0) : 0));
  const coreCritPct = Number(mainCore?.critChanceBonusPct || 0) + (offCore && offCore !== mainCore ? Number(offCore?.critChanceBonusPct || 0) : 0);

  const bedrockAtk = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceAttackBonus,
    Number(activeBedrock?.attackBonus || 0) + savantAtk
  );
  const bedrockDmg = Math.min(
    V19_ANTI_INFLATION_CAPS.maxSingleSourceDamageBonus,
    Number(activeBedrock?.damageBonus || 0) + savantDmg
  );
  const bedrockPoise = Number(activeBedrock?.poiseBreakBonus || 0) + savantPoise;
  const bedrockCritDelta = Number(activeBedrock?.critRangeDelta || 0);
  const bedrockCritPct = Math.min(
    V19_ANTI_INFLATION_CAPS.maxCritChanceBonusPct,
    Number(activeBedrock?.critChanceBonusPct || 0) + coreCritPct
  );

  const metallurgyAtk = Math.max(
    0,
    Number((typeof mainWeaponOrId === 'object' && mainWeaponOrId?.metallurgyAttackBonus) || (!mainBp && typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.metallurgyAttackBonus) || 0)
  );
  const metallurgyDmg = Math.max(
    0,
    Number((typeof mainWeaponOrId === 'object' && mainWeaponOrId?.metallurgyDamageBonus) || (!mainBp && typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.metallurgyDamageBonus) || 0)
  );
  const metallurgyPoise = Math.max(
    0,
    Number((typeof mainWeaponOrId === 'object' && mainWeaponOrId?.metallurgyPoiseBonus) || (!mainBp && typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.metallurgyPoiseBonus) || 0)
  );
  const honingOilDmg = Math.max(
    0,
    Number((typeof mainWeaponOrId === 'object' && mainWeaponOrId?.honingOilDamageBonus) || (!mainBp && typeof offhandWeaponOrId === 'object' && offhandWeaponOrId?.honingOilDamageBonus) || 0)
  );
  const { cleanDice, intrinsicFlatBonus } = splitBaseDiceAndIntrinsicBonus(activePrimary.baseDamageDice);

  const rawUpgradeAtk = reforgeBonus + metallurgyAtk + bedrockAtk + coreAtk;
  const rawUpgradeDmg = Math.max(0, intrinsicFlatBonus) + reforgeBonus + metallurgyDmg + honingOilDmg + bedrockDmg + coreDmg;
  const boundedUpgradeAtk = Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus, rawUpgradeAtk);
  const boundedUpgradeDmg = Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus, rawUpgradeDmg);

  const attackBonus = prof + governingMod + boundedUpgradeAtk;
  const damageFlatMod = governingMod + (intrinsicFlatBonus < 0 ? intrinsicFlatBonus : 0) + boundedUpgradeDmg;
  const signedAttack = attackBonus >= 0 ? `+${attackBonus}` : `${attackBonus}`;
  const signedDmgMod = damageFlatMod > 0 ? `+${damageFlatMod}` : damageFlatMod < 0 ? `${damageFlatMod}` : '';

  const mergedElementalBonus = activePrimary.elementalBonus || activeBedrock?.elementalBonus || activeCore?.onHitElemental || null;
  let fullDamageFormula = `${cleanDice}${signedDmgMod} ${activePrimary.damageType}`;
  if (mergedElementalBonus) {
    fullDamageFormula += ` + ${mergedElementalBonus.dice} ${mergedElementalBonus.typeZh}`;
  }
  if (activePrimary.elementalBonus && activeBedrock?.elementalBonus) {
    fullDamageFormula += ` + ${activeBedrock.elementalBonus.dice} ${activeBedrock.elementalBonus.typeZh}`;
  }
  if (activeCore?.onHitElemental && mergedElementalBonus !== activeCore.onHitElemental) {
    fullDamageFormula += ` + ${activeCore.onHitElemental.dice} ${activeCore.onHitElemental.typeZh}`;
  }

  const effectivePoiseBreak = Math.min(
    V19_ANTI_INFLATION_CAPS.maxPoiseBreakTotal,
    Math.round((activePrimary.basePoiseBreak || 12) * (activePrimary.poiseBreakMultiplier || 1.0)) + reforgeBonus * 2 + metallurgyPoise + bedrockPoise + corePoise
  );
  const baseCritMin = Math.min(
    activePrimary.critRangeMin || 20,
    offBp && !activePrimary.twoHanded ? offBp.critRangeMin || 20 : 20
  );
  const critRangeMin = Math.max(17, baseCritMin + bedrockCritDelta);
  const critRangeText = critRangeMin < 20 ? `${critRangeMin}-20` : '20';

  const moveSpeedBonusM =
    Number(activePrimary.moveSpeedBonusM || 0) +
    (offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded ? Number(offBp.moveSpeedBonusM || 0) : 0);
  const baseSpeedM = Number(character?.baseMoveSpeed ?? character?.maxMove ?? character?.speedMeters ?? 9.0);
  const totalMoveSpeedM = Number((baseSpeedM + moveSpeedBonusM).toFixed(1));

  const shieldOrOffAcBonus = Math.min(
    V19_ANTI_INFLATION_CAPS.maxShieldAndCoreAcBonus,
    Number(activePrimary.acBonus || activePrimary.armorClassBonus || 0) +
      (offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded ? Number(offBp.acBonus || offBp.armorClassBonus || 0) : 0) +
      Number(mainBedrock?.acBonus || 0) +
      Number(offBedrock?.acBonus || 0) +
      coreAc
  );

  const spellSaveDcBonus = Math.min(
    V19_ANTI_INFLATION_CAPS.maxWeaponSpellDcBonus,
    Number(activePrimary.spellSaveDcBonus || 0) +
      (offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded ? Number(offBp.spellSaveDcBonus || 0) : 0) +
      Number(mainBedrock?.spellSaveDcBonus || 0) +
      Number(offBedrock?.spellSaveDcBonus || 0) +
      coreSpellDc
  );

  const fireResistancePct = Math.min(
    85,
    Number(activePrimary.fireResistancePct || 0) +
      (offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded ? Number(offBp.fireResistancePct || 0) : 0) +
      Number(mainCore?.fireResistancePct || 0) +
      (offCore && offCore !== mainCore ? Number(offCore?.fireResistancePct || 0) : 0)
  );
  const petrifyImmune = Boolean(
    activePrimary.petrifyImmune ||
      (offBp && !activePrimary.twoHanded && offBp.petrifyImmune) ||
      mainCore?.petrifyImmune ||
      offCore?.petrifyImmune
  );
  const sonicScreamImmune = Boolean(
    activePrimary.sonicScreamImmune || (offBp && !activePrimary.twoHanded && offBp.sonicScreamImmune)
  );
  const passiveSkills = [
    activePrimary.passiveSkill || null,
    offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded ? offBp.passiveSkill || null : null
  ].filter(Boolean);

  const onHitTargetAcPenalty = Math.min(
    Number(activePrimary.onHitTargetAcPenalty || 0),
    offBp && !activePrimary.twoHanded ? Number(offBp.onHitTargetAcPenalty || 0) : 0
  );

  const breakExecutionBonus = Math.max(
    Number(activePrimary.breakExecutionBonus || 0),
    offBp && !activePrimary.twoHanded ? Number(offBp.breakExecutionBonus || 0) : 0
  );

  const activeWeaponArts = [];
  if (activePrimary.weaponArt) activeWeaponArts.push({ ...activePrimary.weaponArt });
  if (offBp && offBp.id !== activePrimary.id && !activePrimary.twoHanded && offBp.weaponArt) {
    activeWeaponArts.push({ ...offBp.weaponArt });
  }

  // 解析主副手 3D 微体素视觉描述参数
  let mainVisualSpec = null;
  let offhandVisualSpec = null;

  if (activePrimary.slot === 'offHand' && !mainBp) {
    offhandVisualSpec = { ...activePrimary.visualSculptSpec };
  } else if (activePrimary.slot === 'dualHands') {
    mainVisualSpec = { ...activePrimary.visualSculptSpec, handSlot: 'right' };
    offhandVisualSpec = {
      ...activePrimary.visualSculptSpec,
      sculptId: activePrimary.visualSculptSpec.offhandSculptId || activePrimary.visualSculptSpec.sculptId,
      handSlot: 'left'
    };
  } else if (activePrimary.familyId === 'bows') {
    // 弓系左手持弓身，右手拉弦扣箭
    mainVisualSpec = { ...activePrimary.visualSculptSpec, handSlot: 'left_bow' };
    offhandVisualSpec = {
      sculptId: 'bow_draw_arrow_hand',
      familyId: 'bows',
      buildType: activePrimary.buildType,
      voxelSize: WEAPON_VOXEL_RESOLUTION_M,
      handSlot: 'right',
      combatStyle: 'archer',
      primaryMetalHex: activePrimary.visualSculptSpec.primaryMetalHex,
      secondaryHex: activePrimary.visualSculptSpec.secondaryHex,
      trimHex: activePrimary.visualSculptSpec.trimHex,
      gripHex: activePrimary.visualSculptSpec.gripHex,
      glowHex: activePrimary.visualSculptSpec.glowHex
    };
  } else {
    mainVisualSpec = { ...activePrimary.visualSculptSpec, handSlot: 'right' };
    if (offBp && !activePrimary.twoHanded) {
      offhandVisualSpec = { ...offBp.visualSculptSpec, handSlot: 'left' };
    } else if (activePrimary.twoHanded) {
      offhandVisualSpec = { sculptId: 'none', handSlot: 'left', clearOffhand: true };
    }
  }

  return {
    weaponId: activePrimary.id,
    weaponNameZh: activePrimary.nameZh,
    shortSummaryZh: activePrimary.shortSummaryZh,
    coreBadgesZh: Array.isArray(activePrimary.coreBadgesZh) ? [...activePrimary.coreBadgesZh] : [],
    familyId: activePrimary.familyId,
    familyNameZh: activePrimary.familyNameZh,
    buildType: activePrimary.buildType,
    buildTitleZh: activePrimary.buildTitleZh,
    slot: activePrimary.slot,
    twoHanded: activePrimary.twoHanded,
    governingAbility,
    governingMod,
    proficiencyBonus: prof,
    enhanceLevel: reforgeBonus,
    metallurgyAttackBonus: metallurgyAtk,
    metallurgyDamageBonus: metallurgyDmg,
    honingOilDamageBonus: honingOilDmg,
    upgradeAttackBonus: boundedUpgradeAtk,
    upgradeDamageBonus: boundedUpgradeDmg,
    totalWeaponAttackBonus: boundedUpgradeAtk,
    totalWeaponDamageBonus: boundedUpgradeDmg,
    antiInflationClamped: rawUpgradeAtk > boundedUpgradeAtk || rawUpgradeDmg > boundedUpgradeDmg,
    attackBonus,
    attackRollFormula: `1d20${signedAttack}`,
    baseDamageDice: activePrimary.baseDamageDice,
    damageType: activePrimary.damageType,
    damageFlatMod,
    fullDamageFormula,
    elementalBonus: mergedElementalBonus,
    bedrockElementalBonus: activeBedrock?.elementalBonus || null,
    bedrockInscription: activeBedrock ? { ...activeBedrock } : null,
    bedrockResonance: activeBedrockResonance ? { ...activeBedrockResonance } : null,
    inlaidMonsterCore: activeCore ? { ...activeCore } : null,
    monsterCoreAttackBonus: coreAtk,
    monsterCoreDamageBonus: coreDmg,
    fireResistancePct,
    petrifyImmune,
    sonicScreamImmune,
    passiveSkills,
    critChanceBonusPct: bedrockCritPct,
    bedrockAttackBonus: bedrockAtk,
    bedrockDamageBonus: bedrockDmg,
    woundEffect: activePrimary.woundEffect,
    rangeMeters: activePrimary.rangeMeters,
    basePoiseBreak: activePrimary.basePoiseBreak,
    poiseBreakMultiplier: activePrimary.poiseBreakMultiplier,
    effectivePoiseBreak,
    finesse: activePrimary.finesse,
    critRangeMin,
    critRangeText,
    moveSpeedBonusM,
    totalMoveSpeedM,
    acBonus: shieldOrOffAcBonus,
    onHitTargetAcPenalty,
    spellSaveDcBonus,
    breakExecutionBonus,
    breakExecutionMultiplier: Number((1 + breakExecutionBonus).toFixed(2)),
    weaponArts: activeWeaponArts,
    mainWeaponArt: mainBp?.weaponArt ? { ...mainBp.weaponArt } : null,
    offhandWeaponArt: offBp && !activePrimary.twoHanded && offBp.weaponArt ? { ...offBp.weaponArt } : null,
    primaryWeaponArt: activeWeaponArts[0] || null,
    visualSculptSpec: mainVisualSpec,
    offhandVisualSpec
  };
}

/**
 * 将锻造武器的专属战技自动注入角色快捷技能栏（清理旧同槽位锻造战技，避免技能栏膨胀）。
 */
export function injectWeaponSkillIntoCharacter(character, weaponProfile, slotTag = 'mainHand') {
  if (!character || !weaponProfile || !Array.isArray(weaponProfile.weaponArts)) return [];

  if (!character.equippedWeaponSkills || typeof character.equippedWeaponSkills !== 'object') {
    character.equippedWeaponSkills = {};
  }

  const prevIdsToPurge = new Set();
  if (weaponProfile.twoHanded || weaponProfile.slot === 'dualHands') {
    if (character.equippedWeaponSkills.mainHand?.id) prevIdsToPurge.add(character.equippedWeaponSkills.mainHand.id);
    if (character.equippedWeaponSkills.offHand?.id) prevIdsToPurge.add(character.equippedWeaponSkills.offHand.id);
    character.equippedWeaponSkills.mainHand = weaponProfile.primaryWeaponArt;
    delete character.equippedWeaponSkills.offHand;
  } else if (slotTag === 'offHand' || weaponProfile.slot === 'offHand') {
    if (character.equippedWeaponSkills.offHand?.id) prevIdsToPurge.add(character.equippedWeaponSkills.offHand.id);
    character.equippedWeaponSkills.offHand = weaponProfile.offhandWeaponArt || weaponProfile.primaryWeaponArt;
  } else {
    if (character.equippedWeaponSkills.mainHand?.id) prevIdsToPurge.add(character.equippedWeaponSkills.mainHand.id);
    character.equippedWeaponSkills.mainHand = weaponProfile.mainWeaponArt || weaponProfile.primaryWeaponArt;
  }

  const activeArts = [
    character.equippedWeaponSkills.mainHand,
    character.equippedWeaponSkills.offHand
  ].filter(Boolean);

  for (const art of activeArts) {
    prevIdsToPurge.delete(art.id);
  }

  // 1. 同步更新 HUD 技能数组 abilitiesList / abilities
  const listKey = Array.isArray(character.abilitiesList)
    ? 'abilitiesList'
    : Array.isArray(character.actionsList)
      ? 'actionsList'
      : Array.isArray(character.abilities)
        ? 'abilities'
        : null;

  if (listKey) {
    const cleaned = character[listKey].filter(
      (ab) => ab && !prevIdsToPurge.has(ab.id) && !activeArts.some((a) => a.id === ab.id)
    );
    // 插入到普攻之后的前排黄金快捷键位（Slot 2~3）
    const insertIdx = Math.min(2, cleaned.length);
    cleaned.splice(insertIdx, 0, ...activeArts.map((a) => ({ ...a })));
    character[listKey] = cleaned.slice(0, 18);
  } else {
    character.abilitiesList = [
      {
        id: weaponProfile.rangeMeters > 3.5 ? 'ranged_shot' : 'melee_strike',
        name: weaponProfile.rangeMeters > 3.5 ? '主手射击' : '主手斩击',
        oilIconKey: weaponProfile.rangeMeters > 3.5 ? 'ranged_bow' : 'melee_slash',
        icon: weaponProfile.rangeMeters > 3.5 ? 'icon_bow' : 'icon_sword',
        costType: 'action',
        damage: weaponProfile.fullDamageFormula,
        range: `${weaponProfile.rangeMeters}m`,
        description: `使用 ${weaponProfile.weaponNameZh} 发动标准武器攻击（削韧 ${weaponProfile.effectivePoiseBreak}）。`
      },
      ...activeArts.map((a) => ({ ...a }))
    ];
  }

  // 2. 同步更新 DnD5e 角色 knownActions 列表
  if (Array.isArray(character.knownActions)) {
    character.knownActions = character.knownActions.filter((id) => !prevIdsToPurge.has(id));
    for (const art of activeArts) {
      if (!character.knownActions.includes(art.id)) {
        character.knownActions.splice(Math.min(2, character.knownActions.length), 0, art.id);
      }
    }
  }

  return activeArts;
}

/* ============================================================================
 * WeaponSmithingWorkshop — 百兵锻造与多分支建造工坊核心控制器
 * ========================================================================== */

export class WeaponSmithingWorkshop {
  constructor(options = {}) {
    this.materials = createStarterSmithingMaterials(options.initialMaterials || {});
    this.forgedItems = [];
    this.forgeCounter = 1;
    this.selectedFamilyId = options.defaultFamilyId || WEAPON_FAMILIES_12[0].id;
  }

  getFamilies() {
    return WEAPON_FAMILIES_12;
  }

  getAllBlueprints() {
    return ALL_44_WEAPON_BLUEPRINTS;
  }

  getHostileTrophyBlueprints() {
    return HOSTILE_TROPHY_WEAPON_BLUEPRINTS;
  }

  getBedrockInscriptionTiers() {
    return Object.values(BEDROCK_INSCRIPTION_TIERS_3);
  }

  getFamilyBedrockInscription(familyId) {
    return WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12[familyId] || WEAPON_FAMILY_BEDROCK_INSCRIPTIONS_12.longswords;
  }

  /**
   * V17 三阶【母岩铭文淬炼与套装共鸣】：对已铸造兵刃进行 1~3 阶母岩淬炼并绑定 12 阵营套装共鸣 ID
   */
  getV19RealisticArmoryWeapons() {
    return [...V19_REALISTIC_ARMORY_WEAPONS_18];
  }

  enhanceWeaponPlusTier(weaponOrId, targetPlusLevel = 1, externalData = null, options = {}) {
    const anvilCheck = verifyPhysicalAnvilProximity(options);
    if (!anvilCheck.ok) return anvilCheck;
    let targetItem =
      typeof weaponOrId === 'object' && weaponOrId !== null
        ? weaponOrId
        : this.forgedItems.find((it) => it.uid === weaponOrId || it.id === weaponOrId) || null;
    if (!targetItem && typeof weaponOrId === 'string' && resolveWeaponBlueprintById(weaponOrId)) {
      const forgedRes = this.forgeWeapon(weaponOrId, externalData, { freeTrialForge: true });
      targetItem = forgedRes.forgedItem;
    }
    return enhanceWeaponAtPhysicalAnvil(targetItem, targetPlusLevel, {
      ...options,
      externalData
    });
  }

  temperWeaponBedrockInscription(weaponOrId, targetTier = 1, externalData = null, options = {}) {
    const anvilCheck = verifyPhysicalAnvilProximity(options);
    if (!anvilCheck.ok) return anvilCheck;
    const clampedTier = Math.max(1, Math.min(3, Math.round(Number(targetTier) || 1)));
    const tierSpec = BEDROCK_INSCRIPTION_TIERS_3[clampedTier];
    const allowGoldBuyout = options.allowGoldBuyout !== false;
    const freeTrialTemper = Boolean(options.freeTrialTemper);

    let targetItem =
      typeof weaponOrId === 'object' && weaponOrId !== null
        ? weaponOrId
        : this.forgedItems.find((it) => it.uid === weaponOrId || it.id === weaponOrId) || null;

    if (!targetItem && typeof weaponOrId === 'string' && WEAPON_BLUEPRINTS_BY_ID[weaponOrId]) {
      const forgedRes = this.forgeWeapon(weaponOrId, externalData, { freeTrialForge: true });
      targetItem = forgedRes.forgedItem;
    }
    if (!targetItem) {
      return { ok: false, errorZh: '未找到待淬炼的兵刃实例' };
    }

    const matStock = this.getMaterialsSnapshot(externalData);
    const availableGold = Number(externalData?.gold ?? 600);
    let buyoutGoldExtra = 0;
    const materialBreakdown = [];

    for (const [matId, reqQty] of Object.entries(tierSpec.materials)) {
      const matDef = SMITHING_MATERIALS_CATALOG[matId];
      const owned = Math.max(0, Number(matStock[matId] ?? 0));
      const missing = Math.max(0, reqQty - owned);
      const missingGold = missing * (matDef?.unitGoldCost || 24);
      buyoutGoldExtra += missingGold;
      materialBreakdown.push({
        materialId: matId,
        nameZh: matDef?.nameZh || matId,
        required: reqQty,
        owned,
        missing,
        buyoutGold: missingGold
      });
    }

    const goldToSpend = allowGoldBuyout ? tierSpec.goldCost + buyoutGoldExtra : tierSpec.goldCost;
    if (!freeTrialTemper) {
      if (!allowGoldBuyout && buyoutGoldExtra > 0) {
        return { ok: false, errorZh: '母岩淬炼材料不足，请备齐青纹银晶核或开启金镑补齐' };
      }
      if (availableGold < goldToSpend) {
        return { ok: false, errorZh: `金镑不足（母岩淬炼需 ${goldToSpend} 金镑，当前持有 ${availableGold} 金镑）` };
      }
      for (const row of materialBreakdown) {
        const deduct = Math.min(this.materials[row.materialId] || 0, row.required);
        this.materials[row.materialId] = Math.max(0, (this.materials[row.materialId] || 0) - deduct);
      }
      if (externalData && typeof externalData === 'object') {
        externalData.gold = Math.max(0, availableGold - goldToSpend);
      }
    }

    const applied = applyBedrockInscriptionToWeapon(targetItem, clampedTier, options.resonantSetId || null);
    return {
      ok: true,
      tier: clampedTier,
      forgedItem: targetItem,
      bedrockInscription: applied.bedrockInscription,
      bedrockResonance: applied.bedrockResonance,
      goldSpent: freeTrialTemper ? 0 : goldToSpend,
      materialBreakdown,
      remainingMaterials: { ...this.materials },
      message: `【${targetItem.nameZh || targetItem.name}】已完成${tierSpec.nameZh}（${applied.bedrockInscription.inscriptionNameZh}），共鸣套装：${applied.bedrockResonance.setId}`
    };
  }

  /**
   * 自由切换母岩铭文武器的阵营套装共鸣指向（适配 12 套四国与六大中立盟邦传奇套装）
   */
  attuneWeaponFactionSetResonance(weaponOrId, setId) {
    if (!setId) return { ok: false, errorZh: '未指定要共鸣的阵营传奇套装 ID' };
    const targetItem =
      typeof weaponOrId === 'object' && weaponOrId !== null
        ? weaponOrId
        : this.forgedItems.find((it) => it.uid === weaponOrId || it.id === weaponOrId) || null;
    if (!targetItem) return { ok: false, errorZh: '未找到目标母岩兵刃' };
    const currentTier = Number(targetItem.bedrockInscription?.tier) || 1;
    return applyBedrockInscriptionToWeapon(targetItem, currentTier, setId);
  }

  getIsekaiMonsterCoresCatalog() {
    return Object.values(ISEKAI_MONSTER_CORES_8_TIERS);
  }

  getIsekaiSignatureWeapons() {
    return [...ISEKAI_SIGNATURE_WEAPONS_V18];
  }

  /**
   * V18 R3-03: Inlay an F~SSS Monster Core into a forged or signature weapon inside the workshop.
   */
  inlayMonsterCoreIntoWeapon(weaponOrId, coreIdOrObj, externalData = null, options = {}) {
    let targetItem =
      typeof weaponOrId === 'object' && weaponOrId !== null
        ? weaponOrId
        : this.forgedItems.find((it) => it.uid === weaponOrId || it.id === weaponOrId) || null;
    if (!targetItem && typeof weaponOrId === 'string' && WEAPON_BLUEPRINTS_BY_ID[weaponOrId]) {
      const forgedRes = ISEKAI_SIGNATURE_WEAPONS_BY_ID[weaponOrId]
        ? this.forgeIsekaiSignatureWeapon(weaponOrId, externalData, { freeTrialForge: true })
        : this.forgeWeapon(weaponOrId, externalData, { freeTrialForge: true });
      targetItem = forgedRes.forgedItem || forgedRes.forgedWeapon;
    }
    return inlayMonsterCoreIntoWeapon(targetItem, coreIdOrObj, {
      ...options,
      externalData
    });
  }

  /**
   * V18 R3-03: Forge or True-Eye Appraise one of the 12 Signature Isekai & Delicious-in-Dungeon Weapons,
   * optionally socketing an F~SSS Monster Core and etching Tier 1~3 Bedrock `3+1` Set Resonance!
   */
  forgeIsekaiSignatureWeapon(weaponId, externalData = null, options = {}) {
    const bp = ISEKAI_SIGNATURE_WEAPONS_BY_ID[weaponId];
    if (!bp) {
      return { ok: false, errorZh: `未知的传世兵刃配方：${String(weaponId)}`, weaponId };
    }

    const baseForged = this.forgeWeapon(weaponId, externalData, options);
    if (!baseForged.ok) return baseForged;

    const forgedItem = baseForged.forgedItem;
    forgedItem.isIsekaiSignatureWeaponV18 = true;
    forgedItem.passiveSkill = { ...bp.passiveSkill, modifiers: { ...bp.passiveSkill.modifiers } };
    forgedItem.fireResistancePct = bp.fireResistancePct;
    forgedItem.petrifyImmune = bp.petrifyImmune;
    forgedItem.sonicScreamImmune = bp.sonicScreamImmune;
    forgedItem.doublesAsCampCookingWok = bp.doublesAsCampCookingWok;
    forgedItem.monsterAnatomyDropBonusPct = bp.monsterAnatomyDropBonusPct;
    forgedItem.setId = options.resonantSetId || bp.defaultResonantSetId;
    forgedItem.affixes = [
      { id: bp.passiveSkill.id, labelZh: `【${bp.passiveSkill.nameZh}】${bp.passiveSkill.effectSummaryZh}` },
      ...(forgedItem.affixes || [])
    ];

    let coreResult = null;
    if (options.inlayCoreId) {
      coreResult = inlayMonsterCoreIntoWeapon(forgedItem, options.inlayCoreId, {
        forgeSite: options.forgeSite || 'dwarven_geothermal_forge',
        freeInlay: Boolean(options.freeTrialForge || options.freeInlay),
        externalData
      });
    }

    let bedrockResult = null;
    if (options.bedrockTier) {
      bedrockResult = applyBedrockInscriptionToWeapon(
        forgedItem,
        options.bedrockTier,
        options.resonantSetId || bp.defaultResonantSetId
      );
    }

    const sampleChar = options.character || { level: 6, abilities: { STR: 16, DEX: 16, INT: 15, WIS: 15, CHA: 14 } };
    const combatProfile =
      bp.slot === 'offHand'
        ? computeWeaponCombatProfile(sampleChar, null, forgedItem)
        : computeWeaponCombatProfile(sampleChar, forgedItem, null);

    return {
      ok: true,
      weaponId: bp.id,
      blueprint: bp,
      forgedWeapon: forgedItem,
      forgedItem,
      passiveSkill: forgedItem.passiveSkill,
      inlaidMonsterCore: coreResult?.inlaidMonsterCore || forgedItem.inlaidMonsterCore || null,
      bedrockInscription: bedrockResult?.bedrockInscription || forgedItem.bedrockInscription || null,
      bedrockResonance: bedrockResult?.bedrockResonance || forgedItem.bedrockResonance || null,
      combatProfile,
      goldSpent: baseForged.goldSpent + (coreResult?.goldSpent || 0),
      remainingMaterials: { ...this.materials },
      messageZh: `异界名炉开锋！成功铸就【${bp.nameZh}】（专属被动：${bp.passiveSkill.nameZh}）！`
    };
  }

  getMountTackRecipes() {
    return Object.values(MOUNT_TACK_AND_BARDING_RECIPES);
  }

  getMountTackRecipe(tackId) {
    return MOUNT_TACK_AND_BARDING_RECIPES[tackId] || null;
  }

  evaluateMountTackQuote(tackId, externalData = null) {
    const tack = this.getMountTackRecipe(tackId);
    if (!tack) {
      return { valid: false, reasonZh: '未找到对应坐骑鞍具或马铠锻造配方' };
    }

    const matStock = this.getMaterialsSnapshot(externalData);
    const availableGold = Number(externalData?.gold ?? 360);
    const baseGoldCost = tack.recipe.goldCost;

    let buyoutGoldExtra = 0;
    const materialBreakdown = [];

    for (const [matId, reqQty] of Object.entries(tack.recipe.materials)) {
      const matDef = SMITHING_MATERIALS_CATALOG[matId];
      const owned = Math.max(0, Number(matStock[matId] ?? 0));
      const missing = Math.max(0, reqQty - owned);
      const missingGold = missing * (matDef?.unitGoldCost || 20);
      buyoutGoldExtra += missingGold;
      materialBreakdown.push({
        materialId: matId,
        nameZh: matDef?.nameZh || matId,
        oilIconKey: matDef?.oilIconKey || 'sys_trade_scales',
        required: reqQty,
        owned,
        missing,
        buyoutGold: missingGold
      });
    }

    const hasAllMaterials = buyoutGoldExtra === 0;
    const totalGoldWithBuyout = baseGoldCost + buyoutGoldExtra;
    const canForgeDirect = hasAllMaterials && availableGold >= baseGoldCost;
    const canForgeWithBuyout = availableGold >= totalGoldWithBuyout;

    return {
      valid: true,
      tackId: tack.id,
      recipeSpec: tack,
      availableGold,
      baseGoldCost,
      buyoutGoldExtra,
      totalGoldNeeded: totalGoldWithBuyout,
      hasAllMaterials,
      canForgeDirect,
      canForge: canForgeDirect || canForgeWithBuyout,
      usesGoldBuyout: !hasAllMaterials && canForgeWithBuyout,
      materialBreakdown
    };
  }

  forgeMountTackOrBarding(tackId, externalData = null, options = {}) {
    const allowGoldBuyout = options.allowGoldBuyout !== false;
    const freeTrialForge = Boolean(options.freeTrialForge);
    const quote = this.evaluateMountTackQuote(tackId, externalData);

    if (!quote.valid) {
      return { ok: false, errorZh: quote.reasonZh };
    }

    const tack = quote.recipeSpec;
    const goldToSpend = allowGoldBuyout ? quote.totalGoldNeeded : quote.baseGoldCost;

    if (!freeTrialForge) {
      if (!allowGoldBuyout && !quote.hasAllMaterials) {
        return { ok: false, errorZh: '鞍具锻造材料不足，请补充皮革矿锭或启用金镑补齐' };
      }
      if (quote.availableGold < goldToSpend) {
        return {
          ok: false,
          errorZh: `金镑不足（需 ${goldToSpend} 金镑，当前持有 ${quote.availableGold} 金镑）`
        };
      }

      for (const row of quote.materialBreakdown) {
        const deductMat = Math.min(this.materials[row.materialId] || 0, row.required);
        this.materials[row.materialId] = Math.max(0, (this.materials[row.materialId] || 0) - deductMat);
      }

      if (externalData && typeof externalData === 'object') {
        externalData.gold = Math.max(0, Number(externalData.gold ?? quote.availableGold) - goldToSpend);
        if (externalData.smithingMaterials && typeof externalData.smithingMaterials === 'object') {
          Object.assign(externalData.smithingMaterials, this.materials);
        }
      }
    }

    const uid = `${tack.id}_f${this.forgeCounter++}`;
    const forgedTack = {
      uid,
      id: tack.id,
      tackId: tack.id,
      category: tack.category,
      type: 'mount_tack',
      slot: 'mountTack',
      name: tack.nameZh,
      nameZh: tack.nameZh,
      enName: tack.enName,
      rarity: tack.rarity,
      icon: tack.svgIconKey,
      oilIconKey: tack.oilIconKey,
      qty: 1,
      targetMountTypes: [...tack.targetMountTypes],
      targetMountLabelZh: tack.targetMountLabelZh,
      effects: { ...tack.effects },
      effectBadgesZh: [...tack.effectBadgesZh],
      shortSummaryZh: tack.shortSummaryZh,
      desc: `${tack.targetMountLabelZh}专用：${tack.shortSummaryZh}`,
      description: tack.structuralDescZh,
      visualSculptSpec: { ...tack.visualSculptSpec }
    };

    this.forgedItems.push(forgedTack);

    if (externalData && typeof externalData === 'object') {
      if (Array.isArray(externalData.items)) {
        const existingIdx = externalData.items.findIndex((it) => it.id === forgedTack.id);
        if (existingIdx >= 0) {
          externalData.items[existingIdx] = forgedTack;
        } else {
          externalData.items.unshift(forgedTack);
        }
      }
      if (!externalData.equippedMountTack || typeof externalData.equippedMountTack !== 'object') {
        externalData.equippedMountTack = {};
      }
      externalData.equippedMountTack[tack.category] = forgedTack;

      // Apply aggregate party travel / carry / barding / climb modifiers directly onto party context
      if (tack.effects.carryCapacityBonusKg) {
        const prevBonus = Number(externalData._appliedDonkeyPannierKg || 0);
        externalData._appliedDonkeyPannierKg = tack.effects.carryCapacityBonusKg;
        if (Number.isFinite(Number(externalData.maxCarryWeightKg))) {
          externalData.maxCarryWeightKg = Number(externalData.maxCarryWeightKg) - prevBonus + tack.effects.carryCapacityBonusKg;
        } else {
          externalData.carryCapacityBonusKg = Number(externalData.carryCapacityBonusKg || 0) - prevBonus + tack.effects.carryCapacityBonusKg;
        }
        externalData.antiRaidCargoProtectionPct = Math.max(
          Number(externalData.antiRaidCargoProtectionPct || 0),
          Number(tack.effects.antiRaidCargoProtectionPct || 0)
        );
      }
      if (tack.effects.highwaySpeedBonusPct) {
        externalData.highwaySpeedBonusPct = Math.max(
          Number(externalData.highwaySpeedBonusPct || 0),
          tack.effects.highwaySpeedBonusPct
        );
      }
      if (tack.effects.cavalryChargeArmorMultiplier) {
        externalData.cavalryChargeArmorMultiplier = Math.max(
          Number(externalData.cavalryChargeArmorMultiplier || 1.0),
          tack.effects.cavalryChargeArmorMultiplier
        );
      }
      if (tack.effects.climbStaminaCostMultiplier) {
        externalData.climbStaminaCostMultiplier = Math.min(
          Number(externalData.climbStaminaCostMultiplier || 1.0),
          tack.effects.climbStaminaCostMultiplier
        );
      }
    }

    return {
      ok: true,
      forgedTack,
      forgedItem: forgedTack,
      recipeSpec: tack,
      effects: { ...tack.effects },
      goldSpent: freeTrialForge ? 0 : goldToSpend,
      usedGoldBuyout: !freeTrialForge && quote.usesGoldBuyout,
      remainingMaterials: { ...this.materials },
      message: `已铸成【${tack.nameZh}】：${tack.effectBadgesZh.join('，')}`
    };
  }

  getBlueprintsByFamily(familyId) {
    return WEAPON_BLUEPRINTS_BY_FAMILY[familyId] || WEAPON_BLUEPRINTS_BY_FAMILY.longswords;
  }

  getBlueprint(weaponId) {
    return resolveWeaponBlueprintById(weaponId);
  }

  getMaterialsSnapshot(externalData = null) {
    if (externalData?.smithingMaterials && typeof externalData.smithingMaterials === 'object') {
      for (const k of Object.keys(SMITHING_MATERIALS_CATALOG)) {
        if (Number.isFinite(Number(externalData.smithingMaterials[k]))) {
          this.materials[k] = Math.max(0, Number(externalData.smithingMaterials[k]));
        }
      }
    }
    // 若外部传入青纹银矿锭 ore 且高于工坊当前值则温和同步兜底
    if (Number.isFinite(Number(externalData?.ore)) && Number(externalData.ore) > this.materials.mithral_ingot) {
      this.materials.mithral_ingot = Number(externalData.ore);
    }
    return { ...this.materials };
  }

  /**
   * 评估指定兵刃蓝图的铸造耗材与金币直购补齐报价。
   */
  evaluateForgeQuote(weaponId, externalData = null) {
    const bp = this.getBlueprint(weaponId);
    if (!bp) {
      return { valid: false, reasonZh: '未找到对应兵刃建造蓝图' };
    }

    const matStock = this.getMaterialsSnapshot(externalData);
    const availableGold = Number(externalData?.gold ?? 320);
    const baseGoldCost = bp.recipe.goldCost;

    let buyoutGoldExtra = 0;
    const materialBreakdown = [];

    for (const [matId, reqQty] of Object.entries(bp.recipe.materials)) {
      const matDef = SMITHING_MATERIALS_CATALOG[matId];
      const owned = Math.max(0, Number(matStock[matId] ?? 0));
      const missing = Math.max(0, reqQty - owned);
      const missingGold = missing * (matDef?.unitGoldCost || 20);
      buyoutGoldExtra += missingGold;
      materialBreakdown.push({
        materialId: matId,
        nameZh: matDef?.nameZh || matId,
        oilIconKey: matDef?.oilIconKey || 'sys_trade_scales',
        required: reqQty,
        owned,
        missing,
        buyoutGold: missingGold
      });
    }

    const hasAllMaterials = buyoutGoldExtra === 0;
    const totalGoldWithBuyout = baseGoldCost + buyoutGoldExtra;
    const canForgeDirect = hasAllMaterials && availableGold >= baseGoldCost;
    const canForgeWithBuyout = availableGold >= totalGoldWithBuyout;

    return {
      valid: true,
      weaponId: bp.id,
      blueprint: bp,
      availableGold,
      baseGoldCost,
      buyoutGoldExtra,
      totalGoldNeeded: totalGoldWithBuyout,
      hasAllMaterials,
      canForgeDirect,
      canForge: canForgeDirect || canForgeWithBuyout,
      usesGoldBuyout: !hasAllMaterials && canForgeWithBuyout,
      materialBreakdown
    };
  }

  /**
   * 开炉铸造指定建造分支兵刃（默认支持金币自动补齐缺口材料一键铸造）。
   */
  forgeWeapon(weaponId, externalData = null, options = {}) {
    const anvilCheck = verifyPhysicalAnvilProximity(options);
    if (!anvilCheck.ok) return anvilCheck;
    const allowGoldBuyout = options.allowGoldBuyout !== false;
    const freeTrialForge = Boolean(options.freeTrialForge);
    const quote = this.evaluateForgeQuote(weaponId, externalData);

    if (!quote.valid) {
      return { ok: false, errorZh: quote.reasonZh };
    }

    const bp = quote.blueprint;
    const goldToSpend = allowGoldBuyout ? quote.totalGoldNeeded : quote.baseGoldCost;

    if (!freeTrialForge) {
      if (!allowGoldBuyout && !quote.hasAllMaterials) {
        return { ok: false, errorZh: '锻造炉材料不足，请补充矿锭或启用金镑直购补齐' };
      }
      if (quote.availableGold < goldToSpend) {
        return {
          ok: false,
          errorZh: `金镑不足（需 ${goldToSpend} 金镑，当前持有 ${quote.availableGold} 金镑）`
        };
      }

      // 扣除现有材料（缺口部分已由 buyoutGoldExtra 抵扣）
      for (const row of quote.materialBreakdown) {
        const deductMat = Math.min(this.materials[row.materialId] || 0, row.required);
        this.materials[row.materialId] = Math.max(0, (this.materials[row.materialId] || 0) - deductMat);
      }

      if (externalData && typeof externalData === 'object') {
        externalData.gold = Math.max(0, Number(externalData.gold ?? quote.availableGold) - goldToSpend);
        if (externalData.smithingMaterials && typeof externalData.smithingMaterials === 'object') {
          Object.assign(externalData.smithingMaterials, this.materials);
        }
        if (externalData.ore !== undefined && bp.recipe.materials.mithral_ingot) {
          externalData.ore = this.materials.mithral_ingot;
        }
      }
    }

    const buildArch = WEAPON_BUILD_ARCHETYPES[bp.buildType] || (bp.buildType === 'elemental' ? WEAPON_BUILD_ARCHETYPES.runic : WEAPON_BUILD_ARCHETYPES.agile);
    const uid = `${bp.id}_f${this.forgeCounter++}`;

    const forgedItem = {
      uid,
      id: bp.id,
      blueprintId: bp.id,
      familyId: bp.familyId,
      familyNameZh: bp.familyNameZh,
      buildType: bp.buildType,
      buildTitleZh: bp.buildTitleZh,
      name: bp.nameZh,
      nameZh: bp.nameZh,
      enName: bp.enName,
      type: bp.slot === 'offHand' ? 'shield' : 'weapon',
      slot: bp.slot,
      twoHanded: bp.twoHanded,
      rarity: bp.rarity,
      icon: bp.svgIconKey,
      oilIconKey: bp.oilIconKey,
      qty: 1,
      enhanceLevel: 0,
      reforgeCost: Math.round(bp.recipe.goldCost * 0.75),
      stat:
        bp.slot === 'offHand'
          ? `AC +${bp.acBonus} | 削韧 x${bp.poiseBreakMultiplier}`
          : `${bp.baseDamageDice} ${bp.damageType}${bp.elementalBonus ? ` + ${bp.elementalBonus.dice}${bp.elementalBonus.typeZh}` : ''} | 削韧 ${Math.round(bp.basePoiseBreak * bp.poiseBreakMultiplier)}`,
      shortSummaryZh: bp.shortSummaryZh,
      coreBadgesZh: [...bp.coreBadgesZh],
      desc: `${bp.buildTitleZh}：${bp.tacticalSummaryZh}`,
      description: `${bp.structuralDescZh} ${bp.tacticalSummaryZh}`,
      affixes: buildArch.traitPillListZh.map((t, i) => ({
        id: `${bp.buildType}_trait_${i}`,
        labelZh: t
      })),
      weaponArt: { ...bp.weaponArt },
      visualSculptSpec: { ...bp.visualSculptSpec }
    };

    this.forgedItems.push(forgedItem);

    if (externalData && Array.isArray(externalData.items)) {
      const existingIdx = externalData.items.findIndex((it) => it.id === forgedItem.id);
      if (existingIdx >= 0) {
        externalData.items[existingIdx] = forgedItem;
      } else {
        externalData.items.unshift(forgedItem);
      }
    }

    return {
      ok: true,
      forgedItem,
      blueprint: bp,
      goldSpent: freeTrialForge ? 0 : goldToSpend,
      usedGoldBuyout: !freeTrialForge && quote.usesGoldBuyout,
      remainingMaterials: { ...this.materials }
    };
  }

  /**
   * 装备铸造完成的兵刃，实时更新角色攻击骰、射程、削韧、AC、移速、快捷栏战技与纸娃娃槽位。
   */
  equipForgedWeapon(character = {}, weaponOrId, externalData = null) {
    const bp =
      typeof weaponOrId === 'string'
        ? this.getBlueprint(weaponOrId)
        : this.getBlueprint(weaponOrId?.blueprintId || weaponOrId?.id);
    if (!bp) {
      return { ok: false, errorZh: '无法识别要披挂的兵刃蓝图' };
    }

    if (!character._equippedForgedBlueprints) {
      character._equippedForgedBlueprints = { mainHand: null, offHand: null };
    }
    if (!character._equippedBedrockInscriptions) {
      character._equippedBedrockInscriptions = { mainHand: null, offHand: null };
    }
    if (!character._equippedMonsterCores) {
      character._equippedMonsterCores = { mainHand: null, offHand: null };
    }

    const incomingInsc = typeof weaponOrId === 'object' ? weaponOrId?.bedrockInscription || null : null;
    const incomingRes = typeof weaponOrId === 'object' ? weaponOrId?.bedrockResonance || null : null;
    const incomingCore = typeof weaponOrId === 'object' ? weaponOrId?.inlaidMonsterCore || null : null;

    if (bp.slot === 'offHand') {
      // 若原先装备双手武器，装盾时自动卸除双手冲突
      const curMain = character._equippedForgedBlueprints.mainHand;
      if (curMain?.twoHanded || curMain?.slot === 'dualHands') {
        character._equippedForgedBlueprints.mainHand = null;
        character._equippedBedrockInscriptions.mainHand = null;
      }
      character._equippedForgedBlueprints.offHand = bp;
      character._equippedBedrockInscriptions.offHand = incomingInsc;
      character._equippedMonsterCores.offHand = incomingCore;
    } else if (bp.twoHanded || bp.slot === 'dualHands') {
      character._equippedForgedBlueprints.mainHand = bp;
      character._equippedForgedBlueprints.offHand = null;
      character._equippedBedrockInscriptions.mainHand = incomingInsc;
      character._equippedBedrockInscriptions.offHand = null;
      character._equippedMonsterCores.mainHand = incomingCore;
      character._equippedMonsterCores.offHand = null;
    } else {
      character._equippedForgedBlueprints.mainHand = bp;
      character._equippedBedrockInscriptions.mainHand = incomingInsc;
      character._equippedMonsterCores.mainHand = incomingCore;
    }
    if (incomingRes) {
      character._equippedBedrockResonance = incomingRes;
    }

    const mainBp = character._equippedForgedBlueprints.mainHand;
    const offBp = character._equippedForgedBlueprints.offHand;
    const mainArg =
      typeof weaponOrId === 'object' && bp.slot !== 'offHand'
        ? weaponOrId
        : mainBp;
    const offArg =
      typeof weaponOrId === 'object' && bp.slot === 'offHand'
        ? weaponOrId
        : offBp;
    const profile = computeWeaponCombatProfile(character, mainArg, offArg);

    // 更新角色五版与战斗属性（完整同步 BG3CombatEngine 所需的 damageDice/attackBonus/damageBonus/onHitElemental/bedrockResonance）
    if (mainBp) {
      const weaponPayload = {
        id: mainBp.id,
        name: mainBp.nameZh,
        dice: mainBp.baseDamageDice,
        damageDice: mainBp.baseDamageDice,
        ability: profile.governingAbility,
        damageType: mainBp.damageType,
        range: mainBp.rangeMeters,
        rangeMeters: mainBp.rangeMeters,
        isHeavy: mainBp.buildType === 'heavy' || mainBp.twoHanded,
        finesse: profile.finesse,
        twoHanded: mainBp.twoHanded,
        attackBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeAttackBonus, Number(profile.upgradeAttackBonus || 0)),
        damageBonus: Math.min(V19_ANTI_INFLATION_CAPS.maxCombinedUpgradeDamageBonus, Number(profile.upgradeDamageBonus || 0)),
        critRangeMin: profile.critRangeMin,
        critChanceBonusPct: Number(profile.critChanceBonusPct || 0),
        poiseBreak: profile.effectivePoiseBreak,
        poiseBreakMultiplier: mainBp.poiseBreakMultiplier,
        onHitTargetAcPenalty: profile.onHitTargetAcPenalty,
        elementalBonus: profile.elementalBonus,
        onHitElemental: profile.elementalBonus
          ? { dice: profile.elementalBonus.dice, damageType: profile.elementalBonus.damageType }
          : null,
        bedrockInscription: profile.bedrockInscription,
        bedrockResonance: profile.bedrockResonance,
        woundEffect: mainBp.woundEffect,
        breakExecutionBonus: profile.breakExecutionBonus
      };
      if (mainBp.attackMode === 'ranged') {
        character.rangedWeapon = weaponPayload;
      } else {
        character.meleeWeapon = weaponPayload;
      }
    }

    const prevShieldAc = Number(character._forgedShieldAcApplied || 0);
    const baseAc = Number(character.ac ?? character.baseAC ?? 15) - prevShieldAc;
    character._forgedShieldAcApplied = profile.acBonus;
    character.ac = baseAc + profile.acBonus;

    const prevMoveBonus = Number(character._forgedMoveBonusApplied || 0);
    const baseMove = Number(character.maxMove ?? character.baseMoveSpeed ?? 9.0) - prevMoveBonus;
    character._forgedMoveBonusApplied = profile.moveSpeedBonusM;
    character.maxMove = Number((baseMove + profile.moveSpeedBonusM).toFixed(1));
    character.moveLeft = character.maxMove;
    if (character.resources && typeof character.resources === 'object') {
      character.resources.maxMove = character.maxMove;
      character.resources.move = character.maxMove;
    }

    character.equippedWeaponCombatProfile = profile;
    character.equippedWeaponVisualSpec = profile.visualSculptSpec;
    character.equippedOffhandVisualSpec = profile.offhandVisualSpec;

    const injectedSkills = injectWeaponSkillIntoCharacter(character, profile, bp.slot);

    // 同步 HUD 行囊装备槽显示
    if (externalData && typeof externalData === 'object') {
      if (!externalData.equipped || typeof externalData.equipped !== 'object') {
        externalData.equipped = {};
      }
      if (bp.slot === 'offHand') {
        externalData.equipped.offHand = {
          id: bp.id,
          name: bp.nameZh,
          rarity: bp.rarity,
          icon: bp.svgIconKey,
          oilIconKey: bp.oilIconKey,
          shortSummaryZh: bp.shortSummaryZh,
          coreBadgesZh: [...bp.coreBadgesZh],
          stat: `AC +${bp.acBonus} | 削韧 ${profile.effectivePoiseBreak}`,
          affixes: (WEAPON_BUILD_ARCHETYPES[bp.buildType] || (bp.buildType === 'elemental' ? WEAPON_BUILD_ARCHETYPES.runic : WEAPON_BUILD_ARCHETYPES.agile)).traitPillListZh.map((t) => ({ labelZh: t }))
        };
        if (externalData.equipped.mainHand?.twoHanded) {
          externalData.equipped.mainHand = { name: '单手空置', stat: '可配单手兵刃', icon: 'icon_sword' };
        }
      } else if (bp.slot === 'dualHands') {
        externalData.equipped.mainHand = {
          id: bp.id,
          name: `${bp.nameZh}（主刃）`,
          rarity: bp.rarity,
          icon: bp.svgIconKey,
          oilIconKey: bp.oilIconKey,
          twoHanded: true,
          shortSummaryZh: bp.shortSummaryZh,
          coreBadgesZh: [...bp.coreBadgesZh],
          stat: `${profile.fullDamageFormula} | 命中 ${profile.attackRollFormula}`,
          affixes: (WEAPON_BUILD_ARCHETYPES[bp.buildType] || (bp.buildType === 'elemental' ? WEAPON_BUILD_ARCHETYPES.runic : WEAPON_BUILD_ARCHETYPES.agile)).traitPillListZh.map((t) => ({ labelZh: t }))
        };
        externalData.equipped.offHand = {
          id: `${bp.id}_off`,
          name: `${bp.nameZh}（副刃）`,
          rarity: bp.rarity,
          icon: bp.svgIconKey,
          oilIconKey: bp.oilIconKey,
          stat: `成对双持 | 暴击 ${profile.critRangeText}`
        };
      } else {
        externalData.equipped.mainHand = {
          id: bp.id,
          name: bp.nameZh,
          rarity: bp.rarity,
          icon: bp.svgIconKey,
          oilIconKey: bp.oilIconKey,
          twoHanded: bp.twoHanded,
          shortSummaryZh: bp.shortSummaryZh,
          coreBadgesZh: [...bp.coreBadgesZh],
          stat: `${profile.fullDamageFormula} | 削韧 ${profile.effectivePoiseBreak}`,
          affixes: (WEAPON_BUILD_ARCHETYPES[bp.buildType] || (bp.buildType === 'elemental' ? WEAPON_BUILD_ARCHETYPES.runic : WEAPON_BUILD_ARCHETYPES.agile)).traitPillListZh.map((t) => ({ labelZh: t }))
        };
        if (bp.twoHanded) {
          externalData.equipped.offHand = {
            id: `${bp.id}_grip`,
            name: '双手稳固握持',
            icon: bp.svgIconKey,
            stat: `射程 ${profile.rangeMeters}m | 暴击 ${profile.critRangeText}`
          };
        }
      }
    }

    return {
      ok: true,
      blueprint: bp,
      combatProfile: profile,
      injectedSkills,
      visualSculptSpec: profile.visualSculptSpec,
      offhandVisualSpec: profile.offhandVisualSpec
    };
  }

  /**
   * 一键【开炉铸造并装备】：锻造扣费 + 装备属性重算 + 快捷栏战技注入 + 返回 3D 微体素换装参数。
   */
  forgeAndEquip(weaponId, character = {}, externalData = null, options = {}) {
    const forged = this.forgeWeapon(weaponId, externalData, options);
    if (!forged.ok) return forged;

    const equipped = this.equipForgedWeapon(character, forged.forgedItem, externalData);
    return {
      ...forged,
      ...equipped
    };
  }

  /**
   * 实例化实体三维微体素【炉火铁匠锻造工坊建筑】(10.2m x 8.4m x 8.0m + -1.35m 找平毛石地基裙座)。
   */
  buildForgeBuilding3D(forgeConfig = {}, sharedMats = null) {
    return buildMasterBlacksmithForgeBuilding3D(forgeConfig, sharedMats);
  }

  /**
   * 获取指定铁匠锻造工坊的建筑尺寸、世界包围盒与交互热点信息。
   */
  getForgeBuildingInfo(forgeIdOrConfig = {}) {
    return getBlacksmithForgeBuildingInfo(forgeIdOrConfig);
  }

  /**
   * 获取世界各大城邦与峡谷驿站的铁匠锻造工坊标准安置列表。
   */
  getForgeWorldPlacements() {
    return getBlacksmithForgeWorldPlacements();
  }

  /**
   * 获取铁匠锻造工坊植被/碎石排斥包围盒列表。
   */
  getForgeExclusionZones() {
    return getBlacksmithForgeExclusionZones();
  }

  /**
   * 创建物理级高反差三点炉火金属布光 3D 武器检视转台实例。
   */
  createWeaponTurntableStage3D(options = {}) {
    return new WeaponTurntableRenderer3D(options);
  }

  /**
   * 构建任意一把百兵谱兵刃的高反差转台 3D 微体素展示网格。
   */
  buildWeaponTurntableMesh3D(weaponOrId, options = {}) {
    return buildForgedWeaponTurntableMesh3D(weaponOrId, options);
  }

  listAll91WeaponBlueprints() {
    return listAllRegisteredWeaponBlueprintsV19();
  }

  maintainWeaponWithHoningOilAtAnvil(weaponObj, options = {}) {
    return maintainWeaponWithHoningOilAtAnvil(weaponObj, { ...options, workshop: this });
  }

  forgeWeaponOrHardwareFromSmeltedIngotAtAnvil(arg1 = {}, arg2 = null, arg3 = null) {
    return forgeWeaponOrHardwareFromSmeltedIngotAtAnvil(arg1, arg2, {
      ...(typeof arg3 === 'object' && arg3 ? arg3 : {}),
      workshop: this
    });
  }
}

let DEFAULT_SHARED_SMITHING_WORKSHOP = null;

/**
 * 独立导出接口：开炉锻造交通坐骑马鞍、灰耳驮驴加固双层皮货篓、晨星青纹银重装马铠或皇家狮鹫御风金鞍。
 */
export function forgeMountTackOrBarding(tackId, partyOrExternalData = null, options = {}) {
  const workshop =
    options?.workshop instanceof WeaponSmithingWorkshop
      ? options.workshop
      : (DEFAULT_SHARED_SMITHING_WORKSHOP || (DEFAULT_SHARED_SMITHING_WORKSHOP = new WeaponSmithingWorkshop()));
  return workshop.forgeMountTackOrBarding(tackId, partyOrExternalData, options);
}

/**
 * V18 R3-03 独立导出接口：开炉锻造或鉴定解锁 12 把异世界与《地下料理》标志传世神兵。
 */
export function forgeIsekaiSignatureWeapon(weaponId, partyOrExternalData = null, options = {}) {
  const workshop =
    options?.workshop instanceof WeaponSmithingWorkshop
      ? options.workshop
      : (DEFAULT_SHARED_SMITHING_WORKSHOP || (DEFAULT_SHARED_SMITHING_WORKSHOP = new WeaponSmithingWorkshop()));
  return workshop.forgeIsekaiSignatureWeapon(weaponId, partyOrExternalData, options);
}

/* ============================================================================
 * V19 R7-03: 高炉 16 类冶金合金锭/剑坯/五金 -> 实体铁砧 (<= 4.5m) 91 把三维武器开刃、
 * 防锈磨刃油保养及远洋船壳铆接/驿站车马钉掌闭环（严格遵守 D&D 5e 有界精度 <= +5 硬封顶）
 * ========================================================================== */

export const SMELTED_INGOT_AND_CASTING_PROFILES_16 = Object.freeze({
  ingot_tin_pewter: Object.freeze({
    castingId: 'ingot_tin_pewter',
    itemId: 'ingot_tin_pewter',
    nameZh: '精炼锡铅白镴锭',
    thermalZoneId: 'low_650c',
    alloyTier: 1,
    canForgeWeapons: true,
    alloyAttackBonus: 0,
    alloyDamageBonus: 0,
    alloyPoiseBonus: 0,
    maxDurability: 95,
    traitZh: '低温白镴嵌饰与轻便副手灯具铸材'
  }),
  ingot_red_copper: Object.freeze({
    castingId: 'ingot_red_copper',
    itemId: 'ingot_red_copper',
    nameZh: '标准赤铜锭',
    thermalZoneId: 'mid_1080c',
    alloyTier: 1,
    canForgeWeapons: true,
    alloyAttackBonus: 0,
    alloyDamageBonus: 0,
    alloyPoiseBonus: 0,
    maxDurability: 105,
    traitZh: '韧性赤铜护手箍与法杖导魔铜环'
  }),
  ingot_tin_bronze: Object.freeze({
    castingId: 'ingot_tin_bronze',
    itemId: 'ingot_tin_bronze',
    nameZh: '经典锡青铜合金锭',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 0,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 1,
    maxDurability: 125,
    saltwaterRustProof: true,
    traitZh: '古典锡青铜硬刃与盾面，耐海水盐雾侵蚀'
  }),
  ingot_naval_brass: Object.freeze({
    castingId: 'ingot_naval_brass',
    itemId: 'ingot_naval_brass',
    nameZh: '耐蚀海事黄铜锭',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 0,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 1,
    maxDurability: 130,
    saltwaterRustProof: true,
    canRepairShipHull: true,
    hullRepairHpPerUnit: 25,
    traitZh: '远洋海事黄铜护篮、弩机齿轮与防蚀船壳包板'
  }),
  ingot_sterling_silver: Object.freeze({
    castingId: 'ingot_sterling_silver',
    itemId: 'ingot_sterling_silver',
    nameZh: '精炼纯白银锭',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 1,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 0,
    maxDurability: 118,
    countsAsSilvered: true,
    traitZh: '纯银包刃驱邪，对亡灵与兽化魔物视为银质武器'
  }),
  ingot_fine_gold: Object.freeze({
    castingId: 'ingot_fine_gold',
    itemId: 'ingot_fine_gold',
    nameZh: '足赤黄金锭',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 1,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 0,
    maxDurability: 118,
    traitZh: '足金错金符槽，增幅圣仪香炉与魔导器以太导流'
  }),
  ingot_cast_pig_iron: Object.freeze({
    castingId: 'ingot_cast_pig_iron',
    itemId: 'ingot_cast_pig_iron',
    nameZh: '高炉灰口生铁锭',
    thermalZoneId: 'high_1380c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 0,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 2,
    maxDurability: 125,
    traitZh: '高炉厚重铸铁芯，适于重锤、链枷与铁箍塔盾'
  }),
  ingot_folded_fine_steel: Object.freeze({
    castingId: 'ingot_folded_fine_steel',
    itemId: 'ingot_folded_fine_steel',
    nameZh: '百炼精钢锭',
    thermalZoneId: 'high_1380c',
    alloyTier: 3,
    canForgeWeapons: true,
    alloyAttackBonus: 1,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 2,
    maxDurability: 150,
    traitZh: '千锤折叠去渣百炼精钢，刚柔并济久战不卷刃'
  }),
  ingot_damascus_pattern_steel: Object.freeze({
    castingId: 'ingot_damascus_pattern_steel',
    itemId: 'ingot_damascus_pattern_steel',
    nameZh: '大马士革花纹钢锭',
    thermalZoneId: 'high_1380c',
    alloyTier: 3,
    canForgeWeapons: true,
    alloyAttackBonus: 1,
    alloyDamageBonus: 2,
    alloyPoiseBonus: 2,
    maxDurability: 165,
    traitZh: '黑曜渗碳流水花纹钢，切金断玉锋芒凌厉'
  }),
  ingot_deepwell_mithril_alloy: Object.freeze({
    castingId: 'ingot_deepwell_mithril_alloy',
    itemId: 'ingot_deepwell_mithril_alloy',
    nameZh: '深井青纹银轻甲合金锭',
    thermalZoneId: 'extreme_1620c',
    alloyTier: 4,
    canForgeWeapons: true,
    alloyAttackBonus: 2,
    alloyDamageBonus: 2,
    alloyPoiseBonus: 2,
    maxDurability: 185,
    countsAsSilvered: true,
    saltwaterRustProof: true,
    traitZh: '深井青纹银羽量级合金，极致轻灵迅捷兼具卓绝导魔'
  }),
  ingot_mantle_orichalcum: Object.freeze({
    castingId: 'ingot_mantle_orichalcum',
    itemId: 'ingot_mantle_orichalcum',
    nameZh: '神代山铜重铸锭',
    thermalZoneId: 'extreme_1620c',
    alloyTier: 4,
    canForgeWeapons: true,
    alloyAttackBonus: 2,
    alloyDamageBonus: 2,
    alloyPoiseBonus: 4,
    maxDurability: 210,
    saltwaterRustProof: true,
    traitZh: '地幔神代山铜至高重铸，破甲削韧与母岩共鸣巅峰'
  }),
  blank_fine_steel_sword: Object.freeze({
    castingId: 'blank_fine_steel_sword',
    itemId: 'blank_fine_steel_sword',
    nameZh: '百炼精钢剑坯',
    thermalZoneId: 'high_1380c',
    alloyTier: 3,
    canForgeWeapons: true,
    isPreformedWeaponBlank: true,
    goldDiscountPct: 50,
    alloyAttackBonus: 1,
    alloyDamageBonus: 1,
    alloyPoiseBonus: 2,
    maxDurability: 155,
    traitZh: '高炉砂模直浇精钢剑坯，上铁砧热锻开刃事半功倍'
  }),
  hardware_bronze_ship_rivets: Object.freeze({
    castingId: 'hardware_bronze_ship_rivets',
    itemId: 'hardware_bronze_ship_rivets',
    nameZh: '耐蚀青铜船钉铆件组',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: false,
    canRepairShipHull: true,
    hullRepairHpPerUnit: 35,
    saltwaterWardDays: 7,
    traitZh: '船坞铁砧铆接加固船壳龙骨，修复船体耐久并防海水锈蚀'
  }),
  hardware_forged_horseshoes: Object.freeze({
    castingId: 'hardware_forged_horseshoes',
    itemId: 'hardware_forged_horseshoes',
    nameZh: '精铁防滑马蹄铁组',
    thermalZoneId: 'high_1380c',
    alloyTier: 3,
    canForgeWeapons: false,
    canRepairCarriageAndShoeMount: true,
    carriageDurabilityRestorePerUnit: 40,
    mountHighwaySpeedBonusPct: 12,
    traitZh: '驿站铁砧热装钉掌与加固车轮铁箍，修复驿车损耗并稳蹄提速'
  }),
  blank_silver_gilded_tableware: Object.freeze({
    castingId: 'blank_silver_gilded_tableware',
    itemId: 'blank_silver_gilded_tableware',
    nameZh: '金银餐具器皿坯',
    thermalZoneId: 'mid_1080c',
    alloyTier: 2,
    canForgeWeapons: true,
    alloyAttackBonus: 1,
    alloyDamageBonus: 0,
    alloyPoiseBonus: 0,
    maxDurability: 115,
    countsAsSilvered: true,
    traitZh: '细工铁砧锤揲成型为皇家鎏金银爵餐具或圣仪香炉组件'
  }),
  empty_glass_vial: Object.freeze({
    castingId: 'glass_clear_apothecary_vials',
    itemId: 'empty_glass_vial',
    nameZh: '清透空玻璃药瓶与窗玻坯',
    thermalZoneId: 'high_1380c',
    alloyTier: 2,
    canForgeWeapons: false,
    canRepairStormLantern: true,
    lanternDurabilityRestore: 50,
    traitZh: '镶配防风提灯透光玻罩，或转交炼金蒸馏台盛装药水与剑油'
  })
});

function anvilInvGet(inv, itemId) {
  if (!inv || !itemId) return 0;
  if (inv instanceof Map) return Number(inv.get(itemId) || 0);
  return Number(inv[itemId] || 0);
}

function anvilInvConsume(inv, itemId, qty = 1) {
  const cur = anvilInvGet(inv, itemId);
  if (cur < qty) return false;
  const next = cur - qty;
  if (inv instanceof Map) {
    if (next <= 0) inv.delete(itemId);
    else inv.set(itemId, next);
  } else {
    if (next <= 0) delete inv[itemId];
    else inv[itemId] = next;
  }
  return true;
}

function anvilInvAdd(inv, itemId, qty = 1) {
  if (!inv || !itemId || qty <= 0) return;
  if (inv instanceof Map) {
    inv.set(itemId, (inv.get(itemId) || 0) + qty);
  } else if (typeof inv === 'object') {
    inv[itemId] = (Number(inv[itemId]) || 0) + qty;
  }
}

const ORDERED_WEAPON_FORGING_INGOT_PRIORITY = Object.freeze([
  'ingot_mantle_orichalcum',
  'ingot_deepwell_mithril_alloy',
  'ingot_damascus_pattern_steel',
  'blank_fine_steel_sword',
  'ingot_folded_fine_steel',
  'ingot_sterling_silver',
  'ingot_fine_gold',
  'ingot_naval_brass',
  'ingot_tin_bronze',
  'ingot_cast_pig_iron',
  'ingot_red_copper',
  'ingot_tin_pewter'
]);

/**
 * Uses craftable `tactical_antirust_honing_oil` (防锈磨刃油) at a physical anvil (`<= 4.5m`) to restore
 * weapon durability to 100%, remove saltwater rust/blunting, and add +1 honed edge damage (strictly capped <= +5 total!).
 */
export function maintainWeaponWithHoningOilAtAnvil(weaponObj, options = {}) {
  const proximityOpts = {
    ...options,
    requiresPhysicalAnvilProximity: options.requiresPhysicalAnvilProximity !== false
  };
  const anvilCheck = verifyPhysicalAnvilProximity(proximityOpts);
  if (!anvilCheck.ok) return anvilCheck;

  if (!weaponObj || typeof weaponObj !== 'object') {
    return { ok: false, reason: 'INVALID_WEAPON_OBJECT', errorZh: '未指定待打磨保养的兵刃实例' };
  }

  const oilId = options.oilItemId || 'tactical_antirust_honing_oil';
  const oilSpec =
    TACTICAL_OILS_AND_SAPPER_TOOLS_12.find((o) => o.id === oilId) ||
    TACTICAL_OILS_AND_SAPPER_TOOLS_12.find((o) => o.id === 'tactical_antirust_honing_oil');

  if (options.inventory && options.freeMaintenance !== true) {
    if (!anvilInvConsume(options.inventory, oilSpec.id, 1)) {
      return {
        ok: false,
        reason: 'MISSING_HONING_OIL',
        requiredItemId: oilSpec.id,
        errorZh: `背包内缺少【${oilSpec.nameZh}】（需在炼金台以石英硅砂、纯蜂蜡与亚麻籽油调制）`
      };
    }
  }

  const maxDur = Math.max(100, Number(weaponObj.maxDurability || 140));
  weaponObj.maxDurability = maxDur;
  weaponObj.durability = maxDur;
  weaponObj.isRusted = false;
  weaponObj.isBlunted = false;
  weaponObj.saltwaterRustWardRounds = Number(oilSpec.boundedEffect?.durationRounds || 10);
  weaponObj.honingOilDamageBonus = Number(oilSpec.boundedEffect?.flatWeaponDamageBonus || 1);

  const boundedTotals = recomputeBoundedWeaponTotalBonusesV19(weaponObj);
  return {
    ok: true,
    mode: 'maintain_with_honing_oil',
    weapon: weaponObj,
    durability: weaponObj.durability,
    maxDurability: weaponObj.maxDurability,
    saltwaterRustWardRounds: weaponObj.saltwaterRustWardRounds,
    totalWeaponAttackBonus: boundedTotals.totalWeaponAttackBonus,
    totalWeaponDamageBonus: boundedTotals.totalWeaponDamageBonus,
    antiInflationClamped: boundedTotals.antiInflationClamped,
    messageZh: `已在铁砧砥石架涂抹【${oilSpec.nameZh}】精细开锋保养，【${weaponObj.nameZh || weaponObj.name}】耐久恢复至 ${maxDur}/${maxDur}（总武器伤害加值 +${boundedTotals.totalWeaponDamageBonus}，有界封顶 <= +5）。`
  };
}

/**
 * V19 R7-03 Master Closed-Loop Entrypoint:
 * Connects Blast-Furnace smelted ingots, sword blanks, ship rivets & forged horseshoes (`METALLURGY_CASTING_16_CATALOG`)
 * directly to the physical Blacksmith / Dockyard / Coaching-Post Anvil (`verifyPhysicalAnvilProximity <= 4.5m`):
 *   1) Forges ANY of the 91 3D micro-voxel weapons & shields across all 12 classes from smelted ingots/blanks;
 *   2) Repairs seafaring vessel hulls & keels using corrosion-resistant bronze ship rivets (`hardware_bronze_ship_rivets`);
 *   3) Repairs coaching carriages/wagons & shoes mounts using forged iron horseshoes (`hardware_forged_horseshoes`);
 *   4) Maintains & hones existing weapons using `tactical_antirust_honing_oil`;
 *   5) Strictly enforces D&D 5e Bounded Accuracy: even Mythic Orichalcum / Deepwell Veinsilver + `+3` enhancement
 *      + Honing Oil + Bedrock + Monster Core is hard-capped at `totalWeaponAttackBonus <= +5` & `totalWeaponDamageBonus <= +5`!
 */
export function forgeWeaponOrHardwareFromSmeltedIngotAtAnvil(arg1 = {}, arg2 = null, arg3 = null) {
  let opts = {};
  if (typeof arg1 === 'string') {
    if (typeof arg2 === 'string') {
      opts = { ...(typeof arg3 === 'object' && arg3 ? arg3 : {}), targetId: arg1, primaryIngotId: arg2 };
    } else if (arg2 instanceof Map) {
      opts = { ...(typeof arg3 === 'object' && arg3 ? arg3 : {}), targetId: arg1, inventory: arg2 };
    } else if (typeof arg2 === 'object' && arg2 !== null) {
      opts = { ...arg2, ...(typeof arg3 === 'object' && arg3 ? arg3 : {}), targetId: arg1 };
    } else {
      opts = { targetId: arg1 };
    }
  } else if (typeof arg1 === 'object' && arg1 !== null) {
    opts = { ...arg1 };
  }

  const proximityOpts = {
    ...opts,
    requiresPhysicalAnvilProximity: opts.requiresPhysicalAnvilProximity !== false
  };
  const anvilCheck = verifyPhysicalAnvilProximity(proximityOpts);
  if (!anvilCheck.ok) return anvilCheck;

  const inventory = opts.inventory || opts.externalData?.inventory || null;
  const requestedTargetId = opts.weaponId || opts.blueprintId || opts.targetId || null;
  const primaryIngotRaw = opts.primaryIngotId || opts.ingotId || opts.smeltedIngotId || opts.hardwareItemId || null;

  // Mode D: Weapon maintenance & rust removal with honing oil
  if (
    opts.mode === 'maintain_with_honing_oil' ||
    primaryIngotRaw === 'tactical_antirust_honing_oil' ||
    (opts.weaponInstance && opts.applyHoningOilOnly === true)
  ) {
    return maintainWeaponWithHoningOilAtAnvil(opts.weaponInstance || opts.weaponObj, {
      ...proximityOpts,
      inventory
    });
  }

  // Mode B: Maritime ship hull & keel riveting repair (`hardware_bronze_ship_rivets` / `ingot_naval_brass`)
  if (
    opts.mode === 'repair_ship' ||
    Boolean(opts.vesselTarget) ||
    requestedTargetId === 'repair_ship' ||
    primaryIngotRaw === 'hardware_bronze_ship_rivets'
  ) {
    const rivetId =
      primaryIngotRaw && SMELTED_INGOT_AND_CASTING_PROFILES_16[primaryIngotRaw]?.canRepairShipHull
        ? primaryIngotRaw
        : anvilInvGet(inventory, 'hardware_bronze_ship_rivets') > 0
          ? 'hardware_bronze_ship_rivets'
          : 'ingot_naval_brass';
    const profile = SMELTED_INGOT_AND_CASTING_PROFILES_16[rivetId] || SMELTED_INGOT_AND_CASTING_PROFILES_16.hardware_bronze_ship_rivets;
    const unitsToUse = Math.max(1, Number(opts.hardwareQty || opts.qty || 1) | 0);

    if (opts.consumeFromInventory !== false) {
      if (!inventory || !anvilInvConsume(inventory, rivetId, unitsToUse)) {
        return {
          ok: false,
          reason: 'MISSING_SHIP_REPAIR_RIVETS',
          requiredItemId: rivetId,
          errorZh: `背包缺少高炉铸造的【${profile.nameZh}】，请先冶炼赤铜与锡石浇铸船钉铆件`
        };
      }
    }

    const vessel = opts.vesselTarget || { vesselId: 'twin_mast_caravel', hullHp: 85, maxHullHp: 140 };
    const maxHullHp = Math.max(40, Number(vessel.maxHullHp || 140));
    const beforeHp = Math.max(0, Number(vessel.hullHp ?? maxHullHp - 35));
    const restored = unitsToUse * (profile.hullRepairHpPerUnit || 35);
    vessel.maxHullHp = maxHullHp;
    vessel.hullHp = Math.min(maxHullHp, beforeHp + restored);
    vessel.hullLeakStacks = 0;
    vessel.bronzeRivetedSaltwaterWardDays = Number(profile.saltwaterWardDays || 7);

    return {
      ok: true,
      mode: 'repair_ship',
      anvilDistanceM: anvilCheck.distanceM,
      consumedHardwareId: rivetId,
      consumedQty: unitsToUse,
      hullHpBefore: beforeHp,
      hullHpAfter: vessel.hullHp,
      maxHullHp,
      saltwaterWardDays: vessel.bronzeRivetedSaltwaterWardDays,
      vessel,
      messageZh: `已在海港船坞铁砧将【${profile.nameZh}】x${unitsToUse} 热铆入船壳肋板，船体耐久由 ${beforeHp} 修复至 ${vessel.hullHp}/${maxHullHp}，并获 ${vessel.bronzeRivetedSaltwaterWardDays} 日防盐蚀保护。`
    };
  }

  // Mode C: Coaching carriage wheel/axle reinforcement & mount farrier horseshoe shoeing (`hardware_forged_horseshoes`)
  if (
    opts.mode === 'repair_carriage_or_shoe_mount' ||
    Boolean(opts.mountOrCarriageTarget) ||
    requestedTargetId === 'repair_carriage_or_shoe_mount' ||
    primaryIngotRaw === 'hardware_forged_horseshoes'
  ) {
    const shoeId = 'hardware_forged_horseshoes';
    const profile = SMELTED_INGOT_AND_CASTING_PROFILES_16[shoeId];
    const unitsToUse = Math.max(1, Number(opts.hardwareQty || opts.qty || 1) | 0);

    if (opts.consumeFromInventory !== false) {
      if (!inventory || !anvilInvConsume(inventory, shoeId, unitsToUse)) {
        return {
          ok: false,
          reason: 'MISSING_FORGED_HORSESHOES',
          requiredItemId: shoeId,
          errorZh: `背包缺少高炉铸造的【${profile.nameZh}】，请先在1380C高炉以赤铁精矿浇铸防滑马蹄铁`
        };
      }
    }

    const target = opts.mountOrCarriageTarget || { targetId: 'coaching_carriage_and_courser', durability: 60, maxDurability: 100 };
    const maxDur = Math.max(60, Number(target.maxDurability || 100));
    const beforeDur = Math.max(0, Number(target.durability ?? 60));
    const restored = unitsToUse * profile.carriageDurabilityRestorePerUnit;
    target.maxDurability = maxDur;
    target.durability = Math.min(maxDur, beforeDur + restored);
    target.horseshoeCondition = 100;
    target.highwaySpeedBonusPct = Math.max(Number(target.highwaySpeedBonusPct || 0), profile.mountHighwaySpeedBonusPct);
    target.hoofSlipImmune = true;

    return {
      ok: true,
      mode: 'repair_carriage_or_shoe_mount',
      anvilDistanceM: anvilCheck.distanceM,
      consumedHardwareId: shoeId,
      consumedQty: unitsToUse,
      durabilityBefore: beforeDur,
      durabilityAfter: target.durability,
      maxDurability: maxDur,
      highwaySpeedBonusPct: target.highwaySpeedBonusPct,
      target,
      messageZh: `已在驿站铁砧热锻钉装【${profile.nameZh}】x${unitsToUse} 并箍紧车轮铁圈，车马耐久由 ${beforeDur} 恢复至 ${target.durability}/${maxDur}，官道行进提速 +${target.highwaySpeedBonusPct}%。`
    };
  }

  // Mode A: Forge ANY of the 91 3D micro-voxel weapons & shields from player-smelted ingots / sword blanks
  const bp = resolveWeaponBlueprintById(requestedTargetId);
  if (!bp) {
    return {
      ok: false,
      reason: 'UNKNOWN_WEAPON_BLUEPRINT',
      weaponId: requestedTargetId,
      errorZh: `未找到百兵谱三维武器或盾牌锻造蓝图：${String(requestedTargetId)}`
    };
  }

  // Determine which smelted ingot / sword blank to consume
  let chosenIngotId = primaryIngotRaw;
  if (chosenIngotId === 'mithral_ingot' || chosenIngotId === 'mithril_ingot') {
    chosenIngotId = anvilInvGet(inventory, 'ingot_deepwell_mithril_alloy') > 0 ? 'ingot_deepwell_mithril_alloy' : chosenIngotId;
  } else if (chosenIngotId === 'iron_ingot') {
    chosenIngotId = anvilInvGet(inventory, 'blank_fine_steel_sword') > 0
      ? 'blank_fine_steel_sword'
      : anvilInvGet(inventory, 'ingot_folded_fine_steel') > 0
        ? 'ingot_folded_fine_steel'
        : 'ingot_cast_pig_iron';
  }

  if (!chosenIngotId && inventory) {
    const isBladeFamily = ['longswords', 'greatswords_nodachi', 'rapiers', 'twin_daggers'].includes(bp.familyId);
    if (isBladeFamily && anvilInvGet(inventory, 'blank_fine_steel_sword') > 0) {
      chosenIngotId = 'blank_fine_steel_sword';
    } else {
      chosenIngotId = ORDERED_WEAPON_FORGING_INGOT_PRIORITY.find((id) => anvilInvGet(inventory, id) > 0) || null;
    }
  }

  const ingotProfile = chosenIngotId ? SMELTED_INGOT_AND_CASTING_PROFILES_16[chosenIngotId] : null;
  if (!ingotProfile || !ingotProfile.canForgeWeapons) {
    return {
      ok: false,
      reason: 'INSUFFICIENT_SMELTED_INGOTS',
      weaponId: bp.id,
      errorZh: `锻造【${bp.nameZh}】需要在高炉亲手冶炼出的金属锭或精钢剑坯（当前未检测到可用锭坯）`
    };
  }

  const requiredIngotQty = Math.max(1, Number(opts.ingotQty || 1) | 0);
  const consumedIngots = [];

  if (opts.consumeFromInventory !== false) {
    if (!inventory || !anvilInvConsume(inventory, chosenIngotId, requiredIngotQty)) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_SMELTED_INGOTS',
        weaponId: bp.id,
        requiredIngotId: chosenIngotId,
        requiredQty: requiredIngotQty,
        errorZh: `背包内缺少高炉冶炼的【${ingotProfile.nameZh}】x${requiredIngotQty}，无法在铁砧开刃锻造【${bp.nameZh}】`
      };
    }
    consumedIngots.push({
      itemId: chosenIngotId,
      nameZh: ingotProfile.nameZh,
      thermalZoneId: ingotProfile.thermalZoneId,
      qty: requiredIngotQty
    });

    // Optional secondary ingot if caller explicitly provided secondaryIngotId
    if (opts.secondaryIngotId && SMELTED_INGOT_AND_CASTING_PROFILES_16[opts.secondaryIngotId]) {
      const secProf = SMELTED_INGOT_AND_CASTING_PROFILES_16[opts.secondaryIngotId];
      if (!anvilInvConsume(inventory, opts.secondaryIngotId, 1)) {
        anvilInvAdd(inventory, chosenIngotId, requiredIngotQty);
        return {
          ok: false,
          reason: 'INSUFFICIENT_SECONDARY_INGOT',
          requiredIngotId: opts.secondaryIngotId,
          errorZh: `背包内缺少副配冶金锭【${secProf.nameZh}】`
        };
      }
      consumedIngots.push({
        itemId: opts.secondaryIngotId,
        nameZh: secProf.nameZh,
        thermalZoneId: secProf.thermalZoneId,
        qty: 1
      });
    }
  }

  const workshop =
    opts.workshop instanceof WeaponSmithingWorkshop
      ? opts.workshop
      : (DEFAULT_SHARED_SMITHING_WORKSHOP || (DEFAULT_SHARED_SMITHING_WORKSHOP = new WeaponSmithingWorkshop()));

  // Forge base 3D weapon instance via workshop (materials already paid directly with player's smelted ingots!)
  const baseRes = ISEKAI_SIGNATURE_WEAPONS_BY_ID[bp.id]
    ? workshop.forgeIsekaiSignatureWeapon(bp.id, opts.externalData || null, {
        ...proximityOpts,
        freeTrialForge: true,
        inlayCoreId: opts.inlayCoreId || null,
        bedrockTier: opts.bedrockTier || null,
        resonantSetId: opts.resonantSetId || null
      })
    : workshop.forgeWeapon(bp.id, opts.externalData || null, {
        ...proximityOpts,
        freeTrialForge: true
      });

  if (!baseRes.ok) {
    for (const c of consumedIngots) anvilInvAdd(inventory, c.itemId, c.qty);
    return baseRes;
  }

  const forgedWeapon = baseRes.forgedItem || baseRes.forgedWeapon;
  forgedWeapon.forgedAtPhysicalAnvil = true;
  forgedWeapon.anvilDistanceM = anvilCheck.distanceM;
  forgedWeapon.primaryAlloyId = ingotProfile.itemId;
  forgedWeapon.primaryAlloyNameZh = ingotProfile.nameZh;
  forgedWeapon.forgedFromSmeltedIngots = consumedIngots;
  forgedWeapon.metallurgyAttackBonus = ingotProfile.alloyAttackBonus;
  forgedWeapon.metallurgyDamageBonus = ingotProfile.alloyDamageBonus;
  forgedWeapon.metallurgyPoiseBonus = ingotProfile.alloyPoiseBonus;
  forgedWeapon.maxDurability = ingotProfile.maxDurability;
  forgedWeapon.durability = ingotProfile.maxDurability;
  forgedWeapon.countsAsSilvered = Boolean(ingotProfile.countsAsSilvered);
  forgedWeapon.saltwaterRustProof = Boolean(ingotProfile.saltwaterRustProof);
  forgedWeapon.affixes = [
    {
      id: `smelted_alloy_${ingotProfile.itemId}`,
      labelZh: `【${ingotProfile.nameZh}亲锻】${ingotProfile.traitZh}`
    },
    ...(forgedWeapon.affixes || [])
  ];

  // Optional same-anvil +1..+3 enhancement, Bedrock inscription, Monster Core inlay & Honing Oil application
  if (opts.bedrockTier && !forgedWeapon.bedrockInscription) {
    applyBedrockInscriptionToWeapon(forgedWeapon, opts.bedrockTier, opts.resonantSetId || null, proximityOpts);
  }
  if (opts.inlayCoreId && !forgedWeapon.inlaidMonsterCore) {
    inlayMonsterCoreIntoWeapon(forgedWeapon, opts.inlayCoreId, { ...proximityOpts, freeInlay: true });
  }
  if (Number(opts.enhanceToPlus) >= 1) {
    enhanceWeaponAtPhysicalAnvil(forgedWeapon, Number(opts.enhanceToPlus), {
      ...proximityOpts,
      freeEnhance: true
    });
  }
  if (opts.applyHoningOil === true) {
    const oilRes = maintainWeaponWithHoningOilAtAnvil(forgedWeapon, {
      ...proximityOpts,
      inventory,
      freeMaintenance: Boolean(opts.freeHoningOil)
    });
    if (!oilRes.ok) return oilRes;
  }

  const boundedTotals = recomputeBoundedWeaponTotalBonusesV19(forgedWeapon);

  if (inventory && opts.addForgedWeaponToInventory !== false) {
    anvilInvAdd(inventory, forgedWeapon.id, 1);
  }

  const evalChar = opts.character || {
    level: 5,
    abilities: { STR: 16, DEX: 16, CON: 14, INT: 14, WIS: 14, CHA: 12 }
  };
  const combatProfile =
    bp.slot === 'offHand'
      ? computeWeaponCombatProfile(evalChar, null, forgedWeapon)
      : computeWeaponCombatProfile(evalChar, forgedWeapon, null);

  if (opts.equipToCharacter && opts.character) {
    workshop.equipForgedWeapon(opts.character, forgedWeapon, opts.externalData || null);
  }

  return {
    ok: true,
    mode: 'forge_weapon',
    weaponId: bp.id,
    familyId: bp.familyId,
    weaponNameZh: bp.nameZh,
    primaryAlloyId: ingotProfile.itemId,
    primaryAlloyNameZh: ingotProfile.nameZh,
    consumedIngots,
    anvilDistanceM: anvilCheck.distanceM,
    forgedWeapon,
    forgedItem: forgedWeapon,
    enhanceLevel: Number(forgedWeapon.enhanceLevel || 0),
    durability: forgedWeapon.durability,
    maxDurability: forgedWeapon.maxDurability,
    totalWeaponAttackBonus: boundedTotals.totalWeaponAttackBonus,
    totalWeaponDamageBonus: boundedTotals.totalWeaponDamageBonus,
    antiInflationClamped: boundedTotals.antiInflationClamped,
    combatProfile,
    messageZh: `铁砧千锤开刃！已用高炉熔铸的【${ingotProfile.nameZh}】亲手锻出【${bp.nameZh}】（总武器命中加值 +${boundedTotals.totalWeaponAttackBonus}，总武器伤害加值 +${boundedTotals.totalWeaponDamageBonus}，耐久 ${forgedWeapon.durability}/${forgedWeapon.maxDurability}，严格遵循五版 <= +5 有界精度）。`
  };
}

/* ============================================================================
 * 实体三维微体素【炉火铁匠锻造工坊建筑】(Master Blacksmith Forge Building 3D)
 * 体量：10.20m (136 vox) x 8.40m (112 vox) x 8.025m (107 vox above Y=0)
 * 地基：-1.35m (18 vox below Y=0) 找平毛石斜坡裙座，确保山地与河谷坡地 0 悬空
 * ========================================================================== */

export const FORGE_BUILDING_VOXEL_SIZE = 0.075;

export const BLACKSMITH_FORGE_DIMENSIONS_M = Object.freeze({
  width: 10.2,
  depth: 8.4,
  height: 8.0,
  chimneyCrownHeight: 8.025,
  roofRidgeHeight: 6.375,
  foundationSkirtDepth: 1.35,
  totalVerticalSpan: 9.375,
  voxelSize: FORGE_BUILDING_VOXEL_SIZE,
  gridDims: Object.freeze({ sx: 136, sy: 125, sz: 112, groundVoxelY: 18 })
});

export const FORGE_HEARTH_POINT_LIGHT_SPEC = Object.freeze({
  colorHex: 0xff6a1a,
  intensity: 1.45,
  distance: 6.8,
  decay: 2.0,
  localPosition: Object.freeze({ x: -1.42, y: 1.32, z: -0.42 })
});

export const FORGE_PHYSICAL_PBR_PROFILES = Object.freeze({
  stone: Object.freeze({ layer: 'stone', roughness: 0.91, metalness: 0.03, envMapIntensity: 0.34 }),
  timber: Object.freeze({ layer: 'timber', roughness: 0.80, metalness: 0.03, envMapIntensity: 0.38 }),
  walnut: Object.freeze({ layer: 'walnut', roughness: 0.64, metalness: 0.05, envMapIntensity: 0.46 }),
  leather: Object.freeze({ layer: 'leather', roughness: 0.65, metalness: 0.06, envMapIntensity: 0.40 }),
  forgedIron: Object.freeze({ layer: 'forgedIron', roughness: 0.38, metalness: 0.86, envMapIntensity: 0.74 }),
  temperedSteel: Object.freeze({ layer: 'temperedSteel', roughness: 0.22, metalness: 0.85, envMapIntensity: 0.96 }),
  gildedBrass: Object.freeze({ layer: 'gildedBrass', roughness: 0.25, metalness: 0.92, envMapIntensity: 0.92 }),
  quenchWater: Object.freeze({ layer: 'quenchWater', roughness: 0.14, metalness: 0.18, envMapIntensity: 0.88 }),
  hearthEmber: Object.freeze({ layer: 'hearthEmber', roughness: 0.30, metalness: 0.04, emissiveHex: 0xff6218, emissiveIntensity: 1.65 }),
  steamWisp: Object.freeze({ layer: 'steamWisp', roughness: 0.92, metalness: 0.0, opacity: 0.36 })
});

export const BLACKSMITH_FORGE_THEMES = Object.freeze({
  crownlands_tudor: Object.freeze({
    id: 'crownlands_tudor',
    polityId: 'kingdom_morningstar',
    nameZh: '晨星王领石木重梁百兵铁匠工坊',
    rubbleBase: Object.freeze([0x5a534c, 0x6b6259, 0x4b453f, 0x776e64]),
    ashlarStone: Object.freeze([0x7c746a, 0x8b8277, 0x6d665d, 0x968c80]),
    furnaceStone: Object.freeze([0x454144, 0x544e52, 0x373438, 0x61595c]),
    firebrick: Object.freeze([0x6e2c22, 0x59221a, 0x7f3529, 0x471b15]),
    stoneMortar: 0x3c3733,
    stoneQuoin: 0x9b9184,
    plasterWall: Object.freeze([0xd8cbb6, 0xcec0a9, 0xe1d5c1]),
    timberBeam: 0x3b2618,
    timberRafter: 0x4f3421,
    walnutWood: 0x4a2c18,
    stumpOak: Object.freeze([0x5c3d24, 0x4d321d, 0x6e4a2d]),
    stumpEndGrain: 0x8c6843,
    roofSlate: Object.freeze([0x3b4048, 0x30353c, 0x474d57, 0x272b31]),
    roofRidge: 0x5c3324,
    hearthFloor: Object.freeze([0x2d2f34, 0x37383f, 0x25262b, 0x413c3b]),
    leatherBellows: 0x6b3a1e
  }),
  dwarven_ironstone: Object.freeze({
    id: 'dwarven_ironstone',
    polityId: 'commonwealth_copperanvil',
    nameZh: '铜砧矮人玄铁重炉百兵铸造坊',
    rubbleBase: Object.freeze([0x464343, 0x565251, 0x383636, 0x635e5c]),
    ashlarStone: Object.freeze([0x615c59, 0x706a66, 0x524e4c, 0x7c7570]),
    furnaceStone: Object.freeze([0x353338, 0x434046, 0x29282c, 0x4f4b52]),
    firebrick: Object.freeze([0x78291e, 0x612017, 0x8c3325, 0x4a1812]),
    stoneMortar: 0x2a2828,
    stoneQuoin: 0x877e75,
    plasterWall: Object.freeze([0x8f857b, 0x82786f, 0x9b9086]),
    timberBeam: 0x2e1f16,
    timberRafter: 0x3f2b1e,
    walnutWood: 0x422615,
    stumpOak: Object.freeze([0x523620, 0x432b19, 0x614127]),
    stumpEndGrain: 0x7d5c3b,
    roofSlate: Object.freeze([0x2e333a, 0x25292f, 0x3a4048, 0x1e2227]),
    roofRidge: 0x784722,
    hearthFloor: Object.freeze([0x24262b, 0x2e3037, 0x1d1f24, 0x383536]),
    leatherBellows: 0x5e2f17
  }),
  highland_citadel: Object.freeze({
    id: 'highland_citadel',
    polityId: 'order_silverwatch',
    nameZh: '银望高地军塞军械百兵锻造工坊',
    rubbleBase: Object.freeze([0x5e6268, 0x6e737a, 0x4d5157, 0x7c8188]),
    ashlarStone: Object.freeze([0x82878f, 0x91969e, 0x71767e, 0x9ea3ab]),
    furnaceStone: Object.freeze([0x474a52, 0x565a63, 0x393c43, 0x636770]),
    firebrick: Object.freeze([0x6b2b24, 0x57221c, 0x7d342c, 0x451a16]),
    stoneMortar: 0x3b3e44,
    stoneQuoin: 0xa8adb5,
    plasterWall: Object.freeze([0xd7dce0, 0xcad0d6, 0xe2e6ea]),
    timberBeam: 0x33251c,
    timberRafter: 0x463326,
    walnutWood: 0x472b19,
    stumpOak: Object.freeze([0x593b24, 0x4a301d, 0x69472c]),
    stumpEndGrain: 0x876441,
    roofSlate: Object.freeze([0x2c3b4d, 0x23303f, 0x36485e, 0x1b2531]),
    roofRidge: 0x4b5563,
    hearthFloor: Object.freeze([0x2a2e36, 0x343942, 0x22252c, 0x3e424b]),
    leatherBellows: 0x63351c
  }),
  obsidian_frontier: Object.freeze({
    id: 'obsidian_frontier',
    polityId: 'marches_ironthorn',
    nameZh: '铁棘边疆黑曜战炉铁匠工坊',
    rubbleBase: Object.freeze([0x363438, 0x444147, 0x29282b, 0x514d54]),
    ashlarStone: Object.freeze([0x545057, 0x625d66, 0x464349, 0x706a74]),
    furnaceStone: Object.freeze([0x2b292e, 0x37343b, 0x201e23, 0x433f47]),
    firebrick: Object.freeze([0x7a241c, 0x611c16, 0x8f2c22, 0x4a1410]),
    stoneMortar: 0x211f24,
    stoneQuoin: 0x7b7480,
    plasterWall: Object.freeze([0x756e6b, 0x68615f, 0x827a77]),
    timberBeam: 0x261d1a,
    timberRafter: 0x362823,
    walnutWood: 0x3d2316,
    stumpOak: Object.freeze([0x4d321f, 0x3d2718, 0x5c3c26]),
    stumpEndGrain: 0x785638,
    roofSlate: Object.freeze([0x25262c, 0x1d1e23, 0x30323a, 0x16171b]),
    roofRidge: 0x6e251d,
    hearthFloor: Object.freeze([0x1f2025, 0x282930, 0x18191d, 0x323036]),
    leatherBellows: 0x572617
  }),
  coastal_anchor_forge: Object.freeze({
    id: 'coastal_anchor_forge',
    regionalStyle: 'coastal_anchor_forge',
    polityId: 'freeport_tidewatch',
    nameZh: '海港船锚铁匠铺',
    rubbleBase: Object.freeze([0x6c6c66, 0x7d7c74, 0x595a55, 0x8a887e]),
    ashlarStone: Object.freeze([0xa7a293, 0xb7b1a1, 0x948f82, 0xc3bda9]),
    furnaceStone: Object.freeze([0x495057, 0x575f68, 0x3b4148, 0x666f78]),
    firebrick: Object.freeze([0x783024, 0x61251b, 0x8c3a2d, 0x4d1c15]),
    stoneMortar: 0x4e524f,
    stoneQuoin: 0xcfc9b8,
    plasterWall: Object.freeze([0xe5dfd0, 0xd8d1c0, 0xeee9dc]),
    timberBeam: 0x2c241e,
    timberRafter: 0x3d3229,
    walnutWood: 0x47311f,
    stumpOak: Object.freeze([0x57412c, 0x473422, 0x684e36]),
    stumpEndGrain: 0x876b4c,
    roofSlate: Object.freeze([0x243b47, 0x1d303a, 0x2e4a58, 0x17262e]),
    roofRidge: 0x3f626d,
    hearthFloor: Object.freeze([0x333a40, 0x3d454c, 0x292f34, 0x495056]),
    leatherBellows: 0x543824
  }),
  highland_stone_furnace: Object.freeze({
    id: 'highland_stone_furnace',
    regionalStyle: 'highland_stone_furnace',
    polityId: 'clan_highplateau',
    nameZh: '高原石炉锻坊',
    rubbleBase: Object.freeze([0x484d54, 0x565c64, 0x3b3f45, 0x646b74]),
    ashlarStone: Object.freeze([0x686e77, 0x777e88, 0x595e67, 0x858c96]),
    furnaceStone: Object.freeze([0x343840, 0x414650, 0x282b32, 0x4e545f]),
    firebrick: Object.freeze([0x7a281d, 0x621f16, 0x8f3124, 0x4c1710]),
    stoneMortar: 0x2c3036,
    stoneQuoin: 0x949ba6,
    plasterWall: Object.freeze([0x7b818a, 0x6f757e, 0x888f99]),
    timberBeam: 0x2b2019,
    timberRafter: 0x3b2c22,
    walnutWood: 0x422818,
    stumpOak: Object.freeze([0x523723, 0x422c1b, 0x61422b]),
    stumpEndGrain: 0x7f5e3e,
    roofSlate: Object.freeze([0x2b323b, 0x222830, 0x363e49, 0x1b2026]),
    roofRidge: 0x8c4a27,
    hearthFloor: Object.freeze([0x252930, 0x2f343d, 0x1e2127, 0x3a3f49]),
    leatherBellows: 0x5c3018
  }),
  rural_thatched_open_smithy: Object.freeze({
    id: 'rural_thatched_open_smithy',
    regionalStyle: 'rural_thatched_open_smithy',
    polityId: 'frontier_hamlets',
    nameZh: '村口草棚铁摊',
    rubbleBase: Object.freeze([0x5f574c, 0x6e6558, 0x4f483f, 0x7c7264]),
    ashlarStone: Object.freeze([0x756c5e, 0x847a6b, 0x665e52, 0x918676]),
    furnaceStone: Object.freeze([0x544d45, 0x635b52, 0x453f39, 0x70675d]),
    firebrick: Object.freeze([0x733224, 0x5c271c, 0x873c2c, 0x471e15]),
    stoneMortar: 0x423c34,
    stoneQuoin: 0x8c8171,
    plasterWall: Object.freeze([0xc2b399, 0xb5a58b, 0xcfc1a8]),
    timberBeam: 0x4a3320,
    timberRafter: 0x5e4229,
    walnutWood: 0x573820,
    stumpOak: Object.freeze([0x634328, 0x52361f, 0x755031]),
    stumpEndGrain: 0x947049,
    roofSlate: Object.freeze([0xb38b46, 0x9e7838, 0xc49b53, 0x87652c]),
    roofRidge: 0x6e4e24,
    hearthFloor: Object.freeze([0x54493c, 0x615546, 0x473d32, 0x6b5e4e]),
    leatherBellows: 0x6e4123
  })
});

export const REGIONAL_BLACKSMITH_FORGE_VARIANTS = Object.freeze({
  coastal_anchor_forge: Object.freeze({
    variantId: 'coastal_anchor_forge',
    theme: 'coastal_anchor_forge',
    nameZh: '海岸船锚铁匠铺',
    architectureSummaryZh: '海风珊瑚灰岩砌体、门楣巨型锻铁船锚与锚链、深海青石板瓦屋面'
  }),
  highland_stone_furnace: Object.freeze({
    variantId: 'highland_stone_furnace',
    theme: 'highland_stone_furnace',
    nameZh: '高原石炉锻坊',
    architectureSummaryZh: '干砌抗风巨石斜扶壁、全石防风外墙、加厚双风道石砌高炉与紫铜风嘴'
  }),
  rural_thatched_open_smithy: Object.freeze({
    variantId: 'rural_thatched_open_smithy',
    theme: 'rural_thatched_open_smithy',
    nameZh: '村口草棚铁摊',
    architectureSummaryZh: '四面通风敞开原木立柱、阶梯厚铺茅草斜棚、野石矮烟囱锻炉与木桶淬火槽'
  })
});

export const CANONICAL_BLACKSMITH_FORGE_CONFIGS = Object.freeze({
  forge_mill_gorge_terrace: Object.freeze({
    id: 'forge_mill_gorge_terrace',
    forgeId: 'forge_mill_gorge_terrace',
    settlementId: 'anchor_mill_gorge',
    smithNpcId: 'npc_mill_blacksmith',
    smithNameZh: '铁匠大师杜尔甘',
    theme: 'crownlands_tudor',
    nameZh: '水车峡谷老杜铁铺',
    titleZh: '老杜铁匠铺 [F]',
    subtitleZh: '双风箱赤炭高炉 | 树墩精钢大铁砧 | 淬火水槽与四流派百兵陈列架',
    relativeToAnchor: false,
    worldPos: Object.freeze({ x: -30.5, y: 6.0, z: -5.5 }),
    rotationY: 0.0,
    interactionRadius: 8.8
  }),
  forge_ravencrown_artisans: Object.freeze({
    id: 'forge_ravencrown_artisans',
    forgeId: 'forge_ravencrown_artisans',
    settlementId: 'anchor_high_town',
    smithNpcId: 'npc_ravencrown_master_smith',
    smithNameZh: '王领铸剑宗师格伦德尔',
    theme: 'crownlands_tudor',
    nameZh: '匠人街王室锻坊',
    titleZh: '王室百兵锻坊 [F]',
    subtitleZh: '王领重木敞轩铁匠工坊 | 青纹银导魔镶嵌与重装破甲兵刃总坊',
    relativeToAnchor: true,
    defaultAnchorOrigin: Object.freeze({ x: 172.0, y: 7.0, z: -95.0 }),
    anchorOffset: Object.freeze({ x: -22.5, y: 0.0, z: 14.5 }),
    worldPos: Object.freeze({ x: 149.5, y: 7.0, z: -80.5 }),
    rotationY: 0.0,
    interactionRadius: 9.2
  }),
  forge_copperanvil_great_hearth: Object.freeze({
    id: 'forge_copperanvil_great_hearth',
    forgeId: 'forge_copperanvil_great_hearth',
    settlementId: 'settlement_copperanvil_hold',
    smithNpcId: 'npc_forgelord_thorek',
    smithNameZh: '铜砧熔炉领主索瑞克',
    theme: 'dwarven_ironstone',
    nameZh: '铜砧深脉大锻坊',
    titleZh: '索瑞克深脉锻坊 [F]',
    subtitleZh: '矮人重石砌筑双风箱高炉 | 深脉青纹银与攻城重兵宗师熔炉',
    relativeToAnchor: false,
    worldPos: Object.freeze({ x: -206.0, y: 9.0, z: -186.5 }),
    rotationY: -0.52,
    interactionRadius: 9.5
  }),
  forge_silverwatch_armory: Object.freeze({
    id: 'forge_silverwatch_armory',
    forgeId: 'forge_silverwatch_armory',
    settlementId: 'anchor_faction_keep',
    smithNpcId: 'npc_silverwatch_armorer',
    smithNameZh: '银望军械铸师卡斯帕',
    theme: 'highland_citadel',
    nameZh: '银望高地军塞圣约军械锻造工坊',
    titleZh: '银望军塞百兵军械锻坊 [F]',
    subtitleZh: '高地花岗岩防风锻造前廊 | 长戟重盾与圣约符文巨剑官坊',
    relativeToAnchor: false,
    worldPos: Object.freeze({ x: 146.0, y: 8.5, z: 158.0 }),
    rotationY: 1.57,
    interactionRadius: 9.0
  })
});

const FORGE_STRATIFIED_MAT_CACHE = new Map();
const FORGE_BUILDING_GEOMETRY_CACHE = new Map();
const FORGE_SRGB_LUT = new Float32Array(256);
for (let i = 0; i < 256; i++) {
  const c = i / 255;
  FORGE_SRGB_LUT[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function forgeClamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function forgeHash3i(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

function resolveForgeTheme(themeOrId = 'crownlands_tudor') {
  if (themeOrId && typeof themeOrId === 'object' && themeOrId.ashlarStone) {
    return themeOrId;
  }
  const key = String(themeOrId || 'crownlands_tudor').trim().toLowerCase();
  if (BLACKSMITH_FORGE_THEMES[key]) return BLACKSMITH_FORGE_THEMES[key];
  if (key.includes('coastal') || key.includes('anchor') || key.includes('harbor') || key.includes('port') || key.includes('sea')) {
    return BLACKSMITH_FORGE_THEMES.coastal_anchor_forge;
  }
  if (key.includes('highland_stone') || key.includes('plateau') || key.includes('stone_furnace') || key.includes('alpine')) {
    return BLACKSMITH_FORGE_THEMES.highland_stone_furnace;
  }
  if (key.includes('rural') || key.includes('thatch') || key.includes('village') || key.includes('hamlet') || key.includes('open_smithy')) {
    return BLACKSMITH_FORGE_THEMES.rural_thatched_open_smithy;
  }
  if (key.includes('dwarf') || key.includes('copper')) return BLACKSMITH_FORGE_THEMES.dwarven_ironstone;
  if (key.includes('keep') || key.includes('silver') || key.includes('highland')) return BLACKSMITH_FORGE_THEMES.highland_citadel;
  if (key.includes('obsidian') || key.includes('ironthorn')) return BLACKSMITH_FORGE_THEMES.obsidian_frontier;
  return BLACKSMITH_FORGE_THEMES.crownlands_tudor;
}

function normalizeForgeBuilderArgs(arg1 = {}, arg2 = null) {
  const looksLikeSharedMats = (obj) =>
    Boolean(obj && typeof obj === 'object' && (obj.pbrMaterial || obj.emissiveMaterial || obj.voxelSolidMaterial));
  if (typeof arg1 === 'string') {
    const matchedTheme = BLACKSMITH_FORGE_THEMES[arg1] ? arg1 : null;
    return {
      forgeConfig: CANONICAL_BLACKSMITH_FORGE_CONFIGS[arg1] || (matchedTheme ? { forgeId: `forge_${arg1}`, theme: matchedTheme, variant: matchedTheme } : { forgeId: arg1 }),
      sharedMats: looksLikeSharedMats(arg2) ? arg2 : null
    };
  }
  if (looksLikeSharedMats(arg1)) {
    return {
      forgeConfig: typeof arg2 === 'string'
        ? (CANONICAL_BLACKSMITH_FORGE_CONFIGS[arg2] || { forgeId: arg2 })
        : (arg2 && typeof arg2 === 'object' ? arg2 : {}),
      sharedMats: arg1
    };
  }
  return {
    forgeConfig: arg1 && typeof arg1 === 'object' ? arg1 : {},
    sharedMats: looksLikeSharedMats(arg2) ? arg2 : null
  };
}

export function getStratifiedForgePBRMaterials(cacheKey = 'default') {
  if (FORGE_STRATIFIED_MAT_CACHE.has(cacheKey)) {
    return FORGE_STRATIFIED_MAT_CACHE.get(cacheKey);
  }

  const makeMat = (spec, extra = {}) => {
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: spec.roughness,
      metalness: spec.metalness,
      envMapIntensity: spec.envMapIntensity ?? 0.5,
      ...extra
    });
    mat.userData = {
      pbrLayer: spec.layer,
      lightingUniforms: GLOBAL_VOXEL_LIGHTING_UNIFORMS,
      seasonUniforms: GLOBAL_SEASON_SHADER_UNIFORMS
    };
    return mat;
  };

  const bundle = {
    voxelSolidMaterial: createVoxelPBRMaterial({ roughness: 0.84, metalness: 0.08 }),
    voxelEmissiveMaterial: createVoxelEmissiveMaterial({ intensity: 1.55 }),
    stone: makeMat(FORGE_PHYSICAL_PBR_PROFILES.stone),
    timber: makeMat(FORGE_PHYSICAL_PBR_PROFILES.timber),
    walnut: makeMat(FORGE_PHYSICAL_PBR_PROFILES.walnut),
    leather: makeMat(FORGE_PHYSICAL_PBR_PROFILES.leather),
    forgedIron: makeMat(FORGE_PHYSICAL_PBR_PROFILES.forgedIron),
    temperedSteel: makeMat(FORGE_PHYSICAL_PBR_PROFILES.temperedSteel),
    gildedBrass: makeMat(FORGE_PHYSICAL_PBR_PROFILES.gildedBrass),
    quenchWater: makeMat(FORGE_PHYSICAL_PBR_PROFILES.quenchWater, {
      transparent: true,
      opacity: 0.88
    }),
    hearthEmber: new THREE.MeshStandardMaterial({
      vertexColors: true,
      color: 0xffffff,
      emissive: new THREE.Color(FORGE_PHYSICAL_PBR_PROFILES.hearthEmber.emissiveHex),
      emissiveIntensity: FORGE_PHYSICAL_PBR_PROFILES.hearthEmber.emissiveIntensity,
      roughness: 0.30,
      metalness: 0.04
    }),
    steamWisp: new THREE.MeshStandardMaterial({
      color: 0xdbeafe,
      roughness: 0.94,
      metalness: 0.0,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  };

  FORGE_STRATIFIED_MAT_CACHE.set(cacheKey, bundle);
  return bundle;
}

function resolveForgeVoxelMaterials(sharedMats = null) {
  const stratified = getStratifiedForgePBRMaterials('default');
  if (sharedMats && sharedMats.pbrMaterial && sharedMats.emissiveMaterial) {
    return {
      pbrMaterial: sharedMats.pbrMaterial,
      emissiveMaterial: sharedMats.emissiveMaterial,
      stratified
    };
  }
  return {
    pbrMaterial: (sharedMats && sharedMats.pbrMaterial) || stratified.voxelSolidMaterial,
    emissiveMaterial: (sharedMats && sharedMats.emissiveMaterial) || stratified.voxelEmissiveMaterial,
    stratified
  };
}

class ForgeStratifiedPartBuilder {
  constructor() {
    this.layers = {
      stone: { pos: [], norm: [], col: [], idx: [] },
      timber: { pos: [], norm: [], col: [], idx: [] },
      walnut: { pos: [], norm: [], col: [], idx: [] },
      leather: { pos: [], norm: [], col: [], idx: [] },
      forgedIron: { pos: [], norm: [], col: [], idx: [] },
      temperedSteel: { pos: [], norm: [], col: [], idx: [] },
      gildedBrass: { pos: [], norm: [], col: [], idx: [] },
      quenchWater: { pos: [], norm: [], col: [], idx: [] },
      hearthEmber: { pos: [], norm: [], col: [], idx: [] }
    };
  }

  addBox(layerName, cx, cy, cz, sx, sy, sz, hexColor, rot = null, aoBottom = 0.64, aoTop = 1.04) {
    const L = this.layers[layerName] || this.layers.forgedIron;
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;

    const yaw = rot?.yaw || 0;
    const pitch = rot?.pitch || 0;
    const roll = rot?.roll || 0;
    const cyaw = Math.cos(yaw);
    const syaw = Math.sin(yaw);
    const cp = Math.cos(pitch);
    const sp = Math.sin(pitch);
    const cr = Math.cos(roll);
    const sr = Math.sin(roll);

    const xform = (lx, ly, lz) => {
      const x1 = lx * cr - ly * sr;
      const y1 = lx * sr + ly * cr;
      const y2 = y1 * cp - lz * sp;
      const z2 = y1 * sp + lz * cp;
      return [x1 * cyaw + z2 * syaw, y2, -x1 * syaw + z2 * cyaw];
    };

    const rLin = FORGE_SRGB_LUT[(hexColor >>> 16) & 0xff];
    const gLin = FORGE_SRGB_LUT[(hexColor >>> 8) & 0xff];
    const bLin = FORGE_SRGB_LUT[hexColor & 0xff];

    const faces = [
      { n: [1, 0, 0], sh: 0.96, v: [[hx, -hy, hz], [hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz]] },
      { n: [-1, 0, 0], sh: 0.74, v: [[-hx, -hy, -hz], [-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz]] },
      { n: [0, 1, 0], sh: 1.05, v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
      { n: [0, -1, 0], sh: 0.52, v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
      { n: [0, 0, 1], sh: 0.92, v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
      { n: [0, 0, -1], sh: 0.72, v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] }
    ];

    for (let f = 0; f < 6; f++) {
      const fd = faces[f];
      const rn = xform(fd.n[0], fd.n[1], fd.n[2]);
      const baseIdx = L.pos.length / 3;
      for (let k = 0; k < 4; k++) {
        const lv = fd.v[k];
        const rv = xform(lv[0], lv[1], lv[2]);
        L.pos.push(cx + rv[0], cy + rv[1], cz + rv[2]);
        L.norm.push(rn[0], rn[1], rn[2]);
        const vGain = layerName === 'hearthEmber' ? 1.0 : (lv[1] > 0 ? aoTop : aoBottom) * fd.sh;
        L.col.push(rLin * vGain, gLin * vGain, bLin * vGain);
      }
      L.idx.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
    }
  }

  addCylinder(layerName, cx, cy, cz, radiusTop, radiusBottom, length, segments, axis, hexColor) {
    const L = this.layers[layerName] || this.layers.forgedIron;
    const segs = Math.max(6, segments | 0);
    const halfLen = length * 0.5;
    const rLin = FORGE_SRGB_LUT[(hexColor >>> 16) & 0xff];
    const gLin = FORGE_SRGB_LUT[(hexColor >>> 8) & 0xff];
    const bLin = FORGE_SRGB_LUT[hexColor & 0xff];

    const mapPt = (u, v, w) => {
      if (axis === 'x') return [cx + w, cy + v, cz + u];
      if (axis === 'z') return [cx + u, cy + v, cz + w];
      return [cx + u, cy + w, cz + v];
    };
    const mapNorm = (nu, nv, nw) => {
      if (axis === 'x') return [nw, nv, nu];
      if (axis === 'z') return [nu, nv, nw];
      return [nu, nw, nv];
    };

    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2;
      const a1 = ((i + 1) / segs) * Math.PI * 2;
      const c0 = Math.cos(a0);
      const s0 = Math.sin(a0);
      const c1 = Math.cos(a1);
      const s1 = Math.sin(a1);

      const p00 = mapPt(c0 * radiusBottom, s0 * radiusBottom, -halfLen);
      const p10 = mapPt(c1 * radiusBottom, s1 * radiusBottom, -halfLen);
      const p11 = mapPt(c1 * radiusTop, s1 * radiusTop, halfLen);
      const p01 = mapPt(c0 * radiusTop, s0 * radiusTop, halfLen);

      const n0 = mapNorm(c0, s0, 0);
      const n1 = mapNorm(c1, s1, 0);
      const baseIdx = L.pos.length / 3;
      const pts = [p00, p10, p11, p01];
      const nms = [n0, n1, n1, n0];

      for (let k = 0; k < 4; k++) {
        L.pos.push(pts[k][0], pts[k][1], pts[k][2]);
        L.norm.push(nms[k][0], nms[k][1], nms[k][2]);
        const shade = 0.84 + 0.16 * Math.max(0, nms[k][1]);
        L.col.push(rLin * shade, gLin * shade, bLin * shade);
      }
      L.idx.push(baseIdx, baseIdx + 1, baseIdx + 2, baseIdx, baseIdx + 2, baseIdx + 3);
    }

    for (const side of [-1, 1]) {
      const rad = side > 0 ? radiusTop : radiusBottom;
      if (rad <= 1e-4) continue;
      const centerIdx = L.pos.length / 3;
      const cp = mapPt(0, 0, side * halfLen);
      const cn = mapNorm(0, 0, side);
      const capShade = side > 0 ? 1.02 : 0.58;
      L.pos.push(cp[0], cp[1], cp[2]);
      L.norm.push(cn[0], cn[1], cn[2]);
      L.col.push(rLin * capShade, gLin * capShade, bLin * capShade);

      const ringStart = L.pos.length / 3;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const rp = mapPt(Math.cos(a) * rad, Math.sin(a) * rad, side * halfLen);
        L.pos.push(rp[0], rp[1], rp[2]);
        L.norm.push(cn[0], cn[1], cn[2]);
        L.col.push(rLin * capShade * 0.96, gLin * capShade * 0.96, bLin * capShade * 0.96);
      }
      for (let i = 0; i < segs; i++) {
        const ni = (i + 1) % segs;
        if (side > 0) {
          L.idx.push(centerIdx, ringStart + i, ringStart + ni);
        } else {
          L.idx.push(centerIdx, ringStart + ni, ringStart + i);
        }
      }
    }
  }

  attachToGroup(targetGroup, materialsBundle, namePrefix = 'forge_pbr') {
    const attachedLayers = [];
    for (const [layerName, L] of Object.entries(this.layers)) {
      if (L.pos.length === 0) continue;
      const geom = new THREE.BufferGeometry();
      geom.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3));
      geom.setAttribute('normal', new THREE.Float32BufferAttribute(L.norm, 3));
      geom.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3));
      geom.setIndex(L.idx);
      geom.computeBoundingBox();
      geom.computeBoundingSphere();

      const mat = materialsBundle[layerName] || materialsBundle.forgedIron;
      const mesh = new THREE.Mesh(geom, mat);
      mesh.name = `${namePrefix}_${layerName}`;
      mesh.castShadow = layerName !== 'hearthEmber' && layerName !== 'quenchWater';
      mesh.receiveShadow = layerName !== 'hearthEmber';
      mesh.userData = {
        pbrLayer: layerName,
        roughness: mat.roughness,
        metalness: mat.metalness
      };
      targetGroup.add(mesh);
      attachedLayers.push(layerName);
    }
    return attachedLayers;
  }
}

/**
 * 雕刻 0.075m 微体素【炉火铁匠锻造工坊建筑】主结构：
 * 网格 136 x 125 x 112 => 10.20m W x 8.40m D x 8.025m Above-Ground H (+ -1.35m 找平毛石地基裙座，y = 18 为 Y = 0.00m 地表)
 */
function sculptMasterBlacksmithForgeVolume(themeSpec) {
  const sx = 136;
  const sy = 125;
  const sz = 112;
  const vol = new MicroVoxelVolume(sx, sy, sz);
  const pal = themeSpec;

  const sampleRubble = (x, y, z) => {
    const cy = (y / 3) | 0;
    const stag = (cy & 1) * 3;
    if (y % 3 === 0 || (x + stag) % 7 === 0 || (z + stag) % 7 === 0) return pal.stoneMortar;
    return pal.rubbleBase[forgeHash3i(x >> 2, cy, z >> 2) & 3];
  };

  const sampleAshlar = (x, y, z) => {
    const cy = (y / 4) | 0;
    const stag = (cy & 1) * 4;
    if (y % 4 === 0 || (x + stag) % 9 === 0 || (z + stag) % 9 === 0) return pal.stoneMortar;
    return pal.ashlarStone[forgeHash3i((x + stag) >> 3, cy, (z + stag) >> 3) & 3];
  };

  const sampleFurnaceCoarseStone = (x, y, z) => {
    const cy = (y / 3) | 0;
    const stag = (cy & 1) * 3;
    if (y % 3 === 0 || (x + stag) % 6 === 0 || (z + stag) % 6 === 0) return pal.stoneMortar;
    return pal.furnaceStone[forgeHash3i(x >> 1, cy, z >> 1) & 3];
  };

  const sampleFirebrick = (x, y, z) => {
    const cy = (y / 2) | 0;
    const stag = (cy & 1) * 2;
    if (y % 2 === 0 && ((x + stag) % 4 === 0 || (z + stag) % 4 === 0)) return 0x2b1612;
    return pal.firebrick[forgeHash3i(x, cy, z) & 3];
  };

  // =========================================================================
  // 1. -1.35m 找平毛石地基裙座 (y = 0..17) 与锻坊抬升基座前阶 (y = 18..22)
  // =========================================================================
  vol.box(0, 0, 0, 135, 9, 101, sampleRubble, MAT_MATTE);
  vol.box(2, 10, 2, 133, 17, 99, sampleRubble, MAT_MATTE);
  vol.box(4, 18, 4, 131, 21, 97, sampleAshlar, MAT_MATTE);
  vol.box(3, 22, 3, 132, 22, 98, pal.stoneQuoin, MAT_MATTE);

  // 正门宽敞花岗岩四级迎宾踏步 (x = 40..96, z = 98..111)，直通 -1.35m 裙座底确保斜坡零悬空
  vol.box(38, 0, 98, 98, 18, 111, sampleRubble, MAT_MATTE);
  for (let s = 0; s < 4; s++) {
    const zEnd = 111 - s * 3;
    const yStep = 19 + s;
    vol.box(44, 18, 98, 92, yStep, zEnd, (x, _y, z) => {
      if (z === zEnd) return pal.stoneQuoin;
      return x % 8 === 0 ? pal.stoneMortar : pal.ashlarStone[(x >> 2) & 3];
    }, MAT_MATTE);
  }
  for (const [cx0, cx1] of [[38, 43], [93, 98]]) {
    vol.box(cx0, 18, 98, cx1, 26, 111, sampleAshlar, MAT_MATTE);
    vol.box(cx0, 27, 98, cx1, 27, 111, pal.stoneQuoin, MAT_MATTE);
    const midX = ((cx0 + cx1) >> 1);
    vol.box(midX - 1, 28, 108, midX + 1, 30, 110, 0x282c34, MAT_METAL);
    vol.set(midX, 31, 109, 0xd97706, MAT_METAL);
  }

  // 地面铺装：西侧与中庭耐火玄武岩人字拼地砖 (x = 6..86)，东侧胡桃木与石板陈列室地面 (x = 87..129)
  vol.box(6, 22, 6, 86, 22, 96, (x, _y, z) => {
    const hb = ((x + z) >> 2) & 3;
    if ((x + z) % 6 === 0) return pal.stoneMortar;
    return pal.hearthFloor[hb];
  }, MAT_MATTE);

  vol.box(87, 22, 6, 129, 22, 96, (x, _y, z) => {
    if (x % 6 === 0 || z % 12 === 0) return 0x2f1d12;
    return ((x >> 2) & 1) === 0 ? pal.walnutWood : 0x5c3922;
  }, MAT_MATTE);

  // =========================================================================
  // 2. 高耸粗石砌筑赤红高炉与 8.025m 火星烟囱 (x = 7..46, z = 7..52, y = 23..124)
  // =========================================================================
  // 高炉主石座与耐火砖内胆
  vol.box(7, 23, 7, 46, 52, 50, sampleFurnaceCoarseStone, MAT_MATTE);
  // 四角阶梯扶壁石柱与熟铁箍带
  vol.box(5, 23, 5, 11, 48, 11, sampleAshlar, MAT_MATTE);
  vol.box(42, 23, 5, 48, 48, 11, sampleAshlar, MAT_MATTE);
  vol.box(5, 23, 46, 11, 48, 52, sampleAshlar, MAT_MATTE);
  for (const bandY of [30, 42, 51]) {
    vol.box(6, bandY, 6, 47, bandY, 51, 0x272a30, MAT_METAL);
  }

  // 掏空双朝向拱形赤红炉膛（东侧面向大铁砧 x = 22..46, z = 19..39；南侧面向前廊与风箱 x = 18..36, z = 24..50）
  vol.box(16, 30, 17, 40, 45, 42, 0, MAT_MATTE);
  vol.box(22, 31, 20, 46, 43, 38, 0, MAT_MATTE);
  vol.box(19, 31, 26, 35, 43, 50, 0, MAT_MATTE);

  // 炉膛耐火红砖拱券包边与悬挑熟铁集烟罩
  for (let z = 19; z <= 39; z++) {
    const archDrop = Math.round(Math.pow(Math.abs(z - 29) / 10, 2) * 4);
    vol.box(44, 43 - archDrop, z, 47, 45, z, sampleFirebrick, MAT_MATTE);
  }
  for (let x = 18; x <= 36; x++) {
    const archDrop = Math.round(Math.pow(Math.abs(x - 27) / 9, 2) * 4);
    vol.box(x, 43 - archDrop, 48, x, 45, 51, sampleFirebrick, MAT_MATTE);
  }
  // 东侧与南侧熟铁铆钉挡火集烟罩 (x = 46..50, z = 50..53)
  vol.box(45, 45, 18, 50, 49, 40, 0x2b2f36, MAT_METAL);
  vol.box(17, 45, 49, 38, 49, 53, 0x2b2f36, MAT_METAL);
  vol.box(49, 46, 20, 50, 46, 38, 0xd97706, MAT_METAL);
  vol.box(19, 46, 52, 36, 46, 53, 0xd97706, MAT_METAL);

  // 炽燃无烟煤床与白炽赤红熔炭核心 (MAT_EMISSIVE)
  vol.box(16, 29, 17, 44, 30, 47, sampleFirebrick, MAT_MATTE);
  vol.box(17, 31, 18, 43, 32, 46, (x, _y, z) => {
    const dist = Math.hypot(x - 29, z - 31);
    if (dist < 4.8) return 0xffe082;
    if (dist < 8.5) return ((x + z) & 1) === 0 ? 0xff7b1c : 0xff4d00;
    return ((x * 3 + z) & 3) === 0 ? 0x1c1917 : 0xd9380f;
  }, MAT_EMISSIVE);
  // 炭床表面散落黑煤块与正在加热的白炽精钢剑坯
  for (let k = 0; k < 18; k++) {
    const cx = 19 + ((k * 7) % 21);
    const cz = 20 + ((k * 11) % 23);
    if (Math.hypot(cx - 29, cz - 31) > 4.2) {
      vol.set(cx, 33, cz, (k & 1) === 0 ? 0x1f1d20 : 0xff5514, (k & 1) === 0 ? MAT_MATTE : MAT_EMISSIVE);
    }
  }
  vol.box(26, 33, 29, 41, 33, 31, 0xffb74d, MAT_EMISSIVE);
  vol.box(42, 33, 30, 48, 33, 30, 0x3f3f46, MAT_METAL);

  const regStyle = pal.regionalStyle || 'urban_master_forge';
  const isRuralOpen = regStyle === 'rural_thatched_open_smithy';
  const isHighlandFurnace = regStyle === 'highland_stone_furnace';
  const isCoastalAnchor = regStyle === 'coastal_anchor_forge';

  if (isRuralOpen) {
    // 欠发达乡村露天草棚铁匠摊：紧凑野石矮烟囱 (y = 53..88) + 木杆风向铁砧旗杆
    vol.box(13, 53, 13, 40, 68, 40, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(17, 69, 17, 36, 84, 36, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(16, 85, 16, 37, 86, 37, pal.stoneQuoin, MAT_MATTE);
    vol.box(21, 82, 21, 32, 86, 32, 0, MAT_MATTE);
    vol.box(22, 82, 22, 31, 83, 31, (x, _y, z) => (((x + z) & 1) === 0 ? 0xff5714 : 0xb91c1c), MAT_EMISSIVE);
    // 乡村铁匠摊高挑原木幌子杆与锻铁马蹄铁风标
    vol.box(122, 23, 92, 124, 114, 94, pal.timberBeam, MAT_MATTE);
    vol.box(112, 110, 93, 123, 111, 93, pal.timberRafter, MAT_MATTE);
    vol.box(113, 101, 93, 120, 109, 93, 0x272a30, MAT_METAL);
  } else {
    // 逐级收分高耸粗石高炉烟囱 (y = 53..122 => 直达 +8.025m 冠顶)
    const furnacePadBias = isHighlandFurnace ? -2 : 0;
    vol.box(11 + furnacePadBias, 53, 11 + furnacePadBias, 42 - furnacePadBias, 66, 42 - furnacePadBias, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(14 + furnacePadBias, 67, 14 + furnacePadBias, 39 - furnacePadBias, 86, 39 - furnacePadBias, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(16, 87, 16, 37, 106, 37, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(18, 107, 18, 35, 118, 35, sampleFurnaceCoarseStone, MAT_MATTE);

    const bandMetalHex = isCoastalAnchor ? 0xb45309 : (isHighlandFurnace ? 0xc2410c : 0x262930);
    for (const [cy, pad] of [[65, 11], [84, 14], [103, 16], [115, 18]]) {
      vol.box(pad - 1, cy, pad - 1, 53 - pad + 1, cy, 53 - pad + 1, bandMetalHex, MAT_METAL);
    }
    vol.box(16, 119, 16, 37, 120, 37, pal.stoneQuoin, MAT_MATTE);
    vol.box(17, 121, 17, 36, 121, 36, sampleFurnaceCoarseStone, MAT_MATTE);
    vol.box(21, 116, 21, 32, 121, 32, 0, MAT_MATTE);
    vol.box(22, 116, 22, 31, 117, 31, (x, _y, z) => (((x + z) & 1) === 0 ? 0xff5714 : 0xb91c1c), MAT_EMISSIVE);
    for (const px of [19, 34]) {
      for (const pz of [19, 34]) {
        vol.box(px, 122, pz, px, 123, pz, 0x272a30, MAT_METAL);
      }
    }
    vol.box(19, 124, 19, 34, 124, 20, 0x272a30, MAT_METAL);
    vol.box(19, 124, 33, 34, 124, 34, 0x272a30, MAT_METAL);
    vol.box(19, 124, 19, 20, 124, 34, 0x272a30, MAT_METAL);
    vol.box(33, 124, 19, 34, 124, 34, 0x272a30, MAT_METAL);
    vol.set(26, 124, 26, 0xff781f, MAT_EMISSIVE);
  }

  // =========================================================================
  // 3. 双风箱石木基座与进风铜铁风嘴管 (x = 9..28, z = 52..84, y = 23..40)
  // =========================================================================
  vol.box(10, 23, 56, 26, 27, 83, sampleAshlar, MAT_MATTE);
  // 双联橡木立柱支架与铸铁进风总管
  vol.box(10, 28, 80, 12, 43, 82, pal.timberBeam, MAT_MATTE);
  vol.box(24, 28, 80, 26, 43, 82, pal.timberBeam, MAT_MATTE);
  vol.box(10, 42, 60, 26, 43, 82, pal.timberBeam, MAT_MATTE);
  // 上下双层黄铜与熟铁鼓风进炉喷嘴 (直插高炉南侧风口 z = 50..57)
  vol.box(14, 30, 50, 16, 32, 58, 0xd97706, MAT_METAL);
  vol.box(20, 35, 50, 22, 37, 58, 0xd97706, MAT_METAL);

  // =========================================================================
  // 4. 敞轩重木梁锻造前廊与东侧半木石砌百兵陈列室 (y = 23..103)
  // =========================================================================
  if (isRuralOpen) {
    // 欠发达乡村露天草棚铁匠摊：无封闭二层高墙，仅砌筑齐腰野石挡风矮墙 (y = 23..35) 与堆叠柴薪垛
    vol.box(46, 23, 8, 126, 35, 11, sampleRubble, MAT_MATTE);
    vol.box(124, 23, 8, 127, 34, 64, sampleRubble, MAT_MATTE);
    // 露天原木支撑后柱与东柱
    for (const [rx, rz] of [[46, 9], [89, 9], [124, 9], [124, 52]]) {
      vol.box(rx, 23, rz, rx + 3, 66, rz + 3, pal.timberBeam, MAT_MATTE);
    }
    // 墙根劈柴木垛与备用木炭筐 (x = 54..76, z = 12..18)
    vol.box(54, 23, 12, 76, 31, 18, (x, y, _z) => (((x + y) % 3 === 0) ? pal.stumpEndGrain : pal.timberRafter), MAT_MATTE);
  } else if (isHighlandFurnace) {
    // 高原石炉锻坊：全高干砌防风巨石厚墙 + 外部抗风斜坡石扶壁 + 窄条防风火光窗
    vol.box(46, 23, 7, 129, 67, 11, sampleAshlar, MAT_MATTE);
    vol.box(125, 23, 7, 129, 67, 95, sampleAshlar, MAT_MATTE);
    // 外部阶梯抗风巨石扶壁 (Windbreak Cyclopean Buttresses)
    for (const bx of [54, 88, 120]) {
      for (let step = 0; step < 5; step++) {
        vol.box(bx, 23, 3 + step, bx + 5, 34 + step * 7, 7, sampleFurnaceCoarseStone, MAT_MATTE);
      }
    }
    for (const bz of [24, 56, 84]) {
      for (let step = 0; step < 4; step++) {
        vol.box(129, 23, bz, 133 - step, 35 + step * 8, bz + 5, sampleFurnaceCoarseStone, MAT_MATTE);
      }
    }
    for (const wx0 of [66, 104]) {
      vol.box(wx0, 46, 7, wx0 + 6, 58, 11, 0x272a30, MAT_METAL);
      vol.box(wx0 + 2, 47, 8, wx0 + 4, 57, 10, 0xff9e44, MAT_EMISSIVE);
    }
  } else {
    // 城市/海岸工坊北侧后墙（珊瑚灰岩或条石下墙 + 木骨灰泥/船板护墙 + 铁棂暖光高窗）
    vol.box(46, 23, 8, 128, 40, 10, sampleAshlar, MAT_MATTE);
    vol.box(46, 41, 8, 128, 67, 10, (x, y, _z) => {
      if (y <= 43 || y >= 65 || x % 16 <= 2) return pal.timberBeam;
      if (isCoastalAnchor && y % 5 === 0) return pal.timberRafter;
      if (!isCoastalAnchor && Math.abs((x % 16) - (y - 43) * 0.6) < 1.3) return pal.timberBeam;
      return pal.plasterWall[(x >> 3) % 3];
    }, MAT_MATTE);
    for (const wx0 of [58, 98]) {
      vol.box(wx0 + 1, 45, 9, wx0 + 11, 57, 9, 0xffb74d, MAT_EMISSIVE);
      for (let x = wx0; x <= wx0 + 12; x++) {
        for (let y = 44; y <= 58; y++) {
          if (x === wx0 || x === wx0 + 12 || y === 44 || y === 58 || x === wx0 + 6 || y === 51) {
            vol.box(x, y, 8, x, y, 10, 0x272a30, MAT_METAL);
          }
        }
      }
    }

    vol.box(126, 23, 8, 128, 40, 95, sampleAshlar, MAT_MATTE);
    vol.box(126, 41, 8, 128, 67, 95, (_x, y, z) => {
      if (y <= 43 || y >= 65 || z % 18 <= 2) return pal.timberBeam;
      if (isCoastalAnchor && z % 9 === 0) return pal.stoneQuoin;
      return pal.plasterWall[(z >> 3) % 3];
    }, MAT_MATTE);
    vol.box(126, 45, 42, 128, 58, 56, (_x, y, z) => {
      if (z === 42 || z === 56 || y === 45 || y === 58 || z === 49 || y === 51) return 0x272a30;
      return 0xffc266;
    }, MAT_MATTE);

    if (isCoastalAnchor) {
      // 海岸船锚铁匠铺：前阶海港系缆铁桩与盘绕缆绳桶
      for (const bx of [40, 95]) {
        vol.box(bx, 28, 107, bx + 2, 33, 109, 0x1e293b, MAT_METAL);
        vol.box(bx - 1, 32, 107, bx + 3, 32, 109, 0x334155, MAT_METAL);
      }
    }
  }

  // 东侧陈列内室与中央铁砧前廊之间的敞开大木拱隔断 + 铁匠蓝图台与矿锭木箱
  vol.box(88, 23, 11, 90, 66, 28, sampleAshlar, MAT_MATTE);
  vol.box(88, 56, 29, 90, 66, 56, pal.timberBeam, MAT_MATTE);
  // 锻造蓝图桌与矿锭堆叠箱 (x = 94..118, z = 13..24)
  vol.box(94, 23, 13, 118, 33, 22, pal.walnutWood, MAT_MATTE);
  vol.box(93, 34, 12, 119, 35, 23, 0x6b4428, MAT_MATTE);
  // 桌面摊开的羊皮百兵锻造蓝图卷轴与青纹银/冷铁精锭堆
  vol.box(97, 36, 15, 108, 36, 20, 0xefe5cf, MAT_MATTE);
  vol.box(111, 36, 15, 116, 38, 19, 0x94a3b8, MAT_METAL);
  vol.box(112, 39, 16, 115, 40, 18, 0x38bdf8, MAT_METAL);

  // 敞轩重木梁锻造前廊四根包铁柱础粗壮橡木立柱 (z = 91..95) + 西侧廊柱
  const porchPillars = [
    [8, 91],
    [45, 91],
    [91, 91],
    [124, 91],
    [8, 54]
  ];
  for (const [px, pz] of porchPillars) {
    // 铆钉熟铁柱靴 (y = 23..27)
    vol.box(px - 1, 23, pz - 1, px + 4, 27, pz + 4, 0x2b2f36, MAT_METAL);
    vol.set(px, 26, pz + 4, 0xd97706, MAT_METAL);
    vol.set(px + 3, 26, pz + 4, 0xd97706, MAT_METAL);
    // 粗橡木主梁立柱 (y = 28..66)
    vol.box(px, 28, pz, px + 3, 66, pz + 3, pal.timberBeam, MAT_MATTE);
    // 斜撑雀替牛腿 (Knee Braces)
    for (let b = 1; b <= 7; b++) {
      if (px - b >= 4) vol.box(px - b, 66 - (7 - b), pz + 1, px - b, 66, pz + 2, pal.timberRafter, MAT_MATTE);
      if (px + 3 + b <= 131) vol.box(px + 3 + b, 66 - (7 - b), pz + 1, px + 3 + b, 66, pz + 2, pal.timberRafter, MAT_MATTE);
    }
  }

  // 横贯前廊与四周的重型橡木额枋大梁与桁架横梁 (y = 66..70)
  vol.box(6, 66, 91, 129, 70, 95, pal.timberBeam, MAT_MATTE);
  vol.box(6, 66, 8, 129, 69, 11, pal.timberBeam, MAT_MATTE);
  vol.box(8, 66, 8, 11, 69, 95, pal.timberBeam, MAT_MATTE);
  vol.box(125, 66, 8, 128, 69, 95, pal.timberBeam, MAT_MATTE);
  for (const tx of [46, 89]) {
    vol.box(tx, 66, 11, tx + 3, 69, 91, pal.timberRafter, MAT_MATTE);
  }

  // 双坡陡峭石板瓦屋顶 (z = 3..100, ridge at z = 51, y = 68..96) + 屋脊排烟气楼 (y = 97..103)
  const zRidge = 51;
  for (let z = 3; z <= 100; z++) {
    const distZ = Math.abs(z - zRidge);
    const roofY = 96 - Math.round(distZ * 0.58);
    for (let x = 4; x <= 131; x++) {
      // 避开西侧高耸石砌高炉烟囱穿屋面孔洞 (x = 13..40, z = 13..40)
      if (x >= 14 && x <= 39 && z >= 14 && z <= 39) continue;
      const isGableTrim = x <= 6 || x >= 129;
      const tileCol = isGableTrim
        ? pal.timberBeam
        : pal.roofSlate[forgeHash3i(x >> 2, roofY, z >> 1) & 3];
      vol.box(x, roofY - 1, z, x, roofY, z, tileCol, MAT_MATTE);
      if ((x % 14 === 0) && z >= 8 && z <= 95) {
        vol.set(x, roofY - 2, z, pal.timberRafter, MAT_MATTE);
      }
    }
  }
  if (isRuralOpen) {
    // 欠发达乡村草棚：加厚阶梯茅草层叠蓬松垂檐与绑扎压风横木 (Stepped Golden Straw Thatch Canopy)
    for (let z = 2; z <= 101; z++) {
      const distZ = Math.abs(z - zRidge);
      const roofY = 96 - Math.round(distZ * 0.58);
      if (distZ % 7 === 0) {
        for (let x = 3; x <= 132; x++) {
          if (x >= 15 && x <= 38 && z >= 15 && z <= 38) continue;
          vol.set(x, roofY + 1, z, pal.roofSlate[(x + z) & 3], MAT_MATTE);
        }
      }
    }
    vol.box(5, 97, zRidge - 1, 130, 98, zRidge + 1, pal.roofRidge, MAT_MATTE);
  } else {
    // 东西山墙三角木骨或巨石封檐填充 (y = 70..95)
    for (const gx of [9, 127]) {
      for (let z = 9; z <= 93; z++) {
        const topY = 94 - Math.round(Math.abs(z - zRidge) * 0.58);
        if (topY >= 70) {
          if (gx === 9 && z >= 13 && z <= 40) continue;
          vol.box(gx, 70, z, gx, topY, z, (_x, y, zz) => {
            if (isHighlandFurnace) return sampleAshlar(gx, y, zz);
            if (zz === zRidge || zz === zRidge - 1 || y === 70 || zz % 14 === 0) return pal.timberBeam;
            return pal.plasterWall[(zz >> 3) % 3];
          }, MAT_MATTE);
        }
      }
    }
    // 屋脊排烟通风木百叶天窗气楼 (x = 48..116, z = 47..55, y = 95..102)
    vol.box(48, 95, 47, 116, 99, 55, (_x, y, z) => {
      if (z === 47 || z === 55) return (y & 1) === 0 ? pal.timberBeam : 0x1c1917;
      return pal.timberRafter;
    }, MAT_MATTE);
    for (let z = 45; z <= 57; z++) {
      const capY = 102 - Math.round(Math.abs(z - zRidge) * 0.5);
      vol.box(46, capY, z, 118, capY, z, z === zRidge ? pal.roofRidge : pal.roofSlate[0], MAT_MATTE);
    }
    vol.box(13, 75, 13, 40, 77, 40, (x, _y, z) => (x === 13 || x === 40 || z === 13 || z === 40 ? 0x2b2f36 : 0), MAT_METAL);
  }

  // =========================================================================
  // 5. 树墩锻钢大铁砧 (x = 54..68, z = 58..70, y = 23..37)
  // =========================================================================
  // 粗壮陈年橡木大树墩 + 双道铆钉熟铁箍圈
  for (let y = 23; y <= 30; y++) {
    for (let x = 56; x <= 65; x++) {
      for (let z = 60; z <= 69; z++) {
        const dist = Math.hypot(x - 60.5, z - 64.5);
        if (dist <= 4.8) {
          const isIronHoop = (y === 25 || y === 29) && dist >= 3.7;
          if (isIronHoop) {
            vol.set(x, y, z, 0x272a30, MAT_METAL);
          } else if (y === 30 && dist < 3.7) {
            vol.set(x, y, z, pal.stumpEndGrain, MAT_MATTE);
          } else {
            vol.set(x, y, z, pal.stumpOak[(x + z) % 3], MAT_MATTE);
          }
        }
      }
    }
  }
  // 伦敦式双角锻钢大铁砧（阶梯底座、收腰、平整钢砧面与锥形尖角）
  vol.box(56, 31, 61, 65, 32, 68, 0x3f4652, MAT_METAL);
  vol.box(57, 33, 62, 64, 34, 67, 0x525b6a, MAT_METAL);
  vol.box(54, 35, 61, 67, 36, 68, 0x94a3b8, MAT_METAL);
  // 左侧锥形圆角砧尖 (-X) 与右侧方尾 (+X, 带方孔 Hardy Hole)
  vol.box(50, 35, 63, 53, 36, 66, 0x94a3b8, MAT_METAL);
  vol.box(48, 36, 64, 49, 36, 65, 0xcbd5e1, MAT_METAL);
  vol.box(68, 35, 62, 70, 36, 67, 0x94a3b8, MAT_METAL);
  vol.set(66, 36, 64, 0x1e293b, MAT_METAL);

  // =========================================================================
  // 6. 冒着水汽的石砌淬火水槽 (x = 73..86, z = 58..78, y = 23..33)
  // =========================================================================
  vol.box(73, 23, 58, 86, 32, 78, sampleAshlar, MAT_MATTE);
  // 四角包铁加固箍带
  for (const ty of [25, 30]) {
    for (const tx of [73, 86]) {
      vol.box(tx, ty, 58, tx, ty, 78, 0x272a30, MAT_METAL);
    }
    for (const tz of [58, 78]) {
      vol.box(73, ty, tz, 86, ty, tz, 0x272a30, MAT_METAL);
    }
  }
  // 掏空水槽内腔并注入深钢蓝淬火冷水与水波反光面
  vol.box(75, 25, 60, 84, 32, 76, 0, MAT_MATTE);
  vol.box(75, 25, 60, 84, 30, 76, (x, y, z) => {
    if (y < 30) return 0x172554;
    return ((x + z) % 3 === 0) ? 0x38bdf8 : 0x1e3a5f;
  }, MAT_MATTE);
  vol.box(78, 30, 66, 80, 30, 68, 0xff8c24, MAT_EMISSIVE);

  // =========================================================================
  // 7. 胡桃木陈列百兵架基体（前廊东侧立式架 x = 96..118, z = 72..78 + 东墙挂墙百兵架 x = 121..125, z = 28..66）
  // =========================================================================
  // 前廊立式胡桃木百兵陈列架（暗红绒布衬底 + 黄铜挂钩）
  vol.box(96, 23, 73, 98, 52, 76, pal.walnutWood, MAT_MATTE);
  vol.box(116, 23, 73, 118, 52, 76, pal.walnutWood, MAT_MATTE);
  vol.box(96, 24, 72, 118, 26, 77, pal.walnutWood, MAT_MATTE);
  vol.box(96, 50, 72, 118, 52, 77, pal.walnutWood, MAT_MATTE);
  vol.box(99, 27, 74, 115, 49, 75, (x, y) => ((x === 99 || x === 115 || y === 38) ? pal.walnutWood : 0x5c191e), MAT_MATTE);
  for (const hx of [102, 107, 112]) {
    vol.set(hx, 45, 76, 0xfbbf24, MAT_METAL);
    vol.set(hx, 33, 76, 0xfbbf24, MAT_METAL);
  }

  // 东侧内墙挂墙胡桃木百兵壁架 (x = 123..125, z = 26..68, y = 34..56)
  vol.box(124, 34, 26, 125, 56, 68, (_x, y, z) => {
    if (y === 34 || y === 56 || z === 26 || z === 68) return pal.walnutWood;
    return ((z >> 2) & 1) === 0 ? pal.walnutWood : 0x581c1c;
  }, MAT_MATTE);
  for (const hz of [33, 47, 61]) {
    vol.box(122, 48, hz, 123, 48, hz, 0xfbbf24, MAT_METAL);
    vol.box(122, 39, hz, 123, 39, hz, 0xfbbf24, MAT_METAL);
  }

  return vol;
}

/**
 * 构建铁匠工坊的高精度分层物理 PBR 部件：
 * 1. 正门上方立体【交叉锻锤与铁砧黄铜行会徽记】(3D Crossed-Hammers & Anvil Brass Guild Crest)
 * 2. 可动双联皮革风箱腔体、摇臂连杆与熟铁拉链 (Articulated Twin Leather Bellows)
 * 3. 大铁砧上的白炽半成巨剑坯、十字锻锤与火钳，以及淬火槽入水赤红剑刃
 * 4. 悬挂于胡桃木百兵陈列架上的真 0.032m 3D 微体素【大剑 / 战锤 / 长戟】样品
 * 5. 高炉烟囱升腾火星微粒 (emberSparks) 与淬火水槽升腾水汽团 (steamPuffs)
 */
function buildForgeStratifiedAccents(themeSpec, stratifiedMats) {
  const accentRoot = new THREE.Group();
  accentRoot.name = 'forge_stratified_pbr_accents';

  const vs = FORGE_BUILDING_VOXEL_SIZE;
  const toX = (vx) => -5.10 + vx * vs;
  const toY = (vy) => -1.35 + vy * vs;
  const toZ = (vz) => -4.20 + vz * vs;

  const staticBuilder = new ForgeStratifiedPartBuilder();

  // =========================================================================
  // A. 正门上方立体的【交叉锻锤与铁砧黄铜行会徽记】
  // 中心定位：正门重木大梁正中央 (x = 0.00m, y = 3.82m, z = 3.04m)
  // =========================================================================
  const crestX = 0.0;
  const crestY = toY(68.8);
  const crestZ = toZ(95.6);

  // 1) 八角玄铁纹章盾底板 + 鎏金黄铜铆钉外框
  staticBuilder.addBox('forgedIron', crestX, crestY, crestZ, 1.36, 1.14, 0.11, 0x22262e);
  staticBuilder.addBox('forgedIron', crestX, crestY, crestZ + 0.02, 1.16, 0.96, 0.12, 0x2f3540);
  staticBuilder.addBox('gildedBrass', crestX, crestY + 0.55, crestZ + 0.04, 1.40, 0.07, 0.14, 0xeab308);
  staticBuilder.addBox('gildedBrass', crestX, crestY - 0.55, crestZ + 0.04, 1.40, 0.07, 0.14, 0xd97706);
  staticBuilder.addBox('gildedBrass', crestX - 0.67, crestY, crestZ + 0.04, 0.07, 1.14, 0.14, 0xd97706);
  staticBuilder.addBox('gildedBrass', crestX + 0.67, crestY, crestZ + 0.04, 0.07, 1.14, 0.14, 0xeab308);

  // 2) 立体交叉双锻锤 (Crossed Blacksmith Sledges, +/- 38 deg roll)
  for (const sign of [-1, 1]) {
    const roll = sign * 0.66;
    const zOff = sign > 0 ? 0.11 : 0.085;
    // 胡桃木锤柄
    staticBuilder.addBox('walnut', crestX, crestY + 0.02, crestZ + zOff, 0.075, 0.96, 0.065, 0x6b3e22, { roll });
    // 黄铜包箍与重型八角双面黄铜锻锤头
    const headDx = -Math.sin(roll) * 0.34;
    const headDy = Math.cos(roll) * 0.34;
    staticBuilder.addBox('gildedBrass', crestX + headDx, crestY + 0.02 + headDy, crestZ + zOff + 0.025, 0.32, 0.15, 0.14, 0xfbbf24, { roll });
    staticBuilder.addBox('temperedSteel', crestX + headDx, crestY + 0.02 + headDy, crestZ + zOff + 0.028, 0.35, 0.11, 0.11, 0xfef08a, { roll });
  }

  // 3) 前景高浮雕立体黄铜尖角大铁砧 (3D Protruding Gilded-Brass Horned Anvil) + 炉火王冠辉晶
  const anvilY = crestY - 0.16;
  const anvilZ = crestZ + 0.175;
  staticBuilder.addBox('gildedBrass', crestX, anvilY - 0.19, anvilZ, 0.44, 0.09, 0.18, 0xb45309);
  staticBuilder.addBox('gildedBrass', crestX, anvilY - 0.08, anvilZ, 0.28, 0.14, 0.15, 0xd97706);
  staticBuilder.addBox('gildedBrass', crestX + 0.03, anvilY + 0.04, anvilZ + 0.015, 0.50, 0.12, 0.19, 0xfacc15);
  // 立体锥形铁砧尖角 (-X 方向伸出)
  staticBuilder.addCylinder('gildedBrass', crestX - 0.31, anvilY + 0.04, anvilZ + 0.015, 0.018, 0.065, 0.22, 8, 'x', 0xfde047);
  // 铁砧上方赤金炉火徽记宝石
  staticBuilder.addBox('hearthEmber', crestX, crestY + 0.36, crestZ + 0.14, 0.11, 0.11, 0.09, 0xff7b1c, { roll: Math.PI * 0.25 });

  // =========================================================================
  // B. 树墩大铁砧上的白炽半成剑坯、铁匠十字锤、长柄火钳与淬火槽入水赤红剑身
  // =========================================================================
  const mainAnvilX = toX(60.5);
  const mainAnvilTopY = toY(37.1);
  const mainAnvilZ = toZ(64.5);

  // 抛光高反差精钢砧面覆层 (metalness: 0.85, roughness: 0.22)
  staticBuilder.addBox('temperedSteel', mainAnvilX, mainAnvilTopY - 0.02, mainAnvilZ, 0.96, 0.05, 0.50, 0xdbe4ee);
  // 砧面上的白炽橘红锻打大剑剑坯 + 火钳夹持
  staticBuilder.addBox('hearthEmber', mainAnvilX - 0.08, mainAnvilTopY + 0.028, mainAnvilZ + 0.02, 0.62, 0.026, 0.09, 0xff8c24, { yaw: 0.14 });
  staticBuilder.addBox('forgedIron', mainAnvilX + 0.32, mainAnvilTopY + 0.03, mainAnvilZ + 0.07, 0.42, 0.024, 0.035, 0x333842, { yaw: 0.14 });
  // 搁在砧尾的铁匠十字锻锤
  staticBuilder.addBox('walnut', mainAnvilX + 0.24, mainAnvilTopY + 0.035, mainAnvilZ - 0.13, 0.34, 0.032, 0.032, 0x5c3419, { yaw: -0.45 });
  staticBuilder.addBox('forgedIron', mainAnvilX + 0.14, mainAnvilTopY + 0.05, mainAnvilZ - 0.08, 0.08, 0.07, 0.14, 0x475569, { yaw: -0.45 });

  // 石砌淬火水槽半透明镜面水层 + 斜插入水淬火的赤红长剑
  const troughX = toX(79.5);
  const troughWaterY = toY(30.9);
  const troughZ = toZ(68.0);
  staticBuilder.addBox('quenchWater', troughX, troughWaterY, troughZ, 0.72, 0.035, 1.22, 0x2563eb);
  staticBuilder.addBox('temperedSteel', troughX - 0.03, troughWaterY + 0.24, troughZ - 0.10, 0.05, 0.52, 0.09, 0x94a3b8, { pitch: 0.36, roll: -0.18 });
  staticBuilder.addBox('hearthEmber', troughX - 0.01, troughWaterY + 0.02, troughZ - 0.02, 0.07, 0.12, 0.11, 0xff6d1a, { pitch: 0.36, roll: -0.18 });

  const regStyle = themeSpec.regionalStyle || 'urban_master_forge';
  if (regStyle === 'coastal_anchor_forge') {
    // 海岸船锚铁匠铺专属高精 3D 部件：门楣与西柱悬挂的【巨型锻铁战舰海锚与锚链】
    const ancX = -2.45;
    const ancY = toY(54.0);
    const ancZ = toZ(96.8);
    // 锚干 (Anchor Shank) 与横木锚担 (Timber Anchor Stock)
    staticBuilder.addCylinder('forgedIron', ancX, ancY, ancZ, 0.065, 0.080, 1.52, 8, 'y', 0x242b35);
    staticBuilder.addBox('walnut', ancX, ancY + 0.52, ancZ, 1.05, 0.14, 0.14, 0x4a311e);
    staticBuilder.addBox('gildedBrass', ancX - 0.34, ancY + 0.52, ancZ, 0.06, 0.16, 0.16, 0xd97706);
    staticBuilder.addBox('gildedBrass', ancX + 0.34, ancY + 0.52, ancZ, 0.06, 0.16, 0.16, 0xd97706);
    // 弧形双锚臂与三角形破浪锚爪 (Anchor Crown & Twin Flukes)
    staticBuilder.addBox('forgedIron', ancX - 0.28, ancY - 0.58, ancZ, 0.62, 0.11, 0.11, 0x2f3744, { roll: -0.46 });
    staticBuilder.addBox('forgedIron', ancX + 0.28, ancY - 0.58, ancZ, 0.62, 0.11, 0.11, 0x2f3744, { roll: 0.46 });
    staticBuilder.addBox('temperedSteel', ancX - 0.54, ancY - 0.38, ancZ, 0.24, 0.20, 0.08, 0x94a3b8, { roll: -0.68 });
    staticBuilder.addBox('temperedSteel', ancX + 0.54, ancY - 0.38, ancZ, 0.24, 0.20, 0.08, 0x94a3b8, { roll: 0.68 });
    // 顶部锚环与斜拉重型锻铁锚链
    staticBuilder.addCylinder('gildedBrass', ancX, ancY + 0.84, ancZ, 0.14, 0.14, 0.08, 10, 'z', 0xeab308);
    for (let lk = 0; lk < 7; lk++) {
      staticBuilder.addBox(
        'forgedIron',
        ancX + 0.18 + lk * 0.24,
        ancY + 0.88 + Math.sin((lk / 6) * Math.PI) * -0.14 + lk * 0.08,
        ancZ - 0.04,
        0.20,
        0.09,
        0.07,
        (lk & 1) === 0 ? 0x1e242d : 0x363f4d,
        { roll: 0.28 + (lk & 1) * 0.35 }
      );
    }
  } else if (regStyle === 'highland_stone_furnace') {
    // 高原石炉锻坊专属部件：加厚紫铜高压鼓风总管与重铁抗风拉杆
    staticBuilder.addCylinder('gildedBrass', toX(18.0), toY(39.0), toZ(52.5), 0.10, 0.12, 1.35, 10, 'z', 0xc2410c);
    staticBuilder.addCylinder('gildedBrass', toX(47.2), toY(40.0), toZ(29.0), 0.09, 0.11, 1.25, 10, 'x', 0xb45309);
    staticBuilder.addBox('forgedIron', 0.0, toY(68.0), toZ(9.5), 6.2, 0.10, 0.10, 0x272a30);
  } else if (regStyle === 'rural_thatched_open_smithy') {
    // 欠发达乡村露天草棚铁匠摊专属部件：门梁悬挂大号锻铁马蹄铁招牌与车轮铁箍
    staticBuilder.addBox('forgedIron', crestX - 0.24, crestY - 0.04, crestZ + 0.22, 0.10, 0.42, 0.06, 0x334155, { roll: 0.16 });
    staticBuilder.addBox('forgedIron', crestX + 0.24, crestY - 0.04, crestZ + 0.22, 0.10, 0.42, 0.06, 0x334155, { roll: -0.16 });
    staticBuilder.addBox('forgedIron', crestX, crestY + 0.18, crestZ + 0.22, 0.52, 0.10, 0.06, 0x334155);
    // 倚靠在矮墙边的包铁木车轮箍与备用驴马鞍架
    staticBuilder.addCylinder('walnut', toX(64.0), toY(29.0), toZ(15.5), 0.42, 0.42, 0.09, 12, 'z', 0x5c3a21);
    staticBuilder.addCylinder('forgedIron', toX(64.0), toY(29.0), toZ(15.5), 0.45, 0.45, 0.06, 12, 'z', 0x374151);
  }

  staticBuilder.attachToGroup(accentRoot, stratifiedMats, 'forge_static_accent');

  // =========================================================================
  // C. 可动双风箱 (Articulated Twin Leather-and-Oak Blast Bellows)
  // =========================================================================
  const makeBellowsUnit = (unitName, pivotX, pivotY, pivotZ) => {
    const pivot = new THREE.Group();
    pivot.name = unitName;
    pivot.position.set(pivotX, pivotY, pivotZ);

    const bb = new ForgeStratifiedPartBuilder();
    // 梨形双层胡桃木夹板与三褶油鞣牛皮风腔
    bb.addBox('walnut', 0, 0.11, 0.48, 0.56, 0.045, 0.92, 0x4a2c18, { pitch: 0.09 });
    bb.addBox('walnut', 0, -0.11, 0.48, 0.56, 0.045, 0.92, 0x3b2313, { pitch: -0.05 });
    bb.addBox('leather', 0, 0.0, 0.46, 0.50, 0.19, 0.84, themeSpec.leatherBellows || 0x6b3a1e);
    bb.addBox('leather', 0, 0.0, 0.46, 0.53, 0.06, 0.87, 0x452310);
    // 黄铜包头鼓风锥嘴与拉杆铁环
    bb.addCylinder('gildedBrass', 0, 0.0, -0.04, 0.045, 0.075, 0.22, 8, 'z', 0xd97706);
    bb.addBox('forgedIron', 0, 0.15, 0.72, 0.08, 0.06, 0.48, 0x2c3038, { pitch: -0.16 });
    bb.attachToGroup(pivot, stratifiedMats, unitName);
    accentRoot.add(pivot);
    return pivot;
  };

  const bellowsLowerPivot = makeBellowsUnit('forge_twin_bellows_lower', toX(15.0), toY(31.2), toZ(58.0));
  const bellowsUpperPivot = makeBellowsUnit('forge_twin_bellows_upper', toX(21.0), toY(36.2), toZ(58.0));

  // =========================================================================
  // D. 胡桃木陈列武器架悬挂真 0.032m 3D 微体素【大剑 / 战锤 / 长戟】名器样品
  // =========================================================================
  const showcaseGroup = new THREE.Group();
  showcaseGroup.name = 'forge_walnut_masterwork_weapon_racks';
  const rackWeaponMounts = [
    // 前廊胡桃木立式百兵架三件镇店样品：大剑、战锤、长戟
    {
      weaponId: 'wpn_greatsword_runic',
      pos: [toX(102.0), toY(39.5), toZ(77.0)],
      rot: [0.0, 0.0, 0.06],
      targetSpan: 1.48
    },
    {
      weaponId: 'wpn_hammer_heavy',
      pos: [toX(107.2), toY(39.2), toZ(77.0)],
      rot: [0.0, 0.0, -0.05],
      targetSpan: 1.26
    },
    {
      weaponId: 'wpn_polearm_heavy',
      pos: [toX(112.4), toY(40.2), toZ(77.0)],
      rot: [0.0, 0.0, 0.04],
      targetSpan: 1.66
    },
    // 东侧内墙挂墙胡桃木百兵架样品：赤潮焰形巨剑、重装方塔盾、歌利亚双刃巨斧
    {
      weaponId: 'wpn_greatsword_serrated',
      pos: [toX(121.6), toY(44.5), toZ(33.0)],
      rot: [0.0, -Math.PI * 0.5, 0.10],
      targetSpan: 1.46
    },
    {
      weaponId: 'wpn_shield_heavy',
      pos: [toX(121.4), toY(44.2), toZ(47.0)],
      rot: [0.0, -Math.PI * 0.5, 0.0],
      targetSpan: 0.96
    },
    {
      weaponId: 'wpn_axe_heavy',
      pos: [toX(121.6), toY(44.5), toZ(61.0)],
      rot: [0.0, -Math.PI * 0.5, -0.08],
      targetSpan: 1.36
    }
  ];

  for (const item of rackWeaponMounts) {
    const wNode = buildForgedWeaponTurntableMesh3D(item.weaponId, {
      targetMaxSpanMeters: item.targetSpan,
      uprightRackMount: true,
      includePairedOffhand: false
    });
    if (wNode) {
      wNode.position.set(item.pos[0], item.pos[1], item.pos[2]);
      wNode.rotation.set(item.rot[0], item.rot[1], item.rot[2]);
      showcaseGroup.add(wNode);
    }
  }
  accentRoot.add(showcaseGroup);

  // =========================================================================
  // E. 高炉烟囱火星微光粒子 (emberSparks) 与淬火水槽水汽团 (steamPuffs)
  // =========================================================================
  const buildSteppedVoxelBlockGeom = (wx, wy, wz, hex = 0xff8c38) => {
    const hx = wx * 0.5, hy = wy * 0.5, hz = wz * 0.5;
    const faces = [
      { n: [1, 0, 0], v: [[hx, -hy, -hz], [hx, hy, -hz], [hx, hy, hz], [hx, -hy, hz]] },
      { n: [-1, 0, 0], v: [[-hx, -hy, hz], [-hx, hy, hz], [-hx, hy, -hz], [-hx, -hy, -hz]] },
      { n: [0, 1, 0], v: [[-hx, hy, hz], [hx, hy, hz], [hx, hy, -hz], [-hx, hy, -hz]] },
      { n: [0, -1, 0], v: [[-hx, -hy, -hz], [hx, -hy, -hz], [hx, -hy, hz], [-hx, -hy, hz]] },
      { n: [0, 0, 1], v: [[-hx, -hy, hz], [hx, -hy, hz], [hx, hy, hz], [-hx, hy, hz]] },
      { n: [0, 0, -1], v: [[hx, -hy, -hz], [-hx, -hy, -hz], [-hx, hy, -hz], [hx, hy, -hz]] }
    ];
    const pos = [], norm = [], col = [], idx = [];
    const c = new THREE.Color(hex);
    for (let f = 0; f < 6; f++) {
      const base = f * 4;
      for (let k = 0; k < 4; k++) {
        pos.push(...faces[f].v[k]);
        norm.push(...faces[f].n);
        col.push(c.r, c.g, c.b);
      }
      idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  };
  const emberSparks = [];
  const sparkGeom = buildSteppedVoxelBlockGeom(0.055, 0.055, 0.055, 0xff8c38);
  const chimneyBaseX = toX(26.5);
  const chimneyTopY = toY(themeSpec.regionalStyle === 'rural_thatched_open_smithy' ? 85.0 : 118.0);
  const chimneyBaseZ = toZ(26.5);

  for (let i = 0; i < 8; i++) {
    const sparkMesh = new THREE.Mesh(sparkGeom, stratifiedMats.voxelEmissiveMaterial);
    sparkMesh.name = `forge_chimney_ember_spark_${i}`;
    const phase = (i / 8) * 1.8;
    const radX = ((i % 3) - 1) * 0.13;
    const radZ = (((i >> 1) % 3) - 1) * 0.13;
    sparkMesh.position.set(chimneyBaseX + radX, chimneyTopY + (i * 0.06), chimneyBaseZ + radZ);
    accentRoot.add(sparkMesh);
    emberSparks.push({
      mesh: sparkMesh,
      baseX: chimneyBaseX + radX,
      baseY: chimneyTopY,
      baseZ: chimneyBaseZ + radZ,
      phase
    });
  }

  const steamPuffs = [];
  const steamGeom = buildSteppedVoxelBlockGeom(0.14, 0.12, 0.14, 0xdbe4ee);
  for (let i = 0; i < 5; i++) {
    const puffMesh = new THREE.Mesh(steamGeom, stratifiedMats.steamWisp);
    puffMesh.name = `forge_quench_steam_wisp_${i}`;
    const phase = (i / 5) * 2.0;
    const ox = ((i % 3) - 1) * 0.12;
    const oz = ((i % 2) - 0.5) * 0.26;
    puffMesh.position.set(troughX + ox, troughWaterY + 0.12 + i * 0.16, troughZ + oz);
    accentRoot.add(puffMesh);
    steamPuffs.push({
      mesh: puffMesh,
      baseX: troughX + ox,
      baseY: troughWaterY + 0.08,
      baseZ: troughZ + oz,
      phase
    });
  }

  return {
    accentRoot,
    bellowsLowerPivot,
    bellowsUpperPivot,
    emberSparks,
    steamPuffs,
    showcaseWeaponCount: showcaseGroup.children.length
  };
}

/**
 * 计算指定铁匠锻造工坊的建筑元数据、世界空间 AABB 包围盒、排斥区与交互热点（无需 WebGL 上下文即可调用）。
 */
export function getBlacksmithForgeBuildingInfo(forgeIdOrConfig = {}) {
  const { forgeConfig } = normalizeForgeBuilderArgs(forgeIdOrConfig, null);
  const forgeId = forgeConfig.forgeId || forgeConfig.id || 'forge_mill_gorge_terrace';
  const canonical =
    CANONICAL_BLACKSMITH_FORGE_CONFIGS[forgeId] || CANONICAL_BLACKSMITH_FORGE_CONFIGS.forge_mill_gorge_terrace;
  const requestedThemeKey =
    forgeConfig.variant ||
    forgeConfig.regionalVariant ||
    forgeConfig.theme ||
    (BLACKSMITH_FORGE_THEMES[forgeId] ? forgeId : null) ||
    canonical.theme ||
    forgeId;
  const themeSpec = resolveForgeTheme(requestedThemeKey);

  const pos = forgeConfig.position || forgeConfig.worldPos || canonical.worldPos || { x: 0, y: 0, z: 0 };
  const wx = Number(pos.x || 0);
  const wy = Number(pos.y || 0);
  const wz = Number(pos.z || 0);
  const yaw = typeof forgeConfig.rotationY === 'number' ? forgeConfig.rotationY : (canonical.rotationY || 0);

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const halfW = BLACKSMITH_FORGE_DIMENSIONS_M.width * 0.5;
  const halfD = BLACKSMITH_FORGE_DIMENSIONS_M.depth * 0.5;
  const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
  const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);

  const aabb = {
    minX: Number((wx - extX).toFixed(3)),
    minY: Number((wy - BLACKSMITH_FORGE_DIMENSIONS_M.foundationSkirtDepth).toFixed(3)),
    minZ: Number((wz - extZ).toFixed(3)),
    maxX: Number((wx + extX).toFixed(3)),
    maxY: Number((wy + BLACKSMITH_FORGE_DIMENSIONS_M.chimneyCrownHeight).toFixed(3)),
    maxZ: Number((wz + extZ).toFixed(3))
  };

  return {
    forgeId,
    settlementId: forgeConfig.settlementId || canonical.settlementId,
    smithNpcId: forgeConfig.smithNpcId || canonical.smithNpcId,
    smithNameZh: forgeConfig.smithNameZh || canonical.smithNameZh,
    themeId: themeSpec.id,
    variantId: themeSpec.id,
    regionalStyle: themeSpec.regionalStyle || 'urban_master_forge',
    nameZh: forgeConfig.nameZh || (BLACKSMITH_FORGE_THEMES[requestedThemeKey] ? themeSpec.nameZh : canonical.nameZh),
    titleZh: forgeConfig.titleZh || canonical.titleZh,
    subtitleZh: forgeConfig.subtitleZh || canonical.subtitleZh,
    builder: 'buildMasterBlacksmithForgeBuilding3D',
    is3DBlacksmithForgeBuilding: true,
    worldPos: { x: wx, y: wy, z: wz },
    rotationY: yaw,
    dimensionsMeters: { ...BLACKSMITH_FORGE_DIMENSIONS_M },
    hearthLightSpec: { ...FORGE_HEARTH_POINT_LIGHT_SPEC },
    localAabb: {
      minX: -halfW,
      minY: -BLACKSMITH_FORGE_DIMENSIONS_M.foundationSkirtDepth,
      minZ: -halfD,
      maxX: halfW,
      maxY: BLACKSMITH_FORGE_DIMENSIONS_M.chimneyCrownHeight,
      maxZ: halfD
    },
    aabb,
    exclusionAabb: {
      id: `${forgeId}_exclusion`,
      minX: Number((aabb.minX - 1.1).toFixed(3)),
      minZ: Number((aabb.minZ - 1.0).toFixed(3)),
      maxX: Number((aabb.maxX + 1.1).toFixed(3)),
      maxZ: Number((aabb.maxZ + 2.4).toFixed(3)),
      pad: 0.8
    },
    hotspots: [
      {
        id: 'forge_tree_stump_great_anvil',
        labelZh: '双角精钢大铁砧',
        localOffset: { x: -0.56, y: 1.42, z: 0.64 }
      },
      {
        id: 'forge_twin_bellows_blast_furnace',
        labelZh: '双风箱赤炭高炉',
        localOffset: { x: -2.85, y: 1.55, z: -1.65 }
      },
      {
        id: 'forge_steaming_quench_trough',
        labelZh: '石砌淬火水槽',
        localOffset: { x: 0.86, y: 1.05, z: 0.90 }
      },
      {
        id: 'forge_walnut_masterwork_weapon_rack',
        labelZh: '胡桃木兵器架',
        localOffset: { x: 2.92, y: 1.58, z: 1.55 }
      },
      {
        id: 'forge_brass_guild_crest',
        labelZh: '铁匠行会黄铜徽记',
        localOffset: { x: 0.0, y: 3.82, z: 2.98 }
      }
    ]
  };
}

/**
 * 构建实体三维微体素【炉火铁匠锻造工坊建筑】(buildMasterBlacksmithForgeBuilding3D)
 * 体量：10.20m x 8.40m x 8.025m（含 -1.35m 找平毛石地基裙座，确保坡地零悬空）
 * 支持 (forgeConfig, sharedMats) 或 (sharedMats, forgeConfig) 双向参数签名。
 */
export function buildMasterBlacksmithForgeBuilding3D(arg1 = {}, arg2 = null) {
  const { forgeConfig, sharedMats } = normalizeForgeBuilderArgs(arg1, arg2);
  const info = getBlacksmithForgeBuildingInfo(forgeConfig);
  const themeSpec = resolveForgeTheme(info.themeId);
  const mats = resolveForgeVoxelMaterials(sharedMats);

  const cacheKey = `master_blacksmith_forge_3d_0075m_${themeSpec.id}`;
  let cached = FORGE_BUILDING_GEOMETRY_CACHE.get(cacheKey);

  if (!cached) {
    const vol = sculptMasterBlacksmithForgeVolume(themeSpec);
    const originOffset = {
      x: -0.5 * vol.sx * FORGE_BUILDING_VOXEL_SIZE, // -5.10m
      y: -18 * FORGE_BUILDING_VOXEL_SIZE,           // -1.35m leveling rubble foundation skirt below Y = 0.00m
      z: -0.5 * vol.sz * FORGE_BUILDING_VOXEL_SIZE  // -4.20m
    };
    const templateGroup = buildVoxelMeshGroup(vol, FORGE_BUILDING_VOXEL_SIZE, originOffset, mats);
    let solidGeometry = null;
    let emissiveGeometry = null;
    for (const ch of templateGroup.children) {
      if (ch.name === 'voxel_solid') solidGeometry = ch.geometry;
      if (ch.name === 'voxel_emissive') emissiveGeometry = ch.geometry;
    }
    if (solidGeometry) {
      solidGeometry.computeBoundingBox();
      solidGeometry.computeBoundingSphere();
    }
    if (emissiveGeometry) {
      emissiveGeometry.computeBoundingBox();
      emissiveGeometry.computeBoundingSphere();
    }
    cached = {
      solidGeometry,
      emissiveGeometry,
      voxelStats: templateGroup.userData.voxelStats,
      dimensionsMeters: { ...BLACKSMITH_FORGE_DIMENSIONS_M }
    };
    FORGE_BUILDING_GEOMETRY_CACHE.set(cacheKey, cached);
  }

  const group = new THREE.Group();
  group.name = `MasterBlacksmithForge3D_${info.forgeId}`;

  if (cached.solidGeometry) {
    const solidMesh = new THREE.Mesh(cached.solidGeometry, mats.pbrMaterial);
    solidMesh.name = 'voxel_solid';
    solidMesh.castShadow = true;
    solidMesh.receiveShadow = true;
    group.add(solidMesh);
  }

  let emissiveMeshRef = null;
  if (cached.emissiveGeometry) {
    const emissiveMesh = new THREE.Mesh(cached.emissiveGeometry, mats.emissiveMaterial);
    emissiveMesh.name = 'voxel_emissive';
    emissiveMesh.castShadow = false;
    emissiveMesh.receiveShadow = false;
    emissiveMeshRef = emissiveMesh;
    group.add(emissiveMesh);
  }

  const {
    accentRoot,
    bellowsLowerPivot,
    bellowsUpperPivot,
    emberSparks,
    steamPuffs,
    showcaseWeaponCount
  } = buildForgeStratifiedAccents(themeSpec, mats.stratified);
  group.add(accentRoot);

  // 克制的暖橙炉膛局部点光源：严格 distance: 6.8m, decay: 2.0，绝不洗白室外暗部！
  const enableLights = forgeConfig.enablePointLights !== false;
  let hearthLight = null;
  if (enableLights) {
    hearthLight = new THREE.PointLight(
      FORGE_HEARTH_POINT_LIGHT_SPEC.colorHex,
      FORGE_HEARTH_POINT_LIGHT_SPEC.intensity,
      FORGE_HEARTH_POINT_LIGHT_SPEC.distance,
      FORGE_HEARTH_POINT_LIGHT_SPEC.decay
    );
    hearthLight.name = 'forge_hearth_local_point_light';
    hearthLight.position.set(
      FORGE_HEARTH_POINT_LIGHT_SPEC.localPosition.x,
      FORGE_HEARTH_POINT_LIGHT_SPEC.localPosition.y,
      FORGE_HEARTH_POINT_LIGHT_SPEC.localPosition.z
    );
    hearthLight.castShadow = false;
    group.add(hearthLight);
  }

  const hasExplicitPos = Boolean(forgeConfig.position || forgeConfig.worldPos);
  if (hasExplicitPos) {
    group.position.set(info.worldPos.x, info.worldPos.y, info.worldPos.z);
  }
  if (typeof forgeConfig.rotationY === 'number') {
    group.rotation.y = forgeConfig.rotationY;
  }

  // 根据 group 实际位置重算精确世界包围盒
  const effYaw = group.rotation.y;
  const cosY = Math.cos(effYaw);
  const sinY = Math.sin(effYaw);
  const halfW = BLACKSMITH_FORGE_DIMENSIONS_M.width * 0.5;
  const halfD = BLACKSMITH_FORGE_DIMENSIONS_M.depth * 0.5;
  const extX = Math.abs(halfW * cosY) + Math.abs(halfD * sinY);
  const extZ = Math.abs(halfW * sinY) + Math.abs(halfD * cosY);
  const liveAabb = {
    minX: Number((group.position.x - extX).toFixed(3)),
    minY: Number((group.position.y - BLACKSMITH_FORGE_DIMENSIONS_M.foundationSkirtDepth).toFixed(3)),
    minZ: Number((group.position.z - extZ).toFixed(3)),
    maxX: Number((group.position.x + extX).toFixed(3)),
    maxY: Number((group.position.y + BLACKSMITH_FORGE_DIMENSIONS_M.chimneyCrownHeight).toFixed(3)),
    maxZ: Number((group.position.z + extZ).toFixed(3))
  };

  let animTime = 0;
  const updateForgeBuilding = (dt = 1 / 60) => {
    const step = Number.isFinite(Number(dt)) ? forgeClamp(Number(dt), 0, 0.1) : 1 / 60;
    animTime += step;
    if (emissiveMeshRef) emissiveMeshRef.visible = true;

    // 双风箱交替鼓风呼吸动画
    if (bellowsLowerPivot) {
      const pumpA = 0.5 + 0.5 * Math.sin(animTime * 2.6);
      bellowsLowerPivot.scale.y = 0.76 + pumpA * 0.28;
      bellowsLowerPivot.rotation.x = (1 - pumpA) * 0.06;
    }
    if (bellowsUpperPivot) {
      const pumpB = 0.5 + 0.5 * Math.sin(animTime * 2.6 + Math.PI);
      bellowsUpperPivot.scale.y = 0.76 + pumpB * 0.28;
      bellowsUpperPivot.rotation.x = (1 - pumpB) * 0.06;
    }

    // 炉膛局部暖橙点光源自然火光微颤 (严格维持 distance: 6.8, decay: 2.0)
    if (hearthLight) {
      hearthLight.intensity =
        FORGE_HEARTH_POINT_LIGHT_SPEC.intensity +
        Math.sin(animTime * 7.2) * 0.11 +
        Math.cos(animTime * 12.1) * 0.05;
    }

    // 高炉高烟囱火星微粒缓缓升腾
    for (let i = 0; i < emberSparks.length; i++) {
      const sp = emberSparks[i];
      const cyc = (animTime * 0.65 + sp.phase) % 1.8;
      const tNorm = cyc / 1.8;
      sp.mesh.position.y = sp.baseY + tNorm * 1.15;
      sp.mesh.position.x = sp.baseX + Math.sin(animTime * 2.2 + sp.phase * 3.0) * 0.11;
      sp.mesh.position.z = sp.baseZ + Math.cos(animTime * 1.9 + sp.phase * 2.4) * 0.11;
      const sc = Math.max(0.18, 1.05 - tNorm * 0.78);
      sp.mesh.scale.setScalar(sc);
    }

    // 石砌淬火水槽白雾水汽升腾
    for (let i = 0; i < steamPuffs.length; i++) {
      const pf = steamPuffs[i];
      const cyc = (animTime * 0.48 + pf.phase) % 2.0;
      const tNorm = cyc / 2.0;
      pf.mesh.position.y = pf.baseY + tNorm * 1.05;
      pf.mesh.position.x = pf.baseX + Math.sin(animTime * 1.3 + pf.phase) * 0.08;
      pf.mesh.position.z = pf.baseZ + Math.cos(animTime * 1.1 + pf.phase) * 0.08;
      const sc = 0.62 + tNorm * 0.75;
      pf.mesh.scale.setScalar(sc);
    }

    return animTime;
  };

  group.userData = {
    interactable: true,
    interactableType: 'master_blacksmith_forge',
    is3DBlacksmithForgeBuilding: true,
    systemId: 'WeaponBuildsAndSmithingSystem',
    forgeId: info.forgeId,
    settlementId: info.settlementId,
    smithNpcId: info.smithNpcId,
    smithNameZh: info.smithNameZh,
    themeId: themeSpec.id,
    variantId: themeSpec.id,
    regionalStyle: themeSpec.regionalStyle || 'urban_master_forge',
    titleZh: info.titleZh,
    nameZh: info.nameZh,
    subtitleZh: info.subtitleZh,
    promptZh: '踏入百兵炉火铁匠工坊，在大铁砧开炉铸造 12 系四流派实战兵刃 [F]',
    groundFlushVerified: true,
    foundationSkirtDepth: BLACKSMITH_FORGE_DIMENSIONS_M.foundationSkirtDepth,
    voxelSize: FORGE_BUILDING_VOXEL_SIZE,
    voxelStats: cached.voxelStats,
    showcaseWeaponCount,
    dimensionsMeters: { ...BLACKSMITH_FORGE_DIMENSIONS_M },
    hearthLightSpec: { ...FORGE_HEARTH_POINT_LIGHT_SPEC },
    entranceLocalOffset: { x: 0.0, y: 0.05, z: 4.15 },
    anvilLocalOffset: { x: -0.56, y: 0.38, z: 0.64 },
    quenchTroughLocalOffset: { x: 0.86, y: 0.38, z: 0.90 },
    weaponRackLocalOffset: { x: 2.92, y: 0.38, z: 1.55 },
    guildCrestLocalOffset: { x: 0.0, y: 3.82, z: 2.98 },
    cameraPreviewOffset: { x: 4.2, y: 6.6, z: 10.4 },
    localAabb: { ...info.localAabb },
    aabb: liveAabb,
    exclusionAabb: { ...info.exclusionAabb },
    hotspots: info.hotspots,
    update: updateForgeBuilding
  };
  group.update = updateForgeBuilding;

  return group;
}

/**
 * 返回世界与各大城邦的实体 3D 铁匠锻造工坊标准安置与包围盒清单。
 */
export function getBlacksmithForgeWorldPlacements() {
  return Object.values(CANONICAL_BLACKSMITH_FORGE_CONFIGS).map((spec) => {
    const info = getBlacksmithForgeBuildingInfo(spec);
    return {
      placementId: spec.id,
      forgeId: spec.forgeId,
      settlementId: spec.settlementId,
      smithNpcId: spec.smithNpcId,
      smithNameZh: spec.smithNameZh,
      theme: spec.theme,
      builder: 'buildMasterBlacksmithForgeBuilding3D',
      is3DBlacksmithForgeBuilding: true,
      nameZh: spec.nameZh,
      titleZh: spec.titleZh,
      relativeToAnchor: Boolean(spec.relativeToAnchor),
      anchorOffset: spec.anchorOffset ? { ...spec.anchorOffset } : null,
      worldPos: { ...spec.worldPos },
      rotationY: spec.rotationY,
      interactionRadius: spec.interactionRadius,
      dimensionsMeters: { ...BLACKSMITH_FORGE_DIMENSIONS_M },
      hearthLightSpec: { ...FORGE_HEARTH_POINT_LIGHT_SPEC },
      aabb: { ...info.aabb },
      exclusionAabb: { ...info.exclusionAabb }
    };
  });
}

export function getBlacksmithForgeExclusionZones() {
  return getBlacksmithForgeWorldPlacements().map((p) => p.exclusionAabb);
}

/* ============================================================================
 * 物理级高反差三点炉火金属布光 3D 武器检视转台 (WeaponTurntableRenderer3D)
 * - 彻底摒弃洗白暗部的大平光：AmbientLight 压降至 0.16
 * - 暖金锻炉主方向/聚光 (intensity: 2.8) + 冷蓝钢锋背侧轮廓光 (Rim Light: 0.85)
 * - 深暗吸光黑曜石底幕与玄铁砧台底座
 * - 剑刃金属 PBR (metalness: 0.85, roughness: 0.22) 与油鞣皮革剑柄 (roughness: 0.65)
 * ========================================================================== */

export const WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG = Object.freeze({
  ambientLight: Object.freeze({
    colorHex: 0x1b2230,
    intensity: 0.16
  }),
  forgeKeyLight: Object.freeze({
    colorHex: 0xffbe73,
    intensity: 2.8,
    position: Object.freeze({ x: 2.35, y: 2.92, z: 2.45 })
  }),
  coldSteelRimLight: Object.freeze({
    colorHex: 0x7cc8ff,
    intensity: 0.85,
    position: Object.freeze({ x: -2.52, y: 1.66, z: -2.36 })
  }),
  hearthEmberUnderLight: Object.freeze({
    colorHex: 0xff5a1c,
    intensity: 0.44,
    distance: 4.2,
    decay: 2.0,
    position: Object.freeze({ x: -1.18, y: -0.96, z: 1.05 })
  }),
  stageBackdrop: Object.freeze({
    backgroundHex: 0x07090d,
    cycloramaColorHex: 0x080a0f,
    cycloramaRoughness: 0.96,
    plinthColorHex: 0x101318,
    plinthRoughness: 0.90,
    plinthMetalness: 0.14,
    bronzeCollarHex: 0x5c4324,
    bronzeRoughness: 0.44,
    bronzeMetalness: 0.80
  }),
  weaponMaterialsPBR: Object.freeze({
    bladeMetal: Object.freeze({ metalness: 0.85, roughness: 0.22, envMapIntensity: 1.18 }),
    leatherGrip: Object.freeze({ metalness: 0.06, roughness: 0.65, envMapIntensity: 0.34 }),
    ashTimber: Object.freeze({ metalness: 0.04, roughness: 0.78, envMapIntensity: 0.28 }),
    runeEmissive: Object.freeze({ emissiveIntensity: 1.78 })
  })
});

let SHARED_TURNTABLE_SCULPTOR = null;
let EXTERNAL_ISEKAI_WEAPON_SCULPTOR_FN = null;
export function registerIsekaiSignatureWeaponSculptor(fn) {
  if (typeof fn === 'function') EXTERNAL_ISEKAI_WEAPON_SCULPTOR_FN = fn;
}
let SHARED_TURNTABLE_MATERIALS = null;

/**
 * 创建 3D 武器检视转台专用的高反差金属剑刃 (metalness: 0.85, roughness: 0.22)
 * 与油鞣皮革剑柄 (roughness: 0.65) 四通道物理 PBR 材质组。
 */
export function createForgeTurntableWeaponMaterials() {
  const cfg = WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG.weaponMaterialsPBR;

  const bladeMetalMaterial = new THREE.MeshStandardMaterial({
    name: 'TurntableForgedBladeMetal',
    vertexColors: true,
    metalness: cfg.bladeMetal.metalness,
    roughness: cfg.bladeMetal.roughness,
    envMapIntensity: cfg.bladeMetal.envMapIntensity
  });
  bladeMetalMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `#ifdef USE_COLOR
        float bladeNdotV = clamp( dot( normalize( vNormal ), normalize( vViewPosition ) ), 0.0, 1.0 );
        float coldRimSheen = pow( 1.0 - bladeNdotV, 3.6 ) * 0.085;
        gl_FragColor.rgb += vec3( 0.56, 0.76, 1.0 ) * coldRimSheen;
      #endif
      #include <dithering_fragment>`
    );
  };
  bladeMetalMaterial.customProgramCacheKey = () => 'forge_turntable_blade_metal_v14';

  const leatherGripMaterial = new THREE.MeshStandardMaterial({
    name: 'TurntableLeatherHiltGrip',
    vertexColors: true,
    metalness: cfg.leatherGrip.metalness,
    roughness: cfg.leatherGrip.roughness,
    envMapIntensity: cfg.leatherGrip.envMapIntensity
  });

  const ashTimberMaterial = new THREE.MeshStandardMaterial({
    name: 'TurntableSeasonedAshShaft',
    vertexColors: true,
    metalness: cfg.ashTimber.metalness,
    roughness: cfg.ashTimber.roughness,
    envMapIntensity: cfg.ashTimber.envMapIntensity
  });

  const runeEmissiveMaterial = createVoxelEmissiveMaterial({
    intensity: cfg.runeEmissive.emissiveIntensity
  });

  return {
    bladeMetalMaterial,
    leatherGripMaterial,
    ashTimberMaterial,
    runeEmissiveMaterial,
    slotTable: [bladeMetalMaterial, leatherGripMaterial, ashTimberMaterial, runeEmissiveMaterial],
    dispose() {
      bladeMetalMaterial.dispose();
      leatherGripMaterial.dispose();
      ashTimberMaterial.dispose();
      runeEmissiveMaterial.dispose();
    }
  };
}

function getSharedTurntableSculptorAndMaterials() {
  if (!SHARED_TURNTABLE_MATERIALS) {
    SHARED_TURNTABLE_MATERIALS = createForgeTurntableWeaponMaterials();
  }
  if (!SHARED_TURNTABLE_SCULPTOR) {
    SHARED_TURNTABLE_SCULPTOR = new HeroicMiniatureSculptor3D({
      metalMaterial: SHARED_TURNTABLE_MATERIALS.bladeMetalMaterial,
      leatherMaterial: SHARED_TURNTABLE_MATERIALS.leatherGripMaterial,
      clothMaterial: SHARED_TURNTABLE_MATERIALS.ashTimberMaterial,
      emissiveMaterial: SHARED_TURNTABLE_MATERIALS.runeEmissiveMaterial
    });
  }
  return {
    sculptor: SHARED_TURNTABLE_SCULPTOR,
    materials: SHARED_TURNTABLE_MATERIALS
  };
}

function resolveTurntableWeaponBlueprintAndSpec(weaponOrSpec) {
  if (!weaponOrSpec) return { blueprint: null, tackRecipe: null, visualSpec: null };
  if (typeof weaponOrSpec === 'string') {
    const bp = resolveWeaponBlueprintById(weaponOrSpec);
    if (bp) return { blueprint: bp, tackRecipe: null, visualSpec: bp.visualSculptSpec };
    const tack = MOUNT_TACK_AND_BARDING_RECIPES[weaponOrSpec] || null;
    if (tack) return { blueprint: null, tackRecipe: tack, visualSpec: tack.visualSculptSpec };
    return { blueprint: null, tackRecipe: null, visualSpec: { sculptId: weaponOrSpec, voxelSize: WEAPON_VOXEL_RESOLUTION_M } };
  }
  if (typeof weaponOrSpec === 'object') {
    const bpId = weaponOrSpec.blueprintId || weaponOrSpec.tackId || weaponOrSpec.id || '';
    const bp = resolveWeaponBlueprintById(bpId);
    const tack = MOUNT_TACK_AND_BARDING_RECIPES[bpId] || null;
    if (weaponOrSpec.visualSculptSpec && typeof weaponOrSpec.visualSculptSpec === 'object') {
      return { blueprint: bp, tackRecipe: tack, visualSpec: weaponOrSpec.visualSculptSpec };
    }
    if (weaponOrSpec.sculptId) {
      const matchedBp =
        bp ||
        ALL_44_WEAPON_BLUEPRINTS.find((item) => item.visualSculptSpec.sculptId === weaponOrSpec.sculptId || item.visualSculptSpec.trophyCustomSculptId === weaponOrSpec.sculptId) ||
        null;
      const matchedTack =
        tack ||
        Object.values(MOUNT_TACK_AND_BARDING_RECIPES).find((item) => item.visualSculptSpec.sculptId === weaponOrSpec.sculptId) ||
        null;
      return { blueprint: matchedBp, tackRecipe: matchedTack, visualSpec: weaponOrSpec };
    }
    if (bp) {
      return { blueprint: bp, tackRecipe: null, visualSpec: bp.visualSculptSpec };
    }
    if (tack) {
      return { blueprint: null, tackRecipe: tack, visualSpec: tack.visualSculptSpec };
    }
  }
  return { blueprint: null, tackRecipe: null, visualSpec: null };
}

/**
 * 构建五大敌对势力首领传奇兵刃与四套马驴狮鹫鞍具的专属高精 3D 分层物理 PBR 网格。
 */
function buildBespokeTrophyOrTackMesh3D(customKey, visualSpec, materials) {
  const pb = new ForgeStratifiedPartBuilder();
  const pri = visualSpec.primaryMetalHex ?? 0x94a3b8;
  const sec = visualSpec.secondaryHex ?? 0x1e293b;
  const trim = visualSpec.trimHex ?? 0xd97706;
  const grip = visualSpec.gripHex ?? 0x3b2313;
  const glow = visualSpec.glowHex ?? 0xff5514;

  if (customKey === 'trophy_cinder_obsidian_greatsword') {
    // 烬冠黑曜裂炎巨剑：破碎王冠护手 + 六棱黑曜阔剑身 + 暗红熔岩裂脉
    pb.addCylinder('leather', 0, -0.36, 0, 0.024, 0.026, 0.28, 8, 'y', grip);
    pb.addBox('temperedSteel', 0, -0.52, 0, 0.09, 0.08, 0.07, trim, { roll: Math.PI * 0.25 });
    // 破碎烬冠护手
    pb.addBox('temperedSteel', 0, -0.20, 0, 0.42, 0.06, 0.08, trim);
    pb.addBox('temperedSteel', -0.20, -0.15, 0, 0.06, 0.14, 0.07, sec, { roll: 0.32 });
    pb.addBox('temperedSteel', 0.20, -0.15, 0, 0.06, 0.14, 0.07, sec, { roll: -0.32 });
    pb.addBox('hearthEmber', 0, -0.20, 0, 0.08, 0.08, 0.09, glow, { roll: Math.PI * 0.25 });
    // 黑曜裂纹重剑刃与锯齿熔脉
    pb.addBox('temperedSteel', 0, 0.34, 0, 0.15, 1.02, 0.036, pri);
    pb.addBox('temperedSteel', 0, 0.89, 0, 0.09, 0.16, 0.028, pri, { roll: Math.PI * 0.25 });
    for (let i = 0; i < 6; i++) {
      const yy = -0.06 + i * 0.16;
      const side = (i & 1) === 0 ? 1 : -1;
      pb.addBox('hearthEmber', side * 0.022, yy, 0, 0.035, 0.12, 0.042, glow, { roll: side * 0.28 });
      pb.addBox('temperedSteel', side * 0.082, yy + 0.03, 0, 0.04, 0.06, 0.030, sec, { roll: side * 0.45 });
    }
  } else if (customKey === 'trophy_sunken_soulreaper_scythe') {
    // 沉钟冥魂夺魄镰：修长白蜡黑木长柄 + 古铜残钟挂坠 + 幽绿冥火大弧镰刃
    pb.addCylinder('walnut', 0, 0.02, 0, 0.024, 0.028, 1.38, 8, 'y', grip);
    pb.addCylinder('temperedSteel', 0, 0.66, 0, 0.036, 0.034, 0.16, 8, 'y', sec);
    // 镇魂青铜残钟
    pb.addCylinder('temperedSteel', -0.08, 0.56, 0, 0.025, 0.055, 0.10, 8, 'y', trim);
    pb.addBox('hearthEmber', -0.08, 0.50, 0, 0.03, 0.03, 0.03, glow);
    // 夺魄弧形巨镰刃
    pb.addBox('temperedSteel', 0.18, 0.70, 0, 0.38, 0.09, 0.030, pri, { roll: -0.14 });
    pb.addBox('temperedSteel', 0.44, 0.60, 0, 0.28, 0.07, 0.026, pri, { roll: -0.52 });
    pb.addBox('temperedSteel', 0.58, 0.45, 0, 0.18, 0.045, 0.022, pri, { roll: -0.92 });
    pb.addBox('hearthEmber', 0.28, 0.64, 0, 0.42, 0.025, 0.034, glow, { roll: -0.26 });
  } else if (customKey === 'trophy_crimson_fang_siege_axe') {
    // 赤牙碎城重战斧：包铁橡木重柄 + 双翼黑铁阔斧刃 + 裂齿巨兽赤牙倒刺与破城锤背
    pb.addCylinder('walnut', 0, -0.04, 0, 0.028, 0.032, 1.18, 8, 'y', grip);
    pb.addCylinder('leather', 0, -0.26, 0, 0.033, 0.033, 0.32, 8, 'y', 0x451a03);
    pb.addBox('temperedSteel', 0, 0.34, 0, 0.12, 0.28, 0.10, sec);
    // 前置重型弧形阔斧刃
    pb.addBox('temperedSteel', 0.18, 0.34, 0, 0.26, 0.42, 0.042, pri);
    pb.addBox('temperedSteel', 0.28, 0.34, 0, 0.10, 0.50, 0.026, 0xd4d4d8);
    // 斧背破城重锤桩 + 巨兽赤红尖牙铆刺
    pb.addBox('temperedSteel', -0.15, 0.34, 0, 0.18, 0.16, 0.12, trim);
    pb.addBox('hearthEmber', 0.14, 0.56, 0, 0.06, 0.12, 0.05, glow, { roll: -0.35 });
    pb.addBox('hearthEmber', 0.14, 0.12, 0, 0.06, 0.12, 0.05, glow, { roll: 0.35 });
    pb.addBox('temperedSteel', 0, 0.60, 0, 0.05, 0.16, 0.05, pri);
  } else if (customKey === 'trophy_frostbone_crystal_longbow') {
    // 霜骸极寒冰晶长弓：猛犸古骨握把 + 剔透冰晶反曲上下弓臂 + 寒霜导魔弓弦
    pb.addCylinder('leather', 0, 0, 0, 0.026, 0.026, 0.24, 8, 'y', grip);
    pb.addBox('temperedSteel', 0.04, 0.28, 0, 0.06, 0.38, 0.05, pri, { roll: -0.24 });
    pb.addBox('temperedSteel', 0.04, -0.28, 0, 0.06, 0.38, 0.05, pri, { roll: 0.24 });
    pb.addBox('temperedSteel', 0.10, 0.58, 0, 0.05, 0.28, 0.04, trim, { roll: 0.18 });
    pb.addBox('temperedSteel', 0.10, -0.58, 0, 0.05, 0.28, 0.04, trim, { roll: -0.18 });
    // 冰晶棱簇与极寒发光弓弦
    pb.addBox('hearthEmber', 0.09, 0.44, 0, 0.08, 0.12, 0.06, glow, { roll: 0.42 });
    pb.addBox('hearthEmber', 0.09, -0.44, 0, 0.08, 0.12, 0.06, glow, { roll: -0.42 });
    pb.addCylinder('hearthEmber', -0.08, 0, 0, 0.006, 0.006, 1.34, 6, 'y', glow);
  } else if (customKey === 'trophy_blackwake_storm_rapier') {
    // 黑帆风暴刺剑：鎏金海锚花篮护手 + 深海青纹银细长三棱剑身 + 怒潮电弧血槽
    pb.addCylinder('leather', 0, -0.34, 0, 0.020, 0.022, 0.22, 8, 'y', grip);
    pb.addBox('temperedSteel', 0, -0.47, 0, 0.06, 0.06, 0.06, trim);
    // 鎏金海锚花篮护手笼
    pb.addCylinder('temperedSteel', 0, -0.21, 0, 0.11, 0.05, 0.10, 10, 'y', trim);
    pb.addBox('temperedSteel', 0, -0.20, 0, 0.30, 0.03, 0.04, trim);
    // 修长决斗刺剑刃与风暴电光血槽
    pb.addBox('temperedSteel', 0, 0.36, 0, 0.042, 1.08, 0.024, pri);
    pb.addBox('hearthEmber', 0, 0.26, 0, 0.018, 0.76, 0.028, glow);
  } else if (customKey === 'tack_light_gale_travel_saddle') {
    // 轻骑行旅疾风马鞍：油鞣流线皮鞍座 + 白蜡鞍桥 + 青纹银减重双马镫
    pb.addBox('leather', 0, 0.04, 0, 0.46, 0.10, 0.58, sec);
    pb.addBox('leather', 0, 0.13, -0.22, 0.34, 0.14, 0.10, grip, { pitch: -0.25 });
    pb.addBox('leather', 0, 0.15, 0.22, 0.38, 0.16, 0.11, grip, { pitch: 0.30 });
    pb.addBox('walnut', 0, 0.0, 0, 0.40, 0.05, 0.52, 0x5c3a21);
    for (const side of [-1, 1]) {
      pb.addBox('leather', side * 0.24, -0.14, 0.02, 0.03, 0.28, 0.07, grip);
      pb.addBox('temperedSteel', side * 0.25, -0.30, 0.02, 0.05, 0.10, 0.11, pri);
      pb.addBox('temperedSteel', side * 0.21, 0.07, -0.12, 0.04, 0.04, 0.18, trim);
    }
  } else if (customKey === 'tack_donkey_reinforced_leather_panniers') {
    // 灰耳驮驴加固双层皮货篓：白蜡木横担鞍架 + 左右对称包铁暗锁双层厚牛皮货箱
    pb.addBox('walnut', 0, 0.16, 0, 0.66, 0.07, 0.48, 0x5c3a21);
    pb.addBox('leather', 0, 0.19, 0, 0.50, 0.05, 0.42, grip);
    for (const side of [-1, 1]) {
      pb.addBox('leather', side * 0.34, -0.04, 0, 0.26, 0.38, 0.52, sec);
      pb.addBox('leather', side * 0.35, 0.12, 0, 0.28, 0.10, 0.54, grip);
      pb.addBox('temperedSteel', side * 0.47, -0.02, -0.14, 0.04, 0.12, 0.06, trim);
      pb.addBox('temperedSteel', side * 0.47, -0.02, 0.14, 0.04, 0.12, 0.06, trim);
      pb.addBox('temperedSteel', side * 0.34, -0.22, 0, 0.28, 0.04, 0.54, pri);
    }
  } else if (customKey === 'tack_morningstar_mithral_barding') {
    // 晨星青纹银重装马铠：倾角青纹银马面甲 (Chanfron) + 铰接护颈甲 + 鎏金晨星胸甲
    pb.addBox('temperedSteel', 0, 0.24, -0.32, 0.24, 0.34, 0.14, pri, { pitch: 0.48 });
    pb.addBox('temperedSteel', 0, 0.30, -0.38, 0.07, 0.16, 0.09, trim, { pitch: 0.48 });
    pb.addBox('temperedSteel', 0, 0.14, -0.12, 0.34, 0.26, 0.28, pri, { pitch: 0.22 });
    pb.addBox('temperedSteel', 0, -0.04, 0.08, 0.56, 0.34, 0.44, pri);
    pb.addBox('temperedSteel', 0, -0.02, 0.31, 0.42, 0.24, 0.06, sec);
    pb.addBox('temperedSteel', 0, 0.0, 0.34, 0.16, 0.16, 0.05, trim, { roll: Math.PI * 0.25 });
    pb.addBox('hearthEmber', 0, 0.0, 0.36, 0.07, 0.07, 0.04, glow, { roll: Math.PI * 0.25 });
  } else if (customKey === 'tack_royal_griffon_windrider_gold_saddle') {
    // 皇家狮鹫御风金鞍：鎏金羽翼护肩鞍桥 + 导风以太晶核 + 绯红天鹅绒骑座
    pb.addBox('leather', 0, 0.04, 0.04, 0.44, 0.11, 0.56, grip);
    pb.addBox('temperedSteel', 0, 0.16, -0.24, 0.36, 0.20, 0.12, pri, { pitch: -0.28 });
    pb.addBox('hearthEmber', 0, 0.20, -0.30, 0.10, 0.12, 0.08, glow, { roll: Math.PI * 0.25 });
    for (const side of [-1, 1]) {
      pb.addBox('temperedSteel', side * 0.28, 0.08, -0.04, 0.16, 0.10, 0.48, pri, { roll: side * -0.35 });
      pb.addBox('temperedSteel', side * 0.36, 0.12, 0.10, 0.12, 0.06, 0.34, trim, { roll: side * -0.48 });
      pb.addBox('temperedSteel', side * 0.24, -0.22, 0.02, 0.05, 0.12, 0.11, pri);
    }
  } else {
    return null;
  }

  const matBundle = {
    temperedSteel: materials.bladeMetalMaterial,
    forgedIron: materials.bladeMetalMaterial,
    gildedBrass: materials.bladeMetalMaterial,
    leather: materials.leatherGripMaterial,
    walnut: materials.ashTimberMaterial,
    timber: materials.ashTimberMaterial,
    stone: materials.ashTimberMaterial,
    hearthEmber: materials.runeEmissiveMaterial,
    quenchWater: materials.bladeMetalMaterial
  };
  const holder = new THREE.Group();
  holder.name = `bespoke_mesh_${customKey}`;
  pb.attachToGroup(holder, matBundle, customKey);
  return holder;
}

function rebindMeshToTurntablePBRSlots(mesh, materials) {
  if (!mesh || !materials) return;
  const slots = mesh.userData?.materialSlots;
  if (Array.isArray(slots) && slots.length > 0) {
    if (slots.length === 1) {
      mesh.material = materials.slotTable[slots[0]] || materials.bladeMetalMaterial;
    } else {
      mesh.material = slots.map((idx) => materials.slotTable[idx] || materials.bladeMetalMaterial);
    }
  } else if (!Array.isArray(mesh.material)) {
    mesh.material = materials.bladeMetalMaterial;
  }
}

/**
 * 构建任意一把百兵谱兵刃（44 把全覆盖）的高反差物理 PBR 3D 检视网格。
 * 自动绑定剑刃金属 (metalness: 0.85, roughness: 0.22) 与皮革剑柄 (roughness: 0.65) 材质。
 */
export function buildForgedWeaponTurntableMesh3D(weaponOrSpec, options = {}) {
  const { blueprint, tackRecipe, visualSpec } = resolveTurntableWeaponBlueprintAndSpec(weaponOrSpec);
  if (!visualSpec || !visualSpec.sculptId || visualSpec.sculptId === 'none') return null;

  const { sculptor, materials } = options.customMaterials
    ? {
        sculptor: HeroicMiniatureSculptor3D._getDefault(),
        materials: options.customMaterials
      }
    : getSharedTurntableSculptorAndMaterials();

  const customSculptKey =
    visualSpec.trophyCustomSculptId ||
    (tackRecipe ? tackRecipe.visualSculptSpec.sculptId : null) ||
    (String(visualSpec.sculptId).startsWith('trophy_') || String(visualSpec.sculptId).startsWith('tack_')
      ? visualSpec.sculptId
      : null);

  let primaryMesh = customSculptKey
    ? buildBespokeTrophyOrTackMesh3D(customSculptKey, visualSpec, materials)
    : null;

  if (
    !primaryMesh &&
    (blueprint?.isIsekaiSignatureWeaponV18 ||
      blueprint?.isV19PracticalArmoryWeapon ||
      blueprint?.isV16LegendaryExpansion ||
      ISEKAI_SIGNATURE_WEAPONS_BY_ID[visualSpec.sculptId] ||
      V19_REALISTIC_ARMORY_BY_ID[visualSpec.sculptId]) &&
    typeof EXTERNAL_ISEKAI_WEAPON_SCULPTOR_FN === 'function'
  ) {
    primaryMesh = EXTERNAL_ISEKAI_WEAPON_SCULPTOR_FN(blueprint || visualSpec.sculptId, { centerForTurntable: true });
  }

  if (!primaryMesh) {
    primaryMesh = sculptor.sculptWeaponMesh3D(visualSpec);
    if (!primaryMesh) return null;
    rebindMeshToTurntablePBRSlots(primaryMesh, materials);
  }

  const pivot = new THREE.Group();
  pivot.name = `TurntableWeapon3D_${blueprint?.id || visualSpec.sculptId}`;

  const fam = String(blueprint?.familyId || visualSpec.familyId || '').toLowerCase();
  const sid = String(visualSpec.sculptId || '').toLowerCase();
  const isShield = fam === 'shields' || sid.includes('shield');
  const isCrossbow = fam === 'crossbows' || sid.includes('crossbow');
  const isDualDaggers = (fam === 'twin_daggers' || Boolean(visualSpec.offhandSculptId)) && options.includePairedOffhand !== false;

  if (isDualDaggers && visualSpec.offhandSculptId) {
    primaryMesh.position.set(0.11, 0.02, 0.04);
    primaryMesh.rotation.set(0.08, 0.22, -0.38);
    pivot.add(primaryMesh);

    const offMesh = sculptor.sculptWeaponMesh3D({
      ...visualSpec,
      sculptId: visualSpec.offhandSculptId,
      handSlot: 'left'
    });
    if (offMesh) {
      rebindMeshToTurntablePBRSlots(offMesh, materials);
      offMesh.position.set(-0.11, -0.02, -0.04);
      offMesh.rotation.set(-0.08, -0.22, 0.38);
      pivot.add(offMesh);
    }
  } else {
    primaryMesh.position.set(0, 0, 0);
    primaryMesh.rotation.set(0, 0, 0);
    primaryMesh.scale.set(1, 1, 1);
    pivot.add(primaryMesh);

    const isTackItem = Boolean(tackRecipe) || String(visualSpec.sculptId).startsWith('tack_');
    if (!options.uprightRackMount) {
      if (isTackItem) {
        pivot.rotation.set(0.18, 0.42, 0.0);
      } else if (isCrossbow) {
        pivot.rotation.set(0.42, 0.36, -0.18);
      } else if (!isShield) {
        pivot.rotation.z = -0.50;
      }
    }
  }

  pivot.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(pivot);
  const targetMaxSpan = Number(options.targetMaxSpanMeters ?? 1.34);

  if (!box.isEmpty()) {
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(0.22, size.x, size.y, size.z);
    const fitScale = targetMaxSpan / maxDim;
    pivot.scale.setScalar(fitScale);
    pivot.position.set(
      -center.x * fitScale,
      -center.y * fitScale + (options.uprightRackMount ? 0.0 : 0.04),
      -center.z * fitScale
    );
  }

  pivot.userData = {
    weaponId: blueprint?.id || tackRecipe?.id || null,
    weaponNameZh: blueprint?.nameZh || tackRecipe?.nameZh || visualSpec.sculptId,
    isHostileBossTrophy: Boolean(blueprint?.isHostileBossTrophy),
    isMountTackOrBarding: Boolean(tackRecipe),
    familyId: blueprint?.familyId || tackRecipe?.category || visualSpec.familyId || null,
    buildType: blueprint?.buildType || visualSpec.buildType || null,
    sculptId: visualSpec.trophyCustomSculptId || visualSpec.sculptId,
    pbrAudit: {
      bladeMetalness: materials.bladeMetalMaterial.metalness,
      bladeRoughness: materials.bladeMetalMaterial.roughness,
      leatherGripRoughness: materials.leatherGripMaterial.roughness,
      ashTimberRoughness: materials.ashTimberMaterial.roughness
    }
  };

  return pivot;
}

/**
 * 将任意 Three.js 武器检视场景一键升级为物理级高反差三点炉火金属布光与深暗吸光底台。
 */
export function applyPhysicalForgeTurntableLighting(scene, options = {}) {
  if (!scene || typeof scene.add !== 'function') return null;

  // 清除旧有洗白大平光或旧灯光
  const staleLights = [];
  for (const ch of scene.children) {
    if (ch && ch.isLight) staleLights.push(ch);
  }
  for (const lt of staleLights) {
    scene.remove(lt);
  }

  const rigCfg = WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG;
  if (options.transparentBackground !== true) {
    scene.background = new THREE.Color(rigCfg.stageBackdrop.backgroundHex);
  }

  // 1) 极低平光底噪 AmbientLight (严格 0.16，彻底消除洗白塑料感)
  const ambientLight = new THREE.AmbientLight(
    rigCfg.ambientLight.colorHex,
    rigCfg.ambientLight.intensity
  );
  ambientLight.name = 'turntable_low_ambient_016';

  // 2) 暖金锻炉主聚光/方向光 (intensity: 2.8，打出锐利金属刃口高光与血槽明暗交界线)
  const keyLight = options.useSpotKeyLight
    ? new THREE.SpotLight(rigCfg.forgeKeyLight.colorHex, rigCfg.forgeKeyLight.intensity, 10.0, Math.PI / 4.2, 0.38, 1.2)
    : new THREE.DirectionalLight(rigCfg.forgeKeyLight.colorHex, rigCfg.forgeKeyLight.intensity);
  keyLight.name = 'turntable_warm_forge_key_light_280';
  keyLight.position.set(
    rigCfg.forgeKeyLight.position.x,
    rigCfg.forgeKeyLight.position.y,
    rigCfg.forgeKeyLight.position.z
  );

  // 3) 冷蓝钢锋背侧轮廓光 (Rim Light: 0.85，勾勒冷冽剑脊与符文导槽背光银蓝锋芒)
  const rimLight = new THREE.DirectionalLight(
    rigCfg.coldSteelRimLight.colorHex,
    rigCfg.coldSteelRimLight.intensity
  );
  rimLight.name = 'turntable_cold_steel_rim_light_085';
  rimLight.position.set(
    rigCfg.coldSteelRimLight.position.x,
    rigCfg.coldSteelRimLight.position.y,
    rigCfg.coldSteelRimLight.position.z
  );

  // 4) 克制的下侧微弱炉炭余烬掠射补光（不抬高整体环境底亮，仅赋予下刃面一丝炉火暖调反射）
  const hearthUnderLight = new THREE.PointLight(
    rigCfg.hearthEmberUnderLight.colorHex,
    rigCfg.hearthEmberUnderLight.intensity,
    rigCfg.hearthEmberUnderLight.distance,
    rigCfg.hearthEmberUnderLight.decay
  );
  hearthUnderLight.name = 'turntable_hearth_ember_graze';
  hearthUnderLight.position.set(
    rigCfg.hearthEmberUnderLight.position.x,
    rigCfg.hearthEmberUnderLight.position.y,
    rigCfg.hearthEmberUnderLight.position.z
  );

  scene.add(ambientLight, keyLight, rimLight, hearthUnderLight);

  return {
    ambientLight,
    keyLight,
    rimLight,
    hearthUnderLight
  };
}

/**
 * 3D 武器旋转检视展台渲染器（物理级高反差三点炉火金属布光）
 * 同时兼容浏览器 WebGLCanvas 挂载交互与 Node ESM 无头网格/材质/灯光全量实例化自检。
 */
export class WeaponTurntableRenderer3D {
  constructor(options = {}) {
    this.options = { ...options };
    this.canvasEl = null;
    this.renderer = null;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(29, 380 / 236, 0.06, 24);
    this.camera.position.set(0, 0.11, 1.98);
    this.camera.lookAt(0, 0.02, 0);

    this.materials = createForgeTurntableWeaponMaterials();
    this.sculptor = new HeroicMiniatureSculptor3D({
      metalMaterial: this.materials.bladeMetalMaterial,
      leatherMaterial: this.materials.leatherGripMaterial,
      clothMaterial: this.materials.ashTimberMaterial,
      emissiveMaterial: this.materials.runeEmissiveMaterial
    });

    const lights = applyPhysicalForgeTurntableLighting(this.scene, {
      transparentBackground: Boolean(options.transparentBackground),
      useSpotKeyLight: Boolean(options.useSpotKeyLight)
    });
    this.ambientLight = lights.ambientLight;
    this.keyLight = lights.keyLight;
    this.rimLight = lights.rimLight;
    this.hearthUnderLight = lights.hearthUnderLight;

    this.turntable = new THREE.Group();
    this.turntable.name = 'weapon_turntable_pivot';
    this.weaponHolder = new THREE.Group();
    this.weaponHolder.name = 'weapon_turntable_holder';
    this.turntable.add(this.weaponHolder);
    this.scene.add(this.turntable);

    // 深暗吸光微体素八角背景腔幕与重锻黑铁八角砧座底台（零光滑球柱原语，抑制漫反射杂光）
    const buildOctagonalSlabGeom = (rTop, rBot, height, segs = 8) => {
      const pos = [];
      const norm = [];
      const idx = [];
      const hy = height * 0.5;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * Math.PI * 2;
        const a1 = ((i + 1) / segs) * Math.PI * 2;
        const c0 = Math.cos(a0), s0 = Math.sin(a0);
        const c1 = Math.cos(a1), s1 = Math.sin(a1);
        const base = pos.length / 3;
        pos.push(
          c0 * rBot, -hy, s0 * rBot,
          c1 * rBot, -hy, s1 * rBot,
          c1 * rTop, hy, s1 * rTop,
          c0 * rTop, hy, s0 * rTop
        );
        const nx = (c0 + c1) * 0.5, nz = (s0 + s1) * 0.5;
        for (let k = 0; k < 4; k++) norm.push(nx, 0, nz);
        idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
      }
      const topCenter = pos.length / 3;
      pos.push(0, hy, 0);
      norm.push(0, 1, 0);
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        pos.push(Math.cos(a) * rTop, hy, Math.sin(a) * rTop);
        norm.push(0, 1, 0);
      }
      for (let i = 0; i < segs; i++) {
        idx.push(topCenter, topCenter + 1 + ((i + 1) % segs), topCenter + 1 + i);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      g.setIndex(idx);
      g.computeBoundingBox();
      g.computeBoundingSphere();
      return g;
    };

    const stageCfg = WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG.stageBackdrop;
    const backdropMat = new THREE.MeshStandardMaterial({
      color: stageCfg.cycloramaColorHex,
      roughness: stageCfg.cycloramaRoughness,
      metalness: 0.02,
      side: THREE.BackSide
    });
    this.darkBackdropDome = new THREE.Mesh(buildOctagonalSlabGeom(7.6, 7.6, 9.0, 8), backdropMat);
    this.darkBackdropDome.name = 'turntable_absorbing_dark_backdrop';

    const plinthMat = new THREE.MeshStandardMaterial({
      color: stageCfg.plinthColorHex,
      roughness: stageCfg.plinthRoughness,
      metalness: stageCfg.plinthMetalness,
      flatShading: true
    });
    const bronzeCollarMat = new THREE.MeshStandardMaterial({
      color: stageCfg.bronzeCollarHex,
      roughness: stageCfg.bronzeRoughness,
      metalness: stageCfg.bronzeMetalness,
      flatShading: true
    });
    const emberGrooveMat = new THREE.MeshStandardMaterial({
      color: 0x24120b,
      emissive: new THREE.Color(0xff5a18),
      emissiveIntensity: 0.42,
      roughness: 0.55,
      metalness: 0.1
    });

    this.basePlinth = new THREE.Mesh(buildOctagonalSlabGeom(0.64, 0.76, 0.10, 8), plinthMat);
    this.basePlinth.name = 'turntable_dark_anvil_plinth';
    this.basePlinth.position.y = -0.67;

    this.bronzeTrimRing = new THREE.Mesh(buildOctagonalSlabGeom(0.665, 0.665, 0.020, 8), bronzeCollarMat);
    this.bronzeTrimRing.name = 'turntable_darkened_bronze_ring';
    this.bronzeTrimRing.position.y = -0.618;

    this.emberInlayRing = new THREE.Mesh(buildOctagonalSlabGeom(0.56, 0.56, 0.024, 8), emberGrooveMat);
    this.emberInlayRing.name = 'turntable_hearth_inlay_groove';
    this.emberInlayRing.position.y = -0.616;

    this.scene.add(this.darkBackdropDome, this.basePlinth, this.bronzeTrimRing, this.emberInlayRing);
    this._stageDisposables = [
      this.darkBackdropDome.geometry,
      this.basePlinth.geometry,
      this.bronzeTrimRing.geometry,
      this.emberInlayRing.geometry,
      backdropMat,
      plinthMat,
      bronzeCollarMat,
      emberGrooveMat
    ];

    this._yaw = 0.52;
    this._pitch = 0.16;
    this._dragging = false;
    this._lastX = 0;
    this._lastY = 0;
    this._rafId = null;
    this._lastTs = 0;
    this._elapsed = 0;
    this._currentSpecKey = '';
    this._activeWeaponMetadata = null;
    this._disposed = false;

    this._onPointerDown = (e) => {
      this._dragging = true;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      try {
        this.canvasEl?.setPointerCapture?.(e.pointerId);
      } catch (_) {}
    };
    this._onPointerMove = (e) => {
      if (!this._dragging) return;
      const dx = e.clientX - this._lastX;
      const dy = e.clientY - this._lastY;
      this._lastX = e.clientX;
      this._lastY = e.clientY;
      this._yaw += dx * 0.011;
      this._pitch = Math.max(-0.75, Math.min(0.75, this._pitch + dy * 0.008));
      this.renderFrame();
    };
    this._onPointerUp = () => {
      this._dragging = false;
    };
  }

  mount(targetCanvasEl) {
    if (this._disposed || !targetCanvasEl || typeof document === 'undefined') return this;
    if (!this.canvasEl) {
      this.canvasEl = targetCanvasEl;
      this._bindCanvasEvents(this.canvasEl);
      try {
        this.renderer = new THREE.WebGLRenderer({
          canvas: this.canvasEl,
          alpha: Boolean(this.options.transparentBackground),
          antialias: true,
          powerPreference: 'high-performance'
        });
        const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1;
        this.renderer.setPixelRatio(dpr);
        if (THREE.ACESFilmicToneMapping !== undefined) {
          this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
          this.renderer.toneMappingExposure = 1.08;
        }
        if (THREE.SRGBColorSpace !== undefined && 'outputColorSpace' in this.renderer) {
          this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
      } catch (_) {
        this.renderer = null;
      }
    } else if (targetCanvasEl !== this.canvasEl && targetCanvasEl.parentNode) {
      this.canvasEl.className = targetCanvasEl.className;
      targetCanvasEl.replaceWith(this.canvasEl);
    }
    this._syncSize();
    this._startLoop();
    return this;
  }

  _bindCanvasEvents(canvas) {
    if (!canvas || typeof canvas.addEventListener !== 'function') return;
    canvas.addEventListener('pointerdown', this._onPointerDown);
    canvas.addEventListener('pointermove', this._onPointerMove);
    canvas.addEventListener('pointerup', this._onPointerUp);
    canvas.addEventListener('pointercancel', this._onPointerUp);
  }

  _unbindCanvasEvents(canvas) {
    if (!canvas || typeof canvas.removeEventListener !== 'function') return;
    canvas.removeEventListener('pointerdown', this._onPointerDown);
    canvas.removeEventListener('pointermove', this._onPointerMove);
    canvas.removeEventListener('pointerup', this._onPointerUp);
    canvas.removeEventListener('pointercancel', this._onPointerUp);
  }

  _syncSize() {
    if (!this.renderer || !this.canvasEl) return;
    const rect = this.canvasEl.getBoundingClientRect?.();
    const w = Math.max(320, Math.round(rect?.width || this.canvasEl.width || 380));
    const h = Math.max(210, Math.round(rect?.height || this.canvasEl.height || 236));
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  setWeapon(weaponOrBlueprintOrId) {
    return this.setWeaponSpec(weaponOrBlueprintOrId);
  }

  setWeaponSpec(weaponOrVisualSpec) {
    if (!weaponOrVisualSpec) return null;
    const nextKey = typeof weaponOrVisualSpec === 'string'
      ? weaponOrVisualSpec
      : JSON.stringify(weaponOrVisualSpec);

    if (nextKey === this._currentSpecKey && this.weaponHolder.children.length > 0) {
      this.renderFrame();
      return this.weaponHolder.children[0];
    }
    this._currentSpecKey = nextKey;

    while (this.weaponHolder.children.length > 0) {
      this.weaponHolder.remove(this.weaponHolder.children[0]);
    }

    const pivot = buildForgedWeaponTurntableMesh3D(weaponOrVisualSpec, {
      customMaterials: this.materials
    });
    if (!pivot) return null;

    this._activeWeaponMetadata = pivot.userData || null;
    this.weaponHolder.add(pivot);
    this.renderFrame();
    return pivot;
  }

  getLightingAndMaterialAudit() {
    return {
      ambientIntensity: this.ambientLight.intensity,
      keyLightIntensity: this.keyLight.intensity,
      rimLightIntensity: this.rimLight.intensity,
      hearthUnderLightIntensity: this.hearthUnderLight.intensity,
      bladeMetalness: this.materials.bladeMetalMaterial.metalness,
      bladeRoughness: this.materials.bladeMetalMaterial.roughness,
      leatherGripRoughness: this.materials.leatherGripMaterial.roughness,
      darkAbsorbingBackdropHex: WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG.stageBackdrop.backgroundHex,
      plinthRoughness: WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG.stageBackdrop.plinthRoughness,
      activeWeapon: this._activeWeaponMetadata
    };
  }

  update(dt = 1 / 60) {
    const step = Number.isFinite(Number(dt)) ? forgeClamp(Number(dt), 0, 0.1) : 1 / 60;
    this._elapsed += step;
    if (!this._dragging) {
      this._yaw += step * 0.68;
    }
    if (this.hearthUnderLight) {
      this.hearthUnderLight.intensity =
        WEAPON_TURNTABLE_LIGHTING_RIG_CONFIG.hearthEmberUnderLight.intensity +
        Math.sin(this._elapsed * 5.8) * 0.04;
    }
    this.turntable.rotation.set(this._pitch, this._yaw, 0);
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  renderFrame() {
    this.turntable.rotation.set(this._pitch, this._yaw, 0);
    if (this.renderer) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  _startLoop() {
    if (this._rafId !== null || typeof requestAnimationFrame !== 'function') {
      this.renderFrame();
      return;
    }
    this._lastTs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const tick = (now) => {
      if (this._disposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastTs) / 1000));
      this._lastTs = now;
      this.update(dt);
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  pause() {
    if (this._rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this.pause();
    if (this.canvasEl) {
      this._unbindCanvasEvents(this.canvasEl);
    }
    while (this.weaponHolder.children.length > 0) {
      this.weaponHolder.remove(this.weaponHolder.children[0]);
    }
    for (const d of this._stageDisposables) {
      d?.dispose?.();
    }
    this.materials.dispose();
    this.renderer?.dispose?.();
    this.renderer = null;
    this.canvasEl = null;
  }
}

export const WeaponVoxelShowcaseStage3D = WeaponTurntableRenderer3D;

export function createWeaponTurntableRenderer3D(options = {}) {
  return new WeaponTurntableRenderer3D(options);
}

export default WeaponSmithingWorkshop;

/**
 * Read-only smithing material alias normalizer mapping legacy save material IDs
 * and Veinsilver (青纹银) lexicon keys onto canonical crafting material identifiers.
 */
export const LEGACY_SMITHING_MATERIAL_ALIASES = Object.freeze({
  veinsilver: 'mithral_ingot',
  veinsilver_ingot: 'mithral_ingot',
  'material.veinsilver': 'mithral_ingot',
  mithril: 'mithral_ingot',
  mithril_ingot: 'mithral_ingot',
  mithral: 'mithral_ingot',
  mithral_ingot: 'mithral_ingot',
  deepvein_veinsilver_ingot: 'mithral_ingot',
  青纹银: 'mithral_ingot',
  青纹银锭: 'mithral_ingot',
  cold_iron: 'iron_ingot',
  raw_cold_iron_ingot: 'iron_ingot',
  冷铁精锭: 'iron_ingot',
  blackiron_wok_plate: 'adamantite_wok_plate',
  ashwood_haft: 'seasoned_ash'
});

export function resolveCanonicalMaterialId(materialIdOrAlias) {
  if (typeof materialIdOrAlias !== 'string') return '';
  const trimmed = materialIdOrAlias.trim();
  if (!trimmed) return '';
  if (LEGACY_SMITHING_MATERIAL_ALIASES[trimmed]) return LEGACY_SMITHING_MATERIAL_ALIASES[trimmed];
  const lower = trimmed.toLowerCase();
  return LEGACY_SMITHING_MATERIAL_ALIASES[lower] || trimmed;
}

export const resolveLegacyMaterialAlias = resolveCanonicalMaterialId;

export function resolveMaterialDisplayName(materialIdOrAlias, options = {}) {
  const canonicalId = resolveCanonicalMaterialId(materialIdOrAlias);
  if (canonicalId === 'mithral_ingot' || canonicalId === 'ore_deepwell_mithril') {
    return resolveTerm('material.veinsilver', options);
  }
  const matDef = typeof SMITHING_MATERIALS_CATALOG === 'object' && SMITHING_MATERIALS_CATALOG
    ? SMITHING_MATERIALS_CATALOG[canonicalId]
    : null;
  if (matDef) {
    return options?.locale === 'en-US' ? (matDef.enName || matDef.nameZh) : (matDef.nameZh || matDef.enName);
  }
  return resolveTerm(materialIdOrAlias, options);
}
