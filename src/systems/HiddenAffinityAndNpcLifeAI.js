/**
 * HiddenAffinityAndNpcLifeAI.js
 * V19 Chronicles of the Cinder Crown — Pure Black-Box Hidden Affinity Engine,
 * Neighborhood Word-of-Mouth Ripple & Twenty-Four Hour (Twelve-Shichen)
 * Specialized-Building + Weather-Adaptive NPC Daily Life Routine AI Director.
 *
 * Design Mandates:
 *   1. Strictly Zero Numerical Affinity Exposure:
 *      All internal relationship vectors (warmth, trust, respect, indebtedness, grudge)
 *      and recent concrete memory records are isolated inside a private WeakMap closure vault.
 *      No UI-facing return object ever exposes numeric scores, percentages, progress ratios,
 *      tier numbers, or "+X" notifications. Persistence uses an opaque obfuscated binary-packed
 *      snapshot (`serializeOpaqueBondSnapshot` / `restoreOpaqueBondSnapshot`).
 *   2. Organic Human Demeanor, Neighborhood Word-of-Mouth & Emergent Doorstep Warmth:
 *      Outputs only lifelike body language, conversational greetings with natural callbacks
 *      to concrete memories (direct deeds + heard-from-neighbor street word-of-mouth),
 *      merchant quiet round-downs (3%~16% internal coin rounding), under-the-counter rare stock
 *      whispers, short-coin tab credit, dawn doorstep baskets of warm eggs or fresh bouquets
 *      left outside the player's leased home, bandit ambush tip-offs, and shop-hireling aid.
 *   3. Authentic Multi-Occupation Persona, 12 Specialized Civic/Commercial Building Visits
 *      & Twelve-Shichen + Weather-Adaptive Routine State Machine:
 *      Covers civic, specialized-building, roadside, harbor, rustic-village, and subterranean
 *      occupations with fixed home bed anchors, dawn/daytime/dusk specialized-building stops,
 *      rain-shelter eaves anchors, kinship/neighbor links, <3.2m face-to-face street micro-chats
 *      (6~10s, <=14 Chinese chars, organically spreading street word-of-mouth), sudden rain/snow
 *      head-shielding shelter jogs (`holding_head_shelter_jog`), evening shutter-closing &
 *      banquet/auction/tavern/hearth gatherings, and night curfew bed rest (`sleeping_in_bed`).
 */

import { createResidentProfessions } from '../domain/professions/ResidentProfessions.js';

const _ENGINE_PRIVATE_VAULT = new WeakMap();
const _DANGEROUS_ID_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const _PROFESSION_READ_ONLY_SIDE_EFFECTS = Object.freeze({
  ordersCreated: false,
  assetsGranted: false,
  quotesIssued: false,
  hostilityChanged: false,
  passportWritten: false
});

function _isExactId(value) {
  return (
    typeof value === 'string' &&
    value.length > 0 &&
    value.length <= 256 &&
    value.trim() === value &&
    !_DANGEROUS_ID_KEYS.has(value)
  );
}

const _OPAQUE_SNAPSHOT_MAGIC = 'CCB19';
const _OPAQUE_XOR_MASK = Uint8Array.from([
  0x5a, 0xa7, 0x3c, 0x91, 0xe4, 0x2b, 0x6d, 0xf8,
  0x19, 0xc3, 0x74, 0x8e, 0x45, 0xd2, 0x0f, 0xb6
]);

// ============================================================================
// 1. Deterministic Seeded RNG & Internal Math Helpers
// ============================================================================

export function hashLifeAiSeed(seedInput) {
  const str = String(seedInput ?? 'CINDER-V19-LIFE-AI');
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

export function createLifeAiSeededRng(seedInput) {
  let state = hashLifeAiSeed(seedInput) || 0x9e3779b9;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function _clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}

function _distXZ(a, b) {
  if (!a || !b) return Infinity;
  const dx = (Number(a.x) || 0) - (Number(b.x) || 0);
  const dz = (Number(a.z) || 0) - (Number(b.z) || 0);
  return Math.hypot(dx, dz);
}

function _clonePos(pos, fallbackY = 0) {
  return {
    x: Number(pos?.x) || 0,
    y: Number.isFinite(Number(pos?.y)) ? Number(pos.y) : fallbackY,
    z: Number(pos?.z) || 0,
    anchorType: String(pos?.anchorType || 'generic'),
    labelZh: String(pos?.labelZh || '街巷锚点'),
    ...(pos?.buildingId ? { buildingId: String(pos.buildingId) } : null),
    ...(pos?.buildingClassName ? { buildingClassName: String(pos.buildingClassName) } : null),
    ...(pos?.buildingNameZh ? { buildingNameZh: String(pos.buildingNameZh) } : null)
  };
}

function _computeCrc32Hex(str) {
  let crc = 0xffffffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) & 0xff;
    for (let b = 0; b < 8; b++) {
      const mask = -(crc & 1);
      crc = (crc >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}

function _bytesToBase64Url(bytes) {
  const binParts = [];
  for (let i = 0; i < bytes.length; i++) {
    binParts.push(String.fromCharCode(bytes[i]));
  }
  const raw = binParts.join('');
  const b64 = typeof Buffer !== 'undefined'
    ? Buffer.from(bytes).toString('base64')
    : btoa(raw);
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function _base64UrlToBytes(b64Url) {
  const padded = String(b64Url)
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(String(b64Url).length / 4) * 4, '=');
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(padded, 'base64'));
  }
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i) & 0xff;
  }
  return out;
}

// ============================================================================
// 2. Canonical Concrete Memory Tags & Private Weight Matrix
//    (Public catalog intentionally omits all numeric weights)
// ============================================================================

export const CONCRETE_INTERACTION_MEMORY_CATALOG = Object.freeze({
  helped_fix_roof: Object.freeze({
    id: 'helped_fix_roof',
    category: 'neighborly_aid',
    echoClauseZh: '上回你挽袖子帮我家补好屋顶漏瓦的事，我一直记在心里',
    rainEchoClauseZh: '多亏上回你搭手补牢了东屋那垄瓦，这阵急雨屋里半点没漏'
  }),
  helped_elder_patch_leaky_thatch_roof: Object.freeze({
    id: 'helped_elder_patch_leaky_thatch_roof',
    category: 'neighborly_aid',
    echoClauseZh: '你二话不说爬上木梯帮街尾老人补好漏风茅草屋顶，街坊看在眼里都竖大拇指',
    rainEchoClauseZh: '多亏你前些日子帮街尾老人修牢了茅屋草顶，这阵暴雨老人家屋里干爽得很'
  }),
  patronized_neighborhood_tavern_regularly: Object.freeze({
    id: 'patronized_neighborhood_tavern_regularly',
    category: 'commerce_trust',
    echoClauseZh: '你常来咱们街口酒馆照顾生意，跟跑堂伙计和老街坊都处得像自家人'
  }),
  gifted_rare_flower_seeds_to_florist: Object.freeze({
    id: 'gifted_rare_flower_seeds_to_florist',
    category: 'warm_gesture',
    echoClauseZh: '你专程替花艺铺捎来难得一见的珍稀花种，如今门前花桶开得满巷飘香'
  }),
  commissioned_luthier_strings_generously: Object.freeze({
    id: 'commissioned_luthier_strings_generously',
    category: 'commerce_trust',
    echoClauseZh: '你在珍奇乐器坊试琴订弦爽快公道，还耐心听学徒调完了整首新曲'
  }),
  donated_feed_to_pet_emporium: Object.freeze({
    id: 'donated_feed_to_pet_emporium',
    category: 'warm_gesture',
    echoClauseZh: '你给萌宠铺捎来上好谷物肉干喂小狗，满屋小家伙见着你都欢快摇尾巴'
  }),
  assisted_guard_prison_escort: Object.freeze({
    id: 'assisted_guard_prison_escort',
    category: 'heroic_respect',
    echoClauseZh: '上回扒手在集市趁乱摸钱袋，亏得你顺手拦了一把帮巡卫押送进铁栅牢狱'
  }),
  heard_neighbor_praise_roof_repair: Object.freeze({
    id: 'heard_neighbor_praise_roof_repair',
    category: 'word_of_mouth_warmth',
    echoClauseZh: '听街坊提起你主动爬梯子帮老人家修好了漏雨屋顶，大伙都夸你是个热心肠',
    rainEchoClauseZh: '今儿下雨大伙还在念叨，幸亏前阵子你帮巷尾老人补好了漏雨屋顶'
  }),
  heard_neighbor_praise_florist_seeds: Object.freeze({
    id: 'heard_neighbor_praise_florist_seeds',
    category: 'word_of_mouth_warmth',
    echoClauseZh: '听花铺掌柜夸你捎去了稀罕花种，连咱们巷子里清早都跟着飘花香'
  }),
  heard_neighbor_praise_tavern_patronage: Object.freeze({
    id: 'heard_neighbor_praise_tavern_patronage',
    category: 'word_of_mouth_warmth',
    echoClauseZh: '常听酒馆掌柜和熟客念叨你为人豪爽厚道，在咱们这条街口碑极好'
  }),
  heard_neighbor_praise_good_deed: Object.freeze({
    id: 'heard_neighbor_praise_good_deed',
    category: 'word_of_mouth_warmth',
    echoClauseZh: '街坊们闲聊时常提起你在巷里帮衬邻里的厚道事，听着就让人亲近'
  }),
  heard_neighbor_warn_bad_conduct: Object.freeze({
    id: 'heard_neighbor_warn_bad_conduct',
    category: 'word_of_mouth_caution',
    echoClauseZh: '听街坊私下议论你在镇上做出的荒唐事，大伙心里都留着几分防备'
  }),
  fair_frequent_customer: Object.freeze({
    id: 'fair_frequent_customer',
    category: 'commerce_trust',
    echoClauseZh: '你常来铺里照顾生意，做事又公道爽快'
  }),
  paid_rent_early: Object.freeze({
    id: 'paid_rent_early',
    category: 'commerce_trust',
    echoClauseZh: '每回租子你都早早备齐送来，比自家亲戚还让人省心'
  }),
  gifted_warm_soup_in_rain: Object.freeze({
    id: 'gifted_warm_soup_in_rain',
    category: 'warm_gesture',
    echoClauseZh: '那回风雨天你端来的那碗热汤，喝下去浑身寒气都散了'
  }),
  returned_lost_heirloom: Object.freeze({
    id: 'returned_lost_heirloom',
    category: 'deep_gratitude',
    echoClauseZh: '那件差点丢在荒道上的家传旧物，亏得你原封不动送回来'
  }),
  protected_caravan_from_bandits: Object.freeze({
    id: 'protected_caravan_from_bandits',
    category: 'heroic_respect',
    echoClauseZh: '官道上那伙劫匪亮刀子的时候，要不是你挡在前头，这一车货早没了'
  }),
  shared_campfire_stew: Object.freeze({
    id: 'shared_campfire_stew',
    category: 'warm_gesture',
    echoClauseZh: '前几晚在火堆旁分我那勺热炖肉，滋味真是地道'
  }),
  helped_carry_heavy_nets: Object.freeze({
    id: 'helped_carry_heavy_nets',
    category: 'neighborly_aid',
    echoClauseZh: '前儿涨潮风急，亏得你搭手把那几挂湿透的大渔网拖上岸'
  }),
  bought_out_rainy_day_stall: Object.freeze({
    id: 'bought_out_rainy_day_stall',
    category: 'commerce_trust',
    echoClauseZh: '上回阴雨天街上没人，你把摊上剩下的货全包圆了让我早早回家烤火'
  }),
  rescued_stray_child_in_fog: Object.freeze({
    id: 'rescued_stray_child_in_fog',
    category: 'deep_gratitude',
    echoClauseZh: '浓雾天你把迷路的娃儿平平安安领回巷口，这份恩情街坊们都念着'
  }),
  cured_livestock_blight: Object.freeze({
    id: 'cured_livestock_blight',
    category: 'deep_gratitude',
    echoClauseZh: '栏里那头老驮驴犯病不吃草，全靠你寻来的药方救活了'
  }),
  settled_tab_with_extra_tip: Object.freeze({
    id: 'settled_tab_with_extra_tip',
    category: 'commerce_trust',
    echoClauseZh: '你赊账从不拖欠，结清时还多添了茶钱，是个重信义的人'
  }),
  sponsored_lantern_hearth: Object.freeze({
    id: 'sponsored_lantern_hearth',
    category: 'warm_gesture',
    echoClauseZh: '入夜巷口那盏防风新油灯是你出钱添置的，大伙走夜路心里踏实多了'
  }),
  listened_patiently_to_troubles: Object.freeze({
    id: 'listened_patiently_to_troubles',
    category: 'warm_gesture',
    echoClauseZh: '上回在酒馆听我唠叨半宿家务难处也没嫌烦，心里头敞亮多了'
  }),
  defended_shop_from_ruffians: Object.freeze({
    id: 'defended_shop_from_ruffians',
    category: 'heroic_respect',
    echoClauseZh: '那几个醉汉砸摊子时你一言不发替我镇住场面，街坊谁不服气'
  }),
  shared_subterranean_safe_fire: Object.freeze({
    id: 'shared_subterranean_safe_fire',
    category: 'neighborly_aid',
    echoClauseZh: '在地下湿冷石窟里你拨出半堆柴火和热汤分给我们歇脚'
  }),
  gifted_homegrown_produce: Object.freeze({
    id: 'gifted_homegrown_produce',
    category: 'warm_gesture',
    echoClauseZh: '你送来的那筐新摘蔬果水灵得很，家里人吃了好几顿'
  }),
  worked_fairly_with_hirelings: Object.freeze({
    id: 'worked_fairly_with_hirelings',
    category: 'commerce_trust',
    echoClauseZh: '去你铺子里帮工的街坊回来都夸你厚道，从不克扣工食'
  }),
  polite_daily_chat: Object.freeze({
    id: 'polite_daily_chat',
    category: 'everyday_courtesy',
    echoClauseZh: '平日街上碰面你总客客气气打招呼'
  }),
  caught_trespassing_at_night: Object.freeze({
    id: 'caught_trespassing_at_night',
    category: 'offense_grudge',
    echoClauseZh: '深更半夜不敲门就摸进人家屋里的事，我可还没忘干净'
  }),
  haggled_insultingly: Object.freeze({
    id: 'haggled_insultingly',
    category: 'offense_friction',
    echoClauseZh: '上回你把小本生意的货价压得连本钱都不够，话还说得难听'
  }),
  trampled_crop_furrows: Object.freeze({
    id: 'trampled_crop_furrows',
    category: 'offense_friction',
    echoClauseZh: '我辛辛苦苦翻好的菜垄被你一脚踩塌半截，换谁看着不心疼'
  }),
  defaulted_on_tab_credit: Object.freeze({
    id: 'defaulted_on_tab_credit',
    category: 'offense_grudge',
    echoClauseZh: '先前好心让你赊账应急，你倒好，拖着旧账装糊涂'
  }),
  drew_weapon_in_tavern: Object.freeze({
    id: 'drew_weapon_in_tavern',
    category: 'offense_grudge',
    echoClauseZh: '平白无故在街坊歇脚的地方拔刀亮家伙，吓得大伙心惊肉跳'
  }),
  caught_picking_shop_lock: Object.freeze({
    id: 'caught_picking_shop_lock',
    category: 'offense_grudge',
    echoClauseZh: '蹲在铺子后门拨弄铜锁被撞个正着，这种手脚不干净的人我得防着'
  }),
  broke_promised_errand: Object.freeze({
    id: 'broke_promised_errand',
    category: 'offense_friction',
    echoClauseZh: '满口应承下来的托付转头就撂挑子，耽误了我好大的工夫'
  }),
  rude_shoulder_shove: Object.freeze({
    id: 'rude_shoulder_shove',
    category: 'offense_friction',
    echoClauseZh: '在窄巷里横冲直撞把人撞个趔趄，连句赔礼都没有'
  }),
  assaulted_townsfolk: Object.freeze({
    id: 'assaulted_townsfolk',
    category: 'offense_severe',
    echoClauseZh: '你敢在镇子里对街坊动手见血，谁见了你不绕着道走'
  }),
  gifted_cherished_keepsake: Object.freeze({
    id: 'gifted_cherished_keepsake',
    category: 'deep_gratitude',
    echoClauseZh: '你细心留意我平日念想，专程寻来这份称心信物相赠，这份心意我一直珍藏着'
  }),
  completed_personal_commission: Object.freeze({
    id: 'completed_personal_commission',
    category: 'heroic_respect',
    echoClauseZh: '我私下托付你的那桩心头难事，你办得妥帖周全又守口如瓶，真让人打心底信服'
  }),
  campfire_duet_harmony: Object.freeze({
    id: 'campfire_duet_harmony',
    category: 'warm_gesture',
    echoClauseZh: '那晚篝火旁你拨弦吹曲与大伙合奏应和，暖融融的曲调至今还在耳畔回响'
  }),
  violated_faction_creed: Object.freeze({
    id: 'violated_faction_creed',
    category: 'offense_severe',
    echoClauseZh: '你明知我们立身处世的规矩信条却执意背弃践踏，道不同不相为谋'
  })
});

export const CONCRETE_INTERACTION_MEMORY_IDS = Object.freeze(
  Object.keys(CONCRETE_INTERACTION_MEMORY_CATALOG)
);

// Strictly private internal vector deltas [warmth, trust, respect, indebtedness, grudge]
const _PRIVATE_DEED_DELTAS = Object.freeze({
  helped_fix_roof: [24, 20, 16, 28, -10],
  helped_elder_patch_leaky_thatch_roof: [28, 24, 20, 32, -14],
  patronized_neighborhood_tavern_regularly: [24, 26, 14, 18, -8],
  gifted_rare_flower_seeds_to_florist: [28, 22, 16, 26, -12],
  commissioned_luthier_strings_generously: [18, 20, 16, 16, -8],
  donated_feed_to_pet_emporium: [22, 18, 12, 18, -8],
  assisted_guard_prison_escort: [16, 28, 32, 24, -14],
  heard_neighbor_praise_roof_repair: [30, 26, 20, 20, -8],
  heard_neighbor_praise_florist_seeds: [30, 24, 18, 20, -8],
  heard_neighbor_praise_tavern_patronage: [28, 26, 16, 18, -8],
  heard_neighbor_praise_good_deed: [26, 24, 18, 18, -8],
  heard_neighbor_warn_bad_conduct: [-16, -22, -16, 0, 24],
  fair_frequent_customer: [11, 16, 6, 4, -5],
  paid_rent_early: [12, 24, 10, 6, -8],
  gifted_warm_soup_in_rain: [22, 12, 8, 18, -12],
  returned_lost_heirloom: [24, 32, 22, 34, -18],
  protected_caravan_from_bandits: [16, 26, 35, 30, -16],
  shared_campfire_stew: [15, 10, 6, 8, -6],
  helped_carry_heavy_nets: [16, 12, 10, 18, -8],
  bought_out_rainy_day_stall: [19, 16, 10, 22, -9],
  rescued_stray_child_in_fog: [28, 30, 32, 38, -22],
  cured_livestock_blight: [22, 24, 26, 32, -14],
  settled_tab_with_extra_tip: [14, 26, 12, 10, -12],
  sponsored_lantern_hearth: [17, 18, 20, 15, -8],
  listened_patiently_to_troubles: [18, 15, 8, 9, -7],
  defended_shop_from_ruffians: [18, 24, 30, 26, -15],
  shared_subterranean_safe_fire: [20, 18, 14, 19, -10],
  gifted_homegrown_produce: [16, 11, 6, 12, -7],
  worked_fairly_with_hirelings: [15, 25, 18, 10, -10],
  polite_daily_chat: [5, 4, 2, 0, -2],
  caught_trespassing_at_night: [-22, -34, -18, 0, 38],
  haggled_insultingly: [-14, -12, -15, 0, 18],
  trampled_crop_furrows: [-16, -10, -14, 0, 22],
  defaulted_on_tab_credit: [-24, -38, -26, -20, 42],
  drew_weapon_in_tavern: [-26, -30, -22, 0, 44],
  caught_picking_shop_lock: [-30, -45, -28, -15, 52],
  broke_promised_errand: [-15, -26, -18, -8, 24],
  rude_shoulder_shove: [-10, -6, -12, 0, 15],
  assaulted_townsfolk: [-48, -55, -45, -35, 78],
  gifted_cherished_keepsake: [26, 24, 18, 28, -14],
  completed_personal_commission: [24, 34, 32, 32, -16],
  campfire_duet_harmony: [24, 22, 20, 20, -12],
  violated_faction_creed: [-42, -52, -40, -28, 64]
});

// Qualitative Neighborhood Word-of-Mouth Mapping (Zero numeric weights exposed)
export const NEIGHBORHOOD_WORD_OF_MOUTH_RULES = Object.freeze({
  helped_fix_roof: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_roof_repair',
    gossipBubbleZh: '听说新街坊帮东巷补好了漏瓦',
    preferredDoorstepGiftType: 'warm_eggs'
  }),
  helped_elder_patch_leaky_thatch_roof: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_roof_repair',
    gossipBubbleZh: '那位好心人帮老人补好了茅顶',
    preferredDoorstepGiftType: 'warm_eggs'
  }),
  gifted_rare_flower_seeds_to_florist: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_florist_seeds',
    gossipBubbleZh: '花铺新得的花种开得真香啊',
    preferredDoorstepGiftType: 'fresh_bouquet'
  }),
  patronized_neighborhood_tavern_regularly: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_tavern_patronage',
    gossipBubbleZh: '常来酒馆那位客官人真厚道',
    preferredDoorstepGiftType: 'warm_eggs'
  }),
  fair_frequent_customer: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_tavern_patronage',
    gossipBubbleZh: '街口铺子都夸那位熟客实在',
    preferredDoorstepGiftType: 'warm_eggs'
  }),
  default_positive: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_praise_good_deed',
    gossipBubbleZh: '咱们巷里来的那位朋友真仗义',
    preferredDoorstepGiftType: 'warm_eggs'
  }),
  default_negative: Object.freeze({
    rippleMemoryTag: 'heard_neighbor_warn_bad_conduct',
    gossipBubbleZh: '近来街上那生面孔可得防着点',
    preferredDoorstepGiftType: null
  })
});

// ============================================================================
// 3. Civic, Specialized-Building, Roadside, Harbor & Subterranean Occupations
// ============================================================================

export const NPC_LIFE_OCCUPATION_CATALOG = Object.freeze({
  farmer: Object.freeze({
    id: 'farmer',
    labelZh: '农夫',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'sunbend_heirloom_sweet_melon_seed',
    underCounterLabelZh: '留着自家育苗的蜜瓤古种瓜籽',
    commutePoseId: 'farmer_shoulder_hoe_walk',
    workPoseId: 'hoeing_furrow_cycle',
    workActivityZh: '在田垄间挥锄松土理苗',
    commuteActivityZh: '扛着铁锄沿田埂下地',
    closingActivityZh: '在溪边洗净锄头泥巴准备收工'
  }),
  blacksmith: Object.freeze({
    id: 'blacksmith',
    labelZh: '铁匠',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'cold_quenched_meteoric_whetstone',
    underCounterLabelZh: '压在砧台暗格里的冷淬星铁磨刀石',
    commutePoseId: 'artisan_roll_sleeves_walk',
    workPoseId: 'anvil_hammer_forge_cycle',
    workActivityZh: '拉动皮风箱抡锤锻打红热铁坯',
    commuteActivityZh: '拎着炭篓推开锻坊木门点炉',
    closingActivityZh: '替炉膛压上湿灰封火并挂好铁钳'
  }),
  baker: Object.freeze({
    id: 'baker',
    labelZh: '面包师',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'honey_walnut_hearth_brioche',
    underCounterLabelZh: '炉膛最里层慢火烘出的野蜜核桃软饼',
    commutePoseId: 'baker_apron_flour_walk',
    workPoseId: 'oven_peel_knead_dough',
    workActivityZh: '在石炉前揉醒麦团并翻动木铲烘饼',
    commuteActivityZh: '趁破晓微光劈柴开炉醒发头茬老面',
    closingActivityZh: '扫净案板浮粉并关合面包橱窗木板'
  }),
  fisher: Object.freeze({
    id: 'fisher',
    labelZh: '渔夫',
    defaultZone: 'harbor',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'deepwater_silver_perch_fillet',
    underCounterLabelZh: '养在活水竹篓底下的深水银鲈',
    commutePoseId: 'fisher_carry_bucket_walk',
    workPoseId: 'dock_cast_fishing_rod',
    workActivityZh: '站在木栈桥头甩竿守漂观察水纹',
    commuteActivityZh: '提着木水桶与鱼篓赶早潮去码头',
    closingActivityZh: '收卷鱼线提着沉甸甸的鱼篓下栈桥'
  }),
  city_patrol_guard: Object.freeze({
    id: 'city_patrol_guard',
    labelZh: '巡城卫兵',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: true,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'guard_halberd_shoulder_march',
    workPoseId: 'guard_street_patrol_scan',
    workActivityZh: '披甲执戟沿街巷城门巡视治安',
    commuteActivityZh: '扣紧肩甲从兵营值房列队出岗',
    closingActivityZh: '在城门哨亭核对白昼出入竹牌交接班'
  }),
  wandering_peddler: Object.freeze({
    id: 'wandering_peddler',
    labelZh: '行脚货郎',
    defaultZone: 'roadside',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'borderland_spiced_tea_brick',
    underCounterLabelZh: '油纸包了三层的北境陈年香料茶砖',
    commutePoseId: 'peddler_load_donkey_panniers',
    workPoseId: 'peddler_rattle_drum_hawk',
    workActivityZh: '牵着驮筐毛驴摇动铜铃走街串巷叫卖杂货',
    commuteActivityZh: '给毛驴两侧竹筐绑紧油布麻绳准备出摊',
    closingActivityZh: '卸下毛驴背筐清点零碎铜板收摊'
  }),
  old_net_mender: Object.freeze({
    id: 'old_net_mender',
    labelZh: '老补网匠',
    defaultZone: 'harbor',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'tarred_stormproof_silk_cord',
    underCounterLabelZh: '浸过松脂油的防断风浪蚕丝缆绳',
    commutePoseId: 'elder_carry_bamboo_shuttle_walk',
    workPoseId: 'mend_hemp_fishing_net',
    workActivityZh: '坐在码头矮木墩上飞梭修补破损渔网',
    commuteActivityZh: '夹着竹梭与麻线团慢步走向晒网坪',
    closingActivityZh: '将补好的大网叠齐挂上木架晾海风'
  }),
  tavern_landlady: Object.freeze({
    id: 'tavern_landlady',
    labelZh: '酒馆老板娘',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'cellar_aged_oak_amber_mead',
    underCounterLabelZh: '地窖最深处封了五年的橡木桶琥珀蜜酒',
    commutePoseId: 'landlady_keys_apron_walk',
    workPoseId: 'wipe_oak_counter_tap_cask',
    workActivityZh: '擦亮橡木吧台核对酒窖木桶迎送酒客',
    commuteActivityZh: '推开酒馆二楼木窗通风并挂出营业木牌',
    closingActivityZh: '拍开新酿麦酒木桶招呼满堂晚间熟客'
  }),
  errand_apprentice: Object.freeze({
    id: 'errand_apprentice',
    labelZh: '跑堂学徒',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: false,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'apprentice_carry_water_yoke_walk',
    workPoseId: 'serving_wooden_tray_brisk',
    workActivityZh: '托着木盘在桌椅间麻利跑堂添茶递菜',
    commuteActivityZh: '挑着两桶井水小跑回后厨灌满水缸',
    closingActivityZh: '忙着给晚间酒桌添灯油端热汤'
  }),
  street_urchin_child: Object.freeze({
    id: 'street_urchin_child',
    labelZh: '顽童',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: false,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'child_skip_wooden_hoop_walk',
    workPoseId: 'child_roll_bamboo_hoop_play',
    workActivityZh: '在青石巷口追滚竹圈蹲看水渠游鱼',
    commuteActivityZh: '啃着半块麦饼蹦蹦跳跳跑出院门找玩伴',
    closingActivityZh: '听见家里大人唤吃饭恋恋不舍收起竹圈'
  }),
  herbalist_granny: Object.freeze({
    id: 'herbalist_granny',
    labelZh: '药婆',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'nine_leaf_frost_quell_salve',
    underCounterLabelZh: '小瓷罐封存的九叶祛寒活血药膏',
    commutePoseId: 'herbalist_carry_drying_tray_walk',
    workPoseId: 'pestle_grind_herbs',
    workActivityZh: '翻晒竹匾草药并用青石臼缓捣药绒',
    commuteActivityZh: '端着竹筛药匾放到朝阳檐阶下通风晾晒',
    closingActivityZh: '收拢晒干的药草捆扎悬挂在药庐梁下'
  }),
  subterranean_mushroom_farmer: Object.freeze({
    id: 'subterranean_mushroom_farmer',
    labelZh: '地下蕈农',
    defaultZone: 'subterranean',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'golden_veil_truffle_mycelium',
    underCounterLabelZh: '腐殖岩缝里现挖的金纱松露鲜菌朵',
    commutePoseId: 'fungus_farmer_basket_lantern_walk',
    workPoseId: 'harvest_glowing_mushrooms',
    workActivityZh: '在幽光菌畦间浇灌岩泉并采摘肥厚伞蕈',
    commuteActivityZh: '背着柳条菌篓提小矿灯走向潮湿菌圃',
    closingActivityZh: '把新采的荧光伞蕈按大小分装进透气竹篓'
  }),
  night_watchman: Object.freeze({
    id: 'night_watchman',
    labelZh: '更夫',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: true,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'watchman_yawn_return_home_walk',
    workPoseId: 'watchman_lantern_clapper_patrol',
    workActivityZh: '提着暖光防风油灯沿深巷巡夜敲竹梆报更',
    commuteActivityZh: '吹灭巡夜油灯披着晨露回家补觉',
    closingActivityZh: '擦亮防风油灯玻璃罩灌满灯油准备出更'
  }),
  carpenter_cooper: Object.freeze({
    id: 'carpenter_cooper',
    labelZh: '木匠箍桶师',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'seasoned_ironoak_repair_kit',
    underCounterLabelZh: '阴干三年的铁橡木榫卯快修工具匣',
    commutePoseId: 'carpenter_carry_hand_saw_walk',
    workPoseId: 'wood_planing_cooper_barrel',
    workActivityZh: '在巧匠木器家具行木马架上推刨花箍紧橡木家具榫卯',
    commuteActivityZh: '夹着墨斗与框锯推开木器家具行大门',
    closingActivityZh: '扫拢满地松木刨花装袋留作引火柴'
  }),
  weaver_seamstress: Object.freeze({
    id: 'weaver_seamstress',
    labelZh: '织娘裁缝',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'mistweave_lined_travel_cloak',
    underCounterLabelZh: '细密双股棉麻夹衬的防风行旅斗篷料',
    commutePoseId: 'weaver_bolt_of_linen_walk',
    workPoseId: 'loom_shuttle_weaving_cycle',
    workActivityZh: '在锦绣绸缎成衣庄踩动木纺车穿引线梭裁制衣裳',
    commuteActivityZh: '抱着浆洗晾干的棉纱线轴坐上织机',
    closingActivityZh: '卷拢织好的布匹盖上防尘青布收针线笸箩'
  }),
  miller_grainkeeper: Object.freeze({
    id: 'miller_grainkeeper',
    labelZh: '磨坊主',
    defaultZone: 'roadside',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'stone_ground_first_sift_wheatflour',
    underCounterLabelZh: '冷石慢磨筛出的头道雪白麦芯细粉',
    commutePoseId: 'miller_heft_grain_sack_walk',
    workPoseId: 'millstone_sift_flour_cycle',
    workActivityZh: '校准石磨齿槽过筛新磨出的细麦面',
    commuteActivityZh: '松开水车木闸扛起头袋麦粒倒进磨盘斗',
    closingActivityZh: '扎紧面粉麻袋口闩好磨坊防潮木门'
  }),
  harbor_stevedore: Object.freeze({
    id: 'harbor_stevedore',
    labelZh: '海港脚夫',
    defaultZone: 'harbor',
    isMerchant: false,
    hasRainproofGear: false,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'stevedore_hemp_pad_shoulder_walk',
    workPoseId: 'carry_cargo_crate_gangplank',
    workActivityZh: '垫着麻布肩垫踏跳板搬运商船木箱货袋',
    commuteActivityZh: '搭着擦汗毛巾大步赶往泊船栈桥揽活',
    closingActivityZh: '在缆桩旁捶腰歇气领完当日铜板工钱'
  }),
  ferry_boatman: Object.freeze({
    id: 'ferry_boatman',
    labelZh: '渡口艄公',
    defaultZone: 'harbor',
    isMerchant: false,
    hasRainproofGear: true,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'boatman_bamboo_pole_walk',
    workPoseId: 'ferry_punt_bamboo_pole_cycle',
    workActivityZh: '披着棕榈蓑衣立在船头撑长篙摆渡行人',
    commuteActivityZh: '解开柳树桩缆绳舀净平底渡船隔夜积水',
    closingActivityZh: '将渡船系牢在避风芦苇湾挂起风灯'
  }),
  butcher_charcutier: Object.freeze({
    id: 'butcher_charcutier',
    labelZh: '肉铺屠户',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'applewood_smoked_boar_ham',
    underCounterLabelZh: '果木烟熏足月的野猪后腿精肉火腿',
    commutePoseId: 'butcher_leather_apron_walk',
    workPoseId: 'cleaver_trim_smoked_cuts',
    workActivityZh: '在厚木墩前利落分切鲜肉悬挂烟熏腊肠',
    commuteActivityZh: '系紧厚牛皮围裙把鲜肉排挂上铁钩开张',
    closingActivityZh: '用粗盐热汤刷净肉案木墩落下铺面窗板'
  }),
  wandering_lute_minstrel: Object.freeze({
    id: 'wandering_lute_minstrel',
    labelZh: '游吟鲁特琴师',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: false,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'minstrel_slung_lute_stroll',
    workPoseId: 'tuning_lute_plaza_ballad',
    workActivityZh: '在天籁珍奇乐器坊与街角石阶试弹鲁特琴校音记谱',
    commuteActivityZh: '背着斜挎鲁特琴匣慢悠悠踱出客栈晨风',
    closingActivityZh: '抱起鲁特琴走向迎宾大酒楼或酒馆壁炉旁准备晚场弹唱'
  }),
  tea_stall_keeper: Object.freeze({
    id: 'tea_stall_keeper',
    labelZh: '路畔茶棚掌柜',
    defaultZone: 'roadside',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'roasted_ginger_plum_travel_tea',
    underCounterLabelZh: '驱寒生津的陈皮老姜青梅煎茶包',
    commutePoseId: 'teakeeper_kettle_cloth_walk',
    workPoseId: 'fan_clay_stove_pour_tea',
    workActivityZh: '摇蒲扇催旺红泥茶炉给歇脚路人续粗碗热茶',
    commuteActivityZh: '挑起茶幌竹竿扇燃泥炉烧开第一壶山泉水',
    closingActivityZh: '擦净长条板凳留一壶温茶给赶夜路的行客'
  }),
  apothecary_alchemist_clerk: Object.freeze({
    id: 'apothecary_alchemist_clerk',
    labelZh: '炼金药铺伙计',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'distilled_clarity_mana_vial',
    underCounterLabelZh: '双层蜡封的高纯澄明魔素凝露小瓶',
    commutePoseId: 'clerk_carry_brass_scales_walk',
    workPoseId: 'weigh_reagent_seal_phial',
    workActivityZh: '用黄铜小戥子称量晶粉封装玻璃药剂瓶',
    commuteActivityZh: '捧着分类药匣核对药柜标签开窗散药气',
    closingActivityZh: '锁好贵重试剂玻璃柜清点当日配方底账'
  }),
  stable_groom: Object.freeze({
    id: 'stable_groom',
    labelZh: '马厮饲马官',
    defaultZone: 'roadside',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'sweet_alfalfa_stamina_fodder',
    underCounterLabelZh: '掺了黑豆碎与岩盐的上等苜蓿精料包',
    commutePoseId: 'groom_pitchfork_brush_walk',
    workPoseId: 'brush_steed_chop_fodder',
    workActivityZh: '在四方官道车马大驿站刷洗驮马鬃毛添满饮水槽',
    commuteActivityZh: '拎着鬃毛刷与草叉敞开驿站马厩木栏放风',
    closingActivityZh: '替驿站牲口添足夜草检查蹄铁闩好栅门'
  }),
  subterranean_geothermal_cook: Object.freeze({
    id: 'subterranean_geothermal_cook',
    labelZh: '地下地热厨娘',
    defaultZone: 'subterranean',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'geothermal_simmered_marrow_broth',
    underCounterLabelZh: '地热石釜慢煨十二时辰的岩蕈骨髓浓汤盅',
    commutePoseId: 'dungeon_cook_ladle_spice_walk',
    workPoseId: 'stir_geothermal_iron_cauldron',
    workActivityZh: '在地热石灶上架大铁锅慢搅浓汤烘烤蕈干',
    commuteActivityZh: '抱来干燥苔柴探试地热裂缝火温架起汤锅',
    closingActivityZh: '给大铁锅盖上厚木盖留着余温煨过夜热汤'
  }),
  florist_dyer: Object.freeze({
    id: 'florist_dyer',
    labelZh: '花艺染料师',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'rare_morning_dew_saffron_bulb',
    underCounterLabelZh: '温棚陶钵精心培育的晨露藏红花种球',
    commutePoseId: 'florist_carry_copper_watering_can_walk',
    workPoseId: 'work_water_crops',
    workActivityZh: '在芬芳鲜花与花艺染料铺门前提铜壶浇灌缤纷花桶并研磨花瓣染膏',
    commuteActivityZh: '提着长嘴黄铜水壶搬出五彩鲜花木桶迎晨光',
    closingActivityZh: '剪齐花枝插进清水陶瓮并收妥花草染料罐'
  }),
  luthier_apprentice: Object.freeze({
    id: 'luthier_apprentice',
    labelZh: '制琴坊学徒',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'amber_rosin_gut_lute_strings',
    underCounterLabelZh: '松香浸润的雪松共鸣鲁特琴羊肠套弦',
    commutePoseId: 'minstrel_slung_lute_stroll',
    workPoseId: 'play_lute_strum',
    workActivityZh: '在天籁珍奇乐器坊窗前试拨新制鲁特琴校准琴码音色',
    commuteActivityZh: '捧着擦琴绒布推开珍奇乐器坊雕花木窗',
    closingActivityZh: '松开展示琴弦张力锁好恒温琴匣'
  }),
  pet_shop_keeper: Object.freeze({
    id: 'pet_shop_keeper',
    labelZh: '萌宠铺掌柜',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'salmon_marrow_training_biscuit_tin',
    underCounterLabelZh: '小铁盒密封的鲑鱼骨髓训宠磨牙酥饼',
    commutePoseId: 'petkeeper_leash_and_grain_scoop_walk',
    workPoseId: 'crouch_pet_and_feed_animal',
    workActivityZh: '在百兽萌宠与宠粮铺门前牵着小狗晒太阳添喂谷物肉干',
    commuteActivityZh: '端着干净食盆打开萌宠铺木围栏换新鲜饮水',
    closingActivityZh: '唤回溜达的小狗小猫铺好暖和干草窝垫'
  }),
  auction_connoisseur_noble: Object.freeze({
    id: 'auction_connoisseur_noble',
    labelZh: '王都鉴宝贵胄',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: false,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'noble_cane_promenade_stroll',
    workPoseId: 'tend_shop_abacus',
    workActivityZh: '在锦绣绸缎成衣庄品鉴新到织锦并核对商会契书',
    commuteActivityZh: '戴正金丝单片镜沿王都柱廊漫步晨游',
    closingActivityZh: '结伴步入皇家八角穹顶大拍卖行看货竞价或赴三层大酒楼听曲夜宴'
  }),
  prison_warder_guard: Object.freeze({
    id: 'prison_warder_guard',
    labelZh: '铁栅牢狱押解卫兵',
    defaultZone: 'town',
    isMerchant: false,
    hasRainproofGear: true,
    underCounterItemId: null,
    underCounterLabelZh: null,
    commutePoseId: 'guard_halberd_shoulder_march',
    workPoseId: 'guard_street_patrol_scan',
    workActivityZh: '披甲押送街头扒手经过王城铁栅治安牢狱交接铁锁押票',
    commuteActivityZh: '佩齐铁链腰牌自王城治安牢狱岗楼出勤',
    closingActivityZh: '巡检王城铁栅治安牢狱三重铁栅门锁交接夜班'
  }),
  stone_mason_yardman: Object.freeze({
    id: 'stone_mason_yardman',
    labelZh: '建材行石木匠',
    defaultZone: 'town',
    isMerchant: true,
    hasRainproofGear: false,
    underCounterItemId: 'kiln_glazed_ridge_tile_bundle',
    underCounterLabelZh: '头窑烧透的抗冻青灰琉璃脊瓦组',
    commutePoseId: 'stevedore_hemp_pad_shoulder_walk',
    workPoseId: 'carry_heavy_crate',
    workActivityZh: '在木石砖瓦建材行码放条石青砖并丈量松木房梁',
    commuteActivityZh: '扛着铁撬棍与墨尺敞开建材行货场木栅门',
    closingActivityZh: '给木料垛盖好防潮油布清点砖瓦出库木牌'
  })
});

export const NPC_LIFE_OCCUPATION_IDS = Object.freeze(
  Object.keys(NPC_LIFE_OCCUPATION_CATALOG)
);

const _PERSONA_SURNAMES_ZH = Object.freeze([
  '林', '陈', '周', '老秦', '沈', '顾', '徐', '白',
  '陆', '陶', '韩', '苏', '柳', '石', '杜', '姜',
  '唐', '温', '方', '乔', '贺', '钟', '裴', '鲁'
]);

const _PERSONA_GIVEN_NAMES_ZH = Object.freeze([
  '阿禾', '铁山', '麦穗', '老满', '石柱', '阿福', '潮生', '芸娘',
  '小顺', '阿豆', '桂婆婆', '萤石', '老更叔', '木生', '青梭', '大仓',
  '大膀子', '芦篙', '胡大刀', '松弦', '秋茶', '明矾', '老槽头', '暖釜'
]);

const _PERSONALITY_ARCHETYPES = Object.freeze([
  Object.freeze({
    id: 'warm_hospitable',
    labelZh: '热心爽朗',
    quirkZh: '见熟人路过总爱顺手招呼歇脚喝口热水，记人好记一辈子',
    playerNicknames: ['阿烬', '老街坊', '自家人']
  }),
  Object.freeze({
    id: 'plainspoken_pragmatic',
    labelZh: '实在本分',
    quirkZh: '说话不喜欢绕弯子，算账分毫不差但从不占熟人便宜',
    playerNicknames: ['小友', '实在人', '老主顾']
  }),
  Object.freeze({
    id: 'cautious_observant',
    labelZh: '谨慎慢热',
    quirkZh: '初见话不多，暗地里看人看事极准，一旦认准了便掏心掏肺',
    playerNicknames: ['老熟人', '信得过的朋友']
  }),
  Object.freeze({
    id: 'jovial_gossipy',
    labelZh: '健谈乐观',
    quirkZh: '街东头哪家母鸡下了双黄蛋、西街哪间铺子换了东家都门儿清',
    playerNicknames: ['贵客', '老弟', '贴心街坊']
  }),
  Object.freeze({
    id: 'proud_craftsman',
    labelZh: '重诺守艺',
    quirkZh: '最看重手艺与信义，对守信之人格外敬重，最烦言而无信之辈',
    playerNicknames: ['行家', '重信人', '老朋友']
  }),
  Object.freeze({
    id: 'gentle_caretaker',
    labelZh: '温厚体贴',
    quirkZh: '天一变凉就惦记街坊添没添衣裳，屋檐下总备着给路人避雨的矮凳',
    playerNicknames: ['孩子', '阿烬', '远路人']
  })
]);

// ============================================================================
// 4. Twelve-Shichen Clock & Weather Classification
// ============================================================================

export const TWELVE_SHICHEN_SCHEDULE_TABLE = Object.freeze([
  Object.freeze({ id: 'zi', labelZh: '子时', startHour: 23, endHour: 1, macroBandId: 'curfew_slumber' }),
  Object.freeze({ id: 'chou', labelZh: '丑时', startHour: 1, endHour: 3, macroBandId: 'curfew_slumber' }),
  Object.freeze({ id: 'yin', labelZh: '寅时', startHour: 3, endHour: 5, macroBandId: 'curfew_slumber' }),
  Object.freeze({ id: 'mao', labelZh: '卯时', startHour: 5, endHour: 7, macroBandId: 'dawn_awakening' }),
  Object.freeze({ id: 'chen', labelZh: '辰时', startHour: 7, endHour: 9, macroBandId: 'dawn_awakening' }),
  Object.freeze({ id: 'si', labelZh: '巳时', startHour: 9, endHour: 11, macroBandId: 'daytime_labor_and_social' }),
  Object.freeze({ id: 'wu', labelZh: '午时', startHour: 11, endHour: 13, macroBandId: 'daytime_labor_and_social' }),
  Object.freeze({ id: 'wei', labelZh: '未时', startHour: 13, endHour: 15, macroBandId: 'daytime_labor_and_social' }),
  Object.freeze({ id: 'shen', labelZh: '申时', startHour: 15, endHour: 17, macroBandId: 'dusk_closing_and_tavern' }),
  Object.freeze({ id: 'you', labelZh: '酉时', startHour: 17, endHour: 19, macroBandId: 'dusk_closing_and_tavern' }),
  Object.freeze({ id: 'xu', labelZh: '戌时', startHour: 19, endHour: 21, macroBandId: 'dusk_closing_and_tavern' }),
  Object.freeze({ id: 'hai', labelZh: '亥时', startHour: 21, endHour: 23, macroBandId: 'curfew_slumber' })
]);

const _PRECIPITATION_SHELTER_WEATHERS = new Set([
  'rain',
  'downpour',
  'thunderstorm',
  'storm',
  'snow',
  'blizzard',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
  'winter_snowfall_flurry',
  'howling_alpine_blizzard',
  'summer_sunshower_rainbow_mist'
]);

const _SEVERE_STORM_WEATHERS = new Set([
  'downpour',
  'thunderstorm',
  'storm',
  'blizzard',
  'monsoon_downpour_storm',
  'thunder_tempest_lightning',
  'howling_alpine_blizzard',
  'eclipse_crimson_miasma'
]);

export function normalizeRoutineHour(worldClock) {
  let rawHour = 12.0;
  if (typeof worldClock === 'number' && Number.isFinite(worldClock)) {
    rawHour = worldClock;
  } else if (worldClock && typeof worldClock === 'object') {
    if (Number.isFinite(Number(worldClock.hourOfDay))) {
      rawHour = Number(worldClock.hourOfDay);
    } else if (Number.isFinite(Number(worldClock.hour))) {
      const mins = Number.isFinite(Number(worldClock.minute)) ? Number(worldClock.minute) / 60 : 0;
      rawHour = Number(worldClock.hour) + mins;
    } else if (Number.isFinite(Number(worldClock.timeOfDayHours))) {
      rawHour = Number(worldClock.timeOfDayHours);
    }
  }
  const wrapped = ((rawHour % 24) + 24) % 24;
  return wrapped;
}

export function resolveShichenFromHour(hourInput) {
  const h = normalizeRoutineHour(hourInput);
  if (h >= 23 || h < 1) return TWELVE_SHICHEN_SCHEDULE_TABLE[0];
  const idx = Math.floor((h + 1) / 2);
  return TWELVE_SHICHEN_SCHEDULE_TABLE[_clamp(idx, 0, 11)];
}

export function classifyRoutineWeatherHazard(weatherId) {
  const w = String(weatherId || 'clear').trim().toLowerCase();
  const isSnowOrBlizzard =
    w.includes('snow') || w.includes('blizzard') || w === 'winter_snowfall_flurry' || w === 'howling_alpine_blizzard';
  const isRainOrStorm =
    !isSnowOrBlizzard &&
    (_PRECIPITATION_SHELTER_WEATHERS.has(w) || w.includes('rain') || w.includes('downpour') || w.includes('thunder'));
  const triggersCivilianShelter = _PRECIPITATION_SHELTER_WEATHERS.has(w) || isRainOrStorm || isSnowOrBlizzard;
  const isSevere = _SEVERE_STORM_WEATHERS.has(w);
  return {
    normalizedWeatherId: w,
    triggersCivilianShelter,
    isRainOrStorm,
    isSnowOrBlizzard,
    isSevere
  };
}

// ============================================================================
// 5. Crisp <= 14-Character Authentic Street Micro-Chatter Pool
// ============================================================================

export const STREET_MICRO_CHATTER_POOL_ZH = Object.freeze({
  general_morning: Object.freeze([
    '早啊，今儿天色真透亮',
    '刚起炉的麦饼香飘半条街',
    '趁露水没干赶紧去田里看看',
    '西街那间空铺子听说有人租了',
    '昨晚睡得沉，差点误了早市',
    '井台新打的水冰凉清甜',
    '花铺门前的花桶开得真水灵'
  ]),
  harbor_and_fish: Object.freeze([
    '今早北湾起风，鲈鱼肥得很',
    '早潮退得慢，虾篓都装满了',
    '老陈头今早一网捞了两条大鲤',
    '南栈桥新靠了艘香料商船',
    '晒网坪的风正好，网干得快'
  ]),
  market_and_craft: Object.freeze([
    '铁匠铺新打的锄头真顺手',
    '今年新磨的麦粉又细又筋道',
    '货郎担子里的绒线成色不错',
    '东巷木匠刨的新木桌真平展',
    '药婆晒的艾草隔着巷子都闻见',
    '听说租铺子的东家正招帮工呢',
    '乐器坊学徒试的新琴音色真亮',
    '萌宠铺那窝小奶狗见人就摇尾'
  ]),
  weather_omen_and_shelter: Object.freeze([
    '这雨来得真急，幸亏廊檐够宽',
    '看这黑云头，还得下一阵子',
    '院里晾的衣裳不知收了没有',
    '雨天路滑，挑担子可得留神',
    '等雨小些再去酒馆讨碗热汤',
    '风雪刮脸，快往屋檐里站站'
  ]),
  dusk_and_tavern: Object.freeze([
    '忙活一天了，去酒馆喝两盅',
    '今晚炉火旺，琴师弹得真好听',
    '老板娘新开的琥珀麦酒真够味',
    '收了摊一块儿去河边吹吹风',
    '天擦黑了，喝完这碗就回屋',
    '拍卖行今晚听说有稀罕宝贝',
    '迎宾酒楼三层琴声飘半条街'
  ]),
  subterranean_life: Object.freeze([
    '四层地热灶煨的浓汤正冒香呢',
    '今儿菌畦长出一簇金纱伞蕈',
    '岩泉水涨了些，苔藓长得极旺',
    '听冒险者说下层石门解开了'
  ]),
  neighborhood_praise_gossip: Object.freeze([
    '听说那位街坊帮老人补好了瓦',
    '花铺新得的花种开得满巷香',
    '常来酒馆那位客官人真厚道',
    '新搬来的邻居待人实在又热心'
  ])
});

// ============================================================================
// 6. Pure Black-Box Hidden Affinity, Word-of-Mouth & Human-Memory Engine
// ============================================================================

function _ensurePrivateNpcBondRecord(vault, npcId) {
  const key = String(npcId || 'unknown_npc');
  let rec = vault.bondsByNpcId.get(key);
  if (!rec) {
    rec = {
      // 5 private relationship axes internally bounded [-100, 100] or [0, 100]
      warmth: 8,
      trust: 10,
      respect: 6,
      indebtedness: 0,
      grudge: 0,
      // Last 5 concrete past-deed memory entries [{ tag, dayIndex, noteTarget }]
      recentMemories: [],
      interactionCount: 0,
      lastGiftDay: -99,
      lastDoorstepParcelDay: -99,
      lastAmbushTipDay: -99,
      lastTrespassRecordTick: -999,
      preferredDoorstepGiftType: null,
      cherishedGiftReceived: false,
      personalCommissionFulfilled: false,
      campfireHarmonyShared: false,
      creedViolated: false
    };
    vault.bondsByNpcId.set(key, rec);
  }
  return rec;
}

function _classifyOpaqueStanceFromPrivateRecord(rec) {
  // Never returns numbers; projects 5D private vector onto qualitative human demeanor band
  const compositeWarm = rec.warmth * 0.36 + rec.trust * 0.32 + rec.respect * 0.16 + rec.indebtedness * 0.28;
  const netDisposition = compositeWarm - rec.grudge * 1.15;

  if (rec.grudge >= 52 || netDisposition <= -35) {
    return 'hostile_guarded';
  }
  if (rec.grudge >= 24 || netDisposition <= -10) {
    return 'cold_sidelong';
  }
  if (netDisposition < 14) {
    return 'distant_formal';
  }
  if (netDisposition < 34) {
    return 'polite_nod';
  }
  if (netDisposition < 62) {
    return 'warm_familiar';
  }
  return 'close_kin_confidant';
}

function _computePrivateQuietDiscountFactor(rec) {
  // Strictly internal helper used ONLY when settling integer merchant coin prices (3% ~ 16% favor)
  if (rec.grudge >= 45) {
    return { refused: true, multiplier: 1.25, allowTab: false, revealRare: false };
  }
  if (rec.grudge >= 20) {
    return { refused: false, multiplier: 1.14, allowTab: false, revealRare: false };
  }
  const goodwill = rec.warmth * 0.35 + rec.trust * 0.38 + rec.indebtedness * 0.27 - rec.grudge * 0.9;
  if (goodwill < 22) {
    return { refused: false, multiplier: 1.0, allowTab: false, revealRare: false };
  }
  // Smoothly map goodwill [22 .. 95] -> quiet shaving of 3% .. 16%
  const t = _clamp((goodwill - 22) / 73, 0, 1);
  const shaveRatio = 0.03 + t * 0.13;
  return {
    refused: false,
    multiplier: 1.0 - shaveRatio,
    allowTab: rec.trust >= 38 && rec.grudge < 12,
    revealRare: goodwill >= 40 && rec.grudge < 15
  };
}

function _buildOrganicGreetingAndPosture(rec, stanceKey, persona, context = {}) {
  const occId = String(persona?.occupationId || context?.occupationId || 'farmer');
  const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId] || NPC_LIFE_OCCUPATION_CATALOG.farmer;
  const npcName = String(persona?.nameZh || context?.npcNameZh || occMeta.labelZh);
  const hazard = classifyRoutineWeatherHazard(context?.weatherId);
  const shichen = resolveShichenFromHour(context?.worldClock ?? context?.hourOfDay ?? 11);
  const customMoniker = String(context?.playerNicknameZh || '').trim();
  const nickPool = persona?.playerNicknames || ['阿烬', '老街坊'];
  const moniker = customMoniker || nickPool[hashLifeAiSeed(npcName) % nickPool.length];

  const latestMem = rec.recentMemories.length > 0
    ? rec.recentMemories[rec.recentMemories.length - 1]
    : null;
  const memMeta = latestMem ? CONCRETE_INTERACTION_MEMORY_CATALOG[latestMem.tag] : null;
  const rainRoofMem = rec.recentMemories.find(
    (m) =>
      m.tag === 'helped_fix_roof' ||
      m.tag === 'helped_elder_patch_leaky_thatch_roof' ||
      m.tag === 'heard_neighbor_praise_roof_repair'
  );

  let memoryEchoZh = null;
  if (hazard.isRainOrStorm && rainRoofMem && CONCRETE_INTERACTION_MEMORY_CATALOG[rainRoofMem.tag]?.rainEchoClauseZh) {
    memoryEchoZh = CONCRETE_INTERACTION_MEMORY_CATALOG[rainRoofMem.tag].rainEchoClauseZh;
  } else if (memMeta) {
    memoryEchoZh = memMeta.echoClauseZh;
  }

  if (stanceKey === 'hostile_guarded') {
    return {
      postureAnimationId: 'step_back_hand_on_hilt_glare',
      facialExpressionId: 'frosty_narrowed_eyes',
      vocalToneId: 'clipped_warning',
      usesAffectionateNickname: false,
      bodyLanguageDescZh: `${npcName}远远瞥见你的身影便沉下脸色，冷冷抱紧双臂后退半步，眼神里满是戒备与厌烦。`,
      greetingLineZh: memoryEchoZh
        ? `${memoryEchoZh}——咱们井水不犯河水，没什么事就请绕道走吧。`
        : '我这儿庙小容不下你这尊大佛，有话快说，没事别挡着门道。',
      spontaneousSmallGiftItem: null
    };
  }

  if (stanceKey === 'cold_sidelong') {
    return {
      postureAnimationId: 'crossed_arms_sidelong_glare',
      facialExpressionId: 'guarded_tight_lips',
      vocalToneId: 'cool_brief',
      usesAffectionateNickname: false,
      bodyLanguageDescZh: `${npcName}收敛了脸上的笑意，抱起双臂侧过半边身子，只用余光冷淡地扫了你一眼。`,
      greetingLineZh: memoryEchoZh
        ? `${memoryEchoZh}。今儿过来又有什么正事？`
        : '手头正忙着活计呢，有事直说便是。',
      spontaneousSmallGiftItem: null
    };
  }

  if (stanceKey === 'distant_formal') {
    return {
      postureAnimationId: 'guarded_half_turn_folded_hands',
      facialExpressionId: 'calm_courteous_gaze',
      vocalToneId: 'courteous_even',
      usesAffectionateNickname: false,
      bodyLanguageDescZh: `${npcName}停下手里的活计，规规矩矩朝你略一点头，神色客气却还带着几分生分。`,
      greetingLineZh: hazard.triggersCivilianShelter
        ? '外头风急雨骤的，这位客官若不赶路，不妨在檐下站会儿避避潮气。'
        : `这位旅人安好，${shichen.labelZh}街上人多，走路还请留神脚下。`,
      spontaneousSmallGiftItem: null
    };
  }

  if (stanceKey === 'polite_nod') {
    return {
      postureAnimationId: 'polite_chin_nod_brief_pause',
      facialExpressionId: 'calm_courteous_gaze',
      vocalToneId: 'courteous_even',
      usesAffectionateNickname: false,
      bodyLanguageDescZh: `${npcName}认出了你，眉眼舒展地微笑颌首致意，顺手把挡路的竹篓往旁边挪了挪。`,
      greetingLineZh: memoryEchoZh
        ? `来啦？${memoryEchoZh}，今儿瞧你气色挺精神。`
        : '又碰面啦，看你风尘仆仆的，这一路还顺当吧？',
      spontaneousSmallGiftItem: null
    };
  }

  if (stanceKey === 'warm_familiar') {
    return {
      postureAnimationId: 'distant_wave_warm_grin_approach',
      facialExpressionId: 'crinkled_eye_smile',
      vocalToneId: 'chatty_affectionate',
      usesAffectionateNickname: true,
      bodyLanguageDescZh: `${npcName}隔着半条巷子就笑眯眯地举手朝你挥了挥，熟络地唤着你的小名迎上两步。`,
      greetingLineZh: memoryEchoZh
        ? `${moniker}！老远就听见你的脚步声了——${memoryEchoZh}，快过来歇口气！`
        : `${moniker}！今儿怎么得空往这条街转悠？快过来一块儿聊聊近来的新鲜事！`,
      spontaneousSmallGiftItem: null
    };
  }

  // Deepest bond: 'close_kin_confidant' — warmly hurries forward and presses freshly baked/gathered rations if available
  const currentDay = Number.isFinite(Number(context?.dayIndex)) ? Number(context.dayIndex) : 0;
  let smallGift = null;
  if (currentDay !== rec.lastGiftDay) {
    const giftByOcc = _resolveSpontaneousWarmRationByOccupation(occId);
    smallGift = giftByOcc;
    if (context?.consumeSpontaneousGift === true) {
      rec.lastGiftDay = currentDay;
    }
  }

  return {
    postureAnimationId: 'hurried_welcome_press_warm_ration_parcel',
    facialExpressionId: 'beaming_familial_warmth',
    vocalToneId: 'hushed_trusted_insider',
    usesAffectionateNickname: true,
    bodyLanguageDescZh: `${npcName}一见着你眼睛就亮了起来，急忙擦净双手迎上前，不由分说往你怀里塞了一包还带着余温的吃食。`,
    greetingLineZh: memoryEchoZh
      ? `${moniker}，可算把你盼来了！${memoryEchoZh}——来，这包刚备好的干粮趁热揣着，在外头跑路千万别饿着肚子！`
      : `${moniker}！自家街坊不说两家话，这包刚起炉的干粮还热乎着，快揣进怀里路上垫垫肚子！`,
    spontaneousSmallGiftItem: smallGift
  };
}

function _resolveSpontaneousWarmRationByOccupation(occId) {
  if (occId === 'baker' || occId === 'miller_grainkeeper') {
    return Object.freeze({
      itemId: 'warm_hearth_barley_flatbread_pack',
      labelZh: '刚出炉的热麦饼干粮包',
      handoverNarrativeZh: '不由分说往你行囊侧袋塞了一包油纸裹好的热麦饼'
    });
  }
  if (occId === 'florist_dyer') {
    return Object.freeze({
      itemId: 'dew_cut_street_wildflower_bouquet',
      labelZh: '一束沾着晨露的街口鲜剪小花束',
      handoverNarrativeZh: '笑着剪下一束带露鲜花用麻线扎好塞进你手里添香'
    });
  }
  if (occId === 'herbalist_granny' || occId === 'apothecary_alchemist_clerk') {
    return Object.freeze({
      itemId: 'ginger_mugwort_warming_sachet',
      labelZh: '驱寒姜艾草药干粮包',
      handoverNarrativeZh: '慈祥地拍拍你的手背，塞给你一包烘得暖烘烘的药草茶饼'
    });
  }
  if (occId === 'fisher' || occId === 'old_net_mender') {
    return Object.freeze({
      itemId: 'charcoal_dried_river_smelt_pack',
      labelZh: '炭烤小银鱼干粮包',
      handoverNarrativeZh: '从怀里摸出一包咸香酥脆的新烤小鱼干塞进你掌心'
    });
  }
  if (occId === 'subterranean_mushroom_farmer' || occId === 'subterranean_geothermal_cook') {
    return Object.freeze({
      itemId: 'roasted_cavern_cap_jerky_pack',
      labelZh: '地热烘烤厚伞蕈干粮包',
      handoverNarrativeZh: '笑着掀开食盒，用干净蕈叶包了一捧刚烘香的厚蕈干塞给你'
    });
  }
  return Object.freeze({
    itemId: 'homestyle_spiced_travel_ration_pack',
    labelZh: '家常椒盐酥饼干粮包',
    handoverNarrativeZh: '热情地迎上前往你手里塞了一包刚出锅还烫手的家常干粮'
  });
}

function _resolveDoorstepMorningGiftByOccupation(occId, rec = null) {
  if (rec?.preferredDoorstepGiftType === 'warm_eggs') {
    return {
      itemId: 'warm_straw_fresh_eggs_basket',
      itemLabelZh: '垫着干麦秸的新鲜热鸡蛋篮',
      noteNarrativeZh: '租赁屋门前台阶角落静静放着一篮尚带余温的农家红壳热鸡蛋，篮耳系着街坊惯用的草绳扣'
    };
  }
  const hasFloralMemory =
    rec?.preferredDoorstepGiftType === 'fresh_bouquet' ||
    Boolean(
      rec?.recentMemories?.some(
        (m) => m.tag === 'gifted_rare_flower_seeds_to_florist' || m.tag === 'heard_neighbor_praise_florist_seeds'
      )
    );
  if (occId === 'florist_dyer' || hasFloralMemory) {
    return {
      itemId: 'dew_cut_street_wildflower_bouquet',
      itemLabelZh: '一束沾着晨露的街口鲜剪小花束',
      noteNarrativeZh: '租赁屋门前青石阶上端端正正放着一束细麻线扎好的带露鲜花，花瓣清新芬芳'
    };
  }
  if (occId === 'herbalist_granny' || occId === 'apothecary_alchemist_clerk') {
    return {
      itemId: 'dew_fresh_mountain_herb_basket',
      itemLabelZh: '带着晨露的新鲜山草药篮',
      noteNarrativeZh: '柳条小篮把手上系着熟悉的麻绳结，里头码着刚采的止血草与驱寒薄荷'
    };
  }
  if (occId === 'fisher' || occId === 'old_net_mender') {
    return {
      itemId: 'morning_catch_river_prawn_basket',
      itemLabelZh: '活蹦乱跳的早潮河虾竹篓',
      noteNarrativeZh: '竹篓底铺着湿水草，几尾刚上岸的鲜河虾还带着清凉水汽'
    };
  }
  if (occId === 'subterranean_mushroom_farmer' || occId === 'subterranean_geothermal_cook') {
    return {
      itemId: 'plump_lantern_cap_mushroom_basket',
      itemLabelZh: '肥厚鲜嫩的岩泉伞蕈篮',
      noteNarrativeZh: '小竹篮里整整齐齐摆着刚从湿岩缝摘下的嫩伞蕈，伞盖上还挂着水珠'
    };
  }
  return {
    itemId: 'warm_straw_fresh_eggs_basket',
    itemLabelZh: '垫着干麦秸的新鲜热鸡蛋篮',
    noteNarrativeZh: '租赁屋门前台阶角落静静放着一篮尚带余温的农家红壳热鸡蛋，篮耳系着街坊惯用的草绳扣'
  };
}

function _resolveWordOfMouthRuleForDeed(deedTag) {
  const tag = String(deedTag || 'polite_daily_chat').trim();
  if (NEIGHBORHOOD_WORD_OF_MOUTH_RULES[tag]) {
    return NEIGHBORHOOD_WORD_OF_MOUTH_RULES[tag];
  }
  const deltas = _PRIVATE_DEED_DELTAS[tag] || _PRIVATE_DEED_DELTAS.polite_daily_chat;
  if (deltas[4] > 0) {
    return NEIGHBORHOOD_WORD_OF_MOUTH_RULES.default_negative;
  }
  return NEIGHBORHOOD_WORD_OF_MOUTH_RULES.default_positive;
}

function _collectStreetAcquaintedNeighbors(vault, sourceNpcId, context = {}) {
  const srcId = String(sourceNpcId || '').trim();
  const srcPersona = vault.personasByNpcId.get(srcId) || context?.sourcePersona || null;
  const candidateIds = new Set();

  if (Array.isArray(context?.neighborNpcIds)) {
    for (const rawId of context.neighborNpcIds) {
      const clean = String(rawId || '').trim();
      if (clean && clean !== srcId) candidateIds.add(clean);
    }
  }

  if (srcPersona) {
    for (const arr of [srcPersona.familyNpcIds, srcPersona.neighborNpcIds]) {
      if (!Array.isArray(arr)) continue;
      for (const rawId of arr) {
        const clean = String(rawId || '').trim();
        if (clean && clean !== srcId) candidateIds.add(clean);
      }
    }

    for (const [otherId, otherPersona] of vault.personasByNpcId.entries()) {
      if (otherId === srcId) continue;
      if (otherPersona.settlementId !== srcPersona.settlementId) continue;
      if (
        (srcPersona.streetBlockId && otherPersona.streetBlockId === srcPersona.streetBlockId) ||
        _distXZ(srcPersona.homePos, otherPersona.homePos) <= 13.5
      ) {
        candidateIds.add(otherId);
      }
    }

    if (candidateIds.size === 0 && Array.isArray(srcPersona.acquaintanceNpcIds)) {
      for (const rawId of srcPersona.acquaintanceNpcIds) {
        const clean = String(rawId || '').trim();
        if (clean && clean !== srcId) candidateIds.add(clean);
      }
    }
  } else {
    // Fallback if personas weren't pre-registered: include explicit registered peers in same settlement
    const targetSettlement = String(context?.settlementId || '').trim();
    for (const [otherId, otherPersona] of vault.personasByNpcId.entries()) {
      if (otherId === srcId) continue;
      if (!targetSettlement || otherPersona.settlementId === targetSettlement) {
        candidateIds.add(otherId);
      }
    }
  }

  return Array.from(candidateIds);
}

export class HiddenAffinityEngine {
  constructor(options = {}) {
    _ENGINE_PRIVATE_VAULT.set(this, {
      seed: String(options.seed || 'CINDER-V19-HIDDEN-BOND'),
      bondsByNpcId: new Map(),
      personasByNpcId: new Map(),
      streetGossipBySettlement: new Map()
    });
    Object.freeze(this);
  }

  registerNpcPersonaReference(persona) {
    if (!persona || !persona.npcId) return false;
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    vault.personasByNpcId.set(String(persona.npcId), persona);
    _ensurePrivateNpcBondRecord(vault, persona.npcId);
    return true;
  }

  /**
   * Records a concrete deed in the NPC's private relationship vault.
   * Never returns any numeric delta, score, percentage, or "+X" notification.
   */
  recordPlayerInteractionDeed(npcId, deedTag, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    if (!id) {
      return Object.freeze({
        recorded: false,
        npcId: '',
        bodyLanguageGestureId: 'idle_ignore',
        observableReactionZh: ''
      });
    }

    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const tag = String(deedTag || 'polite_daily_chat').trim();
    const deltas = _PRIVATE_DEED_DELTAS[tag] || _PRIVATE_DEED_DELTAS.polite_daily_chat;
    const intensityScale = context?.subtle === true ? 0.72 : 1.0;

    rec.warmth = _clamp(rec.warmth + deltas[0] * intensityScale, -100, 100);
    rec.trust = _clamp(rec.trust + deltas[1] * intensityScale, -100, 100);
    rec.respect = _clamp(rec.respect + deltas[2] * intensityScale, -100, 100);
    rec.indebtedness = _clamp(rec.indebtedness + deltas[3] * intensityScale, 0, 100);
    rec.grudge = _clamp(rec.grudge + deltas[4] * intensityScale, 0, 100);
    rec.interactionCount += 1;

    if (tag === 'gifted_cherished_keepsake') {
      rec.cherishedGiftReceived = true;
      if (rec.grudge < 20) rec.creedViolated = false;
    } else if (tag === 'completed_personal_commission') {
      rec.personalCommissionFulfilled = true;
      if (rec.grudge < 20) rec.creedViolated = false;
    } else if (tag === 'campfire_duet_harmony') {
      rec.campfireHarmonyShared = true;
    } else if (tag === 'violated_faction_creed') {
      rec.creedViolated = true;
    }

    if (context?.preferredDoorstepGiftType) {
      rec.preferredDoorstepGiftType = String(context.preferredDoorstepGiftType);
    } else if (tag === 'gifted_rare_flower_seeds_to_florist' || tag === 'heard_neighbor_praise_florist_seeds') {
      rec.preferredDoorstepGiftType = 'fresh_bouquet';
    } else if (
      tag === 'helped_fix_roof' ||
      tag === 'helped_elder_patch_leaky_thatch_roof' ||
      tag === 'heard_neighbor_praise_roof_repair' ||
      tag === 'patronized_neighborhood_tavern_regularly'
    ) {
      rec.preferredDoorstepGiftType = 'warm_eggs';
    }

    const dayIndex = Number.isFinite(Number(context?.dayIndex)) ? Math.floor(Number(context.dayIndex)) : 0;
    const noteTarget = String(context?.targetLabelZh || '').trim();

    // Maintain sliding window of at most 5 concrete past memories (deduplicating immediate repeat tag)
    const filtered = rec.recentMemories.filter((m) => m.tag !== tag);
    filtered.push({ tag, dayIndex, noteTarget });
    while (filtered.length > 5) {
      filtered.shift();
    }
    rec.recentMemories = filtered;

    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const stanceKey = _classifyOpaqueStanceFromPrivateRecord(rec);
    const isNegative = deltas[4] > 0;
    const npcName = String(persona?.nameZh || context?.npcNameZh || '对方');

    let gestureId = 'subtle_acknowledgement_nod';
    let reactionZh = `${npcName}神色自然地朝你点了点头，似乎把这桩小事默默记在了心里。`;

    if (isNegative) {
      gestureId = stanceKey === 'hostile_guarded'
        ? 'sharp_recoil_glare_hand_on_belt'
        : 'frown_step_aside_cold_glance';
      reactionZh = stanceKey === 'hostile_guarded'
        ? `${npcName}脸色骤然铁青，冷冷盯着你退开两步，眼底再无半分客气。`
        : `${npcName}眉头微蹙，不着痕迹地往旁侧让了半步，看你的眼神明显冷淡了几分。`;
    } else if (deltas[3] >= 18 || stanceKey === 'close_kin_confidant') {
      gestureId = 'clasped_hands_deep_warm_smile';
      reactionZh = `${npcName}眼眶微热地望着你，嘴角漾开真切的笑意，连说话的嗓音都柔和了许多。`;
    } else if (stanceKey === 'warm_familiar') {
      gestureId = 'relaxed_shoulder_familiar_grin';
      reactionZh = `${npcName}朗声一笑，抬手熟络地拍了拍衣袖，待你愈发像自家老街坊般自在。`;
    }

    return Object.freeze({
      recorded: true,
      npcId: id,
      bodyLanguageGestureId: gestureId,
      observableReactionZh: reactionZh
    });
  }

  /**
   * Propagates organic street/community word-of-mouth from `sourceNpcId` to acquainted neighbors
   * when the player frequently patronizes a neighborhood tavern, gifts rare flower seeds to a florist,
   * or repairs an elderly neighbor's leaky roof.
   * Strictly 0 numeric scores, counts, or percentages exposed anywhere in the returned payload!
   */
  propagateNeighborhoodWordOfMouth(sourceNpcId, deedTag, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const srcId = String(sourceNpcId || '').trim();
    const tag = String(deedTag || 'helped_fix_roof').trim();
    if (!srcId) {
      return Object.freeze({
        propagated: false,
        sourceNpcId: '',
        deedTag: tag,
        rippleMemoryTag: '',
        neighborhoodAtmosphereKey: 'quiet_unchanged',
        gossipChatterBubbleZh: '',
        rippledNeighborIds: Object.freeze([]),
        rippledNeighborReactions: Object.freeze([]),
        scheduledDawnDoorstepPreview: null
      });
    }

    if (context?.skipPrimaryRecord !== true) {
      this.recordPlayerInteractionDeed(srcId, tag, context);
    }

    const srcPersona = vault.personasByNpcId.get(srcId) || context?.sourcePersona || null;
    const rule = _resolveWordOfMouthRuleForDeed(tag);
    const neighborIds = _collectStreetAcquaintedNeighbors(vault, srcId, context);
    const settlementKey = String(srcPersona?.settlementId || context?.settlementId || 'sunbend_haven');

    const gossipText = rule.gossipBubbleZh.length <= 14
      ? rule.gossipBubbleZh
      : rule.gossipBubbleZh.slice(0, 14);
    vault.streetGossipBySettlement.set(settlementKey, {
      rippleMemoryTag: rule.rippleMemoryTag,
      gossipBubbleZh: gossipText,
      preferredDoorstepGiftType: rule.preferredDoorstepGiftType,
      sourceNpcId: srcId
    });

    const rippledNeighborIds = [];
    const rippledNeighborReactions = [];
    let scheduledDawnDoorstepPreview = null;

    for (const nbId of neighborIds) {
      const nbPersona = vault.personasByNpcId.get(nbId) || null;
      const reaction = this.recordPlayerInteractionDeed(nbId, rule.rippleMemoryTag, {
        ...context,
        persona: nbPersona,
        subtle: false,
        preferredDoorstepGiftType: rule.preferredDoorstepGiftType
      });
      const nbRec = _ensurePrivateNpcBondRecord(vault, nbId);
      const nbStance = _classifyOpaqueStanceFromPrivateRecord(nbRec);
      const eligibleDawn =
        (nbStance === 'warm_familiar' || nbStance === 'close_kin_confidant') && nbRec.grudge < 12;
      const occId = String(nbPersona?.occupationId || 'farmer');

      if (eligibleDawn && !scheduledDawnDoorstepPreview) {
        const giftSpec = _resolveDoorstepMorningGiftByOccupation(occId, nbRec);
        scheduledDawnDoorstepPreview = Object.freeze({
          eligibleAtDawn: true,
          giverNpcId: nbId,
          giverNameZh: nbPersona?.nameZh || '热心老街坊',
          itemId: giftSpec.itemId,
          itemLabelZh: giftSpec.itemLabelZh,
          placementDescZh: giftSpec.noteNarrativeZh
        });
      }

      rippledNeighborIds.push(nbId);
      rippledNeighborReactions.push(
        Object.freeze({
          npcId: nbId,
          npcNameZh: nbPersona?.nameZh || '同街邻里',
          stanceKey: nbStance,
          bodyLanguageGestureId: reaction.bodyLanguageGestureId,
          whisperedPraiseZh:
            CONCRETE_INTERACTION_MEMORY_CATALOG[rule.rippleMemoryTag]?.echoClauseZh ||
            reaction.observableReactionZh,
          chatterBubbleZh: gossipText,
          eligibleForDawnDoorstepGift: eligibleDawn
        })
      );
    }

    const isCaution = rule.rippleMemoryTag === 'heard_neighbor_warn_bad_conduct';
    return Object.freeze({
      propagated: rippledNeighborIds.length > 0,
      sourceNpcId: srcId,
      deedTag: tag,
      rippleMemoryTag: rule.rippleMemoryTag,
      neighborhoodAtmosphereKey: isCaution
        ? 'guarded_street_whispers'
        : rippledNeighborIds.length > 0
          ? 'warm_praise_rippling_across_street'
          : 'recorded_with_source_neighbor',
      gossipChatterBubbleZh: gossipText,
      rippledNeighborIds: Object.freeze(rippledNeighborIds),
      rippledNeighborReactions: Object.freeze(rippledNeighborReactions),
      scheduledDawnDoorstepPreview
    });
  }

  /**
   * Primary UI-safe organic demeanor evaluator.
   * Guaranteed 0 numeric fields and 0 percentage strings anywhere in the returned tree.
   */
  evaluateOrganicNpcDemeanor(npcId, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const occId = String(persona?.occupationId || context?.occupationId || 'farmer');
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId] || NPC_LIFE_OCCUPATION_CATALOG.farmer;
    const npcName = String(persona?.nameZh || context?.npcNameZh || occMeta.labelZh);

    const stanceKey = _classifyOpaqueStanceFromPrivateRecord(rec);
    const postureAndGreeting = _buildOrganicGreetingAndPosture(rec, stanceKey, persona, context);
    const tradePriv = _computePrivateQuietDiscountFactor(rec);

    let tradeAttitudeKey = 'standard_fair';
    let merchantMannerZh = `${npcName}按市面公道行情摆开货物，一手交钱一手交货。`;
    if (tradePriv.refused) {
      tradeAttitudeKey = 'refuse_service';
      merchantMannerZh = `${npcName}冷着脸把柜面油布一盖，摆明不愿做你的买卖。`;
    } else if (tradePriv.multiplier > 1.01) {
      tradeAttitudeKey = 'surcharge_stiff';
      merchantMannerZh = `${npcName}冷淡地敲了敲算盘，报出的价码比平日咬得更死，半点商量余地不留。`;
    } else if (tradePriv.revealRare && tradePriv.allowTab) {
      tradeAttitudeKey = 'inner_circle_patron';
      merchantMannerZh = `${npcName}不动声色替你抹去了零头，还压低声音弯腰从柜台暗格摸出留给熟客的稀罕货；手头若差几枚金币也摆摆手记在账上。`;
    } else if (tradePriv.multiplier < 0.99) {
      tradeAttitudeKey = 'quiet_round_down_favor';
      merchantMannerZh = `${npcName}拨算盘时顺手把零头抹去了一截，笑呵呵地替你包紧货物。`;
    }

    const underCounterHintZh =
      occMeta.isMerchant && tradePriv.revealRare && occMeta.underCounterLabelZh
        ? `${npcName}左右瞧了瞧没人注意，低声笑道：“柜台底下正好留了一份${occMeta.underCounterLabelZh}，一直替熟客压着没摆出来，你要用就拿去。”`
        : null;

    // Emergent neighborhood human-warmth hooks (strictly qualitative)
    const highNeighborlyWarmth =
      (stanceKey === 'warm_familiar' || stanceKey === 'close_kin_confidant') && rec.grudge < 12;
    const deepTrustedKin = stanceKey === 'close_kin_confidant' && rec.trust >= 35 && rec.grudge < 10;

    const doorstepGiftSpec = highNeighborlyWarmth
      ? _resolveDoorstepMorningGiftByOccupation(occId, rec)
      : null;

    const heardThroughNeighbors = rec.recentMemories.some((m) =>
      String(m.tag || '').startsWith('heard_neighbor_praise_')
    );

    const neighborhoodEmergence = Object.freeze({
      heardStreetWordOfMouthPraise: heardThroughNeighbors,
      doorstepMorningParcel: doorstepGiftSpec
        ? Object.freeze({
            eligibleAtDawn: true,
            itemId: doorstepGiftSpec.itemId,
            itemLabelZh: doorstepGiftSpec.itemLabelZh,
            noteNarrativeZh: doorstepGiftSpec.noteNarrativeZh
          })
        : null,
      ambushWhisperWarning: highNeighborlyWarmth && Boolean(context?.banditAmbushPendingNearRoute)
        ? Object.freeze({
            urgentWarningActive: true,
            hazardZoneHintZh: String(context?.ambushLocationLabelZh || '城外密林岔道石桥'),
            whisperLineZh: `借着递东西的工夫，${npcName}凑近半步压低嗓音提醒：“今早听脚夫说${String(context?.ambushLocationLabelZh || '城外密林岔道石桥')}那边林子里藏了生面孔带刀客，你若出城千万绕着北坡走。”`
          })
        : null,
      shopHirelingMutualAid: highNeighborlyWarmth && Boolean(context?.playerRecruitingShopStaff)
        ? Object.freeze({
            volunteersHelp: true,
            roleOfferedId: occId,
            roleLabelZh: occMeta.labelZh,
            flexibleWageDisposition: true,
            pitchLineZh: `${npcName}搓着手笑道：“听说你新盘下的铺子正缺人照应？咱们街坊邻里知根知底，我去给你搭把手，工钱好商量！”`
          })
        : null,
      defendsPlayerInRumorMill: deepTrustedKin
    });

    const latestMem = rec.recentMemories.length > 0
      ? rec.recentMemories[rec.recentMemories.length - 1]
      : null;
    const recalledMemoryEchoZh = latestMem && CONCRETE_INTERACTION_MEMORY_CATALOG[latestMem.tag]
      ? CONCRETE_INTERACTION_MEMORY_CATALOG[latestMem.tag].echoClauseZh
      : null;

    return Object.freeze({
      npcId: id,
      npcNameZh: npcName,
      occupationId: occId,
      occupationLabelZh: occMeta.labelZh,
      stanceKey,
      postureAnimationId: postureAndGreeting.postureAnimationId,
      facialExpressionId: postureAndGreeting.facialExpressionId,
      vocalToneId: postureAndGreeting.vocalToneId,
      usesAffectionateNickname: postureAndGreeting.usesAffectionateNickname,
      greetingLineZh: postureAndGreeting.greetingLineZh,
      bodyLanguageDescZh: postureAndGreeting.bodyLanguageDescZh,
      recalledMemoryEchoZh,
      spontaneousSmallGiftItem: postureAndGreeting.spontaneousSmallGiftItem,
      tradeDisposition: Object.freeze({
        attitudeKey: tradeAttitudeKey,
        roundsDownSmallChange: !tradePriv.refused && tradePriv.multiplier < 0.99,
        revealsUnderCounterRareStock: Boolean(occMeta.isMerchant && tradePriv.revealRare && occMeta.underCounterItemId),
        underCounterRareItemId: occMeta.isMerchant && tradePriv.revealRare ? occMeta.underCounterItemId : null,
        underCounterHintZh,
        allowsShortfallTabCredit: Boolean(occMeta.isMerchant && tradePriv.allowTab),
        refusesTrade: Boolean(tradePriv.refused),
        merchantMannerZh
      }),
      neighborhoodEmergence
    });
  }

  /**
   * Settles a concrete merchant gold price in-engine without ever exposing
   * affinity numbers or percentage discount fields.
   */
  settleOrganicMerchantQuote(npcId, basePriceGold, playerPurseGold = Infinity, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const occId = String(persona?.occupationId || context?.occupationId || 'wandering_peddler');
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId] || NPC_LIFE_OCCUPATION_CATALOG.wandering_peddler;
    const npcName = String(persona?.nameZh || context?.npcNameZh || occMeta.labelZh);

    const cleanBase = Math.max(1, Math.round(Number(basePriceGold) || 1));
    const purse = Number.isFinite(Number(playerPurseGold))
      ? Math.max(0, Math.floor(Number(playerPurseGold)))
      : Infinity;
    const priv = _computePrivateQuietDiscountFactor(rec);

    if (priv.refused) {
      return Object.freeze({
        canTransact: false,
        quotedGoldCoins: cleanBase,
        allowedOnTabCredit: false,
        underCounterStockUnlocked: false,
        underCounterItemId: null,
        gestureId: 'merchant_cover_stall_refuse',
        shopkeeperLineZh: `${npcName}把算盘往柜里一推，冷冷道：“今儿铺子盘货不卖，请回吧。”`
      });
    }

    const quotedGoldCoins = Math.max(1, Math.round(cleanBase * priv.multiplier));
    const shortfall = quotedGoldCoins - purse;
    const maxTabTolerance = Math.max(4, Math.min(18, Math.round(quotedGoldCoins * 0.2)));
    const allowedOnTabCredit = shortfall > 0 && shortfall <= maxTabTolerance && priv.allowTab;
    const canTransact = purse >= quotedGoldCoins || allowedOnTabCredit;

    let gestureId = 'merchant_fair_handover';
    let shopkeeperLineZh = `${npcName}点清成色道：“一共这些铜板金币，您收好喽。”`;

    if (allowedOnTabCredit) {
      gestureId = 'merchant_wave_hand_allow_tab';
      shopkeeperLineZh = `${npcName}见你翻摸钱袋差了几枚金币，爽快地摆摆手笑道：“差这几个子儿算什么，先把东西拿去急用，下回顺路再捎上便是！”`;
    } else if (!canTransact) {
      gestureId = 'merchant_shake_head_apologetic';
      shopkeeperLineZh = priv.multiplier > 1.01
        ? `${npcName}冷淡地瞥了一眼钱袋：“小本买卖概不赊欠，凑足了数再来。”`
        : `${npcName}摊手道：“实在对不住，这件货本钱重，手头要是不宽裕咱改日再留着。”`;
    } else if (priv.multiplier < 0.99) {
      gestureId = 'merchant_abacus_wipe_small_change';
      shopkeeperLineZh = `${npcName}拨回两颗算盘珠子，不动声色抹了零头：“都是常来常往的熟脸，零头免了，拿稳喽。”`;
    } else if (priv.multiplier > 1.01) {
      gestureId = 'merchant_stiff_arms_fixed_price';
      shopkeeperLineZh = `${npcName}面无表情地按住货包：“就这个价，爱买不买。”`;
    }

    return Object.freeze({
      canTransact,
      quotedGoldCoins,
      allowedOnTabCredit,
      underCounterStockUnlocked: Boolean(occMeta.isMerchant && priv.revealRare && occMeta.underCounterItemId),
      underCounterItemId: occMeta.isMerchant && priv.revealRare ? occMeta.underCounterItemId : null,
      gestureId,
      shopkeeperLineZh
    });
  }

  /**
   * Evaluates dawn doorstep gifts left quietly by high-warmth neighbors outside player's leased home.
   * Zero numeric fields exposed.
   */
  pollMorningDoorstepNeighborGifts(context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const shichen = resolveShichenFromHour(context?.worldClock ?? 6.0);
    if (shichen.id !== 'mao' && shichen.id !== 'chen') {
      return Object.freeze([]);
    }
    const dayIndex = Number.isFinite(Number(context?.dayIndex)) ? Math.floor(Number(context.dayIndex)) : 0;
    const filterSettlement = String(context?.settlementId || '').trim();
    const gifts = [];

    const eligibleCandidates = [];
    for (const [npcId, rec] of vault.bondsByNpcId.entries()) {
      const stance = _classifyOpaqueStanceFromPrivateRecord(rec);
      if (stance !== 'warm_familiar' && stance !== 'close_kin_confidant') continue;
      if (rec.grudge >= 12 || rec.lastDoorstepParcelDay === dayIndex) continue;

      const persona = vault.personasByNpcId.get(npcId);
      if (filterSettlement && persona && persona.settlementId !== filterSettlement) continue;

      const occId = String(persona?.occupationId || 'farmer');
      const spec = _resolveDoorstepMorningGiftByOccupation(occId, rec);
      eligibleCandidates.push({ npcId, rec, persona, spec });
    }

    const leasedLabel = String(context?.leasedPremisesLabelZh || '你租住的屋门前青石阶');
    for (const pass of ['diverse_first', 'fill_remaining']) {
      for (const cand of eligibleCandidates) {
        if (gifts.length >= 2) break;
        if (cand.rec.lastDoorstepParcelDay === dayIndex) continue;
        if (pass === 'diverse_first' && gifts.some((g) => g.itemId === cand.spec.itemId)) continue;
        cand.rec.lastDoorstepParcelDay = dayIndex;
        gifts.push(
          Object.freeze({
            npcId: cand.npcId,
            leasedDoorstepAnchorZh: leasedLabel,
            giverClueZh: cand.persona?.nameZh
              ? `看篮耳麻绳的编法，像是同街邻里${cand.persona.nameZh}天刚蒙蒙亮顺路放在${leasedLabel}的`
              : `看熟悉的草绳结，是常往来的热心老街坊天没亮悄悄搁在${leasedLabel}的`,
            itemId: cand.spec.itemId,
            itemLabelZh: cand.spec.itemLabelZh,
            placementDescZh: cand.spec.noteNarrativeZh
          })
        );
      }
    }

    return Object.freeze(gifts);
  }

  /**
   * Serializes all private bond vectors & memory ring buffers into an opaque obfuscated snapshot token
   * so save files never contain human-readable affinity numbers.
   */
  serializeOpaqueBondSnapshot() {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const entries = [];
    for (const [id, r] of vault.bondsByNpcId.entries()) {
      const milestoneMask =
        (r.cherishedGiftReceived ? 1 : 0) |
        (r.personalCommissionFulfilled ? 2 : 0) |
        (r.campfireHarmonyShared ? 4 : 0) |
        (r.creedViolated ? 8 : 0);
      entries.push([
        id,
        Math.round(r.warmth * 10),
        Math.round(r.trust * 10),
        Math.round(r.respect * 10),
        Math.round(r.indebtedness * 10),
        Math.round(r.grudge * 10),
        r.interactionCount,
        r.lastGiftDay,
        r.lastDoorstepParcelDay,
        r.recentMemories.map((m) => [m.tag, m.dayIndex, m.noteTarget || '']),
        milestoneMask,
        r.preferredDoorstepGiftType || ''
      ]);
    }
    const rawJson = JSON.stringify({ s: vault.seed, e: entries });
    const encoder = new TextEncoder();
    const plainBytes = encoder.encode(rawJson);
    const masked = new Uint8Array(plainBytes.length);
    for (let i = 0; i < plainBytes.length; i++) {
      masked[i] = plainBytes[i] ^ _OPAQUE_XOR_MASK[i % _OPAQUE_XOR_MASK.length] ^ ((i * 37) & 0xff);
    }
    const payloadToken = _bytesToBase64Url(masked);
    const checksum = _computeCrc32Hex(payloadToken);
    return `${_OPAQUE_SNAPSHOT_MAGIC}.${checksum}.${payloadToken}`;
  }

  restoreOpaqueBondSnapshot(opaqueToken) {
    if (typeof opaqueToken !== 'string' || !opaqueToken.startsWith(`${_OPAQUE_SNAPSHOT_MAGIC}.`)) {
      return false;
    }
    const parts = opaqueToken.split('.');
    if (parts.length !== 3) return false;
    const [, expectedCrc, payloadToken] = parts;
    if (_computeCrc32Hex(payloadToken) !== expectedCrc) {
      return false;
    }
    try {
      const masked = _base64UrlToBytes(payloadToken);
      const plainBytes = new Uint8Array(masked.length);
      for (let i = 0; i < masked.length; i++) {
        plainBytes[i] = masked[i] ^ _OPAQUE_XOR_MASK[i % _OPAQUE_XOR_MASK.length] ^ ((i * 37) & 0xff);
      }
      const decoder = new TextDecoder();
      const parsed = JSON.parse(decoder.decode(plainBytes));
      if (!parsed || !Array.isArray(parsed.e)) return false;

      const vault = _ENGINE_PRIVATE_VAULT.get(this);
      vault.bondsByNpcId.clear();
      for (const row of parsed.e) {
        if (!Array.isArray(row) || !row[0]) continue;
        const mask = Number.isInteger(Number(row[10])) ? Number(row[10]) : 0;
        const memories = Array.isArray(row[9])
          ? row[9].slice(-5).map((m) => ({
              tag: String(m[0] || 'polite_daily_chat'),
              dayIndex: Number(m[1]) || 0,
              noteTarget: String(m[2] || '')
            }))
          : [];
        vault.bondsByNpcId.set(String(row[0]), {
          warmth: _clamp((Number(row[1]) || 0) / 10, -100, 100),
          trust: _clamp((Number(row[2]) || 0) / 10, -100, 100),
          respect: _clamp((Number(row[3]) || 0) / 10, -100, 100),
          indebtedness: _clamp((Number(row[4]) || 0) / 10, 0, 100),
          grudge: _clamp((Number(row[5]) || 0) / 10, 0, 100),
          interactionCount: Math.max(0, Number(row[6]) || 0),
          lastGiftDay: Number.isFinite(Number(row[7])) ? Number(row[7]) : -99,
          lastDoorstepParcelDay: Number.isFinite(Number(row[8])) ? Number(row[8]) : -99,
          lastAmbushTipDay: -99,
          lastTrespassRecordTick: -999,
          preferredDoorstepGiftType:
            typeof row[11] === 'string' && row[11].length > 0 ? row[11] : null,
          cherishedGiftReceived:
            Boolean(mask & 1) || memories.some((m) => m.tag === 'gifted_cherished_keepsake'),
          personalCommissionFulfilled:
            Boolean(mask & 2) || memories.some((m) => m.tag === 'completed_personal_commission'),
          campfireHarmonyShared:
            Boolean(mask & 4) || memories.some((m) => m.tag === 'campfire_duet_harmony'),
          creedViolated:
            Boolean(mask & 8) || memories.some((m) => m.tag === 'violated_faction_creed'),
          recentMemories: memories
        });
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Observable Behavior Domain 1 (WP-05-07):
   * Evaluates proactive greeting range tier, field escort/support willingness,
   * and crisis bodyguard cover reaction without exposing any numeric affinity values.
   */
  evaluateCompanionSupportAndCrisisBehavior(npcId, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const npcName = String(persona?.nameZh || context?.npcNameZh || '街坊伙伴');
    const stanceKey = _classifyOpaqueStanceFromPrivateRecord(rec);

    if (rec.creedViolated || stanceKey === 'hostile_guarded') {
      return Object.freeze({
        npcId: id,
        stanceId: 'hostile_guarded',
        greetingBehaviorTier: 'avoids_and_steps_back',
        proactiveGreetingActionId: 'combat_guard_block',
        escortSupportWillingness: 'refuses_all_accompaniment',
        willingToAccompany: false,
        crisisCoverReaction: 'withdraws_and_refuses_aid',
        autoCoverInCrisis: false,
        crisisReactionBarkZh: `${npcName}冷眼侧身退开，按住兵刃不肯再替违背信条之人出手。`
      });
    }

    if (stanceKey === 'cold_sidelong') {
      return Object.freeze({
        npcId: id,
        stanceId: 'cold_sidelong',
        greetingBehaviorTier: 'keeps_guarded_distance',
        proactiveGreetingActionId: 'idle_breathing_look',
        escortSupportWillingness: 'declines_joint_travel',
        willingToAccompany: false,
        crisisCoverReaction: 'protects_self_only',
        autoCoverInCrisis: false,
        crisisReactionBarkZh: `${npcName}各自招架退守檐下，并未上前替你分担围攻。`
      });
    }

    if (stanceKey === 'close_kin_confidant') {
      return Object.freeze({
        npcId: id,
        stanceId: 'close_kin_confidant',
        greetingBehaviorTier: 'rushes_forth_across_plaza_to_welcome',
        proactiveGreetingActionId: 'greet_wave',
        escortSupportWillingness: 'sworn_vanguard_companion',
        willingToAccompany: true,
        crisisCoverReaction: 'intercepts_lethal_blow_for_player',
        autoCoverInCrisis: true,
        crisisReactionBarkZh: `${npcName}毫不犹豫横步抢上挡在你身前架开致命一击：“有我在，休想伤着自家人！”`
      });
    }

    if (stanceKey === 'warm_familiar') {
      return Object.freeze({
        npcId: id,
        stanceId: 'warm_familiar',
        greetingBehaviorTier: 'steps_forward_with_warm_wave',
        proactiveGreetingActionId: 'greet_wave',
        escortSupportWillingness: 'willing_field_support',
        willingToAccompany: true,
        crisisCoverReaction: 'flanks_attacker_and_covers_retreat',
        autoCoverInCrisis: true,
        crisisReactionBarkZh: `${npcName}疾步上前替你格挡侧翼冷刃，高声喝退逼近的敌手！`
      });
    }

    if (stanceKey === 'polite_nod') {
      return Object.freeze({
        npcId: id,
        stanceId: 'polite_nod',
        greetingBehaviorTier: 'nods_when_passing_near',
        proactiveGreetingActionId: 'dialogue_listen_nod',
        escortSupportWillingness: 'town_perimeter_watch_only',
        willingToAccompany: false,
        crisisCoverReaction: 'shouts_warning_to_town_watch',
        autoCoverInCrisis: false,
        crisisReactionBarkZh: `${npcName}在巷口急声呼喊巡卫赶来解围。`
      });
    }

    return Object.freeze({
      npcId: id,
      stanceId: 'distant_formal',
      greetingBehaviorTier: 'remains_at_work_post',
      proactiveGreetingActionId: 'idle_breathing_look',
      escortSupportWillingness: 'unacquainted_stranger',
      willingToAccompany: false,
      crisisCoverReaction: 'holds_own_station',
      autoCoverInCrisis: false,
      crisisReactionBarkZh: `${npcName}守在摊位近旁戒备观望。`
    });
  }

  /**
   * Observable Behavior Domain 2 (WP-05-07):
   * Evaluates unlocked deep backstory / personal side-quest dialogue branches,
   * form-of-address shifts, and facial expression transitions (zero numeric fields).
   */
  evaluateUnlockedDialogueBranches(npcId, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const npcName = String(persona?.nameZh || context?.npcNameZh || '街坊伙伴');
    const stanceKey = _classifyOpaqueStanceFromPrivateRecord(rec);

    const allConfidentialBranches = [
      'branch_craft_and_neighborhood_tips',
      'branch_campfire_song_reminiscence',
      'branch_personal_origin_confession',
      'branch_ancestral_oath_sidequest'
    ];

    if (rec.creedViolated || stanceKey === 'hostile_guarded') {
      return Object.freeze({
        npcId: id,
        stanceId: 'hostile_guarded',
        addressTitleZh: '背弃规矩的外人',
        facialExpressionId: 'stern_hostile_glare',
        unlockedBranchIds: Object.freeze(['branch_creed_breach_confrontation']),
        lockedBranchIds: Object.freeze(allConfidentialBranches),
        openingToneLineZh: `${npcName}目光冷峻地按住桌角：“你既亲手毁了咱们的信条，旧日情分便不必再提。”`
      });
    }

    if (stanceKey === 'cold_sidelong') {
      return Object.freeze({
        npcId: id,
        stanceId: 'cold_sidelong',
        addressTitleZh: '这位生客',
        facialExpressionId: 'guarded_frown',
        unlockedBranchIds: Object.freeze(['branch_curt_business_only']),
        lockedBranchIds: Object.freeze(allConfidentialBranches),
        openingToneLineZh: `${npcName}垂着眼皮淡淡道：“有事说事，铺子里还忙着呢。”`
      });
    }

    const unlocked = ['branch_local_landmarks_and_work'];
    if (
      stanceKey === 'polite_nod' ||
      stanceKey === 'warm_familiar' ||
      stanceKey === 'close_kin_confidant'
    ) {
      unlocked.push('branch_craft_and_neighborhood_tips');
    }
    if (
      rec.campfireHarmonyShared &&
      (stanceKey === 'warm_familiar' || stanceKey === 'close_kin_confidant')
    ) {
      unlocked.push('branch_campfire_song_reminiscence');
    }
    if (stanceKey === 'warm_familiar' || stanceKey === 'close_kin_confidant') {
      unlocked.push('branch_personal_origin_confession');
    }
    if (
      stanceKey === 'close_kin_confidant' &&
      (rec.personalCommissionFulfilled || rec.cherishedGiftReceived)
    ) {
      unlocked.push('branch_ancestral_oath_sidequest');
    }

    const locked = allConfidentialBranches.filter((b) => !unlocked.includes(b));

    if (stanceKey === 'close_kin_confidant') {
      return Object.freeze({
        npcId: id,
        stanceId: 'close_kin_confidant',
        addressTitleZh: '过命的挚友',
        facialExpressionId: 'confiding_warm_gaze',
        unlockedBranchIds: Object.freeze(unlocked),
        lockedBranchIds: Object.freeze(locked),
        openingToneLineZh: `${npcName}拉过木凳请你近坐，压低嗓音将尘封多年的身世隐秘与家传旧愿向你和盘托出。`
      });
    }

    if (stanceKey === 'warm_familiar') {
      return Object.freeze({
        npcId: id,
        stanceId: 'warm_familiar',
        addressTitleZh: '知心老熟人',
        facialExpressionId: 'genuine_bright_smile',
        unlockedBranchIds: Object.freeze(unlocked),
        lockedBranchIds: Object.freeze(locked),
        openingToneLineZh: `${npcName}眉眼舒展地招呼你坐下喝茶，聊起了早年闯荡四方的往事。`
      });
    }

    return Object.freeze({
      npcId: id,
      stanceId: stanceKey,
      addressTitleZh: stanceKey === 'polite_nod' ? '面熟的旅人' : '过路旅人',
      facialExpressionId: 'calm_courteous',
      unlockedBranchIds: Object.freeze(unlocked),
      lockedBranchIds: Object.freeze(locked),
      openingToneLineZh: `${npcName}客客气气地停下手里活计与你寒暄两句。`
    });
  }

  /**
   * Observable Behavior Domain 3 (WP-05-07):
   * Evaluates merchant/artisan trusted consignment, under-counter reserve stock,
   * and daily schedule homestead/hearth visit shifts (zero numeric fields).
   */
  evaluateTrustedTradeAndRoutineShift(npcId, context = {}) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this);
    const id = String(npcId || '').trim();
    const rec = _ensurePrivateNpcBondRecord(vault, id);
    const persona = vault.personasByNpcId.get(id) || context?.persona || null;
    const occId = String(persona?.occupationId || context?.occupationId || 'baker');
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId] || NPC_LIFE_OCCUPATION_CATALOG.baker;
    const npcName = String(persona?.nameZh || context?.npcNameZh || occMeta.labelZh);
    const stanceKey = _classifyOpaqueStanceFromPrivateRecord(rec);
    const tradePriv = _computePrivateQuietDiscountFactor(rec);

    if (rec.creedViolated || tradePriv.refused || stanceKey === 'hostile_guarded') {
      return Object.freeze({
        npcId: id,
        stanceId: 'hostile_guarded',
        consignmentPrivilege: 'service_and_consignment_revoked',
        allowsTrustedConsignment: false,
        allowsShortfallTabCredit: false,
        revealsUnderCounterStock: false,
        dailyScheduleShiftId: 'bars_shutter_early_when_approached',
        visitsPlayerHomesteadAtDawn: false,
        joinsEveningCampfireMusic: false,
        scheduleNarrativeZh: `${npcName}一见你走近巷口便提前落锁掩上铺门，不再与你有任何往来。`
      });
    }

    if (stanceKey === 'close_kin_confidant') {
      return Object.freeze({
        npcId: id,
        stanceId: 'close_kin_confidant',
        consignmentPrivilege: 'trusted_artisan_consignment_and_reserve_vault',
        allowsTrustedConsignment: true,
        allowsShortfallTabCredit: true,
        revealsUnderCounterStock: true,
        dailyScheduleShiftId: 'dawn_homestead_visit_and_evening_hearth_duet',
        visitsPlayerHomesteadAtDawn: true,
        joinsEveningCampfireMusic: true,
        scheduleNarrativeZh: `${npcName}不仅敞开内库为你代售寄卖珍品，清晨还会绕道造访你的租屋门阶送上新鲜手作，入夜乐意赴篝火旁听曲叙旧。`
      });
    }

    if (stanceKey === 'warm_familiar') {
      return Object.freeze({
        npcId: id,
        stanceId: 'warm_familiar',
        consignmentPrivilege: 'shortfall_tab_and_priority_bench_slot',
        allowsTrustedConsignment: Boolean(rec.personalCommissionFulfilled || rec.cherishedGiftReceived),
        allowsShortfallTabCredit: Boolean(tradePriv.allowTab || rec.trust >= 28),
        revealsUnderCounterStock: Boolean(tradePriv.revealRare || rec.cherishedGiftReceived),
        dailyScheduleShiftId: rec.campfireHarmonyShared
          ? 'lingers_at_evening_hearth_for_ensemble'
          : 'morning_doorstep_parcel_drop',
        visitsPlayerHomesteadAtDawn: true,
        joinsEveningCampfireMusic: Boolean(rec.campfireHarmonyShared),
        scheduleNarrativeZh: `${npcName}替你在工坊留出了优先寄修格位，晨起顺路往你屋前捎带时令心意。`
      });
    }

    return Object.freeze({
      npcId: id,
      stanceId: stanceKey,
      consignmentPrivilege: 'standard_upfront_counter_trade',
      allowsTrustedConsignment: false,
      allowsShortfallTabCredit: false,
      revealsUnderCounterStock: false,
      dailyScheduleShiftId: 'standard_workday_routine',
      visitsPlayerHomesteadAtDawn: false,
      joinsEveningCampfireMusic: false,
      scheduleNarrativeZh: `${npcName}按部就班守着铺面作息，买卖均按市面现银交割。`
    });
  }

  serialize() {
    return Object.freeze({
      contractVersion: 1,
      hiddenNpcAffinityCipherBlob: this.serializeOpaqueBondSnapshot()
    });
  }

  hydrate(snapshot) {
    if (typeof snapshot === 'string') {
      return this.restoreOpaqueBondSnapshot(snapshot);
    }
    if (snapshot && typeof snapshot === 'object') {
      const token = snapshot.hiddenNpcAffinityCipherBlob || snapshot.cipherBlob || '';
      return this.restoreOpaqueBondSnapshot(token);
    }
    return false;
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }
}

/**
 * Standalone helper to propagate neighborhood word-of-mouth across either a
 * `HiddenAffinityEngine` or an `NpcDailyLifeRoutineDirector` instance.
 */
export function propagateNeighborhoodWordOfMouth(engineOrDirector, sourceNpcId, deedTag, context = {}) {
  const engine =
    engineOrDirector instanceof HiddenAffinityEngine
      ? engineOrDirector
      : engineOrDirector?.affinityEngine instanceof HiddenAffinityEngine
        ? engineOrDirector.affinityEngine
        : null;
  if (!engine) {
    throw new Error('[propagateNeighborhoodWordOfMouth] Expected a HiddenAffinityEngine or NpcDailyLifeRoutineDirector');
  }
  return engine.propagateNeighborhoodWordOfMouth(sourceNpcId, deedTag, context);
}

// ============================================================================
// 7. NPC Life Persona Builder (Occupations + Specialized Building Waypoints + Kinship Graph)
// ============================================================================

export class NpcLifePersona {
  constructor(spec = {}) {
    const occId = NPC_LIFE_OCCUPATION_CATALOG[spec.occupationId]
      ? spec.occupationId
      : 'farmer';
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId];
    const rng = createLifeAiSeededRng(spec.npcId || spec.nameZh || occId);
    const personality =
      _PERSONALITY_ARCHETYPES.find((p) => p.id === spec.personalityArchetypeId) ||
      _PERSONALITY_ARCHETYPES[Math.floor(rng() * _PERSONALITY_ARCHETYPES.length)];

    this.npcId = String(spec.npcId || `npc_v19_${occId}_${Math.floor(rng() * 1e6)}`);
    this.nameZh = String(
      spec.nameZh ||
        `${_PERSONA_SURNAMES_ZH[Math.floor(rng() * _PERSONA_SURNAMES_ZH.length)]}${
          _PERSONA_GIVEN_NAMES_ZH[NPC_LIFE_OCCUPATION_IDS.indexOf(occId) % _PERSONA_GIVEN_NAMES_ZH.length]
        }`
    );
    this.occupationId = occId;
    this.occupationLabelZh = occMeta.labelZh;
    this.residentId = _isExactId(spec.residentId) ? spec.residentId : null;
    this.worldId = _isExactId(spec.worldId) ? spec.worldId : null;
    this.settlementId = String(spec.settlementId || 'sunbend_market_town');
    this.settlementZoneType = String(spec.settlementZoneType || occMeta.defaultZone);
    this.streetBlockId = String(spec.streetBlockId || `${this.settlementId}_street_0`);
    this.hasRainproofGear =
      typeof spec.hasRainproofGear === 'boolean' ? spec.hasRainproofGear : occMeta.hasRainproofGear;
    this.isMerchant =
      typeof spec.isMerchant === 'boolean' ? spec.isMerchant : occMeta.isMerchant;

    this.personalityArchetypeId = personality.id;
    this.personalityLabelZh = personality.labelZh;
    this.quirkHabitZh = String(spec.quirkHabitZh || personality.quirkZh);
    this.playerNicknames = Object.freeze([...(spec.playerNicknames || personality.playerNicknames)]);

    const baseOrigin = spec.originPos || { x: 0, y: 0, z: 0 };
    const homeRaw = spec.homePos || {
      x: (Number(baseOrigin.x) || 0) + (rng() - 0.5) * 32,
      y: Number(baseOrigin.y) || 0,
      z: (Number(baseOrigin.z) || 0) + (rng() - 0.5) * 32,
      anchorType: 'home_bed',
      labelZh: `${this.nameZh}家卧房木床`
    };
    this.homePos = Object.freeze(_clonePos(homeRaw));
    this.doorstepPos = Object.freeze(
      _clonePos(
        spec.doorstepPos || {
          x: this.homePos.x + 2.4,
          y: this.homePos.y,
          z: this.homePos.z + 1.6,
          anchorType: 'home_doorstep',
          labelZh: `${this.nameZh}家门前青石阶`
        }
      )
    );
    this.workPos = Object.freeze(
      _clonePos(
        spec.workPos || {
          x: (Number(baseOrigin.x) || 0) + Math.cos(rng() * Math.PI * 2) * (14 + rng() * 24),
          y: this.homePos.y,
          z: (Number(baseOrigin.z) || 0) + Math.sin(rng() * Math.PI * 2) * (14 + rng() * 24),
          anchorType: `work_${occId}`,
          labelZh: `${occMeta.labelZh}白昼工位`
        }
      )
    );
    this.leisurePos = Object.freeze(
      _clonePos(
        spec.leisurePos || {
          x: (Number(baseOrigin.x) || 0) + (rng() - 0.5) * 10,
          y: this.homePos.y,
          z: (Number(baseOrigin.z) || 0) + (rng() - 0.5) * 10,
          anchorType: rng() < 0.62 ? 'riverside_tavern_table' : 'plaza_campfire_bench',
          labelZh: rng() < 0.62 ? '临河酒馆橡木长桌' : '街心篝火烤火木凳'
        }
      )
    );
    this.shelterPos = Object.freeze(
      _clonePos(
        spec.shelterPos || {
          x: (this.workPos.x * 0.65 + this.leisurePos.x * 0.35) + (rng() - 0.5) * 4,
          y: this.homePos.y,
          z: (this.workPos.z * 0.65 + this.leisurePos.z * 0.35) + (rng() - 0.5) * 4,
          anchorType:
            this.settlementZoneType === 'roadside'
              ? 'wayside_tea_stall_eaves'
              : rng() < 0.55
                ? 'colonnade_arcade_eaves'
                : 'riverside_tavern_interior',
          labelZh:
            this.settlementZoneType === 'roadside'
              ? '路畔茶棚宽檐下'
              : rng() < 0.55
                ? '街口骑楼廊柱屋檐'
                : '临河酒馆避雨内堂'
        }
      )
    );

    // Night patrol / wandering peddler loop waypoints
    const patrolR = 22 + rng() * 14;
    this.patrolWaypoints = Object.freeze(
      Array.isArray(spec.patrolWaypoints) && spec.patrolWaypoints.length >= 2
        ? spec.patrolWaypoints.map((p) => Object.freeze(_clonePos(p, this.homePos.y)))
        : [0, 1, 2, 3].map((k) => {
            const ang = (k / 4) * Math.PI * 2 + rng() * 0.35;
            return Object.freeze({
              x: (Number(baseOrigin.x) || 0) + Math.cos(ang) * patrolR,
              y: this.homePos.y,
              z: (Number(baseOrigin.z) || 0) + Math.sin(ang) * patrolR,
              anchorType: 'street_patrol_node',
              labelZh: `街巷巡逻节点${k + 1}`
            });
          })
    );

    this.homeInteriorRadiusM = Number.isFinite(Number(spec.homeInteriorRadiusM))
      ? Math.max(1.8, Number(spec.homeInteriorRadiusM))
      : 3.0;

    // Subtle per-person daily routine timing offsets so townsfolk wake and close naturally
    const earlyBirdShift =
      occId === 'baker' ? -0.45 : occId === 'fisher' || occId === 'florist_dyer' ? -0.35 : 0;
    this.wakeHour = _clamp(5.25 + earlyBirdShift + rng() * 0.9, 5.0, 6.6);
    this.departForWorkHour = _clamp(this.wakeHour + 0.45 + rng() * 0.35, 5.5, 7.6);
    this.packUpHour = _clamp(15.2 + (rng() - 0.5) * 0.9, 15.0, 16.4);
    this.leisureStartHour = _clamp(this.packUpHour + 0.8 + rng() * 0.5, 16.2, 17.8);
    this.bedtimeHour =
      occId === 'street_urchin_child'
        ? 20.6
        : occId === 'tavern_landlady' ||
            occId === 'errand_apprentice' ||
            occId === 'wandering_lute_minstrel' ||
            occId === 'auction_connoisseur_noble'
          ? 21.45
          : _clamp(21.0 + (rng() - 0.5) * 0.6, 20.8, 21.8);

    this.familyNpcIds = Array.isArray(spec.familyNpcIds) ? [...spec.familyNpcIds] : [];
    this.neighborNpcIds = Array.isArray(spec.neighborNpcIds) ? [...spec.neighborNpcIds] : [];
    this.acquaintanceNpcIds = Array.isArray(spec.acquaintanceNpcIds) ? [...spec.acquaintanceNpcIds] : [];
    this.leisureGroupClusterId = String(spec.leisureGroupClusterId || `${this.settlementId}_hearth_group_0`);

    // Optional multi-stop specialized civic/commercial building routine (dawn / daytime / dusk)
    this.specializedBuildingSchedule = spec.specializedBuildingSchedule || null;
    this.visitedSpecializedBuildingIds = Array.isArray(spec.visitedSpecializedBuildingIds)
      ? [...spec.visitedSpecializedBuildingIds]
      : [];
  }
}

/**
 * Deterministically generates a full, interconnected community of `count` NPC personas
 * spanning civic, specialized-building, harbor, roadside, and subterranean occupations,
 * complete with shared tavern/campfire leisure clusters, nearby arcade rain shelters,
 * and symmetric family/neighbor/acquaintance social links.
 */
export function generateCommunityNpcLifePersonas(options = {}) {
  const count = Math.max(1, Math.floor(Number(options.count) || 24));
  const settlementId = String(options.settlementId || 'sunbend_haven');
  const seed = String(options.seed || `V19-COMMUNITY-${settlementId}`);
  const origin = options.originPos || { x: 0, y: 0, z: 0 };
  const rng = createLifeAiSeededRng(seed);

  // Shared community social & shelter landmarks so NPCs organically cross paths (<3.2m) and gather!
  const tavernHearthAnchors = [
    { x: origin.x + 6.0, y: origin.y || 0, z: origin.z + 4.0, anchorType: 'riverside_tavern_table', labelZh: '临河酒馆橡木长桌' },
    { x: origin.x + 8.2, y: origin.y || 0, z: origin.z + 5.5, anchorType: 'riverside_tavern_table', labelZh: '临河酒馆壁炉圆桌' },
    { x: origin.x - 5.5, y: origin.y || 0, z: origin.z - 4.0, anchorType: 'plaza_campfire_bench', labelZh: '街心篝火烤火木凳' },
    { x: origin.x - 14.0, y: (origin.y || 0) - 28, z: origin.z + 10.0, anchorType: 'subterranean_stone_hearth', labelZh: '地下聚落地热石灶长凳' }
  ];

  const rainShelterAnchors = [
    { x: origin.x + 3.5, y: origin.y || 0, z: origin.z + 1.5, anchorType: 'colonnade_arcade_eaves', labelZh: '东街骑楼廊柱屋檐' },
    { x: origin.x - 4.0, y: origin.y || 0, z: origin.z + 2.5, anchorType: 'wayside_tea_stall_eaves', labelZh: '路畔茶棚宽竹檐' },
    { x: origin.x + 6.8, y: origin.y || 0, z: origin.z + 4.6, anchorType: 'riverside_tavern_interior', labelZh: '临河酒馆避雨内堂' },
    { x: origin.x + 12.0, y: origin.y || 0, z: origin.z - 8.0, anchorType: 'harbor_boathouse_eaves', labelZh: '海港船棚木廊檐' }
  ];

  const personas = [];
  for (let i = 0; i < count; i++) {
    const occId = NPC_LIFE_OCCUPATION_IDS[i % NPC_LIFE_OCCUPATION_IDS.length];
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[occId];
    const zoneType = occMeta.defaultZone;
    const isUnderground = zoneType === 'subterranean';
    const baseY = isUnderground ? (Number(origin.y) || 0) - 28 : Number(origin.y) || 0;

    // Place homes and workstations around shared streets so commuters & daytime workers cross paths naturally
    const streetBlockIdx = i % 6;
    const streetAngle = ((i % 12) / 12) * Math.PI * 2 + (rng() - 0.5) * 0.18;
    const homeDist = 11 + (i % 5) * 3.2;
    const workAngle = streetAngle + 0.85 + (rng() - 0.5) * 0.25;
    const workDist = 6 + (i % 4) * 2.6;

    const homePos = {
      x: origin.x + Math.cos(streetAngle) * homeDist,
      y: baseY,
      z: origin.z + Math.sin(streetAngle) * homeDist,
      anchorType: 'home_bed',
      labelZh: `${occMeta.labelZh}卧房木床`
    };
    const workPos = {
      x: origin.x + Math.cos(workAngle) * workDist,
      y: baseY,
      z: origin.z + Math.sin(workAngle) * workDist,
      anchorType: `work_${occId}`,
      labelZh: `${occMeta.labelZh}白昼工位`
    };

    const clusterIdx = isUnderground ? 3 : i % 3;
    const leisureBase = tavernHearthAnchors[clusterIdx];
    const leisurePos = {
      x: leisureBase.x + ((i % 4) - 1.5) * 0.9,
      y: baseY,
      z: leisureBase.z + (Math.floor(i / 4) % 3 - 1) * 0.9,
      anchorType: leisureBase.anchorType,
      labelZh: leisureBase.labelZh
    };

    const shelterBase = isUnderground
      ? tavernHearthAnchors[3]
      : zoneType === 'harbor'
        ? rainShelterAnchors[3]
        : zoneType === 'roadside'
          ? rainShelterAnchors[1]
          : rainShelterAnchors[i % 3];
    const shelterPos = {
      x: shelterBase.x + ((i % 3) - 1) * 0.85,
      y: baseY,
      z: shelterBase.z + (Math.floor(i / 3) % 3 - 1) * 0.85,
      anchorType: shelterBase.anchorType,
      labelZh: shelterBase.labelZh
    };

    const surname = _PERSONA_SURNAMES_ZH[i % _PERSONA_SURNAMES_ZH.length];
    const given = _PERSONA_GIVEN_NAMES_ZH[i % _PERSONA_GIVEN_NAMES_ZH.length];
    const suffix = i >= 24 ? `${['叔', '婶', '哥', '嫂', '伯', '妹'][i % 6]}` : '';

    personas.push(
      new NpcLifePersona({
        npcId: `${settlementId}_npc_${String(i + 1).padStart(3, '0')}_${occId}`,
        nameZh: `${surname}${given}${suffix}`,
        occupationId: occId,
        settlementId,
        settlementZoneType: zoneType,
        streetBlockId: `${settlementId}_street_${streetBlockIdx}`,
        originPos: { x: origin.x, y: baseY, z: origin.z },
        homePos,
        workPos,
        leisurePos,
        shelterPos,
        leisureGroupClusterId: `${settlementId}_cluster_${clusterIdx}`
      })
    );
  }

  // Wire symmetric kinship, neighborhood, and street acquaintance links
  for (let i = 0; i < personas.length; i++) {
    const p = personas[i];
    if (i + 1 < personas.length && i % 5 === 0) {
      const kin = personas[i + 1];
      if (!p.familyNpcIds.includes(kin.npcId)) p.familyNpcIds.push(kin.npcId);
      if (!kin.familyNpcIds.includes(p.npcId)) kin.familyNpcIds.push(p.npcId);
    }
    for (let j = 0; j < personas.length; j++) {
      if (i === j) continue;
      const other = personas[j];
      if (p.settlementZoneType === 'subterranean' && other.settlementZoneType !== 'subterranean') continue;
      const homeD = _distXZ(p.homePos, other.homePos);
      if ((homeD < 14 || p.streetBlockId === other.streetBlockId) && p.neighborNpcIds.length < 8) {
        if (!p.neighborNpcIds.includes(other.npcId)) p.neighborNpcIds.push(other.npcId);
      } else if (
        (p.leisureGroupClusterId === other.leisureGroupClusterId || Math.abs(i - j) <= 6) &&
        p.acquaintanceNpcIds.length < 10
      ) {
        if (!p.acquaintanceNpcIds.includes(other.npcId)) p.acquaintanceNpcIds.push(other.npcId);
      }
    }
  }

  return personas;
}

// ============================================================================
// 8. Twenty-Four Hour + Specialized-Building + Weather-Adaptive NPC Routine AI Director
// ============================================================================

export class NpcDailyLifeRoutineDirector {
  constructor(options = {}) {
    this.seed = String(options.seed || 'CINDER-V19-ROUTINE-DIRECTOR');
    this._rng = createLifeAiSeededRng(this.seed);
    this.affinityEngine =
      options.affinityEngine instanceof HiddenAffinityEngine
        ? options.affinityEngine
        : new HiddenAffinityEngine({ seed: this.seed });

    this._personas = new Map();
    this._runtimeStates = new Map();
    this._pairChatCooldowns = new Map();
    this._elapsedSimSeconds = 0;
    this._tickCounter = 0;
    this.worldId = _isExactId(options.worldId) ? options.worldId : null;
    this._residentBindings = new Map();
    this._npcToResident = new Map();
    this._residentProfessions = options.residentProfessions || null;

    if (Array.isArray(options.personas)) {
      for (const p of options.personas) {
        this.registerNpcPersona(p);
      }
    }
  }

  registerNpcPersona(personaInput) {
    const persona =
      personaInput instanceof NpcLifePersona ? personaInput : new NpcLifePersona(personaInput);
    this._personas.set(persona.npcId, persona);
    this.affinityEngine.registerNpcPersonaReference(persona);
    if (persona.residentId) {
      const bound = this.bindResident(persona.npcId, persona.residentId, {
        ...(persona.worldId ? { worldId: persona.worldId } : null)
      });
      if (!bound.ok) persona.residentId = null;
    }

    if (!this._runtimeStates.has(persona.npcId)) {
      const startAtWork = persona.occupationId === 'night_watchman';
      const initPos = startAtWork ? persona.patrolWaypoints[0] : persona.homePos;
      this._runtimeStates.set(persona.npcId, {
        npcId: persona.npcId,
        position: { x: initPos.x, y: initPos.y, z: initPos.z },
        targetPos: { x: initPos.x, y: initPos.y, z: initPos.z },
        facingYawRad: 0,
        moveSpeedMps: 0,
        shichenId: 'mao',
        shichenLabelZh: '卯时',
        macroPhaseId: 'dawn_awakening',
        routineStateId: 'sleeping_in_bed',
        poseAnimationId: 'sleeping_in_bed',
        activityLabelZh: '卧床安睡中',
        activeSpecializedBuildingId: null,
        activeSpecializedBuildingClass: null,
        isShelteringFromWeather: false,
        isAsleepInBed: true,
        oilLanternLit: false,
        homeLampLit: false,
        chatPartnerNpcId: null,
        chatRemainingSec: 0,
        ambientBubbleZh: null,
        patrolWaypointIndex: 0,
        intrusionConfrontation: null
      });
    }
    return persona;
  }

  propagateNeighborhoodWordOfMouth(sourceNpcId, deedTag, context = {}) {
    return this.affinityEngine.propagateNeighborhoodWordOfMouth(sourceNpcId, deedTag, context);
  }

  getNpcPersona(npcId) {
    return this._personas.get(String(npcId)) || null;
  }

  getAllPersonas() {
    return Array.from(this._personas.values());
  }

  _getResidentProfessions() {
    if (
      this._residentProfessions &&
      typeof this._residentProfessions.resolveNpcLifeOccupation === 'function'
    ) {
      return this._residentProfessions;
    }
    this._residentProfessions = createResidentProfessions(
      this.worldId ? { worldId: this.worldId } : {}
    );
    return this._residentProfessions;
  }

  /**
   * Explicitly binds a legacy `npcId` persona to a canonical `residentId`.
   * Never matches by `nameZh` and never overwrites an existing binding.
   */
  bindResident(npcId, residentId, options = {}) {
    if (!_isExactId(npcId) || !_isExactId(residentId)) {
      return Object.freeze({ ok: false, reason: 'invalid_id' });
    }
    if (!this._personas.has(npcId)) {
      return Object.freeze({ ok: false, reason: 'unknown_npc' });
    }
    const rawWorld = options?.worldId;
    if (rawWorld !== undefined && rawWorld !== null && !_isExactId(rawWorld)) {
      return Object.freeze({ ok: false, reason: 'invalid_world_id' });
    }
    const effectiveWorldId = rawWorld ?? this.worldId ?? null;
    if (this.worldId && effectiveWorldId && this.worldId !== effectiveWorldId) {
      return Object.freeze({ ok: false, reason: 'cross_world_binding' });
    }
    const existingNpc = this._residentBindings.get(residentId);
    if (existingNpc && existingNpc !== npcId) {
      return Object.freeze({ ok: false, reason: 'duplicate_resident_binding' });
    }
    const existingRes = this._npcToResident.get(npcId);
    if (existingRes && existingRes.residentId !== residentId) {
      return Object.freeze({ ok: false, reason: 'duplicate_npc_binding' });
    }
    this._residentBindings.set(residentId, npcId);
    this._npcToResident.set(npcId, Object.freeze({ residentId, worldId: effectiveWorldId }));
    const persona = this._personas.get(npcId);
    if (persona) {
      persona.residentId = residentId;
      if (effectiveWorldId) persona.worldId = effectiveWorldId;
    }
    return Object.freeze({ ok: true, npcId, residentId, worldId: effectiveWorldId });
  }

  unbindResident(npcId) {
    if (!_isExactId(npcId)) return Object.freeze({ ok: false, released: false });
    const entry = this._npcToResident.get(npcId);
    if (!entry) return Object.freeze({ ok: true, released: false });
    this._npcToResident.delete(npcId);
    if (this._residentBindings.get(entry.residentId) === npcId) {
      this._residentBindings.delete(entry.residentId);
    }
    const persona = this._personas.get(npcId);
    if (persona) persona.residentId = null;
    return Object.freeze({ ok: true, released: true });
  }

  getBoundResidentId(npcId) {
    if (!_isExactId(npcId)) return null;
    return this._npcToResident.get(npcId)?.residentId ?? null;
  }

  /**
   * Read-only public occupation snapshot for an explicitly bound `residentId`.
   * Excludes private bond vectors, numeric scores, and under-counter items.
   */
  getBoundResidentOccupation(residentId, worldId = null) {
    if (!_isExactId(residentId)) return null;
    const npcId = this._residentBindings.get(residentId);
    if (!npcId) return null;
    const binding = this._npcToResident.get(npcId);
    if (!binding || binding.residentId !== residentId) return null;
    const expectedWorld = _isExactId(worldId) ? worldId : null;
    if (expectedWorld && binding.worldId && binding.worldId !== expectedWorld) {
      return null;
    }
    const persona = this._personas.get(npcId);
    if (!persona) return null;
    const state = this._runtimeStates.get(npcId) || null;
    const workAnchor = _isExactId(persona.workPos?.anchorType) ? persona.workPos.anchorType : null;
    return Object.freeze({
      npcId: persona.npcId,
      residentId,
      ...(binding.worldId ? { worldId: binding.worldId } : null),
      occupationId: persona.occupationId,
      occupationLabelZh: persona.occupationLabelZh,
      routineStateId: state ? state.routineStateId : 'sleeping_in_bed',
      isAsleepInBed: state ? Boolean(state.isAsleepInBed) : false,
      isShelteringFromWeather: state ? Boolean(state.isShelteringFromWeather) : false,
      ...(workAnchor ? { workPosAnchorId: workAnchor } : null)
    });
  }

  /**
   * Resolves a persona's legacy `occupationId` via the shared profession catalog.
   * Guaranteed 0 numeric fields anywhere in the returned tree and 0 side effects.
   */
  queryResidentProfession(npcIdOrResidentId, options = {}) {
    const rejectResult = (reason, bound, occId, occLabelZh) =>
      Object.freeze({
        ok: false,
        bound,
        reason,
        occupationId: occId,
        occupationLabelZh: occLabelZh,
        professionId: null,
        professionLabelZh: null,
        kind: null,
        ambiguous: false,
        displayMode: occLabelZh ? 'legacy_only' : 'none',
        displayLabelZh: occLabelZh,
        grantsCraftSkill: false,
        canOccupyWorkplace: false,
        canProvidePostCapability: false,
        canAdviseCraft: false,
        onDuty: false,
        readOnly: true,
        sideEffects: _PROFESSION_READ_ONLY_SIDE_EFFECTS
      });

    if (!_isExactId(npcIdOrResidentId)) {
      return rejectResult('invalid_id', false, null, null);
    }
    const byResident = options?.byResidentId === true;
    const npcId = byResident
      ? this._residentBindings.get(npcIdOrResidentId) || null
      : (this._personas.has(npcIdOrResidentId) ? npcIdOrResidentId : null);
    if (!npcId) {
      return rejectResult(byResident ? 'missing_resident_binding' : 'unknown_npc', false, null, null);
    }
    const persona = this._personas.get(npcId);
    const binding = this._npcToResident.get(npcId) || null;
    if (options?.enabled !== true) {
      return rejectResult(
        'professions_disabled',
        Boolean(binding),
        persona.occupationId,
        persona.occupationLabelZh
      );
    }
    const state = this._runtimeStates.get(npcId) || null;
    const workAnchor = _isExactId(persona.workPos?.anchorType) ? persona.workPos.anchorType : null;
    const reqWorldId = _isExactId(options?.worldId)
      ? options.worldId
      : (binding?.worldId ?? this.worldId ?? undefined);
    if (binding?.worldId && reqWorldId && binding.worldId !== reqWorldId) {
      return rejectResult(
        'cross_world_binding',
        false,
        persona.occupationId,
        persona.occupationLabelZh
      );
    }
    const rp = this._getResidentProfessions();
    return rp.resolveNpcLifeOccupation({
      occupationId: persona.occupationId,
      occupationLabelZh: persona.occupationLabelZh,
      npcId: persona.npcId,
      residentId: binding ? binding.residentId : null,
      explicitBinding: Boolean(binding),
      ...(reqWorldId !== undefined ? { worldId: reqWorldId } : null),
      enabled: true,
      ...(options?.authority !== undefined ? { authority: options.authority } : null),
      ...(options?.inRoom !== undefined ? { inRoom: options.inRoom } : null),
      routineStateId: state ? state.routineStateId : 'sleeping_in_bed',
      isAsleepInBed: state ? Boolean(state.isAsleepInBed) : false,
      isShelteringFromWeather: state ? Boolean(state.isShelteringFromWeather) : false,
      ...(workAnchor ? { workPosAnchorId: workAnchor } : null),
      ...(options?.domainId !== undefined ? { domainId: options.domainId } : null),
      ...(options?.floorId !== undefined ? { floorId: options.floorId } : null),
      ...(options?.observer !== undefined ? { observer: options.observer } : null)
    });
  }

  _areNpcsAcquainted(pA, pB) {
    if (!pA || !pB || pA.npcId === pB.npcId) return false;
    return (
      pA.familyNpcIds.includes(pB.npcId) ||
      pA.neighborNpcIds.includes(pB.npcId) ||
      pA.acquaintanceNpcIds.includes(pB.npcId) ||
      pB.familyNpcIds.includes(pA.npcId) ||
      pB.neighborNpcIds.includes(pA.npcId) ||
      pB.acquaintanceNpcIds.includes(pA.npcId) ||
      (pA.streetBlockId && pA.streetBlockId === pB.streetBlockId)
    );
  }

  _maybeSpreadWordOfMouthDuringMicroChat(pA, pB, dayIndex = 0) {
    const vault = _ENGINE_PRIVATE_VAULT.get(this.affinityEngine);
    if (!vault) return null;
    const recA = _ensurePrivateNpcBondRecord(vault, pA.npcId);
    const recB = _ensurePrivateNpcBondRecord(vault, pB.npcId);

    const findSpreadTag = (rec) => {
      for (let i = rec.recentMemories.length - 1; i >= 0; i--) {
        const t = rec.recentMemories[i].tag;
        if (NEIGHBORHOOD_WORD_OF_MOUTH_RULES[t]) {
          return NEIGHBORHOOD_WORD_OF_MOUTH_RULES[t];
        }
        if (String(t).startsWith('heard_neighbor_praise_')) {
          return {
            rippleMemoryTag: t,
            gossipBubbleZh:
              t === 'heard_neighbor_praise_florist_seeds'
                ? '花铺新得的花种开得真香啊'
                : t === 'heard_neighbor_praise_roof_repair'
                  ? '听说那位街坊帮东巷补了瓦'
                  : '常来酒馆那位客官人真厚道',
            preferredDoorstepGiftType: t === 'heard_neighbor_praise_florist_seeds' ? 'fresh_bouquet' : 'warm_eggs'
          };
        }
      }
      return null;
    };

    const ruleA = findSpreadTag(recA);
    const ruleB = findSpreadTag(recB);
    if (ruleA && !recB.recentMemories.some((m) => m.tag === ruleA.rippleMemoryTag)) {
      this.affinityEngine.recordPlayerInteractionDeed(pB.npcId, ruleA.rippleMemoryTag, {
        persona: pB,
        dayIndex,
        subtle: true,
        preferredDoorstepGiftType: ruleA.preferredDoorstepGiftType
      });
      return ruleA.gossipBubbleZh;
    }
    if (ruleB && !recA.recentMemories.some((m) => m.tag === ruleB.rippleMemoryTag)) {
      this.affinityEngine.recordPlayerInteractionDeed(pA.npcId, ruleB.rippleMemoryTag, {
        persona: pA,
        dayIndex,
        subtle: true,
        preferredDoorstepGiftType: ruleB.preferredDoorstepGiftType
      });
      return ruleB.gossipBubbleZh;
    }

    const settlementGossip = vault.streetGossipBySettlement.get(pA.settlementId);
    if (settlementGossip && this._rng() < 0.35) {
      return settlementGossip.gossipBubbleZh;
    }
    return null;
  }

  _pickMicroChatterLineZh(pA, pB, shichen, weatherHazard) {
    let bucket = STREET_MICRO_CHATTER_POOL_ZH.market_and_craft;
    if (pA.settlementZoneType === 'subterranean' || pB.settlementZoneType === 'subterranean') {
      bucket = STREET_MICRO_CHATTER_POOL_ZH.subterranean_life;
    } else if (weatherHazard.triggersCivilianShelter) {
      bucket = STREET_MICRO_CHATTER_POOL_ZH.weather_omen_and_shelter;
    } else if (
      pA.occupationId === 'fisher' ||
      pB.occupationId === 'fisher' ||
      pA.occupationId === 'old_net_mender' ||
      pB.occupationId === 'old_net_mender'
    ) {
      bucket = STREET_MICRO_CHATTER_POOL_ZH.harbor_and_fish;
    } else if (shichen.macroBandId === 'dawn_awakening') {
      bucket = STREET_MICRO_CHATTER_POOL_ZH.general_morning;
    } else if (shichen.macroBandId === 'dusk_closing_and_tavern') {
      bucket = STREET_MICRO_CHATTER_POOL_ZH.dusk_and_tavern;
    }
    const line = bucket[Math.floor(this._rng() * bucket.length)];
    // Hard safety cap <= 14 chars
    return line.length <= 14 ? line : line.slice(0, 14);
  }

  _resolveSpecializedStopIntent(stopSpec, defaultSpeedMps = 1.65, oilLanternLit = false, homeLampLit = false) {
    if (!stopSpec || !stopSpec.targetPos) return null;
    return {
      goalType: 'point',
      targetPos: stopSpec.targetPos,
      arrivedRoutineStateId: stopSpec.arrivedRoutineStateId || 'visiting_specialized_building',
      arrivedPoseId: stopSpec.arrivedPoseId || 'tend_shop_abacus',
      transitRoutineStateId: stopSpec.transitRoutineStateId || 'walking_to_specialized_building',
      transitPoseId: stopSpec.transitPoseId || 'walk_natural_stride',
      desiredSpeedMps: Number(stopSpec.desiredSpeedMps) || defaultSpeedMps,
      oilLanternLit,
      homeLampLit,
      isAsleepOnArrival: false,
      transitActivityZh: stopSpec.transitActivityZh || stopSpec.activityLabelZh,
      activityLabelZh: stopSpec.activityLabelZh,
      specializedBuildingId: stopSpec.buildingId || stopSpec.targetPos.buildingId || null,
      specializedBuildingClass: stopSpec.buildingClassName || stopSpec.targetPos.buildingClassName || null
    };
  }

  _resolveIntendedGoalForPersona(persona, hour, shichen, weatherHazard) {
    const occMeta = NPC_LIFE_OCCUPATION_CATALOG[persona.occupationId] || NPC_LIFE_OCCUPATION_CATALOG.farmer;
    const isSubterranean = persona.settlementZoneType === 'subterranean';
    const isNightCurfew = hour >= 21.0 || hour < 5.0;
    const specSched = persona.specializedBuildingSchedule || null;

    // Special inverted schedule for Night Watchman (`更夫`: patrols 21:00 - 05:00, sleeps daytime, preps at dusk)
    if (persona.occupationId === 'night_watchman') {
      if (isNightCurfew) {
        return {
          goalType: 'night_patrol_loop',
          desiredRoutineStateId: 'patrolling_night_streets',
          desiredPoseId: 'watchman_lantern_clapper_patrol',
          desiredSpeedMps: 1.45,
          oilLanternLit: true,
          homeLampLit: false,
          isAsleep: false,
          activityLabelZh: occMeta.workActivityZh
        };
      }
      if (hour >= 5.0 && hour < 6.8) {
        return {
          goalType: 'point',
          targetPos: persona.homePos,
          arrivedRoutineStateId: 'sleeping_in_bed',
          arrivedPoseId: 'sleeping_in_bed',
          transitRoutineStateId: 'returning_home_from_watch',
          transitPoseId: occMeta.commutePoseId,
          desiredSpeedMps: 1.55,
          oilLanternLit: false,
          homeLampLit: false,
          isAsleepOnArrival: true,
          activityLabelZh: occMeta.commuteActivityZh
        };
      }
      if (hour >= 6.8 && hour < 17.5) {
        return {
          goalType: 'point',
          targetPos: persona.homePos,
          arrivedRoutineStateId: 'sleeping_in_bed',
          arrivedPoseId: 'sleeping_in_bed',
          transitRoutineStateId: 'returning_home_from_watch',
          transitPoseId: occMeta.commutePoseId,
          desiredSpeedMps: 1.5,
          oilLanternLit: false,
          homeLampLit: false,
          isAsleepOnArrival: true,
          activityLabelZh: '拉上木窗帘卧床补眠休整'
        };
      }
      return {
        goalType: 'point',
        targetPos: persona.leisurePos,
        arrivedRoutineStateId: 'dusk_lantern_prep_and_supper',
        arrivedPoseId: 'tavern_seated_mug_toast',
        transitRoutineStateId: 'walking_to_supper',
        transitPoseId: 'civilian_casual_stroll',
        desiredSpeedMps: 1.55,
        oilLanternLit: false,
        homeLampLit: true,
        isAsleepOnArrival: false,
        activityLabelZh: occMeta.closingActivityZh
      };
    }

    // Night-shift / curfew City Patrol Guard & Prison Warder Guard patrol streets / bastion prison with warm lantern during 21:00 - 05:00
    if (
      (persona.occupationId === 'city_patrol_guard' || persona.occupationId === 'prison_warder_guard') &&
      isNightCurfew
    ) {
      const hasNightDuty =
        persona.occupationId === 'prison_warder_guard' || (hashLifeAiSeed(persona.npcId) & 1) === 0;
      if (hasNightDuty) {
        return {
          goalType: 'night_patrol_loop',
          desiredRoutineStateId: 'patrolling_night_streets',
          desiredPoseId: 'night_guard_lantern_halberd_patrol',
          desiredSpeedMps: 1.65,
          oilLanternLit: true,
          homeLampLit: false,
          isAsleep: false,
          specializedBuildingId: specSched?.nightStop?.buildingId || null,
          specializedBuildingClass: specSched?.nightStop?.buildingClassName || null,
          activityLabelZh:
            specSched?.nightStop?.activityLabelZh || '提防风暖灯披甲执行宵禁夜巡'
        };
      }
    }

    // 1. Hai-Yin Shichen (21:00 - 05:00) Curfew & Bedtime Slumber (`亥-寅时`)
    if (hour >= persona.bedtimeHour || hour < persona.wakeHour) {
      return {
        goalType: 'point',
        targetPos: persona.homePos,
        arrivedRoutineStateId: 'sleeping_in_bed',
        arrivedPoseId: 'sleeping_in_bed',
        transitRoutineStateId: 'returning_home_for_curfew',
        transitPoseId:
          !persona.hasRainproofGear && !isSubterranean && weatherHazard.triggersCivilianShelter
            ? 'holding_head_shelter_jog'
            : 'civilian_evening_walk_home',
        desiredSpeedMps:
          !persona.hasRainproofGear && !isSubterranean && weatherHazard.triggersCivilianShelter
            ? 3.35
            : 1.75,
        oilLanternLit: false,
        homeLampLit: false,
        isAsleepOnArrival: true,
        activityLabelZh: '回家吹灭床头油灯安寝入睡'
      };
    }

    // 2. Sudden Precipitation / Blizzard Shelter Override for Unarmored/Uncaped Surface Civilians
    if (!isSubterranean && !persona.hasRainproofGear && weatherHazard.triggersCivilianShelter) {
      const shelterNarrative = weatherHazard.isSnowOrBlizzard
        ? `在${persona.shelterPos.labelZh}跺脚掸雪搓手避寒闲聊`
        : `钻进${persona.shelterPos.labelZh}抖落衣袖雨水与街坊闲聊避雨`;
      return {
        goalType: 'weather_shelter',
        targetPos: persona.shelterPos,
        arrivedRoutineStateId: 'sheltering_under_eaves_chat',
        arrivedPoseId: 'eaves_shake_raindrops_and_chat',
        transitRoutineStateId: 'holding_head_shelter_jog',
        transitPoseId: 'holding_head_shelter_jog',
        desiredSpeedMps: 3.45,
        oilLanternLit: false,
        homeLampLit: hour >= 18.0,
        isAsleepOnArrival: false,
        activityLabelZh: shelterNarrative
      };
    }

    // 3. Mao-Chen Shichen (05:00 - 09:00) Dawn Awakening, Rustic Well / Florist Barrel Watering & Morning Commute (`卯-辰时`)
    if (hour < 9.0) {
      if (hour < persona.departForWorkHour && !specSched?.dawnStop?.earlyBirdImmediate) {
        return {
          goalType: 'point',
          targetPos: persona.doorstepPos,
          arrivedRoutineStateId: 'dawn_doorstep_stretch',
          arrivedPoseId: 'morning_door_push_and_stretch',
          transitRoutineStateId: 'dawn_getting_out_of_bed',
          transitPoseId: 'morning_door_push_and_stretch',
          desiredSpeedMps: 1.25,
          oilLanternLit: false,
          homeLampLit: hour < 6.2,
          isAsleepOnArrival: false,
          activityLabelZh: '起床推开木门伸懒腰呼吸晨风'
        };
      }
      if (specSched?.dawnStop) {
        return this._resolveSpecializedStopIntent(specSched.dawnStop, 1.72, isSubterranean, false);
      }
      return {
        goalType: 'point',
        targetPos: persona.workPos,
        arrivedRoutineStateId: 'working_at_station',
        arrivedPoseId: occMeta.workPoseId,
        transitRoutineStateId: 'commuting_to_workstation',
        transitPoseId: occMeta.commutePoseId,
        desiredSpeedMps: 1.75,
        oilLanternLit: isSubterranean,
        homeLampLit: false,
        isAsleepOnArrival: false,
        transitActivityZh: occMeta.commuteActivityZh,
        activityLabelZh: occMeta.workActivityZh
      };
    }

    // 4. Si-Wei Shichen (09:00 - 15:00) Daytime Specialized Building Work, Shopping, Luthier Testing, Prison Escort & Field Labor (`巳-未时`)
    if (hour < persona.packUpHour) {
      if (specSched?.daytimeStop) {
        return this._resolveSpecializedStopIntent(specSched.daytimeStop, 1.68, isSubterranean, false);
      }
      if (
        persona.occupationId === 'wandering_peddler' ||
        persona.occupationId === 'city_patrol_guard' ||
        persona.occupationId === 'street_urchin_child'
      ) {
        return {
          goalType: 'day_circuit_loop',
          desiredRoutineStateId: 'working_mobile_street_circuit',
          desiredPoseId: occMeta.workPoseId,
          desiredSpeedMps: persona.occupationId === 'street_urchin_child' ? 2.25 : 1.5,
          oilLanternLit: false,
          homeLampLit: false,
          isAsleep: false,
          activityLabelZh: occMeta.workActivityZh
        };
      }
      return {
        goalType: 'point',
        targetPos: persona.workPos,
        arrivedRoutineStateId: 'working_at_station',
        arrivedPoseId: occMeta.workPoseId,
        transitRoutineStateId: 'commuting_to_workstation',
        transitPoseId: occMeta.commutePoseId,
        desiredSpeedMps: 1.7,
        oilLanternLit: isSubterranean,
        homeLampLit: false,
        isAsleepOnArrival: false,
        activityLabelZh: occMeta.workActivityZh
      };
    }

    // 5. Shen-Xu Shichen (15:00 - 21:00) Dusk Specialized Venues (Auction House, Silk Boutique, Three-Story Banquet, Rustic Cottage Hearth, Tavern) (`申-戌时`)
    if (specSched?.duskStop && hour >= (specSched.duskStop.startHour ?? persona.leisureStartHour)) {
      return this._resolveSpecializedStopIntent(specSched.duskStop, 1.58, hour >= 18.2, true);
    }

    if (
      persona.occupationId === 'tavern_landlady' ||
      persona.occupationId === 'errand_apprentice' ||
      persona.occupationId === 'wandering_lute_minstrel'
    ) {
      const eveningPose =
        persona.occupationId === 'wandering_lute_minstrel'
          ? 'playing_oak_lute_by_hearth'
          : occMeta.workPoseId;
      const eveningDesc =
        persona.occupationId === 'wandering_lute_minstrel'
          ? '坐在酒楼或酒馆篝火旁拨弹鲁特琴吟唱异界民谣'
          : occMeta.closingActivityZh;
      return {
        goalType: 'point',
        targetPos: persona.leisurePos,
        arrivedRoutineStateId: 'evening_tavern_hearth_host',
        arrivedPoseId: eveningPose,
        transitRoutineStateId: 'walking_to_tavern_hearth',
        transitPoseId: occMeta.commutePoseId,
        desiredSpeedMps: 1.65,
        oilLanternLit: hour >= 18.2,
        homeLampLit: false,
        isAsleepOnArrival: false,
        specializedBuildingId: persona.leisurePos?.buildingId || null,
        specializedBuildingClass: persona.leisurePos?.buildingClassName || null,
        activityLabelZh: eveningDesc
      };
    }

    if (hour < persona.leisureStartHour) {
      return {
        goalType: 'point',
        targetPos: persona.workPos,
        arrivedRoutineStateId: 'closing_stall_wooden_shutters',
        arrivedPoseId: 'closing_stall_wooden_shutters',
        transitRoutineStateId: 'closing_stall_wooden_shutters',
        transitPoseId: 'closing_stall_wooden_shutters',
        desiredSpeedMps: 1.4,
        oilLanternLit: false,
        homeLampLit: false,
        isAsleepOnArrival: false,
        activityLabelZh: occMeta.closingActivityZh
      };
    }

    if (specSched?.duskStop) {
      return this._resolveSpecializedStopIntent(specSched.duskStop, 1.58, hour >= 18.2, true);
    }

    const isCampfireSeat = persona.leisurePos.anchorType.includes('campfire') || persona.leisurePos.anchorType.includes('hearth');
    const leisureSeatRoll = hashLifeAiSeed(`${persona.npcId}_evening`) % 3;
    const eveningPose = isCampfireSeat
      ? leisureSeatRoll === 0
        ? 'listening_to_lute_nodding'
        : 'campfire_rub_hands_warmth'
      : leisureSeatRoll === 0
        ? 'listening_to_lute_nodding'
        : 'tavern_seated_mug_toast';
    const eveningLabel = isCampfireSeat
      ? '围坐在篝火旁烤火搓手听吟游琴师弹唱'
      : '与熟识街坊在临河酒馆木桌旁举杯小酌听鲁特琴';

    return {
      goalType: 'point',
      targetPos: persona.leisurePos,
      arrivedRoutineStateId: 'evening_tavern_or_campfire_social',
      arrivedPoseId: eveningPose,
      transitRoutineStateId: 'strolling_in_group_to_tavern',
      transitPoseId: 'civilian_group_evening_stroll',
      desiredSpeedMps: 1.6,
      oilLanternLit: hour >= 18.4,
      homeLampLit: true,
      isAsleepOnArrival: false,
      activityLabelZh: eveningLabel
    };
  }

  _stepPositionToward(state, targetPos, speedMps, dt) {
    const dx = targetPos.x - state.position.x;
    const dz = targetPos.z - state.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist <= 0.12 || speedMps <= 0 || dt <= 0) {
      state.position.x = targetPos.x;
      state.position.y = targetPos.y;
      state.position.z = targetPos.z;
      state.moveSpeedMps = 0;
      return true;
    }
    const step = Math.min(dist, speedMps * dt);
    state.position.x += (dx / dist) * step;
    state.position.z += (dz / dist) * step;
    state.position.y = targetPos.y;
    state.facingYawRad = Math.atan2(dx, dz);
    state.moveSpeedMps = speedMps;
    return step >= dist - 0.12;
  }

  /**
   * Advances all registered NPCs across the 24-hour (12-Shichen) + specialized-building + dynamic weather state machine.
   */
  tickNpcLifeRoutines(dtInput, worldClock, weatherId = 'clear', playerPos = null) {
    const dt = _clamp(Number(dtInput) || 0.016, 0, 30);
    this._elapsedSimSeconds += dt;
    this._tickCounter += 1;

    const hour = normalizeRoutineHour(worldClock);
    const dayIndex =
      worldClock && typeof worldClock === 'object' && Number.isFinite(Number(worldClock.day))
        ? Math.floor(Number(worldClock.day))
        : 0;
    const shichen = resolveShichenFromHour(hour);
    const weatherHazard = classifyRoutineWeatherHazard(weatherId);
    const isNightCurfew = hour >= 21.0 || hour < 5.0;

    const activeList = [];

    // Pass 1: Update individual routine intents, weather shelter sprints, locomotion, and night trespass checks
    for (const [npcId, persona] of this._personas.entries()) {
      const state = this._runtimeStates.get(npcId);
      state.shichenId = shichen.id;
      state.shichenLabelZh = shichen.labelZh;
      state.macroPhaseId = shichen.macroBandId;
      state.intrusionConfrontation = null;

      // Cancel active street chat if sudden rain/snow requires immediate shelter jog or curfew begins
      if (state.chatRemainingSec > 0) {
        const mustBreakForRain =
          !persona.hasRainproofGear &&
          persona.settlementZoneType !== 'subterranean' &&
          weatherHazard.triggersCivilianShelter &&
          !state.isShelteringFromWeather;
        if (mustBreakForRain || isNightCurfew) {
          state.chatRemainingSec = 0;
          state.chatPartnerNpcId = null;
          state.ambientBubbleZh = null;
        } else {
          state.chatRemainingSec = Math.max(0, state.chatRemainingSec - dt);
          if (state.chatRemainingSec <= 0) {
            state.chatPartnerNpcId = null;
            state.ambientBubbleZh = null;
          }
        }
      }

      // Check nighttime civilian dwelling intrusion (`亥-寅时` player sneaking inside a private home)
      let handlingIntruder = false;
      if (isNightCurfew && playerPos && Number.isFinite(Number(playerPos.x))) {
        const playerDistToHome = _distXZ(playerPos, persona.homePos);
        const playerDistToActor = _distXZ(playerPos, state.position);

        if (
          persona.occupationId !== 'night_watchman' &&
          playerDistToHome < persona.homeInteriorRadiusM &&
          Math.abs((Number(playerPos.y) || 0) - persona.homePos.y) < 4.5
        ) {
          handlingIntruder = true;
          const demeanor = this.affinityEngine.evaluateOrganicNpcDemeanor(npcId, {
            persona,
            worldClock: hour,
            weatherId,
            dayIndex
          });
          state.isAsleepInBed = false;
          state.homeLampLit = true;
          state.moveSpeedMps = 0;
          state.facingYawRad = Math.atan2(
            playerPos.x - state.position.x,
            playerPos.z - state.position.z
          );

          if (demeanor.stanceKey === 'close_kin_confidant') {
            state.routineStateId = 'awakened_by_trusted_friend_at_night';
            state.poseAnimationId = 'bedside_lamp_hushed_concern';
            state.activityLabelZh = '披衣点亮床头小灯低声关切询问';
            const line = '深更半夜怎么摸进屋里来了？快小声些莫惊动了巡夜更夫，可是遇上什么急难事了？';
            state.ambientBubbleZh = '半夜怎来了？可是有急事？';
            state.intrusionConfrontation = Object.freeze({
              confronted: true,
              hostileAlarm: false,
              speakerNpcId: npcId,
              speakerNameZh: persona.nameZh,
              shoutLineZh: line
            });
          } else {
            state.routineStateId = 'confronting_night_intruder';
            state.poseAnimationId = 'night_lantern_challenge_point';
            state.activityLabelZh = '惊醒掌灯厉声喝问私闯民宅者';
            const line = '什么人？！深更半夜私闯民宅，再不退下我可要敲铜盆喊巡城卫兵拿人了！';
            state.ambientBubbleZh = '什么人？半夜私闯民宅！';
            state.intrusionConfrontation = Object.freeze({
              confronted: true,
              hostileAlarm: true,
              speakerNpcId: npcId,
              speakerNameZh: persona.nameZh,
              shoutLineZh: line
            });

            // Record concrete memory `'caught_trespassing_at_night'` with debounce
            const vault = _ENGINE_PRIVATE_VAULT.get(this.affinityEngine);
            const privRec = _ensurePrivateNpcBondRecord(vault, npcId);
            if (this._tickCounter - privRec.lastTrespassRecordTick > 30) {
              privRec.lastTrespassRecordTick = this._tickCounter;
              this.affinityEngine.recordPlayerInteractionDeed(
                npcId,
                'caught_trespassing_at_night',
                { persona, dayIndex }
              );
            }
          }
        } else if (
          (persona.occupationId === 'night_watchman' ||
            persona.occupationId === 'city_patrol_guard' ||
            persona.occupationId === 'prison_warder_guard') &&
          playerDistToActor < 6.5
        ) {
          // Check if player is currently trespassing inside ANY nearby civilian home while watchman passes
          for (const [, resPersona] of this._personas.entries()) {
            if (
              resPersona.npcId !== npcId &&
              _distXZ(playerPos, resPersona.homePos) < resPersona.homeInteriorRadiusM
            ) {
              handlingIntruder = true;
              state.routineStateId = 'watchman_challenging_intruder';
              state.poseAnimationId = 'night_lantern_challenge_point';
              state.oilLanternLit = true;
              state.moveSpeedMps = 0;
              state.facingYawRad = Math.atan2(
                playerPos.x - state.position.x,
                playerPos.z - state.position.z
              );
              state.activityLabelZh = '举起暖光油灯厉声盘查夜闯民宅者';
              state.ambientBubbleZh = '站住！宵禁擅闯民宅！';
              state.intrusionConfrontation = Object.freeze({
                confronted: true,
                hostileAlarm: true,
                speakerNpcId: npcId,
                speakerNameZh: persona.nameZh,
                shoutLineZh: `站住！亥寅宵禁时辰擅闯${resPersona.nameZh}家宅院，立刻退出来报上名号！`
              });
              break;
            }
          }
        }
      }

      if (!handlingIntruder && state.chatRemainingSec > 0 && state.chatPartnerNpcId) {
        // Currently paused in face-to-face street greeting (6~10 seconds)
        const partnerState = this._runtimeStates.get(state.chatPartnerNpcId);
        if (partnerState) {
          state.facingYawRad = Math.atan2(
            partnerState.position.x - state.position.x,
            partnerState.position.z - state.position.z
          );
        }
        state.moveSpeedMps = 0;
        state.routineStateId = 'street_acquaintance_greeting_chat';
        state.poseAnimationId = 'street_face_to_face_chat_gesture';
        state.activityLabelZh = '在街巷驻足与熟识街坊比划寒暄';
      } else if (!handlingIntruder) {
        const intent = this._resolveIntendedGoalForPersona(persona, hour, shichen, weatherHazard);
        state.oilLanternLit = Boolean(intent.oilLanternLit);
        state.homeLampLit = Boolean(intent.homeLampLit);
        state.activeSpecializedBuildingId = intent.specializedBuildingId || null;
        state.activeSpecializedBuildingClass = intent.specializedBuildingClass || null;

        if (intent.goalType === 'night_patrol_loop' || intent.goalType === 'day_circuit_loop') {
          const wp = persona.patrolWaypoints[state.patrolWaypointIndex % persona.patrolWaypoints.length];
          state.targetPos = { x: wp.x, y: wp.y, z: wp.z };
          const arrived = this._stepPositionToward(state, wp, intent.desiredSpeedMps, dt);
          if (arrived) {
            state.patrolWaypointIndex = (state.patrolWaypointIndex + 1) % persona.patrolWaypoints.length;
          }
          state.isShelteringFromWeather = false;
          state.isAsleepInBed = false;
          state.routineStateId = intent.desiredRoutineStateId;
          state.poseAnimationId =
            weatherHazard.triggersCivilianShelter && persona.hasRainproofGear
              ? 'oiled_cape_or_armor_rain_patrol'
              : intent.desiredPoseId;
          state.activityLabelZh = intent.activityLabelZh;
        } else if (intent.goalType === 'weather_shelter') {
          state.targetPos = { x: intent.targetPos.x, y: intent.targetPos.y, z: intent.targetPos.z };
          const arrived = this._stepPositionToward(state, intent.targetPos, intent.desiredSpeedMps, dt);
          state.isAsleepInBed = false;
          state.activeSpecializedBuildingId = null;
          state.activeSpecializedBuildingClass = null;
          if (arrived) {
            state.isShelteringFromWeather = true;
            state.routineStateId = intent.arrivedRoutineStateId;
            state.poseAnimationId = intent.arrivedPoseId;
            state.activityLabelZh = intent.activityLabelZh;
            if (!state.ambientBubbleZh && this._rng() < 0.18) {
              state.ambientBubbleZh = this._pickMicroChatterLineZh(persona, persona, shichen, weatherHazard);
            }
          } else {
            state.isShelteringFromWeather = false;
            state.routineStateId = intent.transitRoutineStateId;
            state.poseAnimationId = intent.transitPoseId;
            state.activityLabelZh = `小跑赶往${persona.shelterPos.labelZh}躲避风雪急雨`;
            state.ambientBubbleZh = null;
          }
        } else {
          state.targetPos = { x: intent.targetPos.x, y: intent.targetPos.y, z: intent.targetPos.z };
          const arrived = this._stepPositionToward(state, intent.targetPos, intent.desiredSpeedMps, dt);
          state.isShelteringFromWeather = false;
          if (arrived) {
            state.isAsleepInBed = Boolean(intent.isAsleepOnArrival);
            state.routineStateId = intent.arrivedRoutineStateId;
            state.poseAnimationId = intent.arrivedPoseId;
            state.activityLabelZh = intent.activityLabelZh;
          } else {
            state.isAsleepInBed = false;
            state.routineStateId = intent.transitRoutineStateId;
            state.poseAnimationId = intent.transitPoseId;
            state.activityLabelZh = intent.transitActivityZh || intent.activityLabelZh;
          }
          if (state.chatRemainingSec <= 0) {
            state.ambientBubbleZh = null;
          }
        }
      }

      activeList.push({ persona, state });
    }

    // Pass 2: Pairwise Street-Passing Acquaintance Micro-Chat (< 3.2m during daytime/commute/dusk)
    // Also spreads neighborhood word-of-mouth praise naturally during micro-chats!
    if (!isNightCurfew) {
      for (let i = 0; i < activeList.length; i++) {
        const a = activeList[i];
        if (
          a.state.isAsleepInBed ||
          a.state.chatRemainingSec > 0 ||
          a.state.routineStateId === 'holding_head_shelter_jog' ||
          a.state.intrusionConfrontation
        ) {
          continue;
        }
        for (let j = i + 1; j < activeList.length; j++) {
          const b = activeList[j];
          if (
            b.state.isAsleepInBed ||
            b.state.chatRemainingSec > 0 ||
            b.state.routineStateId === 'holding_head_shelter_jog' ||
            b.state.intrusionConfrontation
          ) {
            continue;
          }
          if (Math.abs(a.state.position.y - b.state.position.y) > 3.5) continue;
          const dist = _distXZ(a.state.position, b.state.position);
          if (dist >= 3.2) continue;
          if (!this._areNpcsAcquainted(a.persona, b.persona)) continue;

          const pairKey =
            a.persona.npcId < b.persona.npcId
              ? `${a.persona.npcId}|${b.persona.npcId}`
              : `${b.persona.npcId}|${a.persona.npcId}`;
          const cooldownUntil = this._pairChatCooldowns.get(pairKey) || -999;
          if (this._elapsedSimSeconds < cooldownUntil) continue;

          // Probabilistic natural encounter pause (6 ~ 10 seconds)
          if (this._rng() < 0.42) {
            const chatDur = 6.0 + this._rng() * 4.0;
            this._pairChatCooldowns.set(pairKey, this._elapsedSimSeconds + 48.0);

            const gossipLine = this._maybeSpreadWordOfMouthDuringMicroChat(a.persona, b.persona, dayIndex);
            const rawLineA = gossipLine || this._pickMicroChatterLineZh(a.persona, b.persona, shichen, weatherHazard);
            const lineA = rawLineA.length <= 14 ? rawLineA : rawLineA.slice(0, 14);
            const lineB = this._pickMicroChatterLineZh(b.persona, a.persona, shichen, weatherHazard);

            a.state.chatPartnerNpcId = b.persona.npcId;
            a.state.chatRemainingSec = chatDur;
            a.state.routineStateId = 'street_acquaintance_greeting_chat';
            a.state.poseAnimationId = 'street_face_to_face_chat_gesture';
            a.state.moveSpeedMps = 0;
            a.state.ambientBubbleZh = lineA;
            a.state.activityLabelZh = `在街巷驻足与${b.persona.nameZh}寒暄闲聊`;
            a.state.facingYawRad = Math.atan2(
              b.state.position.x - a.state.position.x,
              b.state.position.z - a.state.position.z
            );

            b.state.chatPartnerNpcId = a.persona.npcId;
            b.state.chatRemainingSec = chatDur;
            b.state.routineStateId = 'street_acquaintance_greeting_chat';
            b.state.poseAnimationId = 'street_face_to_face_chat_gesture';
            b.state.moveSpeedMps = 0;
            b.state.ambientBubbleZh = lineB;
            b.state.activityLabelZh = `在街巷驻足与${a.persona.nameZh}寒暄闲聊`;
            b.state.facingYawRad = Math.atan2(
              a.state.position.x - b.state.position.x,
              a.state.position.z - b.state.position.z
            );
            break;
          }
        }
      }
    }

    // Build clean snapshot array (3D spatial runtime fields + strictly zero-number UI demeanor projection when near player)
    const snapshots = [];
    for (const { persona, state } of activeList) {
      const nearPlayer =
        playerPos &&
        Number.isFinite(Number(playerPos.x)) &&
        _distXZ(playerPos, state.position) <= 8.0;

      const playerEncounterDemeanor = nearPlayer
        ? this.affinityEngine.evaluateOrganicNpcDemeanor(persona.npcId, {
            persona,
            worldClock: hour,
            weatherId,
            dayIndex
          })
        : null;

      snapshots.push(
        Object.freeze({
          npcId: persona.npcId,
          nameZh: persona.nameZh,
          occupationId: persona.occupationId,
          occupationLabelZh: persona.occupationLabelZh,
          settlementZoneType: persona.settlementZoneType,
          hasRainproofGear: persona.hasRainproofGear,
          position: Object.freeze({
            x: Number(state.position.x.toFixed(3)),
            y: Number(state.position.y.toFixed(3)),
            z: Number(state.position.z.toFixed(3))
          }),
          facingYawRad: Number(state.facingYawRad.toFixed(4)),
          shichenId: state.shichenId,
          shichenLabelZh: state.shichenLabelZh,
          macroPhaseId: state.macroPhaseId,
          routineStateId: state.routineStateId,
          poseAnimationId: state.poseAnimationId,
          activityLabelZh: state.activityLabelZh,
          activeSpecializedBuildingId: state.activeSpecializedBuildingId,
          activeSpecializedBuildingClass: state.activeSpecializedBuildingClass,
          isShelteringFromWeather: state.isShelteringFromWeather,
          isAsleepInBed: state.isAsleepInBed,
          oilLanternLit: state.oilLanternLit,
          homeLampLit: state.homeLampLit,
          chatPartnerNpcId: state.chatPartnerNpcId,
          ambientBubbleZh: state.ambientBubbleZh,
          intrusionConfrontation: state.intrusionConfrontation,
          playerEncounterDemeanor
        })
      );
    }

    return Object.freeze({
      shichenId: shichen.id,
      shichenLabelZh: shichen.labelZh,
      macroPhaseId: shichen.macroBandId,
      weatherId: weatherHazard.normalizedWeatherId,
      precipitationShelterActive: weatherHazard.triggersCivilianShelter,
      npcStates: Object.freeze(snapshots)
    });
  }

  /**
   * Returns a strictly UI-safe NPC observation & demeanor card.
   * Guaranteed 0 numeric fields and 0 percentage fields across the entire object graph.
   */
  getUiSafeNpcInspectionCard(npcId, context = {}) {
    const persona = this._personas.get(String(npcId));
    const state = this._runtimeStates.get(String(npcId));
    const demeanor = this.affinityEngine.evaluateOrganicNpcDemeanor(npcId, {
      ...context,
      persona
    });

    const includeProfession = context?.includeProfession === true;
    const profession = includeProfession
      ? this.queryResidentProfession(String(npcId), {
          enabled: context?.professionsEnabled === true,
          authority: context?.authority,
          inRoom: context?.inRoom,
          worldId: context?.worldId,
          observer: context?.observer
        })
      : undefined;

    return Object.freeze({
      npcId: String(npcId),
      nameZh: persona ? persona.nameZh : demeanor.npcNameZh,
      occupationId: persona ? persona.occupationId : demeanor.occupationId,
      occupationLabelZh: persona ? persona.occupationLabelZh : demeanor.occupationLabelZh,
      personalityLabelZh: persona ? persona.personalityLabelZh : '质朴街坊',
      quirkHabitZh: persona ? persona.quirkHabitZh : '日出而作，日落而息',
      shichenLabelZh: state ? state.shichenLabelZh : '午时',
      currentActivityZh: state ? state.activityLabelZh : '在街巷日常忙活',
      routineStateId: state ? state.routineStateId : 'working_at_station',
      activeSpecializedBuildingId: state ? state.activeSpecializedBuildingId : null,
      ambientBubbleZh: state ? state.ambientBubbleZh : null,
      demeanor,
      ...(includeProfession ? { profession } : null)
    });
  }

  serialize() {
    return Object.freeze({
      contractVersion: 1,
      hiddenNpcAffinityCipherBlob: this.affinityEngine.serializeOpaqueBondSnapshot()
    });
  }

  hydrate(snapshot) {
    return this.affinityEngine.hydrate(snapshot);
  }

  restore(snapshot) {
    return this.hydrate(snapshot);
  }
}

// ============================================================================
// 9. Optional Three.js Duck-Typed Rig & Lantern Pose Applier (Zero Smooth Prims)
// ============================================================================

export function applyNpcLifeRoutineToActor3D(actorGroup, npcSnapshot, elapsedSec = 0) {
  if (!actorGroup || !npcSnapshot) return false;
  if (actorGroup.position && npcSnapshot.position) {
    actorGroup.position.x = npcSnapshot.position.x;
    actorGroup.position.y = npcSnapshot.position.y + (npcSnapshot.isAsleepInBed ? 0.38 : 0);
    actorGroup.position.z = npcSnapshot.position.z;
  }
  if (actorGroup.rotation) {
    actorGroup.rotation.y = npcSnapshot.facingYawRad || 0;
    actorGroup.rotation.x = npcSnapshot.isAsleepInBed ? -Math.PI * 0.5 : 0;
  }

  const ud = actorGroup.userData || (actorGroup.userData = {});
  if (ud.lanternLight && typeof ud.lanternLight === 'object') {
    ud.lanternLight.visible = Boolean(npcSnapshot.oilLanternLit);
    if (npcSnapshot.oilLanternLit && typeof ud.lanternLight.intensity === 'number') {
      ud.lanternLight.intensity = 1.35 + Math.sin(elapsedSec * 7.3) * 0.12;
    }
  }

  const joints = ud._scheduleRigJoints;
  if (joints) {
    const pose = npcSnapshot.poseAnimationId;
    if (pose === 'holding_head_shelter_jog') {
      if (joints.rightArm?.rotation) joints.rightArm.rotation.x = -2.15;
      if (joints.leftArm?.rotation) joints.leftArm.rotation.x = Math.sin(elapsedSec * 11.0) * 0.85;
    } else if (pose === 'street_face_to_face_chat_gesture' || pose === 'eaves_shake_raindrops_and_chat') {
      if (joints.rightArm?.rotation) joints.rightArm.rotation.x = -0.65 + Math.sin(elapsedSec * 4.2) * 0.35;
      if (joints.leftArm?.rotation) joints.leftArm.rotation.x = -0.35 + Math.cos(elapsedSec * 3.6) * 0.22;
    } else if (pose === 'morning_door_push_and_stretch') {
      const stretch = -2.4 + Math.sin(elapsedSec * 2.0) * 0.25;
      if (joints.rightArm?.rotation) joints.rightArm.rotation.x = stretch;
      if (joints.leftArm?.rotation) joints.leftArm.rotation.x = stretch;
    }
  }
  return true;
}

export default {
  CONCRETE_INTERACTION_MEMORY_CATALOG,
  CONCRETE_INTERACTION_MEMORY_IDS,
  NEIGHBORHOOD_WORD_OF_MOUTH_RULES,
  NPC_LIFE_OCCUPATION_CATALOG,
  NPC_LIFE_OCCUPATION_IDS,
  TWELVE_SHICHEN_SCHEDULE_TABLE,
  STREET_MICRO_CHATTER_POOL_ZH,
  HiddenAffinityEngine,
  propagateNeighborhoodWordOfMouth,
  NpcLifePersona,
  NpcDailyLifeRoutineDirector,
  generateCommunityNpcLifePersonas,
  normalizeRoutineHour,
  resolveShichenFromHour,
  classifyRoutineWeatherHazard,
  applyNpcLifeRoutineToActor3D,
  hashLifeAiSeed,
  createLifeAiSeededRng
};
