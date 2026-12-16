import { computeRewardClaimKey, createEncounterId, isValidIdentityId } from '../../../core/IdentityIds.js';
import { createDefaultRewardCatalog, RewardCatalog } from '../../../core/RewardCatalog.js';

// Flavor is independent of mechanical descriptions, rarity fallback and grant IDs.
const flavor={
  rew_afx_t2_shallow_stride:'“湿泥里只留下两道浅浅的水波。岸边的渔童发誓，你踏过去时连水底的蝌蚪都没惊动。”',
  rew_afx_t3_companion_ward_echo:'“成对铸造的黄铜搭扣。即便相隔数里，只要一方遇险，另一枚也会在衣领间轻轻震响。”',
  rew_app_t4_double_lined_travel_cloak:'“翻过来穿，肩头那只银线飞燕就会从严冬的枯枝跃入初春的暖风里。”',
  rew_lif_t2_drought_heirloom_seedling:'“根须外缠着一小片湿布。交给你的人把水壶也倒空了。”',
  rew_lif_t4_freeport_luthier_cedar_lute:'“琴箱深处滑进了一粒灰帆港的海砂。每曲终了，总像有位藏在雪松木里的听众轻声击节。”',
  rew_lif_t4_old_tailor_brass_shears:'“黄铜指环内侧缠了三层软布。最里头那一截，是老裁缝当学徒第一天剪坏的格子衬衫。”',
  rew_rel_t2_ridge_crab_carapace_buckler:'“潮水退到最低时，甲面才显出一条旧裂缝。里面嵌着沉船的铜钉。”',
  rew_rel_t4_deepwell_lantern_compass:'“即便在深井最幽暗的底层，这枚灯芯也会倔强地朝上弯曲——老探险家说，那是地表海风在呼唤你。”',
  rew_skl_t3_orchard_dual_grafting:'“枝条左右各留一个接口。老园丁在纸边写着，头一年，两边的花都得舍得剪。”',
  rew_skl_t4_frostgate_breaker_stance:'“霜门外漫天雪地里留着两排巨靴脚印。最末尾那双印坑里，居然顽强钻出两株雪绒花。”',
  rew_skl_t4_layered_cloak_tailoring:'“裁缝纸样背面歪歪扭扭添了句忠告：别忘了给斗篷内衬缝个足够装下热烤栗子的暗袋。”',
  rew_ttl_t2_mill_accord_mediator:'“上游磨坊送来麦粉，下游养蜂人捎来新蜜——两边都在等你在营火边主持第一场和解宴。”',
  rew_ttl_t3_hundred_feast_chef:'“庆功宴散尽后厨房门前依然排着长队，所有人都端着空碗，想尝尝大厨偷偷留给自己的那一口。”',
  rew_ttl_t4_deepwell_pathfinder:'“无论踏入哪座前哨营地，总有老兵默默把离篝火最暖和的那只靴架空出来留给你。”',
  rew_wpn_t0_militia_billhook:'“红布护手上绣着一排歪歪扭扭的小麦穗。仔细数一数，正好是那座边境村落的户数。”',
  rew_wpn_t2_marsh_reed_glaive:'“湿地起雾的夜晚，清冷月影总会在刃口多停留片刻，仿佛在等最后一只白鹭安然归巢。”',
  rew_wpn_t3_saltflat_glassray_spear:'“隔着半透明的晶层，可以看见盐湖干涸前沉在水底的细砂。”',
  rew_wpn_t4_cinder_bell_halberd:'“钟鸣余韵散尽许久，握柄掌心仍留着一丝温热，如同严冬里刚捧过一碗炉边炖汤。”',
  rew_ttl_t1_harbor_seasoned_captain:'“灰帆港的码头孩子常拿你打赌：听见缆绳绷响时，你会先抬头看云，还是先一步伸手接缆。”',
  rew_afx_t4_saltwind_surface_shift:'“脚下的水凝成一层薄盐。图上没有的浅滩，在月光下连成一线。”',
  rew_lif_t3_white_eared_reedhorn_fawn:'“左耳缺了一角。天一转冷，它便循着一条早已干涸的河床往北走。”',
  rew_app_t2_whitebirch_dyed_shawl:'“织物夹层里细密缝进了白桦茸毛。哪怕冒雨穿过整片峡谷，抖落水珠后肩头依然干爽温暖。”',
  rew_skl_t1_river_channel_masonry:'“矮人导师说，真正懂水脉的石匠，得先学会蹲在石头旁听一整个下午的暗流回声。”',
  rew_rel_t3_ember_surface_signet:'“戒面比手指暖。盖在蜡上，细小的刻字才看得清。”',
  rew_skl_t2_dry_cure_caravan_provisions:'“折痕最深的一页，记着没有火也能过冬的七种吃法。”',
  rew_lif_t0_stone_hearth_sourdough:'“面包一侧有道深印。两个陌生人分一条口粮时，不必再为大小争执。”',
  rew_rel_t1_ferryman_oilskin_boots:'“靴筒里缝了个窄袋，恰好能藏下一张对折的通行证。”',
};
const stock=createDefaultRewardCatalog();
const base=stock.get('rew_ttl_t1_harbor_seasoned_captain');
const titles=[
  ['half_watch','外礁守灯人','“半截灯芯。一旦烧到指节，就该换人了。”','Keeper of the Reef'],
  ['spring_watcher','守泉人','“旱年第一场雨落下时，农庄和林地各派一人来报水位。”','Spring Warden'],
  ['stone_witness','石坊见证人','“十二枚名印下面还有一行小字，记着你来石坊的那一天。”','Witness of the Quarry'],
  ['gorge_hunter','南沟猎手','“牧场的门柱上钉着一块裂开的下颚骨。再没人把靴子摆在门前招领。”','Hunter of the Ravine'],
  ['court_witness','御前证人','“庭审卷宗的最后一页，只有你的名字没有被墨水涂掉。”','Crown Witness'],
  ['north_pass','北隘守夜人','“点名册上挤着第七个名字。墨迹被雪洇开，已看不清是谁添的。”','North Pass Watch'],
];
export const seedRewardCatalog=new RewardCatalog([
  ...stock.listAll().map(r=>flavor[r.rewardId]?{...r,flavorZh:flavor[r.rewardId]}:r),
  ...titles.map(([key,nameZh,flavorZh,nameEn])=>({
    ...base,rewardId:'rew_ttl_t1_'+key,nameZh,descriptionZh:flavorZh,flavorZh,nameEn,descriptionEn:nameEn,
    nameKey:'reward.'+key+'.name',descriptionKey:'reward.'+key+'.description',
    familyId:'fam_ttl_'+key,gameplayEffectId:'eff_ttl_'+key,titleSpec:{socialTags:[key]},
  })),
]);

const isId=value=>typeof value==='string' && value.length>0 && value.trim()===value;

/** Read-only lookup of a canonical reward definition on the seed (or injected) catalog. */
export function resolveSeedReward(rewardId,catalog=seedRewardCatalog) {
  if (!isId(rewardId) || typeof catalog?.get!=='function') return null;
  return catalog.get(rewardId) ?? null;
}

/**
 * Derives the deterministic RewardGrantService-compatible claimKey for a reward slot,
 * matching ensureCanonicalEncounterId + computeRewardClaimKey semantics.
 */
export function seedRewardClaimKey({worldId,opportunityId,stageId='final',rewardSlotId,rewardId,scope='passport',beneficiaryId}) {
  const canonicalOpp=isValidIdentityId(opportunityId,'encounter')
    ? opportunityId
    : createEncounterId({deterministicSeed:'quest_or_encounter:'+(isId(opportunityId)?opportunityId:'frontier_encounter')});
  const normScope=scope==='world' || scope==='world_unique'
    ? 'world'
    : scope==='shared_world' ? 'shared_world' : 'passport';
  const slot=isId(rewardSlotId)?rewardSlotId:rewardId;
  return computeRewardClaimKey({
    worldId,opportunityId:canonicalOpp,stageId,rewardSlotId:slot,scope:normScope,beneficiaryId,
  });
}
