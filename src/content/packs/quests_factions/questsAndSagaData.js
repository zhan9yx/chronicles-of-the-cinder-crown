/**
 * @file src/content/packs/quests_factions/questsAndSagaData.js
 * Group A (5 Multi-Stage Branching Quest Chains, QuestChainGraphBase, D&D 5e DC <= 19)
 * and Group B (5 Cross-Stratum Ensemble Saga Thread Nodes, InterconnectedSagaThreadNodeBase,
 * Chapters 1-5 of `saga_cinder_golden_echoes`) for Track C Subagent C2-10 (`quests_factions`).
 */

import {
  QuestChainGraphBase,
  InterconnectedSagaThreadNodeBase,
} from '../../../registry/PolymorphicBaseClasses.js';
import { ASSET_BUDGETS } from '../../../contracts/validators.js';
import {
  PROP_VOXEL_SIZE_METERS,
  PROP_SCULPT_BLUEPRINTS,
  buildPropVisual,
} from './voxelPropSculptors.js';

const PROP_BUDGET_CAP = ASSET_BUDGETS.prop;

function createGroundedPropDescriptor({
  id,
  name,
  nameEn,
  lore,
  baseClass,
  tags,
  blueprintKey,
  declaredPrimitives,
  declaredVertices,
  declaredDrawCalls,
  palette,
  createInstance,
}) {
  const blueprint = PROP_SCULPT_BLUEPRINTS[blueprintKey];
  const bounds = blueprint.bounds;

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}_solid`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      bounds: Object.freeze({
        min: Object.freeze({ ...bounds.min }),
        max: Object.freeze({ ...bounds.max }),
      }),
    }),
  ]);

  const budget = Object.freeze({
    category: 'prop',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: PROP_BUDGET_CAP.maxPrimitives,
    declaredPrimitives,
    maxVertices: PROP_BUDGET_CAP.maxVertices,
    declaredVertices,
    maxDrawCalls: PROP_BUDGET_CAP.maxDrawCalls,
    declaredDrawCalls,
    sharedMaterialKeys: blueprint.sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: PROP_VOXEL_SIZE_METERS,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 35,
    elevationDeg: 26,
    bakeResolutionPx: 256,
    outputSizePx: 96,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
  });

  const entry = Object.freeze({
    id,
    name,
    nameEn,
    lore,
    category: 'prop',
    domain: 'quests_factions',
    baseClass,
    tags: Object.freeze([...tags]),
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds,
    colliders,
    budget,
    iconRecipe,
    createInstance,
    buildVisual(ctx = {}) {
      return buildPropVisual(entry, blueprintKey, palette, ctx);
    },
  });

  return entry;
}

/* ============================================================================
 * Group A: 5 Multi-Stage Branching Quest Chains (QuestChainGraphBase, DC <= 19)
 * ========================================================================== */

const RAW_QUEST_CHAIN_SPECS = Object.freeze([
  // A1. 《沉没黄金乡磨坊的未寄家书》
  Object.freeze({
    id: 'c2_qf_quest_golden_belfry_unmailed_letter',
    name: '《沉没黄金乡磨坊的未寄家书》',
    nameEn: 'The Unmailed Letter of the Sunken Golden Belfry Mill',
    lore:
      '碎石水车峡谷驿的旧邮筒夹缝里卡着一封火漆半融的百年家书，收信地址指向早已陷落地底第三层的沉没黄金乡水车磨坊。顺着暗河闸道寻访遗族，在封存真相与鸣钟归乡之间做出抉择。',
    regionId: 'anchor_mill_gorge',
    factionId: 'c2_qf_faction_wayfarer_cartographer_guild',
    recommendedLevel: 2,
    tags: ['quest_chain', 'bounty_board', 'sunken_golden_village', 'subterranean', 'mystery'],
    prerequisiteFlags: [],
    linkedQuestIds: ['c2_qf_quest_astral_clockwork_eclipse_orrery'],
    yieldsExhibitIds: ['exhibit_sunken_mill_wax_letter', 'exhibit_belfry_bronze_key'],
    palette: {
      layer0PrimaryHex: 0x6b4c35,
      layer0SecondaryHex: 0x737982,
      layer1PrimaryHex: 0xefe3c8,
      layer1SecondaryHex: 0xb8893a,
    },
    startStageId: 'gb_stage_1_gorge_postbox',
    stages: [
      {
        id: 'gb_stage_1_gorge_postbox',
        title: '峡谷旧邮筒的蜜蜡封缄',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 4.5, z: -6.0 },
        npcSpeaker: '老邮差马修斯',
        propKind: 'bounty_board',
        sceneText:
          '峡谷驿悬赏木牌旁的青石旧邮筒被山洪冲歪，老邮差马修斯捧出一封盖着金穗钟楼双印的黄麻信函，墨迹虽历经潮气仍可辨认收信人为“地底三层水车坊主艾琳娜”。',
        choices: [
          {
            id: 'gb_c1_investigate_wax',
            label: '借助放大镜辨认蜜蜡印纹中的暗河闸门齿数与旧历纪年。',
            skill: '调查',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gb_stage_2_stratum3_watermill',
            setWorldFlags: ['golden_letter_sluice_code_read'],
            factionDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 5 },
            xpReward: 110,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_sunken_mill_wax_letter',
            spawnCombatArchetypes: [],
            outcomeText:
              '你从蜜蜡边缘拓出三道水闸刻度，确认峡谷瀑布后方的泄洪古道可直接通往地底第三层黄金乡水车坊。',
          },
          {
            id: 'gb_c1_history_lineage',
            label: '查阅公会地志，追溯黄金乡陷落前守钟磨坊家族的迁徙脉络。',
            skill: '历史',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gb_stage_2_stratum3_watermill',
            setWorldFlags: ['golden_letter_lineage_traced'],
            factionDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 6 },
            xpReward: 120,
            goldReward: 20,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_sunken_mill_wax_letter',
            spawnCombatArchetypes: [],
            outcomeText:
              '旧卷宗记载守钟家族并未绝嗣，其后裔仍在地下第三层依托发光麦田维系水磨运转。',
          },
        ],
      },
      {
        id: 'gb_stage_2_stratum3_watermill',
        title: '暗河水车坊的停摆齿轮',
        settlementId: 'stratum_3_sunken_golden_village',
        worldPos: { x: 18.0, z: -42.0 },
        npcSpeaker: '磨坊遗孤艾琳娜',
        propKind: 'watermill_gear',
        sceneText:
          '地下第三层微光穹顶下，半沉石木水车被钙化钟乳卡死。守坊人艾琳娜警惕地握紧猎弩，直至瞥见你手中那封曾祖父未能寄出的家书。',
        choices: [
          {
            id: 'gb_c2_sleight_free_gear',
            label: '卸开棘轮止逆销并撬除钟乳石垢，令暗河水车重新带动磨盘。',
            skill: '巧手',
            dc: 15,
            requiredTag: null,
            nextStageId: 'gb_stage_3_belfry_resolution',
            setWorldFlags: ['stratum3_mill_wheel_restored'],
            factionDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 5 },
            xpReward: 145,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_belfry_bronze_key',
            spawnCombatArchetypes: [],
            outcomeText:
              '水车轰鸣重启，轴心暗格弹出一枚刻满音律齿槽的青铜钟楼钥匙，艾琳娜眼眶微红地请你代为决断家书遗愿。',
          },
          {
            id: 'gb_c2_religion_bless_hearth',
            label: '按古礼诵念晨星安魂祷词，抚平艾琳娜对地表背弃者的戒心。',
            skill: '宗教',
            dc: 14,
            requiredTag: null,
            nextStageId: 'gb_stage_3_belfry_resolution',
            setWorldFlags: ['stratum3_miller_trust_earned'],
            factionDeltas: { c2_qf_faction_emerald_mist_wardens: 5 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_belfry_bronze_key',
            spawnCombatArchetypes: [],
            outcomeText:
              '温和祷词化解百年隔阂，艾琳娜郑重奉上祖传青铜钟楼钥匙，托你将地底村落尚存的讯息带回地表。',
          },
        ],
      },
      {
        id: 'gb_stage_3_belfry_resolution',
        title: '古钟楼下的归乡回响',
        settlementId: 'anchor_mill_gorge',
        worldPos: { x: 12.0, z: 8.0 },
        npcSpeaker: '行者测绘执事塞德里克',
        propKind: 'belfry_plaque',
        sceneText:
          '重返峡谷高处的残破古钟楼，测绘公会执事塞德里克希望公开地下黄金乡航道以开辟商路，而艾琳娜则在信末附言恳求勿令贪婪淘金客惊扰静谧麦田。',
        choices: [
          {
            id: 'gb_c3_persuade_protected_charter',
            label: '促成行者公会与地底磨坊签署受保护的限量粮药互市盟约。',
            skill: '游说',
            dc: 16,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['golden_belfry_protected_compact_signed', 'saga_miller_letter_delivered'],
            factionDeltas: {
              c2_qf_faction_wayfarer_cartographer_guild: 10,
              c2_qf_faction_emerald_mist_wardens: 6,
            },
            xpReward: 220,
            goldReward: 95,
            itemRewardId: 'reward_golden_mill_flour_pouch',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '塞德里克同意将暗河列为受保护秘径，仅派遣持牌药师与邮差往返，地表与黄金乡断绝百年的家书终得回音。',
          },
          {
            id: 'gb_c3_deception_seal_route',
            label: '谎称暗河已被塌方彻底封死，替艾琳娜永久隐瞒地下村落坐标。',
            skill: '欺瞒',
            dc: 15,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['golden_belfry_route_concealed', 'saga_miller_letter_delivered'],
            factionDeltas: {
              c2_qf_faction_emerald_mist_wardens: 10,
              c2_qf_faction_wayfarer_cartographer_guild: -3,
            },
            xpReward: 210,
            goldReward: 70,
            itemRewardId: 'reward_belfry_silent_charm',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '公会归档结案不再深究，而每逢朔月之夜，你的营地行囊旁总会多出一袋带着暖意的地底金麦面粉。',
          },
        ],
      },
    ],
  }),

  // A2. 《高炉秘银风箱失窃案》
  Object.freeze({
    id: 'c2_qf_quest_copperanvil_stolen_blast_blueprint',
    name: '《高炉秘银风箱失窃案》',
    nameEn: 'The Stolen Mithril Blast-Bellows Blueprint of Copperanvil',
    lore:
      '铜砧山城三号深炉的《双联秘银增压风箱母图》在交班夜不翼而飞，锻炉气压骤降危及整条矿脉。勘查耐火砖烟道中的机油脚印，追回图纸并裁定考工学会学徒的去留。',
    regionId: 'settlement_copperanvil_hold',
    factionId: 'c2_qf_faction_deepforge_artificer_consortium',
    recommendedLevel: 3,
    tags: ['quest_chain', 'bounty_board', 'copperanvil', 'dwarven_forge', 'artificer'],
    prerequisiteFlags: [],
    linkedQuestIds: ['c2_qf_quest_astral_clockwork_eclipse_orrery'],
    yieldsExhibitIds: ['exhibit_slag_grease_caliper', 'exhibit_mithril_bellows_draft'],
    palette: {
      layer0PrimaryHex: 0x4f4c54,
      layer0SecondaryHex: 0x3b3e45,
      layer1PrimaryHex: 0xe6d6b8,
      layer1SecondaryHex: 0xc28b42,
    },
    startStageId: 'ca_stage_1_furnace_gallery',
    stages: [
      {
        id: 'ca_stage_1_furnace_gallery',
        title: '三号深炉的冷风烟道',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -192.0, z: -212.0 },
        npcSpeaker: '老铁匠霍格尔',
        propKind: 'bounty_board',
        sceneText:
          '铜砧三号高炉焰色发暗，老铁匠霍格尔拍着铁案怒斥窃贼撬开黄铜图柜盗走了秘银风箱母图，地面只留下一把沾着发条鲸油的精密游标卡尺。',
        choices: [
          {
            id: 'ca_c1_investigate_caliper',
            label: '检验卡尺刻度公差与鲸油配比，锁定使用该工具的工坊派系。',
            skill: '调查',
            dc: 14,
            requiredTag: null,
            nextStageId: 'ca_stage_2_frost_tramway',
            setWorldFlags: ['copperanvil_clockwork_oil_matched'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 5 },
            xpReward: 130,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_slag_grease_caliper',
            spawnCombatArchetypes: [],
            outcomeText:
              '唯有发条遗迹考工学会的高阶制图师才使用这种防冻鲸油，账房记录显示一名年轻客座学徒清晨刚搭矿车前往霜脊索道站。',
          },
          {
            id: 'ca_c1_athletics_flue_climb',
            label: '攀上尚未完全冷却的排烟竖井，搜寻窃贼翻窗逃离时刮落的布料。',
            skill: '运动',
            dc: 15,
            requiredTag: null,
            nextStageId: 'ca_stage_2_frost_tramway',
            setWorldFlags: ['copperanvil_flue_cloak_found'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 6 },
            xpReward: 135,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_slag_grease_caliper',
            spawnCombatArchetypes: [],
            outcomeText:
              '你在排风百叶铁钩上摘下一枚霜脊索道通行铜牌，窃贼显然正企图借北境风雪运走母图。',
          },
        ],
      },
      {
        id: 'ca_stage_2_frost_tramway',
        title: '霜脊矿车索道站的截停',
        settlementId: 'settlement_frostridge_crag',
        worldPos: { x: -150.0, z: -158.0 },
        npcSpeaker: '考工学徒诺克斯',
        propKind: 'tram_lever',
        sceneText:
          '寒风呼啸的霜脊索道站内，考工学徒诺克斯正抱着黄铜图纸筒准备登车，身旁两名受雇私枭护卫已按住弩机；诺克斯辩称自己只是想改良风箱阀门以拯救冻裂的边塞暖炉。',
        choices: [
          {
            id: 'ca_c2_arcana_verify_notes',
            label: '当场审阅图纸筒内的批注公式，核实诺克斯究竟是倒卖牟利还是改良导热。',
            skill: '奥秘',
            dc: 17,
            requiredTag: null,
            nextStageId: 'ca_stage_3_anvil_tribunal',
            setWorldFlags: ['copperanvil_apprentice_改良_verified'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 7 },
            xpReward: 165,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_mithril_bellows_draft',
            spawnCombatArchetypes: [],
            outcomeText:
              '批注确系精妙的双回路防冻余热回收算式，但私枭护卫实为黑市买家的灭口眼线，被识破后仓皇遁入雪谷。',
          },
          {
            id: 'ca_c2_intimidate_mercenaries',
            label: '亮出铜砧矿律缉拿铁契喝退私枭护卫，将诺克斯连人带图押回山城。',
            skill: '威吓',
            dc: 16,
            requiredTag: null,
            nextStageId: 'ca_stage_3_anvil_tribunal',
            setWorldFlags: ['copperanvil_apprentice_arrested'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 6 },
            xpReward: 155,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_mithril_bellows_draft',
            spawnCombatArchetypes: [],
            outcomeText:
              '私枭畏惧矮人重锤卫队不敢交火，诺克斯垂首交出完好无损的秘银风箱母图与改良副稿。',
          },
        ],
      },
      {
        id: 'ca_stage_3_anvil_tribunal',
        title: '铜砧炉前评议会的裁决',
        settlementId: 'settlement_copperanvil_hold',
        worldPos: { x: -195.0, z: -215.0 },
        npcSpeaker: '深炉首席议员巴尔德',
        propKind: 'anvil_podium',
        sceneText:
          '三号深炉重燃金焰。首席议员巴尔德召集矮人匠师与考工代表会审：按旧律私取母图当革除匠籍，但诺克斯的防冻余热副稿确能令北境军塞燃煤消耗减半。',
        choices: [
          {
            id: 'ca_c3_persuade_joint_patent',
            label: '进言促成铜砧深炉与考工学会共享改良风箱专利，罚诺克斯留炉戴罪监造。',
            skill: '游说',
            dc: 17,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['copperanvil_joint_bellows_patent_signed'],
            factionDeltas: {
              c2_qf_faction_deepforge_artificer_consortium: 12,
              c2_qf_faction_wayfarer_cartographer_guild: 4,
            },
            xpReward: 250,
            goldReward: 120,
            itemRewardId: 'reward_mithril_bellows_ingot',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '霍格尔与巴尔德颔首允准，新式余热风箱正式投产，铜砧与考工同盟声望大振并赠予你精炼秘银锭。',
          },
          {
            id: 'ca_c3_strict_guild_law',
            label: '坚持依循铜砧铁律封存原图并驱逐违规学徒，捍卫矮人核心锻造秘传。',
            skill: '威吓',
            dc: 14,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['copperanvil_bellows_vault_sealed'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 8 },
            xpReward: 225,
            goldReward: 135,
            itemRewardId: 'reward_dwarf_warden_buckler',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '保守派宗师高度赞赏你的铁面无私，当场兑付丰厚悬赏金并授你深炉护法铁盾。',
          },
        ],
      },
    ],
  }),

  // A3. 《黑珍珠沉船与海港私掠账本》
  Object.freeze({
    id: 'c2_qf_quest_greyharbor_pearl_mutiny_ledger',
    name: '《黑珍珠沉船与海港私掠账本》',
    nameEn: 'The Black-Pearl Wreck and Greyharbor Privateer Mutiny Ledger',
    lore:
      '南洋灰港拍卖行惊现十年前失踪旗舰“南十字号”的黑珍珠冠残片。顺着潮汐珊瑚礁与黑浪暗湾追查当年哗变真相，起获浸盐私掠分赃总账。',
    regionId: 'settlement_greyhaven_port',
    factionId: 'c2_qf_faction_southern_free_maritime_syndicate',
    recommendedLevel: 3,
    tags: ['quest_chain', 'bounty_board', 'greyharbor', 'maritime', 'privateer'],
    prerequisiteFlags: [],
    linkedQuestIds: ['c2_qf_quest_mistfen_plague_antidote_feast'],
    yieldsExhibitIds: ['exhibit_salt_corroded_logbook', 'exhibit_black_pearl_cipher_coin'],
    palette: {
      layer0PrimaryHex: 0x57412f,
      layer0SecondaryHex: 0x56666e,
      layer1PrimaryHex: 0xe8e2d3,
      layer1SecondaryHex: 0x2f5f73,
    },
    startStageId: 'gh_stage_1_harbor_auction',
    stages: [
      {
        id: 'gh_stage_1_harbor_auction',
        title: '灰港潮汐拍场的旧船珍宝',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -212.0, z: 46.0 },
        npcSpeaker: '海商公证人维奥拉',
        propKind: 'bounty_board',
        sceneText:
          '灰港自由商团悬赏查明“南十字号”沉船真凶。公证人维奥拉出示一枚刚从当铺截获的黑珍珠镶金银币，币缘留有暗湾礁石特有的牡蛎钙壳。',
        choices: [
          {
            id: 'gh_c1_perception_barnacle',
            label: '细察银币缝隙中的红树林花粉与潮间带藤壶品种，锁定打捞海域。',
            skill: '察觉',
            dc: 13,
            requiredTag: null,
            nextStageId: 'gh_stage_2_blackwake_wreck',
            setWorldFlags: ['greyharbor_wreck_cove_pinpointed'],
            factionDeltas: { c2_qf_faction_southern_free_maritime_syndicate: 5 },
            xpReward: 125,
            goldReward: 30,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_black_pearl_cipher_coin',
            spawnCombatArchetypes: [],
            outcomeText:
              '这种紫纹藤壶仅生长在黑浪暗湾外侧的半潜海蚀洞内，沉船残骸必定搁浅于彼处退潮沙洲。',
          },
          {
            id: 'gh_c1_deception_pawn_broker',
            label: '乔装南洋古董买手套问当铺掌柜，摸清寄售银币的水手落脚酒肆。',
            skill: '欺瞒',
            dc: 15,
            requiredTag: null,
            nextStageId: 'gh_stage_2_blackwake_wreck',
            setWorldFlags: ['greyharbor_mutineer_informant_traced'],
            factionDeltas: { c2_qf_faction_southern_free_maritime_syndicate: 5 },
            xpReward: 130,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_black_pearl_cipher_coin',
            spawnCombatArchetypes: [],
            outcomeText:
              '掌柜吐露寄售者系前大副独眼科尔手下，每逢落潮便乘小舢板潜入黑浪暗湾搬运旧舱宝箱。',
          },
        ],
      },
      {
        id: 'gh_stage_2_blackwake_wreck',
        title: '退潮海蚀洞的倾斜船长室',
        settlementId: 'settlement_blackwake_cove',
        worldPos: { x: -282.0, z: 98.0 },
        npcSpeaker: '哗变大副科尔',
        propKind: 'ship_strongbox',
        sceneText:
          '退潮后的海蚀洞露出“南十字号”腐朽柚木肋骨，哗变大副科尔正率水手撬砸船长室铜箍保险箱，箱内锁着记载当年港务官员合谋私吞航保金的浸盐航海日志。',
        choices: [
          {
            id: 'gh_c2_sleight_snatch_logbook',
            label: '趁暗涌拍岸掩盖脚步，潜入后舱先行挑开铜锁取走浸盐日志与私掠账本。',
            skill: '巧手',
            dc: 16,
            requiredTag: null,
            nextStageId: 'gh_stage_3_admiralty_reckoning',
            setWorldFlags: ['greyharbor_mutiny_ledger_recovered'],
            factionDeltas: { c2_qf_faction_southern_free_maritime_syndicate: 6 },
            xpReward: 160,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_salt_corroded_logbook',
            spawnCombatArchetypes: [],
            outcomeText:
              '油布包裹的航海日志与分赃账本完好入怀，名单赫然牵出灰港现任税舶司副使与科尔的勾结铁证。',
          },
          {
            id: 'gh_c2_persuade_turn_witness',
            label: '向科尔晓以利害：港务同谋早已动了灭口之心，不如献出账本换取商团特赦。',
            skill: '游说',
            dc: 17,
            requiredTag: null,
            nextStageId: 'gh_stage_3_admiralty_reckoning',
            setWorldFlags: ['greyharbor_mutineer_turned_witness', 'greyharbor_mutiny_ledger_recovered'],
            factionDeltas: { c2_qf_faction_southern_free_maritime_syndicate: 8 },
            xpReward: 170,
            goldReward: 45,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_salt_corroded_logbook',
            spawnCombatArchetypes: [],
            outcomeText:
              '科尔思及近期两名旧部离奇溺亡，咬牙交出双层蜡封总账并愿随你返回灰港指证幕后主使。',
          },
        ],
      },
      {
        id: 'gh_stage_3_admiralty_reckoning',
        title: '六海商团议事厅的清账',
        settlementId: 'settlement_greyhaven_port',
        worldPos: { x: -208.0, z: 44.0 },
        npcSpeaker: '海商总执政官洛伦佐',
        propKind: 'admiralty_ledger',
        sceneText:
          '灰港海图议事厅内灯火通明，总执政官洛伦佐翻阅浸盐账本后神色凝重：公开审讯将涤清港务积弊但短期震动海贸，私下追缴赃款则可充实护航舰队军饷。',
        choices: [
          {
            id: 'gh_c3_public_tribunal',
            label: '主张敲响海事鸣冤钟公开庭审，抚恤遇难船员遗属并重订透明航保章程。',
            skill: '游说',
            dc: 18,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['greyharbor_maritime_reform_enacted'],
            factionDeltas: {
              c2_qf_faction_southern_free_maritime_syndicate: 12,
              c2_qf_faction_wayfarer_cartographer_guild: 5,
            },
            xpReward: 260,
            goldReward: 130,
            itemRewardId: 'reward_southern_cross_sextant',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '贪腐副使伏法，各国商船闻讯纷纷改泊灰港，洛伦佐向你颁发自由港荣誉领航黄铜六分仪。',
          },
          {
            id: 'gh_c3_quiet_asset_seizure',
            label: '协助商团秘审追缴全部沉船黑珍珠与私港栈桥地契，换取高额分成。',
            skill: '威吓',
            dc: 16,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['greyharbor_private_wharf_seized'],
            factionDeltas: { c2_qf_faction_southern_free_maritime_syndicate: 9 },
            xpReward: 240,
            goldReward: 175,
            itemRewardId: 'reward_black_pearl_signet',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '商团兵不血刃接管三座走私货仓，你分得可观金镑与一枚南洋黑珍珠印戒。',
          },
        ],
      },
    ],
  }),

  // A4. 《雾沼绯瘴与百草药膳救治》
  Object.freeze({
    id: 'c2_qf_quest_mistfen_plague_antidote_feast',
    name: '《雾沼绯瘴与百草药膳救治》',
    nameEn: 'Crimson Miasma of Mistfen and the Hundred-Herb Medicinal Feast',
    lore:
      '腐化裂隙外溢的绯红瘴雾顺南风侵入雾沼边缘村寨，寻常汤药难以拔除肺腑寒毒。协同百草药师采集幽兰灵菌，熬制驱瘴药膳大锅宴并净除污染源泉。',
    regionId: 'settlement_emerald_grove',
    factionId: 'c2_qf_faction_emerald_mist_wardens',
    recommendedLevel: 2,
    tags: ['quest_chain', 'bounty_board', 'mistfen', 'apothecary', 'culinary_healing'],
    prerequisiteFlags: [],
    linkedQuestIds: ['c2_qf_quest_greyharbor_pearl_mutiny_ledger'],
    yieldsExhibitIds: ['exhibit_blighted_reed_sample', 'exhibit_apothecary_decoction_notes'],
    palette: {
      layer0PrimaryHex: 0x4f5c4c,
      layer0SecondaryHex: 0x5c6960,
      layer1PrimaryHex: 0xdde8d5,
      layer1SecondaryHex: 0x4d8c68,
    },
    startStageId: 'mf_stage_1_apothecary_ward',
    stages: [
      {
        id: 'mf_stage_1_apothecary_ward',
        title: '苦竹药庐的绯瘴病患',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -72.0, z: 170.0 },
        npcSpeaker: '首席药师白芷夫人',
        propKind: 'bounty_board',
        sceneText:
          '雾沼药庐外挂起急募木牌，数名采苇农夫吸入绯红瘴雾后高热畏寒。白芷夫人指着药碾里的枯败芦苇叹息：唯有先辨明瘴毒菌株，方能配伍中和药膳。',
        choices: [
          {
            id: 'mf_c1_medicine_diagnose',
            label: '诊察病患脉象与舌苔霜纹，分离出潜伏于水汽中的腐化孢核特征。',
            skill: '医药',
            dc: 14,
            requiredTag: null,
            nextStageId: 'mf_stage_2_reed_sinkhole',
            setWorldFlags: ['mistfen_spore_strain_diagnosed'],
            factionDeltas: { c2_qf_faction_emerald_mist_wardens: 6 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_blighted_reed_sample',
            spawnCombatArchetypes: [],
            outcomeText:
              '你确认瘴毒畏惧温热辛香与荧光菌多糖，只需深入芦苇天坑采集晨露幽兰与金耳灵菌即可入馔解毒。',
          },
          {
            id: 'mf_c1_nature_reed_trace',
            label: '比对枯死蒲草叶脉走向，逆推绯瘴渗漏的地下泉眼方位。',
            skill: '自然',
            dc: 14,
            requiredTag: null,
            nextStageId: 'mf_stage_2_reed_sinkhole',
            setWorldFlags: ['mistfen_seep_spring_located'],
            factionDeltas: { c2_qf_faction_emerald_mist_wardens: 6 },
            xpReward: 115,
            goldReward: 25,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_blighted_reed_sample',
            spawnCombatArchetypes: [],
            outcomeText:
              '叶脉焦斑直指东南三里外的芦苇天坑，那处泉眼旁恰巧伴生着克制瘴气的雾沼幽兰。',
          },
        ],
      },
      {
        id: 'mf_stage_2_reed_sinkhole',
        title: '芦苇天坑的采药与封泉',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -58.0, z: 186.0 },
        npcSpeaker: '巡林守望者青羽',
        propKind: 'herb_cauldron',
        sceneText:
          '天坑底部暗红瘴气翻涌，岩壁高处盛开着洁白雾沼幽兰。巡林守望者青羽正用湿布掩鼻，试图以石灰糯米浆封堵渗毒裂隙。',
        choices: [
          {
            id: 'mf_c2_survival_harvest_and_seal',
            label: '屏息踏过浮萍泥沼采下完整幽兰，并以生石灰混苦竹炭夯实毒泉裂口。',
            skill: '求生',
            dc: 16,
            requiredTag: null,
            nextStageId: 'mf_stage_3_medicinal_feast',
            setWorldFlags: ['mistfen_rift_spring_sealed', 'mistfen_ghost_orchid_gathered'],
            factionDeltas: { c2_qf_faction_emerald_mist_wardens: 7 },
            xpReward: 150,
            goldReward: 40,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_apothecary_decoction_notes',
            spawnCombatArchetypes: [],
            outcomeText:
              '毒泉嘶鸣渐止，你带回满篮沾露幽兰与白芷夫人的古法药膳手记，天坑上空的暗红雾霭明显消退。',
          },
          {
            id: 'mf_c2_nature_purify_flora',
            label: '引导翠环净水苔藓在泉口生根繁衍，以活体植被持续滤净残余瘴气。',
            skill: '自然',
            dc: 15,
            requiredTag: null,
            nextStageId: 'mf_stage_3_medicinal_feast',
            setWorldFlags: ['mistfen_living_moss_filter_grown', 'mistfen_ghost_orchid_gathered'],
            factionDeltas: { c2_qf_faction_emerald_mist_wardens: 8 },
            xpReward: 155,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_apothecary_decoction_notes',
            spawnCombatArchetypes: [],
            outcomeText:
              '翠绿苔毯迅速覆盖裂隙并将绯雾化作清澈晨露，幽兰花瓣散发出沁人药香。',
          },
        ],
      },
      {
        id: 'mf_stage_3_medicinal_feast',
        title: '百草驱瘴药膳大锅宴',
        settlementId: 'settlement_emerald_grove',
        worldPos: { x: -74.0, z: 168.0 },
        npcSpeaker: '首席药师白芷夫人',
        propKind: 'banquet_pot',
        sceneText:
          '药庐广场架起三口紫铜药釜，莲藕、老鸭、陈年姜片与雾沼幽兰同煨。白芷夫人请你掌控收汁火候，并决定药方未来的流传方式。',
        choices: [
          {
            id: 'mf_c3_medicine_public_pharmacopoeia',
            label: '精准把控文火收汤救醒全村病患，并将《驱瘴百草膳谱》免费刻印赠予四方驿站。',
            skill: '医药',
            dc: 15,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['mistfen_antidote_feast_shared_freely'],
            factionDeltas: {
              c2_qf_faction_emerald_mist_wardens: 12,
              c2_qf_faction_wayfarer_cartographer_guild: 6,
            },
            xpReward: 230,
            goldReward: 85,
            itemRewardId: 'reward_mistfen_herbal_pouch',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '热汤入腹汗出毒解，整座聚落欢声雷动，九大政体行商皆感念百草结社仁心。',
          },
          {
            id: 'mf_c3_persuade_guild_supply_contract',
            label: '将驱瘴药膳定为守望结社专供行军口粮，与海商及测绘公会签立长期采买契。',
            skill: '游说',
            dc: 15,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['mistfen_antidote_trade_charter_signed'],
            factionDeltas: {
              c2_qf_faction_emerald_mist_wardens: 9,
              c2_qf_faction_southern_free_maritime_syndicate: 6,
            },
            xpReward: 225,
            goldReward: 125,
            itemRewardId: 'reward_apothecary_copper_ladle',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '药庐获得稳定经费扩建温室苗圃，你亦获赠秘制百草药囊与可观诊金。',
          },
        ],
      },
    ],
  }),

  // A5. 《星陨日食浑天仪校准奇谭》
  Object.freeze({
    id: 'c2_qf_quest_astral_clockwork_eclipse_orrery',
    name: '《星陨日食浑天仪校准奇谭》',
    nameEn: 'The Starfall Solar-Eclipse Clockwork Orrery Calibration',
    lore:
      '星陨观星修会与发条考工学会合建的巨型黄铜浑天仪在日全食前夕发生岁差错位。寻回散落高塔的擒纵摆轮，于日冕交汇瞬间完成精密校准（最高检定 DC 19）。',
    regionId: 'anchor_high_town',
    factionId: 'c2_qf_faction_wayfarer_cartographer_guild',
    recommendedLevel: 4,
    tags: ['quest_chain', 'bounty_board', 'astral_order', 'clockwork', 'orrery'],
    prerequisiteFlags: [],
    linkedQuestIds: [
      'c2_qf_quest_golden_belfry_unmailed_letter',
      'c2_qf_quest_copperanvil_stolen_blast_blueprint',
    ],
    yieldsExhibitIds: ['exhibit_astral_escapement_gear', 'exhibit_eclipse_ephemeris_scroll'],
    palette: {
      layer0PrimaryHex: 0x4b505e,
      layer0SecondaryHex: 0x757b8f,
      layer1PrimaryHex: 0xebe0b5,
      layer1SecondaryHex: 0xc9a34e,
    },
    startStageId: 'as_stage_1_observatory_plaza',
    stages: [
      {
        id: 'as_stage_1_observatory_plaza',
        title: '观星台停摆的黄铜赤道环',
        settlementId: 'anchor_high_town',
        worldPos: { x: 162.0, z: -92.0 },
        npcSpeaker: '司辰大修士阿斯特拉',
        propKind: 'bounty_board',
        sceneText:
          '鸦冠高城观星台上，三丈高的浑天仪发出艰涩卡顿声。司辰大修士阿斯特拉焦急万分：距离百年一遇的日全食仅余两个时辰，主传动轴却缺了一枚陨铁擒纵轮。',
        choices: [
          {
            id: 'as_c1_arcana_resonance_scan',
            label: '循着陨铁特有的星界魔素余波，测定失落擒纵轮在城垣钟塔内的方位。',
            skill: '奥秘',
            dc: 15,
            requiredTag: null,
            nextStageId: 'as_stage_2_belfry_gear_nest',
            setWorldFlags: ['astral_gear_mana_pinged'],
            factionDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 6 },
            xpReward: 140,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_eclipse_ephemeris_scroll',
            spawnCombatArchetypes: [],
            outcomeText:
              '魔素罗盘指向城东旧钟塔顶层，原来一只喜鹊类灵禽将闪亮的陨铁齿轮叼进了塔檐巢穴。',
          },
          {
            id: 'as_c1_history_ephemeris_check',
            label: '核校修会百年星历表，推算无需拆解主轴即可补正岁差的备用齿比。',
            skill: '历史',
            dc: 16,
            requiredTag: null,
            nextStageId: 'as_stage_2_belfry_gear_nest',
            setWorldFlags: ['astral_backup_ratio_computed'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 6 },
            xpReward: 145,
            goldReward: 35,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_eclipse_ephemeris_scroll',
            spawnCombatArchetypes: [],
            outcomeText:
              '你从前代考工大师批注中查得城东旧钟塔存有同规格陨铁备件，即刻动身前往取回。',
          },
        ],
      },
      {
        id: 'as_stage_2_belfry_gear_nest',
        title: '高塔横梁上的陨铁擒纵轮',
        settlementId: 'anchor_high_town',
        worldPos: { x: 174.0, z: -84.0 },
        npcSpeaker: '发条技师菲利克斯',
        propKind: 'clockwork_gear',
        sceneText:
          '高塔风口木梁狭窄摇晃，发条技师菲利克斯恐高紧抱立柱，不远处的椽木凹槽内正嵌着泛着淡蓝星辉的六十四齿陨铁擒纵轮。',
        choices: [
          {
            id: 'as_c2_investigation_counterweight',
            label: '计算配重索滑轮受力，摇动检修吊篮平稳取回陨铁擒纵轮。',
            skill: '调查',
            dc: 16,
            requiredTag: null,
            nextStageId: 'as_stage_3_eclipse_alignment',
            setWorldFlags: ['astral_escapement_gear_retrieved'],
            factionDeltas: { c2_qf_faction_deepforge_artificer_consortium: 6 },
            xpReward: 170,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_astral_escapement_gear',
            spawnCombatArchetypes: [],
            outcomeText:
              '配重吊篮精准停靠椽木旁，陨铁擒纵轮毫发无损归位，天际日轮已开始缺角。',
          },
          {
            id: 'as_c2_athletics_beam_traverse',
            label: '顶着高空劲风徒步踏过斜梁，探身摘取擒纵轮并顺索滑回平台。',
            skill: '运动',
            dc: 17,
            requiredTag: null,
            nextStageId: 'as_stage_3_eclipse_alignment',
            setWorldFlags: ['astral_escapement_gear_retrieved'],
            factionDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 7 },
            xpReward: 175,
            goldReward: 50,
            itemRewardId: null,
            yieldsExhibitId: 'exhibit_astral_escapement_gear',
            spawnCombatArchetypes: [],
            outcomeText:
              '你在阵风间隙稳健落脚，赶在日食食甚前携陨铁齿轮疾奔返回观星台。',
          },
        ],
      },
      {
        id: 'as_stage_3_eclipse_alignment',
        title: '食甚日冕下的毫厘合拢',
        settlementId: 'anchor_high_town',
        worldPos: { x: 162.0, z: -92.0 },
        npcSpeaker: '司辰大修士阿斯特拉',
        propKind: 'orrery_core',
        sceneText:
          '苍穹骤暗，金白日冕悬于墨蓝天幕。高速旋转的黄铜赤道环仅留半息咬合窗口，需在日冕光束穿透窥管刹那嵌入擒纵轮并锁定星历刻度。',
        choices: [
          {
            id: 'as_c3_sleight_master_calibration',
            label: '在高速齿轮啮合瞬间徒手推入陨铁擒纵轮，完成零误差日食星轨锁定。',
            skill: '巧手',
            dc: 19,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['astral_orrery_perfect_eclipse_lock', 'starfall_navigation_charts_updated'],
            factionDeltas: {
              c2_qf_faction_wayfarer_cartographer_guild: 14,
              c2_qf_faction_deepforge_artificer_consortium: 10,
            },
            xpReward: 310,
            goldReward: 160,
            itemRewardId: 'reward_astral_chronometer_compass',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '清脆机括声与日冕光柱同时贯通底座星盘，未来百年的航海与地脉星历尽数校准，阿斯特拉赠你星陨浑天罗盘。',
          },
          {
            id: 'as_c3_arcana_mana_dampening_lock',
            label: '释放奥术缓速力场迟滞主轴半拍，稳妥合上擒纵轮并记录新星图。',
            skill: '奥秘',
            dc: 17,
            requiredTag: null,
            nextStageId: null,
            setWorldFlags: ['astral_orrery_mana_calibrated', 'starfall_navigation_charts_updated'],
            factionDeltas: {
              c2_qf_faction_wayfarer_cartographer_guild: 11,
              c2_qf_faction_southern_free_maritime_syndicate: 6,
            },
            xpReward: 280,
            goldReward: 140,
            itemRewardId: 'reward_starlight_astrolabe',
            yieldsExhibitId: null,
            spawnCombatArchetypes: [],
            outcomeText:
              '湛蓝力场护住黄铜轮齿平稳啮合，修订后的远洋星历立即抄送灰港与各大行者分舵。',
          },
        ],
      },
    ],
  }),
]);

export const QUEST_CHAIN_ENTRIES = Object.freeze(
  RAW_QUEST_CHAIN_SPECS.map((spec) =>
    createGroundedPropDescriptor({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      baseClass: 'QuestChainGraphBase',
      tags: spec.tags,
      blueprintKey: 'quest_bounty_board',
      declaredPrimitives: 18,
      declaredVertices: 472,
      declaredDrawCalls: 2,
      palette: spec.palette,
      createInstance() {
        return new QuestChainGraphBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          icon: `icon_${spec.id}`,
          tags: [...spec.tags],
          regionId: spec.regionId,
          factionId: spec.factionId,
          recommendedLevel: spec.recommendedLevel,
          prerequisiteFlags: spec.prerequisiteFlags,
          linkedQuestIds: spec.linkedQuestIds,
          yieldsExhibitIds: spec.yieldsExhibitIds,
          startStageId: spec.startStageId,
          stages: spec.stages,
        });
      },
    })
  )
);

/* ============================================================================
 * Group B: 5 Cross-Stratum Ensemble Saga Nodes (`saga_cinder_golden_echoes`, Acts 1-5)
 * ========================================================================== */

export const SAGA_ARC_ID_CINDER_GOLDEN_ECHOES = 'saga_cinder_golden_echoes';

const RAW_SAGA_NODE_SPECS = Object.freeze([
  // Act 1: Tavern Miller Rumor (Surface Gorge)
  Object.freeze({
    id: 'c2_qf_saga_node_1_tavern_miller_rumor',
    name: '长歌第一幕：峡谷酒馆的磨坊古谣',
    nameEn: 'Saga Act I: The Tavern Miller Lullaby Rumor',
    lore:
      '《烬冠黄金回响》群像长歌第一幕记忆石碑。碎石水车峡谷驿夜雨酒馆内，年迈磨坊主微醺哼唱起三拍子古钟摇篮曲，首次揭示地底第三层沉没黄金乡仍有水轮回响。',
    chapterOrder: 1,
    anchorMedium: 'settlement_npc_dialogue',
    regionOrStratumId: 'anchor_mill_gorge',
    actorOrObjectId: 'npc_old_miller_barnabas',
    tags: ['saga_node', 'saga_cinder_golden_echoes', 'act_1', 'anchor_mill_gorge', 'echo_stele'],
    palette: {
      layer0PrimaryHex: 0x737982,
      layer0SecondaryHex: 0x565c66,
      layer1PrimaryHex: 0xfbbf24,
      layer1SecondaryHex: 0xfde68a,
    },
    echoPrerequisites: {
      requiredFlags: [],
      forbiddenFlags: ['golden_belfry_bell_shattered'],
      requiredPriorNodeIds: [],
      anyOfNodeIds: [],
      requiredExhibitIds: [],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 0,
    },
    worldEchoMutations: {
      setFlags: { saga_miller_lullaby_heard: true },
      clearFlags: [],
      factionStandingDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 4 },
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: [],
      spawnEchoEncounters: ['echo_encounter_gorge_sluice_footprints'],
      yieldsExhibitId: 'exhibit_tavern_bell_sketch',
      rumorBroadcastZh:
        '峡谷驿酒馆的老磨坊主哼起沉没钟楼古谣，提及瀑布泄洪道深处仍传来第三层水车转动声。',
      echoResonanceGain: 1,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c2_qf_saga_node_2_labyrinth_mill_journal',
        targetMedium: 'labyrinth_house_journal',
        targetLocationZh: '地下第三层沉没黄金乡水车磨坊',
        connectionSummaryZh: '古谣唱词中的三道水闸暗语，恰与地下第三层半沉磨坊阁楼手札的扉页暗号一致。',
        deductionExhibitId: 'exhibit_tavern_bell_sketch',
      },
    ],
  }),

  // Act 2: Labyrinth Sunken Mill Journal (Stratum 3)
  Object.freeze({
    id: 'c2_qf_saga_node_2_labyrinth_mill_journal',
    name: '长歌第二幕：地底黄金乡磨坊防潮手札',
    nameEn: 'Saga Act II: Sunken Labyrinth Watermill Journal',
    lore:
      '《烬冠黄金回响》群像长歌第二幕记忆石碑。藏于地下第三层半沉石木水车阁楼的油布手札，详述先代守钟人与异界勇者小队结伴下潜第四层荧光菌林寻找调音怀表的往事。',
    chapterOrder: 2,
    anchorMedium: 'labyrinth_house_journal',
    regionOrStratumId: 'stratum_3_sunken_golden_village',
    actorOrObjectId: 'prop_sunken_watermill_oilcloth_diary',
    tags: ['saga_node', 'saga_cinder_golden_echoes', 'act_2', 'stratum_3', 'echo_stele'],
    palette: {
      layer0PrimaryHex: 0x6e685c,
      layer0SecondaryHex: 0x524d43,
      layer1PrimaryHex: 0xf59e0b,
      layer1SecondaryHex: 0xfef08a,
    },
    echoPrerequisites: {
      requiredFlags: ['saga_miller_lullaby_heard'],
      forbiddenFlags: ['golden_belfry_bell_shattered'],
      requiredPriorNodeIds: ['c2_qf_saga_node_1_tavern_miller_rumor'],
      anyOfNodeIds: [],
      requiredExhibitIds: ['exhibit_tavern_bell_sketch'],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 1,
    },
    worldEchoMutations: {
      setFlags: { saga_sunken_mill_journal_decoded: true },
      clearFlags: [],
      factionStandingDeltas: { c2_qf_faction_wayfarer_cartographer_guild: 5 },
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: ['shortcut_gorge_to_stratum3_sluice'],
      spawnEchoEncounters: ['echo_encounter_glowforest_lost_pack'],
      yieldsExhibitId: 'exhibit_miller_chronometer_cypher',
      rumorBroadcastZh:
        '黄金乡水车坊手札破译成功，直指第四层巨蕈荧光林海中遗落的先代勇者调音怀表。',
      echoResonanceGain: 2,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c2_qf_saga_node_3_appraised_hero_chronometer',
        targetMedium: 'appraised_hero_relic',
        targetLocationZh: '地下第四层巨蕈荧光林海与鉴定台',
        connectionSummaryZh: '手札末尾拓印的发条序列号，正是鉴定勇者遗物调音怀表真伪的唯一密钥。',
        deductionExhibitId: 'exhibit_miller_chronometer_cypher',
      },
    ],
  }),

  // Act 3: Appraised Hero Chronometer Relic (Stratum 4)
  Object.freeze({
    id: 'c2_qf_saga_node_3_appraised_hero_chronometer',
    name: '长歌第三幕：经鉴定的先代勇者调音怀表',
    nameEn: 'Saga Act III: Appraised Otherworld Hero Tuning Chronometer',
    lore:
      '《烬冠黄金回响》群像长歌第三幕记忆石碑。在地下第四层荧光菌根下寻获并经公会鉴定的黄铜双盖音叉怀表，弹开内盖后露出一张沾有汤渍的露营食谱残笺。',
    chapterOrder: 3,
    anchorMedium: 'appraised_hero_relic',
    regionOrStratumId: 'stratum_4_giant_fungal_glowforest',
    actorOrObjectId: 'relic_golden_belfry_pocket_chronometer',
    tags: ['saga_node', 'saga_cinder_golden_echoes', 'act_3', 'stratum_4', 'echo_stele'],
    palette: {
      layer0PrimaryHex: 0x586662,
      layer0SecondaryHex: 0x414d49,
      layer1PrimaryHex: 0x34d399,
      layer1SecondaryHex: 0xa7f3d0,
    },
    echoPrerequisites: {
      requiredFlags: ['saga_sunken_mill_journal_decoded'],
      forbiddenFlags: ['golden_belfry_bell_shattered'],
      requiredPriorNodeIds: ['c2_qf_saga_node_2_labyrinth_mill_journal'],
      anyOfNodeIds: [],
      requiredExhibitIds: ['exhibit_miller_chronometer_cypher'],
      requiredAppraisedRelicIds: ['relic_golden_belfry_pocket_chronometer'],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 3,
    },
    worldEchoMutations: {
      setFlags: { saga_hero_chronometer_awakened: true },
      clearFlags: [],
      factionStandingDeltas: { c2_qf_faction_deepforge_artificer_consortium: 6 },
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: [],
      spawnEchoEncounters: ['echo_encounter_underground_river_hearth'],
      yieldsExhibitId: 'exhibit_chronometer_stew_recipe_slip',
      rumorBroadcastZh:
        '先代勇者调音怀表恢复走时，内盖夹层揭示唯有地下河畔烹煮的曼德拉浓汤能唤醒守钟残响。',
      echoResonanceGain: 2,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c2_qf_saga_node_4_campfire_mandrake_stew_memory',
        targetMedium: 'campfire_dish_memory',
        targetLocationZh: '地下第二层钟乳暗河篝火营地',
        connectionSummaryZh: '依怀表残笺在暗河营地烹制曼德拉奶香炖汤，可触发守钟同伴的味觉追忆。',
        deductionExhibitId: 'exhibit_chronometer_stew_recipe_slip',
      },
    ],
  }),

  // Act 4: Campfire Mandrake Stew Memory (Stratum 2)
  Object.freeze({
    id: 'c2_qf_saga_node_4_campfire_mandrake_stew_memory',
    name: '长歌第四幕：暗河篝火曼德拉浓汤追忆',
    nameEn: 'Saga Act IV: Underground River Campfire Mandrake Stew Memory',
    lore:
      '《烬冠黄金回响》群像长歌第四幕记忆石碑。在地下第二层钟乳暗河畔架锅慢煨曼德拉根与岩羊奶酪浓汤，温热蒸汽与怀表音叉共鸣，拼合出失传的地表古钟三段敲击律。',
    chapterOrder: 4,
    anchorMedium: 'campfire_dish_memory',
    regionOrStratumId: 'stratum_2_stalactite_underground_river',
    actorOrObjectId: 'dish_campfire_mandrake_root_stew',
    tags: ['saga_node', 'saga_cinder_golden_echoes', 'act_4', 'stratum_2', 'echo_stele'],
    palette: {
      layer0PrimaryHex: 0x5c5869,
      layer0SecondaryHex: 0x43404f,
      layer1PrimaryHex: 0x60a5fa,
      layer1SecondaryHex: 0xbae6fd,
    },
    echoPrerequisites: {
      requiredFlags: ['saga_hero_chronometer_awakened'],
      forbiddenFlags: ['golden_belfry_bell_shattered'],
      requiredPriorNodeIds: ['c2_qf_saga_node_3_appraised_hero_chronometer'],
      anyOfNodeIds: [],
      requiredExhibitIds: ['exhibit_chronometer_stew_recipe_slip'],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: ['dish_campfire_mandrake_root_stew'],
      minEchoResonanceScore: 5,
    },
    worldEchoMutations: {
      setFlags: { saga_mandrake_camp_chord_remembered: true },
      clearFlags: [],
      factionStandingDeltas: { c2_qf_faction_emerald_mist_wardens: 6 },
      settlementProsperityDeltas: {},
      unlockLabyrinthShortcuts: ['shortcut_stratum2_belfry_spiral_lift'],
      spawnEchoEncounters: [],
      yieldsExhibitId: 'exhibit_golden_belfry_harmonic_score',
      rumorBroadcastZh:
        '暗河营地的曼德拉浓汤唤醒旧日曲谱，直通地表古钟楼底部的螺旋升降梯随之开启。',
      echoResonanceGain: 2,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c2_qf_saga_node_5_overworld_belfry_resonance',
        targetMedium: 'overworld_event',
        targetLocationZh: '地表峡谷高处古钟楼',
        connectionSummaryZh: '携完整三段共鸣曲谱与调音怀表登临地表古钟楼，即可敲响贯通天地的大钟。',
        deductionExhibitId: 'exhibit_golden_belfry_harmonic_score',
      },
    ],
  }),

  // Act 5: Overworld Belfry Resonance Finale (Surface Overworld)
  Object.freeze({
    id: 'c2_qf_saga_node_5_overworld_belfry_resonance',
    name: '长歌第五幕：地表古钟楼的天地共鸣终章',
    nameEn: 'Saga Act V: Overworld Golden Belfry Resonance Finale',
    lore:
      '《烬冠黄金回响》群像长歌第五幕终章石碑。依循四层地底汇聚的音律敲响峡谷铜钟，钟声顺竖井直抵沉没黄金乡，涤散阴霾并令两岸聚落再度繁荣互通。',
    chapterOrder: 5,
    anchorMedium: 'overworld_event',
    regionOrStratumId: 'surface_overworld',
    actorOrObjectId: 'landmark_gorge_golden_belfry',
    tags: ['saga_node', 'saga_cinder_golden_echoes', 'act_5', 'surface_overworld', 'echo_stele'],
    palette: {
      layer0PrimaryHex: 0x7c7568,
      layer0SecondaryHex: 0x5c564c,
      layer1PrimaryHex: 0xfacc15,
      layer1SecondaryHex: 0xfef9c3,
    },
    echoPrerequisites: {
      requiredFlags: ['saga_mandrake_camp_chord_remembered'],
      forbiddenFlags: ['golden_belfry_bell_shattered'],
      requiredPriorNodeIds: ['c2_qf_saga_node_4_campfire_mandrake_stew_memory'],
      anyOfNodeIds: [],
      requiredExhibitIds: ['exhibit_golden_belfry_harmonic_score'],
      requiredAppraisedRelicIds: [],
      requiredDishTastedIds: [],
      minEchoResonanceScore: 7,
    },
    worldEchoMutations: {
      setFlags: {
        saga_cinder_golden_echoes_completed: true,
        golden_belfry_resonance_restored: true,
      },
      clearFlags: ['belfry_silence_omen'],
      factionStandingDeltas: {
        c2_qf_faction_wayfarer_cartographer_guild: 12,
        c2_qf_faction_emerald_mist_wardens: 8,
        c2_qf_faction_deepforge_artificer_consortium: 6,
      },
      settlementProsperityDeltas: {
        anchor_mill_gorge: 1,
        settlement_goldensheaf_windmill: 1,
      },
      unlockLabyrinthShortcuts: ['shortcut_overworld_belfry_golden_express'],
      spawnEchoEncounters: ['echo_encounter_golden_belfry_chronicler'],
      yieldsExhibitId: 'exhibit_cinder_golden_belfry_charter',
      rumorBroadcastZh:
        '沉寂百年的黄金古钟再度鸣响清越钟声，地表峡谷与地下黄金乡的升降商道正式重开！',
      echoResonanceGain: 3,
    },
    clueCrossReferences: [
      {
        targetNodeId: 'c2_qf_saga_node_1_tavern_miller_rumor',
        targetMedium: 'settlement_npc_dialogue',
        targetLocationZh: '碎石水车峡谷驿酒馆',
        connectionSummaryZh: '老磨坊主听闻钟声热泪盈眶，酒馆夜曲自此改唱新编的《金钟重鸣颂》。',
        deductionExhibitId: 'exhibit_cinder_golden_belfry_charter',
      },
    ],
  }),
]);

export const SAGA_NODE_ENTRIES = Object.freeze(
  RAW_SAGA_NODE_SPECS.map((spec) =>
    createGroundedPropDescriptor({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      baseClass: 'InterconnectedSagaThreadNodeBase',
      tags: spec.tags,
      blueprintKey: 'saga_echo_stele',
      declaredPrimitives: 15,
      declaredVertices: 436,
      declaredDrawCalls: 2,
      palette: spec.palette,
      createInstance() {
        return new InterconnectedSagaThreadNodeBase({
          id: spec.id,
          name: spec.name,
          nameEn: spec.nameEn,
          lore: spec.lore,
          icon: `icon_${spec.id}`,
          tags: [...spec.tags],
          sagaArcId: SAGA_ARC_ID_CINDER_GOLDEN_ECHOES,
          chapterOrder: spec.chapterOrder,
          anchorMedium: spec.anchorMedium,
          regionOrStratumId: spec.regionOrStratumId,
          actorOrObjectId: spec.actorOrObjectId,
          echoPrerequisites: spec.echoPrerequisites,
          worldEchoMutations: spec.worldEchoMutations,
          clueCrossReferences: spec.clueCrossReferences,
        });
      },
    })
  )
);

export { createGroundedPropDescriptor };
