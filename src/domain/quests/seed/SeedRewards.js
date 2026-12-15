import { createDefaultRewardCatalog, RewardCatalog } from '../../../core/RewardCatalog.js';

// Flavor is independent of mechanical descriptions, rarity fallback and grant IDs.
const flavor={
  rew_afx_t2_shallow_stride:'泥里留下两个浅浅的月牙。岸上的小孩说，你走过去时连蝌蚪都没惊动。',
  rew_afx_t3_companion_ward_echo:'两枚小铜扣，分开戴也会一块儿响。耳朵贴近了，还听得见另一边有人喘气。',
  rew_app_t4_double_lined_travel_cloak:'翻过来穿，肩头那只燕子就从冬天的枝上飞进了春天。',
  rew_lif_t2_drought_heirloom_seedling:'土块裂成了八瓣，只有当中的那根细芽还攥着一滴水。',
  rew_lif_t4_freeport_luthier_cedar_lute:'琴肚里落了粒海砂。每曲奏罢，总有一位藏在雪松里的听众轻轻鼓掌。',
  rew_lif_t4_old_tailor_brass_shears:'铜环内侧缠了三层软布。最里面那一层，还是老裁缝拜师那天穿的花衬衫。',
  rew_rel_t2_ridge_crab_carapace_buckler:'背面有条浅浅的水线。每逢涨潮，就有几只小螃蟹爬上来认亲。',
  rew_rel_t4_deepwell_lantern_compass:'在最深的井底，灯芯偶尔会朝上弯。老矿工说，那是头顶的风在找你。',
  rew_skl_t3_orchard_dual_grafting:'一根树枝，左边结甜梨，右边结酸梨。两边的松鼠至今还没达成和解。',
  rew_skl_t4_frostgate_breaker_stance:'霜关的雪地上留着两排大脚印。最末一双里，有人种了两株雪绒花。',
  rew_skl_t4_layered_cloak_tailoring:'纸样的背面写着一句叮嘱，记得给内衬缝个能装下热栗子的口袋。',
  rew_ttl_t2_mill_accord_mediator:'上游送了袋面粉，下游捎了罐蜂蜜。两头都在等你开口请他们来吃饼。',
  rew_ttl_t3_hundred_feast_chef:'宴席散尽，厨房门口排起了长队。有人端着空碗，想尝尝你留给自己那一口。',
  rew_ttl_t4_deepwell_pathfinder:'每到一处新营地，总有人默默把最靠火堆的那只靴架腾出来。',
  rew_wpn_t0_militia_billhook:'红布条上绣着一排歪歪扭扭的小麦穗。数一数，正好是村里的人家数。',
  rew_wpn_t2_marsh_reed_glaive:'芦苇荡起雾时，月影会在这儿多停一阵，等最后一只白鹭收起翅膀。',
  rew_wpn_t3_saltflat_glassray_spear:'阳光穿过去，墙上便游起了一群透明的小鱼。猫已经在那儿守了半天。',
  rew_wpn_t4_cinder_bell_halberd:'钟声散去许久，袖口仍有暖意，像刚捧过一碗炉边的热汤。',
  rew_ttl_t1_harbor_seasoned_captain:'码头的孩子拿你打赌。赌你听见缆绳响，会先看天，还是先伸手接绳。',
  rew_afx_t4_saltwind_surface_shift:'鞋跟一抬，身后的水面就结出薄薄一层白花。跟得太紧的人总要坐一回凉板凳。',
  rew_lif_t3_white_eared_reedhorn_fawn:'两只耳朵从苇子里冒出来，白得像晾在河边的新袜子。你走一步，它也走一步。',
  rew_app_t2_whitebirch_dyed_shawl:'披肩里缝着一撮桦树绒。雨淋透了，抖一抖，还是干的。',
  rew_skl_t1_river_channel_masonry:'学徒先给水砌一截上坡路。师傅说，肯蹲下来等它往回流，才算学会看地势。',
  rew_rel_t3_ember_surface_signet:'印面一直温着。拿它在冷蜡上按一会儿，手指尖能觉出细小的心跳。',
  rew_skl_t2_dry_cure_caravan_provisions:'车夫们把最后一片藏在帽檐里。据说能多走两里路，主要是馋得舍不得歇脚。',
  rew_lif_t0_stone_hearth_sourdough:'掰开脆壳，酸香里透着一股熟梨味。别急着吃完，留一角给明天的面团。',
  rew_rel_t1_ferryman_oilskin_boots:'左靴里压着半张渡票，右靴里是另外半张。船家坚持说这算两位客人。',
};
const stock=createDefaultRewardCatalog();
const base=stock.get('rew_ttl_t1_harbor_seasoned_captain');
const titles=[
  ['half_watch','借星掌灯人','灯芯剪得短短的，只够烧半更。掐灭以后，海底那一盏还会陪你走到家。','Keeper of Borrowed Stars'],
  ['spring_watcher','白鹿的渡伴','浅滩边多了一对靴印。小鹿试了几回，总算把四只蹄子都踩了进去。','Companion at the Ford'],
  ['stone_witness','第十三双手','石匠们把你那份掌印留空了。谁要开门，都得先把手按在那儿。','The Thirteenth Pair of Hands'],
];
export const seedRewardCatalog=new RewardCatalog([
  ...stock.listAll().map(r=>flavor[r.rewardId]?{...r,flavorZh:flavor[r.rewardId]}:r),
  ...titles.map(([key,nameZh,flavorZh,nameEn])=>({
    ...base,rewardId:'rew_ttl_t1_'+key,nameZh,descriptionZh:flavorZh,flavorZh,nameEn,descriptionEn:nameEn,
    nameKey:'reward.'+key+'.name',descriptionKey:'reward.'+key+'.description',
    familyId:'fam_ttl_'+key,gameplayEffectId:'eff_ttl_'+key,titleSpec:{socialTags:[key]},
  })),
]);
