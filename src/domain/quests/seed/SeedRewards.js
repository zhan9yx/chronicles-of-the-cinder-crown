import { createDefaultRewardCatalog, RewardCatalog } from '../../../core/RewardCatalog.js';

// Flavor is independent of mechanical descriptions, rarity fallback and grant IDs.
const flavor={
  rew_afx_t2_shallow_stride:'“湿泥里只留下两道浅浅的水波。岸边的渔童发誓，你踏过去时连水底的蝌蚪都没惊动。”',
  rew_afx_t3_companion_ward_echo:'“成对铸造的黄铜搭扣。即便相隔数里，只要一方遇险，另一枚也会在衣领间轻轻震响。”',
  rew_app_t4_double_lined_travel_cloak:'“翻过来穿，肩头那只银线飞燕就会从严冬的枯枝跃入初春的暖风里。”',
  rew_lif_t2_drought_heirloom_seedling:'“干裂成八瓣的焦土中央，只有这株倔强的嫩芽仍死死攥着最后半滴露水。”',
  rew_lif_t4_freeport_luthier_cedar_lute:'“琴箱深处滑进了一粒灰帆港的海砂。每曲终了，总像有位藏在雪松木里的听众轻声击节。”',
  rew_lif_t4_old_tailor_brass_shears:'“黄铜指环内侧缠了三层软布。最里头那一截，是老裁缝当学徒第一天剪坏的格子衬衫。”',
  rew_rel_t2_ridge_crab_carapace_buckler:'“盾牌背面留着一条浅浅的潮汐水印。每逢满月涨潮，总有几只小岩蟹爬上来试图认亲。”',
  rew_rel_t4_deepwell_lantern_compass:'“即便在深井最幽暗的底层，这枚灯芯也会倔强地朝上弯曲——老探险家说，那是地表海风在呼唤你。”',
  rew_skl_t3_orchard_dual_grafting:'“同一根果枝左侧结满蜜梨，右侧长出酸果。果园里的两派松鼠至今没能签下停火协议。”',
  rew_skl_t4_frostgate_breaker_stance:'“霜门外漫天雪地里留着两排巨靴脚印。最末尾那双印坑里，居然顽强钻出两株雪绒花。”',
  rew_skl_t4_layered_cloak_tailoring:'“裁缝纸样背面歪歪扭扭添了句忠告：别忘了给斗篷内衬缝个足够装下热烤栗子的暗袋。”',
  rew_ttl_t2_mill_accord_mediator:'“上游磨坊送来麦粉，下游养蜂人捎来新蜜——两边都在等你在营火边主持第一场和解宴。”',
  rew_ttl_t3_hundred_feast_chef:'“庆功宴散尽后厨房门前依然排着长队，所有人都端着空碗，想尝尝大厨偷偷留给自己的那一口。”',
  rew_ttl_t4_deepwell_pathfinder:'“无论踏入哪座前哨营地，总有老兵默默把离篝火最暖和的那只靴架空出来留给你。”',
  rew_wpn_t0_militia_billhook:'“红布护手上绣着一排歪歪扭扭的小麦穗。仔细数一数，正好是那座边境村落的户数。”',
  rew_wpn_t2_marsh_reed_glaive:'“湿地起雾的夜晚，清冷月影总会在刃口多停留片刻，仿佛在等最后一只白鹭安然归巢。”',
  rew_wpn_t3_saltflat_glassray_spear:'“阳光穿过晶莹枪尖，石墙上便游出一群透明光鱼——营地里的橘猫已经对着墙扑了一整个下午。”',
  rew_wpn_t4_cinder_bell_halberd:'“钟鸣余韵散尽许久，握柄掌心仍留着一丝温热，如同严冬里刚捧过一碗炉边炖汤。”',
  rew_ttl_t1_harbor_seasoned_captain:'“灰帆港的码头孩子常拿你打赌：听见缆绳绷响时，你会先抬头看云，还是先一步伸手接缆。”',
  rew_afx_t4_saltwind_surface_shift:'“靴跟轻抬，身后水面便瞬间凝出一圈薄脆盐花——追得太紧的对手总免不了滑个四脚朝天。”',
  rew_lif_t3_white_eared_reedhorn_fawn:'“两只雪白尖耳从草丛里悄悄探出头。别试着追它，只要你停下脚步，它会自己来霸占你的毛毯。”',
  rew_app_t2_whitebirch_dyed_shawl:'“织物夹层里细密缝进了白桦茸毛。哪怕冒雨穿过整片峡谷，抖落水珠后肩头依然干爽温暖。”',
  rew_skl_t1_river_channel_masonry:'“矮人导师说，真正懂水脉的石匠，得先学会蹲在石头旁听一整个下午的暗流回声。”',
  rew_rel_t3_ember_surface_signet:'“戒面始终带着炭火般的微温。压上封蜡的那一秒，指尖仿佛能听见十二道石凿齐声应和。”',
  rew_skl_t2_dry_cure_caravan_provisions:'“商队护卫总爱把最后一片风干肉藏在帽檐下——据说能让人多走五里山路，纯粹是馋得不肯停脚。”',
  rew_lif_t0_stone_hearth_sourdough:'“掰开金黄脆壳，浓郁麦香里竟然透出一缕熟梨清甜。别一口气吃光，留一角给明早的酵种。”',
  rew_rel_t1_ferryman_oilskin_boots:'“左靴垫下压着半张船票，右靴里是另一半。渡口船长至今坚持这两只靴子得按两位乘客收费。”',
};
const stock=createDefaultRewardCatalog();
const base=stock.get('rew_ttl_t1_harbor_seasoned_captain');
const titles=[
  ['half_watch','星海守灯人','“灯芯被刻意剪短，只够撑过半次退潮。熄灭之后，海底那条星路依然会一路亮着送你归港。”','Keeper of Borrowed Stars'],
  ['spring_watcher','白鹿的约定者','“浅滩新泥里多了一对冒险者靴印。那头白耳小鹿试了四五回，总算把四只蹄子都踩了进去。”','Companion at the Ford'],
  ['stone_witness','第十三声合唱者','“石匠学徒们在门楣末尾为你留了一处空槽。从此每次推开石坊大门，都有你的和声跟着响起。”','The Thirteenth Pair of Hands'],
];
export const seedRewardCatalog=new RewardCatalog([
  ...stock.listAll().map(r=>flavor[r.rewardId]?{...r,flavorZh:flavor[r.rewardId]}:r),
  ...titles.map(([key,nameZh,flavorZh,nameEn])=>({
    ...base,rewardId:'rew_ttl_t1_'+key,nameZh,descriptionZh:flavorZh,flavorZh,nameEn,descriptionEn:nameEn,
    nameKey:'reward.'+key+'.name',descriptionKey:'reward.'+key+'.description',
    familyId:'fam_ttl_'+key,gameplayEffectId:'eff_ttl_'+key,titleSpec:{socialTags:[key]},
  })),
]);
