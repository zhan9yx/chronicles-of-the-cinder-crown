/**
 * @file src/content/packs/labyrinth_structures/deepwell_biomes_and_living_npcs/livingNpcEncounters.js
 * Part B: 24 "People-First, Incident-Second" (`先人后事`) living resident household,
 * merchant caravan, and guild crew multi-solution encounter templates
 * (`category: 'narrative'`, `domain: 'labyrinth_structures'`).
 *
 * Every entry defines:
 * 1. `livingNpcEncounterMeta.actorGroup` first (named members, daily routine, livelihood pressure).
 * 2. `livingNpcEncounterMeta.causalIncident` naturally derived from that livelihood pressure.
 * 3. `livingNpcEncounterMeta.resolutions` covering all 3 mandatory approaches:
 *    `nonviolent_social`, `life_skill`, and `combat_tactical` (with crisp 4-14 char `labelZh`,
 *    DC 10..18, 20-45 char `causalOutcomeZh`, and zero raw affinity numbers).
 */

import {
  InterconnectedSagaThreadNodeBase,
  QuestChainGraphBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import { buildNarrativeZeroVisual } from './deepwellVoxelBuilder.js';
import { upgradeDeepwellPart1Entry } from './mastercraftPart1.js';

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

function freezeLivingNpcMeta(raw) {
  const ag = raw.actorGroup;
  const ci = raw.causalIncident;
  return Object.freeze({
    designPrinciple: 'people_first_incident_second',
    actorGroup: Object.freeze({
      groupId: String(ag.groupId),
      groupNameZh: String(ag.groupNameZh),
      groupKind: String(ag.groupKind),
      members: Object.freeze(
        ag.members.map((m) =>
          Object.freeze({
            roleZh: String(m.roleZh),
            givenNameZh: String(m.givenNameZh),
            professionTag: String(m.professionTag),
            personalityTrait: String(m.personalityTrait),
          })
        )
      ),
      dailyRoutineHook: String(ag.dailyRoutineHook),
      livelihoodPressure: String(ag.livelihoodPressure),
    }),
    causalIncident: Object.freeze({
      incidentId: String(ci.incidentId),
      triggerSummaryZh: String(ci.triggerSummaryZh),
      stakesZh: String(ci.stakesZh),
    }),
    resolutions: Object.freeze(
      raw.resolutions.map((r, idx) =>
        Object.freeze({
          resolutionId: String(r.resolutionId || `${ag.groupId}_res_${idx + 1}`),
          approachType: String(r.approachType),
          labelZh: String(r.labelZh),
          requiredSkillOrStat: String(r.requiredSkillOrStat),
          dc: Number(r.dc),
          causalOutcomeZh: String(r.causalOutcomeZh),
          worldStateFlagsSet: Object.freeze([...r.worldStateFlagsSet]),
        })
      )
    ),
  });
}

function buildLivingQuestInstance(spec, livingMeta) {
  const s1 = `${spec.id}_s1`;
  const s2 = `${spec.id}_s2`;
  const leadMember = livingMeta.actorGroup.members[0];

  const choices = livingMeta.resolutions.map((res) => ({
    id: res.resolutionId,
    label: res.labelZh,
    skill: res.requiredSkillOrStat,
    dc: res.dc,
    requiredTag: res.approachType,
    nextStageId: s2,
    setWorldFlags: [...res.worldStateFlagsSet],
    factionDeltas: {},
    xpReward: 85,
    goldReward: 22,
    itemRewardId: null,
    yieldsExhibitId: `exhibit_${spec.id}`,
    spawnCombatArchetypes: [],
    outcomeText: res.causalOutcomeZh,
  }));

  return new QuestChainGraphBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    regionId: spec.regionId || 'deepwell_rim_settlement',
    factionId: null,
    recommendedLevel: 2,
    prerequisiteFlags: [],
    linkedQuestIds: [],
    yieldsExhibitIds: [`exhibit_${spec.id}`],
    startStageId: s1,
    stages: [
      {
        id: s1,
        title: spec.name,
        settlementId: spec.regionId || 'deepwell_rim_settlement',
        worldPos: { x: 12, z: -16 },
        npcSpeaker: `${leadMember.roleZh}${leadMember.givenNameZh}`,
        propKind: 'living_npc_scene',
        sceneText: spec.lore,
        choices,
      },
      {
        id: s2,
        title: `${spec.name}后续`,
        settlementId: spec.regionId || 'deepwell_rim_settlement',
        worldPos: { x: 14, z: -15 },
        npcSpeaker: `${leadMember.roleZh}${leadMember.givenNameZh}`,
        propKind: 'living_npc_scene',
        sceneText: '风波平息后，这家人重新忙起手头生计，街坊邻里也记下了你的援手。',
        choices: [
          {
            id: `${spec.id}_farewell`,
            label: '收下谢礼道别继续赶路',
            skill: 'WIS',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_resolved`],
            factionDeltas: {},
            xpReward: 45,
            goldReward: 14,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '双方互道珍重，日后再路过此地总有一盏热茶相迎。',
          },
          {
            id: `${spec.id}_decline_fee`,
            label: '婉拒钱财只留个顺路交情',
            skill: 'CHA',
            dc: 10,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: [`${spec.id}_goodwill_kept`],
            factionDeltas: {},
            xpReward: 55,
            goldReward: 0,
            itemRewardId: null,
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText: '主家把这份恩情牢记在心，吩咐晚辈日后见你必定倾力相助。',
          },
        ],
      },
    ],
  });
}

function buildLivingSagaInstance(spec, livingMeta, chapterOrder) {
  return new InterconnectedSagaThreadNodeBase({
    id: spec.id,
    name: spec.name,
    lore: spec.lore,
    tags: spec.tags,
    sagaArcId: 'saga_deepwell_rim_livelihoods',
    chapterOrder,
    anchorMedium: 'settlement_npc_dialogue',
    regionOrStratumId: spec.regionId || 'deepwell_rim_settlement',
    actorOrObjectId: livingMeta.actorGroup.groupId,
    echoPrerequisites: {
      requiredFlags: [],
      forbiddenFlags: [],
      requiredPriorNodeIds: [],
      anyOfNodeIds: [],
      requiredExhibitIds: [],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 0,
    },
    worldEchoMutations: {
      setFlags: { [`${spec.id}_echo_active`]: true },
      clearFlags: [],
      factionStandingDeltas: {},
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: [],
      spawnEchoEncounters: [],
      yieldsExhibitId: `exhibit_${spec.id}`,
      rumorBroadcastZh: spec.lore,
      echoResonanceGain: 1,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c7_dw_camp_outpost_pavilion',
        targetMedium: 'overworld_event',
        targetLocationZh: '深井前哨帐',
        connectionSummaryZh: '井口镇居民的生计供需直接牵动深井前哨补给。',
        deductionExhibitId: `exhibit_${spec.id}`,
      },
    ],
  });
}

function createLivingNpcEncounterEntry(spec, idx) {
  const livingNpcEncounterMeta = freezeLivingNpcMeta(spec.livingMeta);
  const baseClass =
    idx % 3 === 2 ? 'InterconnectedSagaThreadNodeBase' : 'QuestChainGraphBase';

  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const entry = Object.freeze({
    id: spec.id,
    i18nKey: `pack.c7.labyrinth_structures.${spec.id}.name`,
    i18nLoreKey: `pack.c7.labyrinth_structures.${spec.id}.lore`,
    name: spec.name,
    nameEn: spec.nameEn,
    lore: spec.lore,
    category: 'narrative',
    domain: 'labyrinth_structures',
    baseClass,
    tags: Object.freeze([
      'deepwell_livelihood',
      'people_first_encounter',
      livingNpcEncounterMeta.actorGroup.groupKind,
      ...spec.tags,
    ]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: ZERO_BOUNDS,
    colliders: Object.freeze([]),
    budget: NARRATIVE_BUDGET,
    iconRecipe,
    livingNpcEncounterMeta,
    createInstance() {
      const instance =
        baseClass === 'InterconnectedSagaThreadNodeBase'
          ? buildLivingSagaInstance(spec, livingNpcEncounterMeta, Math.floor(idx / 3) + 1)
          : buildLivingQuestInstance(spec, livingNpcEncounterMeta);
      instance.livingNpcEncounterMeta = livingNpcEncounterMeta;
      return instance;
    },
    buildVisual() {
      return buildNarrativeZeroVisual(entry);
    },
  });

  return entry;
}

const RAW_LIVING_NPC_SPECS = Object.freeze([
  // 01. 磨坊争水案
  {
    id: 'c7_dw_npc_mill_water_dispute',
    name: '磨坊争水案',
    nameEn: 'Millstream Sluice Dispute',
    lore: '旱季溪水变浅，上游磨坊主老林落闸蓄水磨麦，急得下游菜农阿婆提着木桶在渠口拍门理论。',
    regionId: 'morningstar_mill_brook',
    tags: ['water_rights', 'miller_family'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_lin_watermill_kin',
        groupNameZh: '溪口林家水磨坊',
        groupKind: 'family',
        members: [
          { roleZh: '磨坊主', givenNameZh: '林满仓', professionTag: 'miller', personalityTrait: '死心眼重契约' },
          { roleZh: '下游菜农', givenNameZh: '秦阿婆', professionTag: 'gardener', personalityTrait: '嗓门亮心肠软' },
        ],
        dailyRoutineHook: '林满仓每日卯时升闸磨面供井口探险队干粮，秦阿婆午后引渠水浇三亩青菜。',
        livelihoodPressure: '连晴半月溪流减半，磨坊误了军粮交期要赔银，菜畦断水三日便会枯苗。',
      },
      causalIncident: {
        incidentId: 'inc_sluice_gate_lockout',
        triggerSummaryZh: '老林为赶磨十袋麦粉提前落闸截流，导致下游菜沟见底引发争吵。',
        stakesZh: '若不化解，两家宿怨加深且前哨营地蔬菜与面粉供应双双受阻。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '拟定早磨午灌错峰分水契',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '两家按香刻时辰轮流启闭木闸，磨面浇菜两不误，秦阿婆送来一篮鲜菜。',
          worldStateFlagsSet: ['c7_dw_mill_time_share_pact'],
        },
        {
          approachType: 'life_skill',
          labelZh: '用木工手艺加装导流副槽',
          requiredSkillOrStat: '木工',
          dc: 13,
          causalOutcomeZh: '在石轮下方架起斜木导水槽，水冲叶轮后直通菜渠，老林欢喜赠新磨麦粉。',
          worldStateFlagsSet: ['c7_dw_mill_flume_upgraded'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '去上游清剿筑坝堵水的河狸兽',
          requiredSkillOrStat: 'STR',
          dc: 14,
          causalOutcomeZh: '拆开上游枯枝兽坝引回活水，溪流暴涨盈渠，两家合力凑出谢礼相赠。',
          worldStateFlagsSet: ['c7_dw_upstream_dam_cleared'],
        },
      ],
    },
  },

  // 02. 铁匠嫁女礼
  {
    id: 'c7_dw_npc_smith_dowry_blade',
    name: '铁匠嫁女礼',
    nameEn: 'Blacksmith Dowry Cutlery Forge',
    lore: '老铁匠石锤想赶在女儿出嫁前打一套青纹银镶边厨刀作陪嫁，偏逢风箱皮囊裂开耽误了炉温。',
    regionId: 'copperanvil_rim_smithy',
    tags: ['blacksmith_kin', 'dowry_craft'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_shichui_forge_family',
        groupNameZh: '石锤父女铁匠铺',
        groupKind: 'family',
        members: [
          { roleZh: '老铁匠', givenNameZh: '石锤', professionTag: 'blacksmith', personalityTrait: '嘴硬心疼闺女' },
          { roleZh: '待嫁长女', givenNameZh: '石小梅', professionTag: 'cook_apprentice', personalityTrait: '手巧勤快' },
        ],
        dailyRoutineHook: '石锤白日替矿队锻修铁镐，入夜留半炉红炭悄悄锤打女儿嫁妆厨刀。',
        livelihoodPressure: '婚期只剩两日，老风箱牛皮漏气升不上青纹银焊接高温，外购新风箱又太贵。',
      },
      causalIncident: {
        incidentId: 'inc_split_bellows_leather',
        triggerSummaryZh: '连夜猛拉风箱震裂陈年皮缝，炉火暗淡难以完成最后一道嵌银工序。',
        stakesZh: '错过吉时老铁匠将抱憾终生，新娘去夫家酒楼掌勺也少了一套趁手好刀。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '说动隔壁皮匠铺赊借厚牛皮',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '皮匠老友念及街坊情分送来熟牛皮补好风箱，喜宴当天老石锤留你坐上席。',
          worldStateFlagsSet: ['c7_dw_smith_bellows_borrowed'],
        },
        {
          approachType: 'life_skill',
          labelZh: '亲自掌锤控温帮他锻成嵌银刀',
          requiredSkillOrStat: '锻造',
          dc: 14,
          causalOutcomeZh: '双锤合击打出雪亮青纹银厨刀，石锤感佩你的手艺，回赠一块精炼钢锭。',
          worldStateFlagsSet: ['c7_dw_dowry_knives_mastered'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '进浅井猎取岩蜥厚皮修风箱',
          requiredSkillOrStat: 'DEX',
          dc: 13,
          causalOutcomeZh: '带回耐火柔韧的岩蜥腹皮换上，风力比旧皮囊更猛，嫁妆刀准时出炉。',
          worldStateFlagsSet: ['c7_dw_lizard_hide_bellows'],
        },
      ],
    },
  },

  // 03. 走失驮盐队
  {
    id: 'c7_dw_npc_lost_salt_packtrain',
    name: '走失驮盐队',
    nameEn: 'Strayed Salt-Mule Caravan',
    lore: '盐商周掌柜的两头驮骡在井口浓雾里受惊挣脱缰绳，背上四袋官盐若淋湿化水全家半年白干。',
    regionId: 'greyharbor_salt_pike',
    tags: ['salt_caravan', 'pack_mules'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_zhou_salt_caravan',
        groupNameZh: '周记父子驮盐帮',
        groupKind: 'caravan',
        members: [
          { roleZh: '盐帮掌柜', givenNameZh: '周老栓', professionTag: 'salt_trader', personalityTrait: '谨慎惜财' },
          { roleZh: '赶骡少东', givenNameZh: '周小川', professionTag: 'muleteer', personalityTrait: '冒失重诺' },
        ],
        dailyRoutineHook: '父子俩每月赶六头驮骡往返海盐场与深井口营地，专供腌肉防腐岩盐。',
        livelihoodPressure: '本趟官盐押上了家里老宅契书，山雾弥漫又快落雨，盐袋受潮即血本无归。',
      },
      causalIncident: {
        incidentId: 'inc_spooked_salt_mules',
        triggerSummaryZh: '林间怪鸟惊啼吓跑两头领头驮骡，周小川扭伤脚踝追之不及。',
        stakesZh: '一旦山雨落下或野兽咬破麻袋，周家将背上沉重官盐赔款。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '发动沿途樵夫按铃声分头寻骡',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '樵夫们顺着铜铃回音在干爽岩檐下牵回双骡，周掌柜奉上两包精制雪盐。',
          worldStateFlagsSet: ['c7_dw_salt_mules_found_by_locals'],
        },
        {
          approachType: 'life_skill',
          labelZh: '吹响牧畜草哨诱回受惊老骡',
          requiredSkillOrStat: '农牧',
          dc: 13,
          causalOutcomeZh: '熟悉饲草哨音令老骡乖乖折返，父子俩及时盖好油布保住四袋官盐。',
          worldStateFlagsSet: ['c7_dw_salt_mules_herded_back'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '疾追进沟谷击退围猎驮骡的野豺',
          requiredSkillOrStat: 'STR',
          dc: 14,
          causalOutcomeZh: '赶在野豺扑咬前横刃救下驮骡，盐袋分毫无损，周家奉上丰厚护镖银。',
          worldStateFlagsSet: ['c7_dw_salt_mules_rescued_combat'],
        },
      ],
    },
  },

  // 04. 老猎人收徒
  {
    id: 'c7_dw_npc_hunter_takes_pupil',
    name: '老猎人收徒',
    nameEn: 'Veteran Tracker Choosing Heir',
    lore: '腿脚不便的老猎手陈伯想挑个稳重后生传授巡山布夹手艺，两名猎户子弟在靶场争得面红耳赤。',
    regionId: 'ironthorn_pine_target',
    tags: ['hunter_guild', 'apprenticeship'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_chen_ridge_trackers',
        groupNameZh: '苍松岭巡猎小班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '老猎师', givenNameZh: '陈松年', professionTag: 'master_tracker', personalityTrait: '严苛看重仁心' },
          { roleZh: '猎户大徒', givenNameZh: '虎子', professionTag: 'bowman', personalityTrait: '箭准性急' },
          { roleZh: '猎户二徒', givenNameZh: '阿禾', professionTag: 'trapper', personalityTrait: '心细沉稳' },
        ],
        dailyRoutineHook: '巡猎班每日巡查井口外围兽夹并清理靠近村道的野猪踪迹。',
        livelihoodPressure: '陈伯旧伤入冬难再进山，急需定下衣钵传人接管巡山津贴养活两家后辈。',
      },
      causalIncident: {
        incidentId: 'inc_archery_trial_quarrel',
        triggerSummaryZh: '两名后生在比箭时互不相让险些动手，陈伯气得摔了烟杆不知如何公断。',
        stakesZh: '若师兄弟反目散伙，今冬村外巡猎防线将无人主持。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '提议主射主踪搭档合领津贴',
          requiredSkillOrStat: 'WIS',
          dc: 12,
          causalOutcomeZh: '陈伯拍腿叫好，令虎子司弓、阿禾司夹搭档接班，赠你一张猎道捷径图。',
          worldStateFlagsSet: ['c7_dw_hunters_paired_succession'],
        },
        {
          approachType: 'life_skill',
          labelZh: '示范无伤活套陷阱考校耐心',
          requiredSkillOrStat: '草药',
          dc: 13,
          causalOutcomeZh: '两人见识了不伤母兽幼崽的巧手绳套后心悦诚服，陈伯回赠一袋上好兽筋。',
          worldStateFlagsSet: ['c7_dw_humane_snare_taught'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '带两人合猎独牙野猪验胆识',
          requiredSkillOrStat: 'DEX',
          dc: 15,
          causalOutcomeZh: '实战中两人互相掩护合力放倒恶猪，握手言和并分你半扇鲜美野猪肉。',
          worldStateFlagsSet: ['c7_dw_boar_trial_completed'],
        },
      ],
    },
  },

  // 05. 酒馆欠账单
  {
    id: 'c7_dw_npc_tavern_tab_slate',
    name: '酒馆欠账单',
    nameEn: 'Warmstone Tavern Chalk Tab',
    lore: '暖石酒馆老板娘翻出记满粉笔字的黑木挂板，几名刚下深井的散伙脚夫因分成不均推诿酒饭钱。',
    regionId: 'deepwell_rim_tavern',
    tags: ['tavern_family', 'porter_crew'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_warmstone_inn_household',
        groupNameZh: '暖石酒馆麦氏夫妇',
        groupKind: 'family',
        members: [
          { roleZh: '老板娘', givenNameZh: '麦红袖', professionTag: 'innkeeper', personalityTrait: '爽利精明' },
          { roleZh: '跑堂丈夫', givenNameZh: '老麦', professionTag: 'brewer', personalityTrait: '憨厚怕冲突' },
        ],
        dailyRoutineHook: '夫妻俩天不亮熬麦粥烤肉饼赊给下井苦力，等队伍平安出井结账。',
        livelihoodPressure: '月底要交麦芽酒税，若这笔十几天赊账收不回，下旬便没本钱进新麦。',
      },
      causalIncident: {
        incidentId: 'inc_porter_tab_deadlock',
        triggerSummaryZh: '四名背夫在十层只捡到几块杂矿，回店后互相推脱谁该结清挂板饭钱。',
        stakesZh: '吵翻砸了桌椅不仅拿不到钱，以后也没人敢赊饭给穷苦散客。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '核对粉笔账并折算杂矿抵账',
          requiredSkillOrStat: '查账',
          dc: 12,
          causalOutcomeZh: '公道估出杂矿价钱抵清八成欠款，余款打欠条分期，麦娘子请你喝自酿黑啤。',
          worldStateFlagsSet: ['c7_dw_tavern_tab_audited'],
        },
        {
          approachType: 'life_skill',
          labelZh: '帮老麦把酸麦酒蒸馏成烈酒',
          requiredSkillOrStat: '酿酒',
          dc: 14,
          causalOutcomeZh: '一锅澄澈驱寒烧酒当场被过路商队抢购一空，彻底解了酒馆交税燃眉之急。',
          worldStateFlagsSet: ['c7_dw_tavern_spirits_distilled'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '按住赖账刺头押去劈柴抵债',
          requiredSkillOrStat: 'STR',
          dc: 13,
          causalOutcomeZh: '刺头见你手劲惊人乖乖认怂，带着同伴替酒馆劈柴挑水三天抵清酒账。',
          worldStateFlagsSet: ['c7_dw_tavern_debtors_put_to_work'],
        },
      ],
    },
  },

  // 06. 歉收麦种荒
  {
    id: 'c7_dw_npc_blighted_seed_grain',
    name: '歉收麦种荒',
    nameEn: 'Damp Granary Seed Rationing',
    lore: '河谷梅雨泡坏了半仓留种春麦，农会老会计守着仅剩的十袋干麦种，不知该先借给哪户军属。',
    regionId: 'morningstar_granary_lane',
    tags: ['farmers_coop', 'seed_grain'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_valley_seed_coop',
        groupNameZh: '河谷互助粮仓班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '老管仓', givenNameZh: '许伯庸', professionTag: 'granary_clerk', personalityTrait: '清廉守规' },
          { roleZh: '晒谷农妇', givenNameZh: '田大嫂', professionTag: 'farmer', personalityTrait: '急躁顾家' },
        ],
        dailyRoutineHook: '粮仓班秋收按户收存一成良种，开春翻晒后免息借给缺粮佃户播种。',
        livelihoodPressure: '屋顶漏雨沤坏半数麦种，十几户农户围在仓门等米下田，迟播十天便误农时。',
      },
      causalIncident: {
        incidentId: 'inc_wet_seed_shortfall',
        triggerSummaryZh: '干爽麦种不够每户分满一亩，先分哪家都怕惹出偏私闲话。',
        stakesZh: '若处置失当导致荒田，秋后整村都要闹饥荒。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '主持合种并立秋后还种公约',
          requiredSkillOrStat: 'CHA',
          dc: 13,
          causalOutcomeZh: '大伙同意先集中播在向阳好地秋后平分新种，老管仓赠你一袋精白口粮。',
          worldStateFlagsSet: ['c7_dw_seed_shared_field_pact'],
        },
        {
          approachType: 'life_skill',
          labelZh: '用温灰筛拣抢救受潮好麦种',
          requiredSkillOrStat: '农牧',
          dc: 13,
          causalOutcomeZh: '拌入干草木灰吸潮救回六袋能发芽的好种，刚好够全村按亩领齐。',
          worldStateFlagsSet: ['c7_dw_damp_seeds_salvaged'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '护送粮车去邻镇抢购余种',
          requiredSkillOrStat: 'CON',
          dc: 14,
          causalOutcomeZh: '顶风冒雨押回八袋耐旱山麦种并吓退窥探流寇，农会奉上护粮谢银。',
          worldStateFlagsSet: ['c7_dw_neighbor_seed_escorted'],
        },
      ],
    },
  },

  // 07. 船工修舱木
  {
    id: 'c7_dw_npc_boatwright_hull_plank',
    name: '船工修舱木',
    nameEn: 'Dark-River Ferry Plank Repair',
    lore: '暗河渡船世家老鲁发现主渡船底板被暗礁刮裂，渡口两岸挤满急着过河赶集的挑夫与药篓客。',
    regionId: 'deepwell_ferry_slip',
    tags: ['boatwright_family', 'ferry_crossing'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_lu_ferry_family',
        groupNameZh: '暗河鲁家摆渡船',
        groupKind: 'family',
        members: [
          { roleZh: '老船工', givenNameZh: '鲁长水', professionTag: 'boatwright', personalityTrait: '沉着惜船' },
          { roleZh: '摇橹儿媳', givenNameZh: '水芸', professionTag: 'ferry_pilot', personalityTrait: '麻利胆大' },
        ],
        dailyRoutineHook: '鲁家每日摇大木渡船往返地下暗河二十趟，靠每人两文渡资养活老小。',
        livelihoodPressure: '主船漏水停航半日便少挣上百铜钱，岸边药客的鲜菌也快捂坏。',
      },
      causalIncident: {
        incidentId: 'inc_cracked_keel_strake',
        triggerSummaryZh: '早班满载过急流时擦上新露尖礁，船底渗水不得不拖上浅滩抢修。',
        stakesZh: '天黑前修不好渡船，两岸货客滞留极易在潮湿暗河畔遇袭。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '排定次序借小舢板先渡急客',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '秩序井然先送鲜药篓过河，客商们自发多凑了修船铜钱帮衬鲁家。',
          worldStateFlagsSet: ['c7_dw_ferry_queue_organized'],
        },
        {
          approachType: 'life_skill',
          labelZh: '刨平松木板拌桐油麻丝捻缝',
          requiredSkillOrStat: '木工',
          dc: 14,
          causalOutcomeZh: '新补船底滴水不漏，鲁老汉喜笑颜开，许你今后过暗河一律免收渡钱。',
          worldStateFlagsSet: ['c7_dw_ferry_hull_caulked'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '潜入浅滩撬碎航道害人尖礁',
          requiredSkillOrStat: 'STR',
          dc: 15,
          causalOutcomeZh: '一举砸平航道隐患并赶走水底咬船鳌虾，渡口从此水路畅通。',
          worldStateFlagsSet: ['c7_dw_ferry_reef_shattered'],
        },
      ],
    },
  },

  // 08. 药铺断货潮
  {
    id: 'c7_dw_npc_apothecary_herb_shortage',
    name: '药铺断货潮',
    nameEn: 'Apothecary Fever-Herb Run',
    lore: '换季风寒席卷井口矿镇，济世堂韩医师父女熬药熬得双眼通红，柜里退热用的干柴胡却已见底。',
    regionId: 'deepwell_rim_clinic',
    tags: ['apothecary_family', 'fever_relief'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_han_clinic_family',
        groupNameZh: '济世堂韩氏父女',
        groupKind: 'family',
        members: [
          { roleZh: '坐堂老医', givenNameZh: '韩怀仁', professionTag: 'physician', personalityTrait: '仁厚不抬药价' },
          { roleZh: '司药闺女', givenNameZh: '韩芷若', professionTag: 'herbalist', personalityTrait: '细致耐劳' },
        ],
        dailyRoutineHook: '父女俩白日看诊抓药，傍晚在院中大瓦罐免费熬驱寒姜汤给穷矿工喝。',
        livelihoodPressure: '坚持平价施药已贴进去半月积蓄，偏巧药材行商迟到导致退热主药断档。',
      },
      causalIncident: {
        incidentId: 'inc_fever_herb_depletion',
        triggerSummaryZh: '十余名受凉矿工排队等退热汤，药斗里只剩最后二两碎药渣。',
        stakesZh: '若断药停锅，矿工高热转重无法下井，药铺声誉亦受牵连。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '去富商私宅说情匀出囤备药',
          requiredSkillOrStat: 'CHA',
          dc: 13,
          causalOutcomeZh: '矿主夫人听闻是救治自家矿工当即开库捐药，韩医师赠你两瓶护心丸。',
          worldStateFlagsSet: ['c7_dw_clinic_herbs_donated'],
        },
        {
          approachType: 'life_skill',
          labelZh: '以薄荷紫苏配伍替代退热方',
          requiredSkillOrStat: '草药',
          dc: 14,
          causalOutcomeZh: '改良汤剂发汗退热奇佳且成本更低，韩芷若欣喜抄录药方并送你解毒散。',
          worldStateFlagsSet: ['c7_dw_clinic_alt_formula_brewed'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '护药童去阴坡采药驱赶毒蛇',
          requiredSkillOrStat: 'DEX',
          dc: 13,
          causalOutcomeZh: '斩杀盘踞药坡的灰斑蝮蛇背回两满篓鲜柴胡，大药锅当晚重新飘香。',
          worldStateFlagsSet: ['c7_dw_clinic_fresh_herbs_gathered'],
        },
      ],
    },
  },

  // 09. 学徒丢铁锤
  {
    id: 'c7_dw_npc_apprentice_lost_hammer',
    name: '学徒丢铁锤',
    nameEn: 'Sluice Apprentice Dropped Hammer',
    lore: '修闸班小徒弟阿满不慎把师父传家的八角铜箍定销锤掉进排水石沟，不敢回棚正蹲在渠边抹泪。',
    regionId: 'clockwork_drain_culvert',
    tags: ['guild_crew', 'lost_tool'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_sluice_repair_crew',
        groupNameZh: '考工修闸师徒班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '修闸老师傅', givenNameZh: '钱铁销', professionTag: 'machinist', personalityTrait: '刀子嘴惜工具' },
          { roleZh: '小学徒', givenNameZh: '阿满', professionTag: 'apprentice', personalityTrait: '胆小手勤' },
        ],
        dailyRoutineHook: '师徒俩每日巡检深井排水暗渠铆钉，全靠那柄传家定销锤敲音辨裂。',
        livelihoodPressure: '定销锤配重精准无可替代，若丢了不但赔不起，本季修闸工钱也要泡汤。',
      },
      causalIncident: {
        incidentId: 'inc_hammer_in_culvert',
        triggerSummaryZh: '阿满擦汗时手滑令铁锤滚入急流暗沟，卡在铁栅深处够不着。',
        stakesZh: '傍晚师父收工验箱若不见锤，阿满怕要被逐出师门。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '陪阿满坦白并请守闸员关闸',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '守闸员给面子落闸一刻钟轻松捡回铁锤，师父只罚阿满擦锤三天并谢你解围。',
          worldStateFlagsSet: ['c7_dw_hammer_sluice_lowered'],
        },
        {
          approachType: 'life_skill',
          labelZh: '绑磁石绳钩顺水流钓起铁锤',
          requiredSkillOrStat: '锻造',
          dc: 13,
          causalOutcomeZh: '磁石稳稳吸住锤头完好拉出水面，阿满破涕为笑送你一盒防锈机油。',
          worldStateFlagsSet: ['c7_dw_hammer_magnet_fished'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '涉入冰冷暗沟驱水鼠摸铁锤',
          requiredSkillOrStat: 'CON',
          dc: 13,
          causalOutcomeZh: '踢开啃咬锤柄的硕大沟鼠捞回宝锤，还顺带摸到沟底沉着的一枚旧银徽。',
          worldStateFlagsSet: ['c7_dw_hammer_waded_recovered'],
        },
      ],
    },
  },

  // 10. 牧犬护幼崽
  {
    id: 'c7_dw_npc_shepherd_dog_pups',
    name: '牧犬护幼崽',
    nameEn: 'Shepherd Bitch Guarding Litter',
    lore: '牧羊女阿朵家的老母犬把四只刚睁眼的幼崽叼进废砖窑避寒，冲着想进窑搬砖的泥瓦匠直龇牙。',
    regionId: 'steppe_edge_brickkiln',
    tags: ['shepherd_family', 'loyal_hound'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_aduo_shepherd_kin',
        groupNameZh: '草坡阿朵牧羊家',
        groupKind: 'family',
        members: [
          { roleZh: '牧羊少女', givenNameZh: '阿朵', professionTag: 'shepherd', personalityTrait: '护短爱畜' },
          { roleZh: '泥瓦匠叔', givenNameZh: '胡大砖', professionTag: 'bricklayer', personalityTrait: '急着赶工' },
        ],
        dailyRoutineHook: '阿朵靠老牧犬黑耳看护四十只绵羊，胡大砖则常去废窑拆旧青砖修猪圈。',
        livelihoodPressure: '春寒风大羊棚漏风，母犬护崽心切霸住砖窑，胡大砖停工一天就亏一天工钱。',
      },
      causalIncident: {
        incidentId: 'inc_kiln_puppy_standoff',
        triggerSummaryZh: '胡大砖举铁锹想轰走母犬搬砖，阿朵张开双臂拦在窑口急得直掉泪。',
        stakesZh: '若打伤功勋老牧犬，阿朵家羊群入山再无帮手看护。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '劝瓦匠改拆外墙砖并付茶钱',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '胡大砖收下热茶钱改拆东墙旧砖，容母犬安心哺崽满月，阿朵赠你羊毛手套。',
          worldStateFlagsSet: ['c7_dw_pups_kiln_truce'],
        },
        {
          approachType: 'life_skill',
          labelZh: '用旧木箱搭暖窝引母犬搬家',
          requiredSkillOrStat: '农牧',
          dc: 12,
          causalOutcomeZh: '温肉汤喂熟后老母犬主动叼崽住进新木窝，两全其美皆大欢喜。',
          worldStateFlagsSet: ['c7_dw_pups_warm_kennel_built'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '赶走夜里摸近砖窑的偷崽狐',
          requiredSkillOrStat: 'WIS',
          dc: 13,
          causalOutcomeZh: '原来母犬狂躁是因嗅到外头红狐窥伺，撵走野狐后母犬温顺让出半边砖窑。',
          worldStateFlagsSet: ['c7_dw_pups_fox_driven_off'],
        },
      ],
    },
  },

  // 11. 茶商避雨夜
  {
    id: 'c7_dw_npc_tea_caravan_rain_halt',
    name: '茶商避雨夜',
    nameEn: 'Rainbound Spring-Tea Caravan',
    lore: '南境茶队在破驿亭被暴雨困住，押车少东家怕潮气毁了新焙春茶，正悬赏征求干炭与油布封箱。',
    regionId: 'emerald_post_pavilion',
    tags: ['tea_caravan', 'storm_shelter'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_lu_spring_tea_train',
        groupNameZh: '南岭陆记春茶队',
        groupKind: 'caravan',
        members: [
          { roleZh: '茶行少东', givenNameZh: '陆茗轩', professionTag: 'tea_merchant', personalityTrait: '讲究信誉' },
          { roleZh: '老押镖师', givenNameZh: '赵铁衣', professionTag: 'caravan_guard', personalityTrait: '警觉寡言' },
        ],
        dailyRoutineHook: '茶队每年谷雨后昼夜兼程北上，把头茬云雾绿茶送往王都与深井行会。',
        livelihoodPressure: '春茶最忌返潮串味，一旦受潮发黄身价跌去七成，连脚夫工钱都发不出。',
      },
      causalIncident: {
        incidentId: 'inc_leaking_pavilion_storm',
        triggerSummaryZh: '山洪冲断前路木涵洞，破驿亭瓦顶漏雨，茶箱外层竹箬已开始沁湿。',
        stakesZh: '今夜若不隔潮烘护，整车上等春茶明早便会闷出霉味。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '替茶队向邻庄借宿干爽柴房',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '庄主欣然腾出空仓安置茶车，陆少东奉上两罐明前雀舌香茗作谢礼。',
          worldStateFlagsSet: ['c7_dw_tea_manor_sheltered'],
        },
        {
          approachType: 'life_skill',
          labelZh: '架微火炭盆替茶箱覆蜡隔潮',
          requiredSkillOrStat: '烹饪',
          dc: 13,
          causalOutcomeZh: '文火焙干竹箬并涂蜂蜡封严缝隙，茶香分毫不损，获赠银币与茶砖。',
          worldStateFlagsSet: ['c7_dw_tea_wax_sealed'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '协助赵镖师击退冒雨劫道匪',
          requiredSkillOrStat: 'DEX',
          dc: 15,
          causalOutcomeZh: '雨夜刀光惊走三名剪径毛贼，赵镖师钦佩你的身手，分予双份护镖赏银。',
          worldStateFlagsSet: ['c7_dw_tea_bandits_repelled'],
        },
      ],
    },
  },

  // 12. 石匠伤手事
  {
    id: 'c7_dw_npc_mason_sprained_wrist',
    name: '石匠伤手事',
    nameEn: 'Bridge-Mason Sprained Wrist',
    lore: '修桥石匠班头老郑扶碑时扭伤右手腕，眼看明日州府督工就要验看桥栏榫头，急得在工棚踱步。',
    regionId: 'morningstar_arch_workyard',
    tags: ['mason_crew', 'bridge_work'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_zheng_stonemason_crew',
        groupNameZh: '郑氏石匠修桥班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '石匠班头', givenNameZh: '郑千锤', professionTag: 'stonemason', personalityTrait: '要强重手艺' },
          { roleZh: '年轻石工', givenNameZh: '大牛', professionTag: 'quarryman', personalityTrait: '力大缺巧劲' },
        ],
        dailyRoutineHook: '石匠班包下官道石拱桥栏修缮活计，老郑亲手凿刻每一处燕尾锁石榫。',
        livelihoodPressure: '督工素来挑剔，明日交不出最后四块合缝栏板就要扣罚全班半月工银。',
      },
      causalIncident: {
        incidentId: 'inc_wrist_sprain_before_audit',
        triggerSummaryZh: '老郑为护徒弟躲避滑石扭肿右腕握不住铁凿，大牛下锤又总怕敲崩石角。',
        stakesZh: '逾期受罚会让全班十几个汉子家里断了买米钱。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '拿伤情凭据找督工宽限两日',
          requiredSkillOrStat: 'CHA',
          dc: 13,
          causalOutcomeZh: '督工核实老郑救徒义举后准予展期两日，石匠班凑钱赠你精磨砥石。',
          worldStateFlagsSet: ['c7_dw_mason_deadline_extended'],
        },
        {
          approachType: 'life_skill',
          labelZh: '敷活血膏并弹墨线引徒下凿',
          requiredSkillOrStat: '草药',
          dc: 13,
          causalOutcomeZh: '老郑消肿止痛在旁指点，你弹准墨线助大牛凿齐四块榫头顺利过验。',
          worldStateFlagsSet: ['c7_dw_mason_mortise_finished'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '抡重锤巧劲劈开坚硬毛石料',
          requiredSkillOrStat: 'STR',
          dc: 14,
          causalOutcomeZh: '几锤干净利落开出规整石坯省下一半工夫，大牛照样细修便按期完工。',
          worldStateFlagsSet: ['c7_dw_mason_blocks_split'],
        },
      ],
    },
  },

  // 13. 蜂农迁箱忙
  {
    id: 'c7_dw_npc_beekeeper_hive_move',
    name: '蜂农迁箱忙',
    nameEn: 'Beekeeper Couple Moving Hives',
    lore: '花期将过，养蜂夫妇雇车把二十只蜜蜂木箱迁往高坡荆条林，半途箱盖松动引得群蜂绕车乱飞。',
    regionId: 'emerald_blossom_slope',
    tags: ['beekeeper_family', 'honey_cart'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_tian_apiary_couple',
        groupNameZh: '甜水坡田氏蜂农',
        groupKind: 'family',
        members: [
          { roleZh: '养蜂汉子', givenNameZh: '田蜜生', professionTag: 'beekeeper', personalityTrait: '温和细心' },
          { roleZh: '摇蜜娘子', givenNameZh: '柳大姐', professionTag: 'wax_chandler', personalityTrait: '爽朗麻利' },
        ],
        dailyRoutineHook: '夫妻俩逐花期迁徙蜂箱采蜜摇蜡，供应镇上药铺蜜丸与神殿蜂蜡烛。',
        livelihoodPressure: '荆条盛花期仅十余天，若蜂王受惊飞逃，今年秋蜜与蜂蜡收成便要落空。',
      },
      causalIncident: {
        incidentId: 'inc_loose_beehive_lid',
        triggerSummaryZh: '山路颠簸震松三只主箱木扣，工蜂躁动盘旋吓得拉车脚夫躲进树丛不敢上前。',
        stakesZh: '正午日晒升温后群蜂更凶，整车蜂箱随时可能倾覆散群。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '安抚脚夫裹纱巾合力稳住车',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '脚夫裹严湿巾壮胆扶稳车辕，顺利挪进树荫，柳大姐送你两大罐荆花蜜。',
          worldStateFlagsSet: ['c7_dw_bees_porter_calmed'],
        },
        {
          approachType: 'life_skill',
          labelZh: '燃艾草轻烟熏静蜂群扣紧箱',
          requiredSkillOrStat: '草药',
          dc: 12,
          causalOutcomeZh: '淡烟一熏群蜂尽数归巢安静下来，半处未蜇便捆牢木箱，获赠上等蜂蜡。',
          worldStateFlagsSet: ['c7_dw_bees_mugwort_smoked'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '射落树梢袭蜂的虎头恶蜂群',
          requiredSkillOrStat: 'DEX',
          dc: 14,
          causalOutcomeZh: '除掉惊扰蜂箱的几只巨型胡蜂斥候，蜜蜂立刻停止躁动安稳随车上山。',
          worldStateFlagsSet: ['c7_dw_bees_hornets_slain'],
        },
      ],
    },
  },

  // 14. 寡妇修漏屋
  {
    id: 'c7_dw_npc_widow_leaky_thatch',
    name: '寡妇修漏屋',
    nameEn: 'Weaver Widow Torn Thatch Roof',
    lore: '织布苏嫂家的茅草屋脊被昨夜山风掀开大洞，屋内两架织机淋不得雨，幼子正抱着木盆接漏水。',
    regionId: 'morningstar_weaver_alley',
    tags: ['weaver_family', 'roof_repair'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_su_weaver_mother_son',
        groupNameZh: '巷尾苏嫂织布家',
        groupKind: 'family',
        members: [
          { roleZh: '织娘', givenNameZh: '苏慧娘', professionTag: 'weaver', personalityTrait: '坚韧自尊强' },
          { roleZh: '幼子', givenNameZh: '小虎头', professionTag: 'bobbin_boy', personalityTrait: '懂事乖巧' },
        ],
        dailyRoutineHook: '苏嫂每日踩木梭织亚麻绷带布卖给深井药师营，小虎头帮着绕线团。',
        livelihoodPressure: '织机上正绷着药师营急等的二十匹细麻布，淋水起霉便交不了货。',
      },
      causalIncident: {
        incidentId: 'inc_wind_torn_roof_ridge',
        triggerSummaryZh: '狂风卷走屋脊芦席，乌云压顶眼看又要落雨，孤儿寡母爬不上高梯。',
        stakesZh: '麻布一旦泡毁，母子俩今冬炭火钱与束脩都没了着落。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '招呼邻里搭人梯互助换茅草',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '街坊汉子们闻声提梯相帮，半个时辰铺平新席，苏嫂裁了干净麻布谢你。',
          worldStateFlagsSet: ['c7_dw_roof_neighbors_rallied'],
        },
        {
          approachType: 'life_skill',
          labelZh: '登梯加固椽条重编防风茅脊',
          requiredSkillOrStat: '木工',
          dc: 13,
          causalOutcomeZh: '压上竹篾防风网严实盖好屋顶，大雨落下滴水未漏，获赠精织行旅披肩。',
          worldStateFlagsSet: ['c7_dw_roof_ridge_rebuilt'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '冒风扛重石压紧四角大油布',
          requiredSkillOrStat: 'STR',
          dc: 12,
          causalOutcomeZh: '顶着狂风稳稳锁死大油布护住织机，还顺手撵走趁乱偷鸡的野黄鼠狼。',
          worldStateFlagsSet: ['c7_dw_roof_tarpaulin_anchored'],
        },
      ],
    },
  },

  // 15. 巡夜缺灯油
  {
    id: 'c7_dw_npc_watchman_lamp_oil',
    name: '巡夜缺灯油',
    nameEn: 'Rim-Watchman Missing Lamp Oil',
    lore: '深井口守夜班老更夫盘点库房时发现鱼脂灯油少了两坛，今夜雾重，若路灯熄灭极易摔伤矿工。',
    regionId: 'deepwell_rim_watchpost',
    tags: ['watch_crew', 'lamp_oil'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_rim_lantern_watch_crew',
        groupNameZh: '井口巡夜掌灯班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '老更头', givenNameZh: '金老五', professionTag: 'night_watchman', personalityTrait: '尽责守时' },
          { roleZh: '添油小吏', givenNameZh: '阿福', professionTag: 'lamplighter', personalityTrait: '粗心怕事' },
        ],
        dailyRoutineHook: '掌灯班每晚酉时点亮井口石阶三十六盏防风灯，指引夜班矿工平安上下。',
        livelihoodPressure: '公家灯油定额严苛，短少两坛若查不清去向，全班都要挨罚扣饷。',
      },
      causalIncident: {
        incidentId: 'inc_missing_fish_oil_jars',
        triggerSummaryZh: '库房后窗木栓有撬痕，两坛鱼脂灯油不翼而飞，暮色与浓雾已漫上井台。',
        stakesZh: '今夜井阶无灯极易出人命，掌灯班也难逃失职重责。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '查窗下油渍顺迹找私拿者追回',
          requiredSkillOrStat: '查账',
          dc: 13,
          causalOutcomeZh: '在马车行杂物间堵住贪小便宜的马夫原坛追回，金老五赠你一盏防风手提灯。',
          worldStateFlagsSet: ['c7_dw_lamp_oil_traced_back'],
        },
        {
          approachType: 'life_skill',
          labelZh: '熬猪脂拌松脂调配应急灯油',
          requiredSkillOrStat: '炼金',
          dc: 13,
          causalOutcomeZh: '新熬松脂明油火亮烟少撑过整夜浓雾，掌灯班记你大功并付材料赏钱。',
          worldStateFlagsSet: ['c7_dw_lamp_resin_oil_rendered'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '蹲守库房后巷擒获偷油惯贼',
          requiredSkillOrStat: 'DEX',
          dc: 14,
          causalOutcomeZh: '一把拿住潜回偷油的惯偷并起出藏在草窝的两坛原油，巡防司发给缉盗银。',
          worldStateFlagsSet: ['c7_dw_lamp_thief_ambushed'],
        },
      ],
    },
  },

  // 16. 渔家争滩涂
  {
    id: 'c7_dw_npc_fisher_mudflat_stakes',
    name: '渔家争滩涂',
    nameEn: 'Clam-Flat Bamboo Stake Rivalry',
    lore: '退水露出一片肥美蛤蜊浅滩，南北两户渔家都说自家祖辈先插过竹标，拎着竹篓在泥滩僵持不下。',
    regionId: 'greyharbor_clam_shallows',
    tags: ['fisher_families', 'tidal_flat'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_twin_cove_clam_kin',
        groupNameZh: '双湾南北采蛤户',
        groupKind: 'family',
        members: [
          { roleZh: '北湾渔伯', givenNameZh: '江老海', professionTag: 'clam_digger', personalityTrait: '认死理重辈分' },
          { roleZh: '南湾渔妇', givenNameZh: '何三娘', professionTag: 'shell_monger', personalityTrait: '泼辣护家小' },
        ],
        dailyRoutineHook: '两家趁每月大退潮下泥滩挖花蛤晒蛤干，挑去深井营地换麦面。',
        livelihoodPressure: '大潮只退一个时辰，光顾吵架谁也挖不成，错过了要等下半月。',
      },
      causalIncident: {
        incidentId: 'inc_drifted_bamboo_markers',
        triggerSummaryZh: '前日风暴冲歪了旧界竹竿，两家都指认中间最肥那片沙嘴归自家。',
        stakesZh: '涨潮前再不动手采挖，整片花蛤又将被潮水淹没。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '劝两家趁退潮合挖对半分收成',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '众人抢在涨潮前挖满八大篓平分，比单干还多三成，两家各送你鲜蛤干。',
          worldStateFlagsSet: ['c7_dw_clam_flat_joint_harvest'],
        },
        {
          approachType: 'life_skill',
          labelZh: '辨沙眼气泡寻得东侧新蛤窝',
          requiredSkillOrStat: '垂钓',
          dc: 13,
          causalOutcomeZh: '东侧礁石背风沙坪挖出成片大文蛤，滩地宽绰够两家敞开装篓。',
          worldStateFlagsSet: ['c7_dw_new_clam_bed_found'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '叉走潜伏浅水伤人的巨铁蟹',
          requiredSkillOrStat: 'DEX',
          dc: 14,
          causalOutcomeZh: '掀翻两只横行伤人的脸盆大青蟹，两家化干戈为玉帛煮蟹请你共尝。',
          worldStateFlagsSet: ['c7_dw_mudflat_giant_crab_cleared'],
        },
      ],
    },
  },

  // 17. 染坊串色赔
  {
    id: 'c7_dw_npc_dyehouse_stained_silk',
    name: '染坊串色赔',
    nameEn: 'Indigo Dyehouse Splashed Silk',
    lore: '青蓝染坊晒布架被野猫扑倒，几匹白绸沾了靛蓝汁水，订货裁缝掌柜正堵在染缸前索要双倍赔银。',
    regionId: 'morningstar_dyer_courtyard',
    tags: ['dyehouse_family', 'silk_order'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_lan_indigo_dyehouse',
        groupNameZh: '青蓝坊蓝氏兄妹',
        groupKind: 'family',
        members: [
          { roleZh: '染匠大哥', givenNameZh: '蓝青云', professionTag: 'indigo_dyer', personalityTrait: '老实木讷' },
          { roleZh: '扎染小妹', givenNameZh: '蓝巧儿', professionTag: 'batik_crafter', personalityTrait: '灵巧有主意' },
        ],
        dailyRoutineHook: '兄妹俩清晨翻搅靛青大缸染布，午后在院中竹竿高挂晾晒绸缎。',
        livelihoodPressure: '双倍赔银足抵染坊半年净利，赔出去兄妹俩只能典当祖传染缸。',
      },
      causalIncident: {
        incidentId: 'inc_indigo_splashed_white_silk',
        triggerSummaryZh: '三匹待染浅月白的细绸边缘溅上深蓝斑点，裁缝掌柜拍桌不肯收货。',
        stakesZh: '若不能妙手挽回或说服掌柜，染坊今日便要破财歇业。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '按契书条款驳回无理双倍罚银',
          requiredSkillOrStat: '查账',
          dc: 13,
          causalOutcomeZh: '指出原契仅约按料原价折算且工期未到，裁缝掌柜理亏同意宽限补染。',
          worldStateFlagsSet: ['c7_dw_dyehouse_contract_defended'],
        },
        {
          approachType: 'life_skill',
          labelZh: '顺着蓝斑扎结蜡染成云水花绸',
          requiredSkillOrStat: '炼金',
          dc: 14,
          causalOutcomeZh: '暇疵化作独一无二的冰裂云纹绸，裁缝掌柜眼前一亮反而加价全数买走。',
          worldStateFlagsSet: ['c7_dw_dyehouse_tie_dye_masterpiece'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '捉住院墙撞架的闯祸大狸猫',
          requiredSkillOrStat: 'DEX',
          dc: 12,
          causalOutcomeZh: '拎出脖子带项圈的闯祸肥猫，竟正是裁缝掌柜家走丢的宠猫，掌柜讪笑免赔。',
          worldStateFlagsSet: ['c7_dw_dyehouse_culprit_cat_caught'],
        },
      ],
    },
  },

  // 18. 老兵垦荒田
  {
    id: 'c7_dw_npc_veteran_stony_field',
    name: '老兵垦荒田',
    nameEn: 'Retired Shieldman Stony Plot',
    lore: '退伍盾卫老马领着妻儿在碎石坡开荒种薯，犁头却被地下一块古旧铁甲残片崩缺，春耕眼看耽搁。',
    regionId: 'ironthorn_settler_slope',
    tags: ['veteran_family', 'homestead'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_ma_settler_household',
        groupNameZh: '碎石坡老马垦荒家',
        groupKind: 'family',
        members: [
          { roleZh: '退伍盾卫', givenNameZh: '马铁山', professionTag: 'homesteader', personalityTrait: '倔强肯吃苦' },
          { roleZh: '农家妻子', givenNameZh: '桂花嫂', professionTag: 'planter', personalityTrait: '勤俭乐观' },
        ],
        dailyRoutineHook: '夫妻俩天明捡净坡地碎石翻土垒垄，盼着头茬耐旱马铃薯秋后填满地窖。',
        livelihoodPressure: '退伍安家银刚买完种薯与耕牛，唯一一把生铁犁铧崩裂无钱换新。',
      },
      causalIncident: {
        incidentId: 'inc_chipped_plowshare_on_relic',
        triggerSummaryZh: '深翻田垄时撞上埋在土里的古战道残甲与巨石，犁头豁口耕牛受阻。',
        stakesZh: '雨水将至，若三日内翻不完五亩坡地，种薯发芽便种不下去。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '送出土残甲去考工坊换新犁',
          requiredSkillOrStat: 'WIS',
          dc: 12,
          causalOutcomeZh: '考工学者认出旧朝军团铭文高价收购，老马换上精钢新犁还余下买盐钱。',
          worldStateFlagsSet: ['c7_dw_veteran_relic_appraised'],
        },
        {
          approachType: 'life_skill',
          labelZh: '把旧盾钢片锻补到破犁尖上',
          requiredSkillOrStat: '锻造',
          dc: 13,
          causalOutcomeZh: '覆钢重淬的犁铧比先前锋利百倍，翻起碎石土垄轻快省力，老马赠烤薯干粮。',
          worldStateFlagsSet: ['c7_dw_veteran_plow_reforged'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '挽袖发力掘出地下盘根巨石',
          requiredSkillOrStat: 'STR',
          dc: 14,
          causalOutcomeZh: '撬出拦路卧牛石垒成防风田埂，石下还翻出一小匣古军饷铜币与老马平分。',
          worldStateFlagsSet: ['c7_dw_veteran_boulder_cleared'],
        },
      ],
    },
  },

  // 19. 孤儿拾矿晶
  {
    id: 'c7_dw_npc_orphan_ore_crystal',
    name: '孤儿拾矿晶',
    nameEn: 'Miner Orphan Fluorite Find',
    lore: '矿工遗孤小石头在废渣坡捡到一块成色极佳的萤石原矿，两名游手好闲的矿贩正围着哄骗他贱卖。',
    regionId: 'copperanvil_slag_terrace',
    tags: ['miner_kin', 'fair_appraisal'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_shitou_grandma_kin',
        groupNameZh: '渣坡祖孙拾矿户',
        groupKind: 'family',
        members: [
          { roleZh: '拾矿少年', givenNameZh: '小石头', professionTag: 'slag_picker', personalityTrait: '机灵护家' },
          { roleZh: '眼疾祖母', givenNameZh: '周老太', professionTag: 'basket_weaver', personalityTrait: '慈祥体弱' },
        ],
        dailyRoutineHook: '小石头每日放学后去矿场废渣坡翻找漏网碎矿，攒钱给祖母抓治眼药。',
        livelihoodPressure: '好不容易捡到值二十银币的净水萤石心，恶贩却拿三枚铜钱硬要强买。',
      },
      causalIncident: {
        incidentId: 'inc_peddlers_corner_orphan',
        triggerSummaryZh: '两名矿贩一唱一和贬损原矿是烂玻璃，堵住窄路不让小石头下坡。',
        stakesZh: '原矿若被哄抢去，祖孙俩一季的药钱与冬衣都将落空。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '报出公定矿价领孩子送官行卖',
          requiredSkillOrStat: '查账',
          dc: 12,
          causalOutcomeZh: '官办矿行掌柜验明上品足银结付，小石头欢天喜地送你一枚莹润伴生小晶石。',
          worldStateFlagsSet: ['c7_dw_orphan_fair_guild_sale'],
        },
        {
          approachType: 'life_skill',
          labelZh: '剥去石皮显出内里星芒真色',
          requiredSkillOrStat: '炼金',
          dc: 14,
          causalOutcomeZh: '去壳后竟是罕见双色萤石蕊，药师营当场出三十枚银币收走入药。',
          worldStateFlagsSet: ['c7_dw_orphan_gem_peeled'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '跨前一步冷脸喝退无赖矿贩',
          requiredSkillOrStat: 'STR',
          dc: 12,
          causalOutcomeZh: '两名无赖见你腰悬利刃灰溜溜散开，矿区老工头出面替孩子长久保价收矿。',
          worldStateFlagsSet: ['c7_dw_orphan_bullies_chased'],
        },
      ],
    },
  },

  // 20. 饼房抢新面
  {
    id: 'c7_dw_npc_bakery_fresh_flour',
    name: '饼房抢新面',
    nameEn: 'Morning Bakery Flour Rush',
    lore: '清晨第一车新麦面粉刚卸到麦香饼房门口，行军采买官与早市街坊挤作一团，烤炉学徒忙得手脚乱。',
    regionId: 'morningstar_oven_square',
    tags: ['bakery_crew', 'morning_market'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_hearthcrust_bakery',
        groupNameZh: '麦香炉温氏饼房',
        groupKind: 'family',
        members: [
          { roleZh: '烤饼掌炉', givenNameZh: '温大饼', professionTag: 'baker', personalityTrait: '厚道急性子' },
          { roleZh: '揉面学徒', givenNameZh: '团子', professionTag: 'dough_kneader', personalityTrait: '憨直手稳' },
        ],
        dailyRoutineHook: '饼房寅时发面卯时开炉，一面供应街坊早点，一面烤制耐放的下井行军干饼。',
        livelihoodPressure: '采买官急要五十张行军硬饼开拔，街坊又排长队等热烧饼，单炉转不过来。',
      },
      causalIncident: {
        incidentId: 'inc_bakery_oven_bottleneck',
        triggerSummaryZh: '两边争抢头炉出锅饼，学徒慌乱中差点打翻发面大木盆。',
        stakesZh: '误了军需交期要挨罚，冷落街坊老客又伤了多年招牌。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '协调上膛烤烧饼下膛烘军饼',
          requiredSkillOrStat: 'CHA',
          dc: 11,
          causalOutcomeZh: '采买官与街坊各得所需秩序井然，温掌炉塞给你一袋酥脆芝麻行军饼。',
          worldStateFlagsSet: ['c7_dw_bakery_queue_harmonized'],
        },
        {
          approachType: 'life_skill',
          labelZh: '净手帮案板飞快揉面分剂子',
          requiredSkillOrStat: '烹饪',
          dc: 12,
          causalOutcomeZh: '面剂匀称入炉如流水，两炉并出香气四溢，获赠刚出炉的蜜汁肉饼。',
          worldStateFlagsSet: ['c7_dw_bakery_dough_rushed'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '把十袋重面粉一口气扛进后仓',
          requiredSkillOrStat: 'CON',
          dc: 12,
          causalOutcomeZh: '腾空门前窄道消解拥堵，顺手震住想顺手牵羊的扒手，温掌炉重谢工钱。',
          worldStateFlagsSet: ['c7_dw_bakery_sacks_hauled'],
        },
      ],
    },
  },

  // 21. 果园防霜夜
  {
    id: 'c7_dw_npc_orchard_frost_night',
    name: '果园防霜夜',
    nameEn: 'Apple Orchard Late-Frost Smudge',
    lore: '倒春寒夜霜骤降，苹果园老宋一家三口正抱湿稻草在林间点熏烟堆，还差北坡半片果树没来得及护。',
    regionId: 'morningstar_apple_ridge',
    tags: ['orchard_family', 'frost_ward'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_song_apple_orchard',
        groupNameZh: '红果坡宋家果园',
        groupKind: 'family',
        members: [
          { roleZh: '老果农', givenNameZh: '宋满枝', professionTag: 'orchardist', personalityTrait: '朴实勤恳' },
          { roleZh: '果农儿子', givenNameZh: '宋青林', professionTag: 'pruner', personalityTrait: '踏实肯干' },
        ],
        dailyRoutineHook: '宋家侍弄六十棵老苹果树，春剪枝秋酿果酒卖给过往商旅。',
        livelihoodPressure: '果花刚绽最怕白霜，北坡三十棵树若今夜冻坏花蕊，秋后果酒坊便要断粮。',
      },
      causalIncident: {
        incidentId: 'inc_north_slope_frost_drop',
        triggerSummaryZh: '夜半北风骤紧气温直降，父子俩顾了南坡点不完北坡十几处防霜烟堆。',
        stakesZh: '黎明结霜前烟幕盖不住果林，整坡花苞都将冻黑凋落。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '请坡下驿店宿客上山搭把手',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '商队伙计们提火把上坡半刻钟点齐草堆，老宋开窖搬出陈年苹果酒酬客。',
          worldStateFlagsSet: ['c7_dw_orchard_caravan_helped'],
        },
        {
          approachType: 'life_skill',
          labelZh: '顺风向布设松针湿糠长烟带',
          requiredSkillOrStat: '农牧',
          dc: 13,
          causalOutcomeZh: '三处上风烟带便借缓风笼罩整片北坡护住繁花，获赠两瓶醇香果醋与银钱。',
          worldStateFlagsSet: ['c7_dw_orchard_smoke_belt_laid'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '扛草奔袭北坡并驱赶啃树野鹿',
          requiredSkillOrStat: 'CON',
          dc: 13,
          causalOutcomeZh: '一口气跑遍北坡点亮全部草堆还轰走偷啃嫩芽的野鹿群，保住满园春花。',
          worldStateFlagsSet: ['c7_dw_orchard_frost_beaten'],
        },
      ],
    },
  },

  // 22. 驿站换病马
  {
    id: 'c7_dw_npc_posthouse_sick_steed',
    name: '驿站换病马',
    nameEn: 'Relay Posthouse Colic Horses',
    lore: '急递信使冲进山腰驿站换马，偏巧栏里两匹快马昨日误食湿霉豆料腹胀难行，老马夫急得直搓手。',
    regionId: 'ironthorn_midway_relay',
    tags: ['relay_caravan', 'horse_care'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_midway_relay_grooms',
        groupNameZh: '半山驿养马班底',
        groupKind: 'caravan',
        members: [
          { roleZh: '老马夫', givenNameZh: '孙伯乐', professionTag: 'stablemaster', personalityTrait: '爱马如命' },
          { roleZh: '急递信使', givenNameZh: '秦快羽', professionTag: 'courier', personalityTrait: '火急火燎' },
        ],
        dailyRoutineHook: '半山驿专管喂养六匹换班官马，保障边境军情与商行加急信匣日行三百里。',
        livelihoodPressure: '误了加急火漆公文时辰驿站要受军法责罚，硬骑腹胀病马又会跑死良驹。',
      },
      causalIncident: {
        incidentId: 'inc_moldy_fodder_colic',
        triggerSummaryZh: '新进黑豆草料夹了受潮霉块，两匹主力健马肚胀踢栏无法备鞍。',
        stakesZh: '半个时辰内既要救马又要送出急信，两边都耽搁不起。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '向过路骑队暂借健马替跑一程',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '商队爽快借出快马并留下押金凭据，信使准点出发，驿站赠你通关马牌。',
          worldStateFlagsSet: ['c7_dw_relay_mount_borrowed'],
        },
        {
          approachType: 'life_skill',
          labelZh: '灌温姜醋水揉腹替马通气消胀',
          requiredSkillOrStat: '草药',
          dc: 14,
          causalOutcomeZh: '黑马长嘶一声排出积气精神大振，老马夫千恩万谢送你一副精铜马刺。',
          worldStateFlagsSet: ['c7_dw_relay_steed_cured'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '接过信匣抄山脊险径疾送下站',
          requiredSkillOrStat: 'CON',
          dc: 15,
          causalOutcomeZh: '翻越乱石捷径竟比走大路骑马还早到一刻钟，驿丞当场重奖急递脚力银。',
          worldStateFlagsSet: ['c7_dw_relay_pouch_run_on_foot'],
        },
      ],
    },
  },

  // 23. 木匠寻良材
  {
    id: 'c7_dw_npc_carpenter_seasoned_oak',
    name: '木匠寻良材',
    nameEn: 'Bridgewright Termite-Hollowed Beam',
    lore: '老木匠鲁班头接了重修井口吊桥的大活，库里阴干十年的硬橡木梁却被白蚁蛀空一根，急需替材。',
    regionId: 'deepwell_drawbridge_yard',
    tags: ['carpenter_crew', 'oak_timber'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_lu_bridgewright_crew',
        groupNameZh: '井口木作鲁氏匠班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '大木匠师', givenNameZh: '鲁方矩', professionTag: 'master_carpenter', personalityTrait: '严谨不糊弄' },
          { roleZh: '拉锯大徒', givenNameZh: '周大刨', professionTag: 'sawyer', personalityTrait: '憨实肯干' },
        ],
        dailyRoutineHook: '木作班承揽深井升降吊桥与栈道大梁更换，绝不用湿木生料充数。',
        livelihoodPressure: '新砍湿树做梁半年必弯裂，若找不到足年阴干老橡木，吊桥便无法合龙交工。',
      },
      causalIncident: {
        incidentId: 'inc_termite_hollowed_main_beam',
        triggerSummaryZh: '开锯主承重梁时锯出褐粉，内芯已被白蚁蛀虚三尺，鲁班头宁赔钱也不肯凑合用。',
        stakesZh: '吊桥停修令重货车队绕远十里，木作班也面临违约赔罚。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '去废磨坊议价买下百年旧房梁',
          requiredSkillOrStat: 'CHA',
          dc: 12,
          causalOutcomeZh: '旧磨坊主愿以实惠价让出烟熏干透的硬橡老梁，吊桥如期合龙稳如磐石。',
          worldStateFlagsSet: ['c7_dw_carpenter_old_mill_beam'],
        },
        {
          approachType: 'life_skill',
          labelZh: '设计双副梁铁箍燕尾拼合补强',
          requiredSkillOrStat: '木工',
          dc: 14,
          causalOutcomeZh: '截除蛀段后以双硬木错缝咬合铁箍锁紧，承重胜过整木，鲁班头赠精钢手锯。',
          worldStateFlagsSet: ['c7_dw_carpenter_scarf_joint_beam'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '下巨根层除蛀虫取干硬树根材',
          requiredSkillOrStat: 'STR',
          dc: 15,
          causalOutcomeZh: '斩除噬木甲虫扛回坚逾生铁的古树化石枯根，制成百年不朽的吊桥主梁。',
          worldStateFlagsSet: ['c7_dw_carpenter_deeproot_timber'],
        },
      ],
    },
  },

  // 24. 窑工守夜火
  {
    id: 'c7_dw_npc_kiln_crew_night_fire',
    name: '窑工守夜火',
    nameEn: 'Tile-Kiln Third-Night Firing',
    lore: '青砖窑到了封门闷烧最要紧的第三夜，窑头老赵突发高热头晕，年轻副手独自看火色心里直打鼓。',
    regionId: 'copperanvil_clay_kilns',
    tags: ['kiln_crew', 'night_firing'],
    livingMeta: {
      actorGroup: {
        groupId: 'grp_zhao_greenbrick_kiln',
        groupNameZh: '东坡赵记青砖窑班',
        groupKind: 'guild_crew',
        members: [
          { roleZh: '老窑头', givenNameZh: '赵看火', professionTag: 'kiln_master', personalityTrait: '经验老辣' },
          { roleZh: '司火副手', givenNameZh: '小柴', professionTag: 'stoker', personalityTrait: '勤勉缺自信' },
        ],
        dailyRoutineHook: '砖窑班一月烧两窑耐潮青砖，专供深井前哨修补护坡与灶台。',
        livelihoodPressure: '满窑三千块砖坯凝聚全班一月心血，封门滴水转青时火候差半分便全成裂砖。',
      },
      causalIncident: {
        incidentId: 'inc_kiln_master_heat_exhaustion',
        triggerSummaryZh: '老赵连熬两宿中暑高热躺倒草席，今夜子时恰逢窑顶洇水转青的关键关口。',
        stakesZh: '一旦烧塌或夹生，十几个窑工家庭整月白干还要倒赔柴炭钱。',
      },
      resolutions: [
        {
          approachType: 'nonviolent_social',
          labelZh: '稳住副手按老赵口述逐条司火',
          requiredSkillOrStat: 'WIS',
          dc: 12,
          causalOutcomeZh: '你在榻前传话稳住小柴阵脚，按刻添柴封泥分毫不差，开窑满堂青砖清脆如磬。',
          worldStateFlagsSet: ['c7_dw_kiln_stoker_coached'],
        },
        {
          approachType: 'life_skill',
          labelZh: '施薄荷散退热并亲自观焰控温',
          requiredSkillOrStat: '炼金',
          dc: 14,
          causalOutcomeZh: '老赵服药发汗半夜醒转，你凭炉口青焰精准封顶洇水，获赠窑变釉陶酒壶。',
          worldStateFlagsSet: ['c7_dw_kiln_flame_tended'],
        },
        {
          approachType: 'combat_tactical',
          labelZh: '连夜挑满二十担井水浇透窑顶',
          requiredSkillOrStat: 'CON',
          dc: 13,
          causalOutcomeZh: '健步挑水往返山溪不绝，蒸汽均匀沁透整座砖窑，老赵痊愈后重谢工银。',
          worldStateFlagsSet: ['c7_dw_kiln_water_buckets_carried'],
        },
      ],
    },
  },
]);

export const LIVING_NPC_ENCOUNTER_ENTRIES = Object.freeze(
  RAW_LIVING_NPC_SPECS.map((spec, idx) => upgradeDeepwellPart1Entry(createLivingNpcEncounterEntry(spec, idx)))
);
