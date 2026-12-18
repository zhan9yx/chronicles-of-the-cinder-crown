/**
 * @file src/dev/showcase/Turn24ShowcaseExtensions.js
 * Turn-24 Showcase Extensions for asset-viewer.html:
 *   1. 17-clade (+ intelligent humanoid fallback) creature classification and
 *      species-authentic life, social, and combat action catalog + curated
 *      overrides for broken legacy clips (`preen`, `sleep`, clade `attack` /
 *      `attack_charge`).
 *   2. ShowcaseAnatomicalStabilizer: post-sample bone stabilizer eliminating
 *      idle leg jitter, backward elbows, inverted bird knees / quadruped hocks /
 *      front carpus buckles, over-folded bird wing wrists, and underground root
 *      sink on tiny creatures.
 *   3. Scale-aware ExtendedCreatureCueDriver with height-normalized root
 *      translations, mass-scaled cadence, full limb/wing/arachnid/slime/frog
 *      articulation, and smooth 0.22s quaternion-slerp pose cross-fade.
 *   4. LivingCreatureEye controller: procedural natural blinking, nocturnal
 *      pupil dilation with tapetum eyeshine, hostile crimson mood shift, and
 *      glossy wet cornea catchlights with strict idempotent GPU disposal.
 */

import * as THREE from 'three';

export const INTELLIGENCE_TIERS = Object.freeze({
  Instinct: 0,
  Low: 1,
  Medium: 2,
  High: 3,
});

export const PUPIL_SHAPES = Object.freeze({
  ROUND: 'Round',
  VERTICAL_SLIT: 'VerticalSlit',
  HORIZONTAL_RECT: 'HorizontalRect',
  GLOWING_CORE: 'GlowingCore',
});

export const CREATURE_CLADES = Object.freeze([
  'goblin',
  'skeleton',
  'boarfolk_pig',
  'wolf',
  'dog',
  'cat',
  'poultry_waterfowl',
  'sheep_goat',
  'bird_raptor',
  'bear',
  'deer',
  'slime',
  'spider',
  'frog',
  'lizardfolk',
  'horse_cattle',
  'ogre_troll',
  'humanoid',
]);

export const EXTENDED_EMERGENT_ACTIONS = Object.freeze([
  Object.freeze({ key: 'doze', label: '瞌睡', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 1.1 }),
  Object.freeze({ key: 'sleep', label: '睡觉', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 0.75 }),
  Object.freeze({ key: 'dance', label: '跳舞', minTier: INTELLIGENCE_TIERS.Medium, loopMode: 'loop', freq: 4.6 }),
  Object.freeze({ key: 'tantrum', label: '气急败坏', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 6.8 }),
  Object.freeze({ key: 'flee_panic', label: '落荒而逃', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 8.5 }),
]);

const DEFAULT_CROSSFADE_SEC = 0.22;

function freezeAction(spec) {
  return Object.freeze({
    key: spec.key,
    label: spec.label,
    category: spec.category || 'life',
    minTier: spec.minTier ?? INTELLIGENCE_TIERS.Instinct,
    loopMode: spec.loopMode || 'loop',
    freq: spec.freq ?? 2.2,
    windupSec: spec.windupSec ?? 0,
    strikeSec: spec.strikeSec ?? 0,
    recoverySec: spec.recoverySec ?? 0,
  });
}

/**
 * Master registry of every procedural cue supported by ExtendedCreatureCueDriver
 * (5 base emergent cues + rich 17-clade life, social, and combat choreography).
 */
export const CUE_SPEC_REGISTRY = Object.freeze({
  // Base 5 Turn-24 extended emergent actions
  doze: freezeAction({ key: 'doze', label: '瞌睡', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.1 }),
  sleep: freezeAction({ key: 'sleep', label: '睡觉', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.75 }),
  dance: freezeAction({ key: 'dance', label: '跳舞', category: 'social', minTier: INTELLIGENCE_TIERS.Medium, freq: 4.6 }),
  tantrum: freezeAction({ key: 'tantrum', label: '气急败坏', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 6.8 }),
  flee_panic: freezeAction({ key: 'flee_panic', label: '落荒而逃', category: 'life', minTier: INTELLIGENCE_TIERS.Low, freq: 8.5 }),

  // Birds / Poultry / Raptors
  preen: freezeAction({ key: 'preen', label: '理羽毛', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.85 }),
  ground_peck: freezeAction({ key: 'ground_peck', label: '低头啄食', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.6 }),
  rooster_crow: freezeAction({ key: 'rooster_crow', label: '引颈啼鸣', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.1 }),
  wing_fan_display: freezeAction({ key: 'wing_fan_display', label: '展翼炫耀', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.0 }),
  ruffle_feathers: freezeAction({ key: 'ruffle_feathers', label: '抖羽蓬松', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.4 }),
  head_tuck_sleep: freezeAction({ key: 'head_tuck_sleep', label: '藏头而眠', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.85 }),
  beak_peck_spur: freezeAction({
    key: 'beak_peck_spur',
    label: '疾啄踢距',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 3.2,
    windupSec: 0.22,
    strikeSec: 0.16,
    recoverySec: 0.26,
  }),
  raptor_talon_dive: freezeAction({
    key: 'raptor_talon_dive',
    label: '俯冲抓击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.6,
    windupSec: 0.32,
    strikeSec: 0.22,
    recoverySec: 0.34,
  }),

  // Goblins
  loot_rummage: freezeAction({ key: 'loot_rummage', label: '翻找战利品', category: 'life', minTier: INTELLIGENCE_TIERS.Medium, freq: 3.8 }),
  cackle_taunt: freezeAction({ key: 'cackle_taunt', label: '怪笑挑衅', category: 'social', minTier: INTELLIGENCE_TIERS.Medium, freq: 5.4 }),
  bicker_quarrel: freezeAction({ key: 'bicker_quarrel', label: '推搡争吵', category: 'social', minTier: INTELLIGENCE_TIERS.Medium, freq: 4.8 }),
  cower_beg: freezeAction({ key: 'cower_beg', label: '畏缩求饶', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 4.2 }),
  nimble_stab: freezeAction({
    key: 'nimble_stab',
    label: '刁钻低刺',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 3.4,
    windupSec: 0.22,
    strikeSec: 0.14,
    recoverySec: 0.24,
  }),

  // Skeletons / Undead / Constructs
  bone_rattle_idle: freezeAction({ key: 'bone_rattle_idle', label: '骨节微响', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.6 }),
  jaw_clatter: freezeAction({ key: 'jaw_clatter', label: '空颌咔哒', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.2 }),
  guard_stand: freezeAction({ key: 'guard_stand', label: '执械肃立', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.1 }),
  dormant_slump: freezeAction({ key: 'dormant_slump', label: '休眠萎塌', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.6 }),
  rigid_hack: freezeAction({
    key: 'rigid_hack',
    label: '僵直重劈',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.0,
    windupSec: 0.42,
    strikeSec: 0.16,
    recoverySec: 0.36,
  }),

  // Boarfolk / Pigs
  snout_root_soil: freezeAction({ key: 'snout_root_soil', label: '拱土觅食', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.2 }),
  mud_wallow_roll: freezeAction({ key: 'mud_wallow_roll', label: '打滚蹭泥', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.1 }),
  tusk_scrape: freezeAction({ key: 'tusk_scrape', label: '磨牙刨地', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.0 }),
  war_dance: freezeAction({ key: 'war_dance', label: '战舞踏步', category: 'social', minTier: INTELLIGENCE_TIERS.Medium, freq: 4.0 }),
  tusk_gore: freezeAction({
    key: 'tusk_gore',
    label: '獠牙上挑',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.5,
    windupSec: 0.32,
    strikeSec: 0.16,
    recoverySec: 0.30,
  }),
  bull_charge: freezeAction({
    key: 'bull_charge',
    label: '低头冲锋',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.4,
    windupSec: 0.36,
    strikeSec: 0.28,
    recoverySec: 0.32,
  }),

  // Wolves / Dogs
  pack_howl: freezeAction({ key: 'pack_howl', label: '仰首长嚎', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 1.5 }),
  snarl_warning: freezeAction({ key: 'snarl_warning', label: '压耳低吼', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 3.8 }),
  shake_coat: freezeAction({ key: 'shake_coat', label: '甩毛抖水', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.6 }),
  play_bow: freezeAction({ key: 'play_bow', label: '前伏摇尾邀玩', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 4.5 }),
  sniff_ground: freezeAction({ key: 'sniff_ground', label: '嗅地寻踪', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.2 }),
  curl_sleep: freezeAction({ key: 'curl_sleep', label: '蜷身熟睡', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.8 }),
  canid_lunge_bite: freezeAction({
    key: 'canid_lunge_bite',
    label: '低伏扑咬甩头',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.8,
    windupSec: 0.28,
    strikeSec: 0.16,
    recoverySec: 0.32,
  }),

  // Cats
  paw_lick_groom: freezeAction({ key: 'paw_lick_groom', label: '舔爪洗脸', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.8 }),
  hiss_arch_back: freezeAction({ key: 'hiss_arch_back', label: '炸毛弓背哈气', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 3.4 }),
  loaf_settle: freezeAction({ key: 'loaf_settle', label: '揣手趴卧', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.95 }),
  sunbeam_bask: freezeAction({ key: 'sunbeam_bask', label: '伸懒腰晒太阳', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.2 }),
  feline_pounce_rake: freezeAction({
    key: 'feline_pounce_rake',
    label: '迅捷连抓',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 3.1,
    windupSec: 0.24,
    strikeSec: 0.18,
    recoverySec: 0.26,
  }),

  // Sheep / Goats / Deer
  graze_chew: freezeAction({ key: 'graze_chew', label: '低头啃草', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.4 }),
  ruminate_cud: freezeAction({ key: 'ruminate_cud', label: '闭口反刍', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.8 }),
  hoof_paw_ground: freezeAction({ key: 'hoof_paw_ground', label: '前蹄刨地', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.0 }),
  freeze_alert: freezeAction({ key: 'freeze_alert', label: '竖耳定身警戒', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.4 }),
  horn_headbutt: freezeAction({
    key: 'horn_headbutt',
    label: '顶角冲撞',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.3,
    windupSec: 0.36,
    strikeSec: 0.18,
    recoverySec: 0.34,
  }),
  antler_gore: freezeAction({
    key: 'antler_gore',
    label: '挑角横扫',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.2,
    windupSec: 0.38,
    strikeSec: 0.20,
    recoverySec: 0.34,
  }),
  rear_kick: freezeAction({
    key: 'rear_kick',
    label: '后蹄尥蹶子',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.4,
    windupSec: 0.30,
    strikeSec: 0.18,
    recoverySec: 0.34,
  }),

  // Bears
  bipedal_stand_roar: freezeAction({ key: 'bipedal_stand_roar', label: '人立咆哮', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 1.6 }),
  back_scratch_tree: freezeAction({ key: 'back_scratch_tree', label: '蹭背挠痒', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.9 }),
  salmon_scoop: freezeAction({ key: 'salmon_scoop', label: '拍水捞鱼', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.4 }),
  bear_maul: freezeAction({
    key: 'bear_maul',
    label: '蓄力立掌重拍',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.6,
    windupSec: 0.58,
    strikeSec: 0.16,
    recoverySec: 0.42,
  }),

  // Horses / Cattle
  tail_swish: freezeAction({ key: 'tail_swish', label: '甩尾驱蝇', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.2 }),
  standing_doze: freezeAction({ key: 'standing_doze', label: '站立打盹', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.95 }),
  rear_double_kick: freezeAction({
    key: 'rear_double_kick',
    label: '后蹄双踢',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.2,
    windupSec: 0.34,
    strikeSec: 0.20,
    recoverySec: 0.38,
  }),
  horn_sweep_charge: freezeAction({
    key: 'horn_sweep_charge',
    label: '低角横挑',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.1,
    windupSec: 0.40,
    strikeSec: 0.22,
    recoverySec: 0.36,
  }),

  // Spiders / Frogs / Slimes / Lizardfolk / Ogres / Humanoid
  web_weave: freezeAction({ key: 'web_weave', label: '织网感振', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.6 }),
  rear_fang_threat: freezeAction({ key: 'rear_fang_threat', label: '前足扬起亮螯', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.4 }),
  venom_fang_strike: freezeAction({
    key: 'venom_fang_strike',
    label: '毒螯突刺',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.7,
    windupSec: 0.30,
    strikeSec: 0.16,
    recoverySec: 0.30,
  }),
  throat_sac_croak: freezeAction({ key: 'throat_sac_croak', label: '鼓囊鸣叫', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.6 }),
  tongue_snap_lunge: freezeAction({
    key: 'tongue_snap_lunge',
    label: '弹舌扑击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.8,
    windupSec: 0.26,
    strikeSec: 0.16,
    recoverySec: 0.30,
  }),
  gel_breathe_pulse: freezeAction({ key: 'gel_breathe_pulse', label: '凝胶呼吸脉动', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.8 }),
  core_swirl_idle: freezeAction({ key: 'core_swirl_idle', label: '核心悬浮旋动', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.5 }),
  gel_wobble_slam: freezeAction({
    key: 'gel_wobble_slam',
    label: '蓄力弹射撞击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.1,
    windupSec: 0.38,
    strikeSec: 0.20,
    recoverySec: 0.36,
  }),
  sun_bask_flat: freezeAction({ key: 'sun_bask_flat', label: '伏石晒背', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.0 }),
  tail_whip_sweep: freezeAction({
    key: 'tail_whip_sweep',
    label: '甩尾横扫',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.2,
    windupSec: 0.36,
    strikeSec: 0.20,
    recoverySec: 0.34,
  }),
  chest_beat_roar: freezeAction({ key: 'chest_beat_roar', label: '捶胸震吼', category: 'social', minTier: INTELLIGENCE_TIERS.Low, freq: 3.4 }),
  colossal_overhead_smash: freezeAction({
    key: 'colossal_overhead_smash',
    label: '巨力砸地',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.35,
    windupSec: 0.72,
    strikeSec: 0.18,
    recoverySec: 0.48,
  }),
  heroic_slash: freezeAction({
    key: 'heroic_slash',
    label: '挥斩连击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.6,
    windupSec: 0.30,
    strikeSec: 0.16,
    recoverySec: 0.30,
  }),
});

/**
 * Curated per-clade action rosters and legacy clip overrides across all 17
 * major clades plus intelligent humanoid fallback.
 */
export const CLADE_ACTION_CATALOG = Object.freeze({
  goblin: Object.freeze({
    actions: Object.freeze([
      'loot_rummage',
      'cackle_taunt',
      'bicker_quarrel',
      'cower_beg',
      'nimble_stab',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({ dance: '篝火蹦跳' }),
    curatedOverrides: Object.freeze({
      attack: 'nimble_stab',
      attack_charge: 'nimble_stab',
      sleep: 'sleep',
    }),
  }),
  skeleton: Object.freeze({
    actions: Object.freeze([
      'bone_rattle_idle',
      'jaw_clatter',
      'guard_stand',
      'dormant_slump',
      'rigid_hack',
      'doze',
    ]),
    labelOverrides: Object.freeze({ doze: '静默待机' }),
    curatedOverrides: Object.freeze({
      attack: 'rigid_hack',
      attack_claw_r: 'rigid_hack',
      attack_claw_l: 'rigid_hack',
      attack_charge: 'rigid_hack',
      sleep: 'dormant_slump',
    }),
  }),
  boarfolk_pig: Object.freeze({
    actions: Object.freeze([
      'snout_root_soil',
      'mud_wallow_roll',
      'tusk_scrape',
      'tusk_gore',
      'bull_charge',
      'war_dance',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'tusk_gore',
      attack_charge: 'bull_charge',
      sleep: 'sleep',
    }),
  }),
  wolf: Object.freeze({
    actions: Object.freeze([
      'pack_howl',
      'snarl_warning',
      'shake_coat',
      'sniff_ground',
      'curl_sleep',
      'canid_lunge_bite',
      'doze',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'canid_lunge_bite',
      attack_bite: 'canid_lunge_bite',
      attack_charge: 'canid_lunge_bite',
      sleep: 'curl_sleep',
    }),
  }),
  dog: Object.freeze({
    actions: Object.freeze([
      'play_bow',
      'sniff_ground',
      'shake_coat',
      'pack_howl',
      'snarl_warning',
      'curl_sleep',
      'canid_lunge_bite',
      'doze',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'canid_lunge_bite',
      attack_bite: 'canid_lunge_bite',
      attack_charge: 'canid_lunge_bite',
      sleep: 'curl_sleep',
    }),
  }),
  cat: Object.freeze({
    actions: Object.freeze([
      'paw_lick_groom',
      'hiss_arch_back',
      'loaf_settle',
      'sunbeam_bask',
      'curl_sleep',
      'feline_pounce_rake',
      'doze',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'feline_pounce_rake',
      attack_pounce: 'feline_pounce_rake',
      attack_charge: 'feline_pounce_rake',
      sleep: 'curl_sleep',
    }),
  }),
  poultry_waterfowl: Object.freeze({
    actions: Object.freeze([
      'preen',
      'ground_peck',
      'rooster_crow',
      'ruffle_feathers',
      'head_tuck_sleep',
      'beak_peck_spur',
      'doze',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      preen: 'preen',
      attack: 'beak_peck_spur',
      attack_bite: 'beak_peck_spur',
      sleep: 'head_tuck_sleep',
    }),
  }),
  bird_raptor: Object.freeze({
    actions: Object.freeze([
      'preen',
      'ground_peck',
      'wing_fan_display',
      'ruffle_feathers',
      'head_tuck_sleep',
      'raptor_talon_dive',
      'doze',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      preen: 'preen',
      attack: 'raptor_talon_dive',
      attack_bite: 'raptor_talon_dive',
      sleep: 'head_tuck_sleep',
    }),
  }),
  sheep_goat: Object.freeze({
    actions: Object.freeze([
      'graze_chew',
      'ruminate_cud',
      'hoof_paw_ground',
      'freeze_alert',
      'horn_headbutt',
      'rear_kick',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'horn_headbutt',
      attack_charge: 'horn_headbutt',
      sleep: 'sleep',
    }),
  }),
  deer: Object.freeze({
    actions: Object.freeze([
      'graze_chew',
      'ruminate_cud',
      'hoof_paw_ground',
      'freeze_alert',
      'antler_gore',
      'rear_kick',
      'doze',
      'sleep',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'antler_gore',
      attack_charge: 'antler_gore',
      sleep: 'sleep',
    }),
  }),
  bear: Object.freeze({
    actions: Object.freeze([
      'bipedal_stand_roar',
      'back_scratch_tree',
      'salmon_scoop',
      'bear_maul',
      'doze',
      'sleep',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'bear_maul',
      attack_charge: 'bear_maul',
      sleep: 'sleep',
    }),
  }),
  horse_cattle: Object.freeze({
    actions: Object.freeze([
      'ruminate_cud',
      'tail_swish',
      'standing_doze',
      'hoof_paw_ground',
      'graze_chew',
      'rear_double_kick',
      'horn_sweep_charge',
      'sleep',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'horn_sweep_charge',
      attack_charge: 'horn_sweep_charge',
      doze: 'standing_doze',
      sleep: 'sleep',
    }),
  }),
  slime: Object.freeze({
    actions: Object.freeze([
      'gel_breathe_pulse',
      'core_swirl_idle',
      'gel_wobble_slam',
      'doze',
      'sleep',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'gel_wobble_slam',
      attack_charge: 'gel_wobble_slam',
      sleep: 'sleep',
    }),
  }),
  spider: Object.freeze({
    actions: Object.freeze([
      'web_weave',
      'rear_fang_threat',
      'venom_fang_strike',
      'doze',
      'sleep',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'venom_fang_strike',
      attack_charge: 'venom_fang_strike',
      sleep: 'sleep',
    }),
  }),
  frog: Object.freeze({
    actions: Object.freeze([
      'throat_sac_croak',
      'sun_bask_flat',
      'tongue_snap_lunge',
      'doze',
      'sleep',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'tongue_snap_lunge',
      attack_bite: 'tongue_snap_lunge',
      attack_pounce: 'tongue_snap_lunge',
      sleep: 'sleep',
    }),
  }),
  lizardfolk: Object.freeze({
    actions: Object.freeze([
      'sun_bask_flat',
      'hiss_arch_back',
      'tail_whip_sweep',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'tail_whip_sweep',
      attack_charge: 'tail_whip_sweep',
      sleep: 'sleep',
    }),
  }),
  ogre_troll: Object.freeze({
    actions: Object.freeze([
      'chest_beat_roar',
      'bicker_quarrel',
      'colossal_overhead_smash',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({ dance: '重步战舞' }),
    curatedOverrides: Object.freeze({
      attack: 'colossal_overhead_smash',
      attack_charge: 'colossal_overhead_smash',
      attack_stomp: 'colossal_overhead_smash',
      sleep: 'sleep',
    }),
  }),
  humanoid: Object.freeze({
    actions: Object.freeze([
      'guard_stand',
      'loot_rummage',
      'heroic_slash',
      'doze',
      'sleep',
      'dance',
      'tantrum',
      'flee_panic',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'heroic_slash',
      sleep: 'sleep',
    }),
  }),
});

const INSTINCT_OVERRIDE_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'skeleton',
  'zombie',
  'ghoul',
  'wraith',
  'specter',
  'ghost',
  'spider',
  'elemental',
  'golem',
  'construct',
  'automaton',
  'living_plate',
  'plate_armor',
  'colossus',
  'mimic',
  'mandrake',
]);

const HIGH_INTELLIGENCE_TOKENS = Object.freeze([
  'humanoid',
  'human',
  'elf',
  'dwarf',
  'vampire',
  'dryad',
  'dragonkin',
  'dragonborn',
  'bandit',
  'halfling',
  'gnome',
  'tiefling',
  'goliath',
  'aasimar',
  'knight',
  'mage',
  'scholar',
  'villager',
  'merchant',
  'pirate',
  'monk',
  'assassin',
  'cleric',
  'paladin',
  'archer',
  'raider_human',
]);

const MEDIUM_INTELLIGENCE_TOKENS = Object.freeze([
  'goblin',
  'kobold',
  'orc',
  'boarfolk',
  'lizardfolk',
  'catfolk',
  'werewolf',
  'antfolk',
  'gnoll',
  'ogre',
  'harpy',
  'treant',
  'goatman',
  'troll',
  'minotaur',
  'centaur',
  'satyr',
  'myconid',
  'gargoyle',
  'cyclops',
  'giant',
  'imp',
  'triton',
  'mermaid',
]);

const INSTINCT_CRITTER_TOKENS = Object.freeze([
  'arachnid',
  'crab',
  'scorpion',
  'beetle',
  'mantis',
  'wasp',
  'trout',
  'carp',
  'salmon',
  'fish',
  'jellyfish',
  'jelly',
  'snail',
  'worm',
  'leech',
  'spore',
  'fungus',
  'plant',
  'vine',
]);

const LOW_BEAST_TOKENS = Object.freeze([
  'wolf',
  'warg',
  'fox',
  'cat',
  'leopard',
  'tiger',
  'lion',
  'lynx',
  'panther',
  'hound',
  'dog',
  'mastiff',
  'husky',
  'retriever',
  'shepherd',
  'bear',
  'horse',
  'stallion',
  'mare',
  'pony',
  'donkey',
  'burro',
  'camel',
  'mule',
  'deer',
  'stag',
  'elk',
  'moose',
  'fawn',
  'boar',
  'pig',
  'goat',
  'sheep',
  'ram',
  'ox',
  'cow',
  'cattle',
  'bull',
  'buffalo',
  'yak',
  'aurochs',
  'mammoth',
  'elephant',
  'rhino',
  'wyvern',
  'griffin',
  'drake',
  'cockatrice',
  'roc',
  'raven',
  'crow',
  'hawk',
  'falcon',
  'eagle',
  'owl',
  'vulture',
  'pigeon',
  'dove',
  'parakeet',
  'finch',
  'duck',
  'goose',
  'hen',
  'chicken',
  'rooster',
  'crane',
  'egret',
  'seagull',
  'sparrow',
  'swallow',
  'woodpecker',
  'ptarmigan',
  'swan',
  'bat',
  'rat',
  'mouse',
  'hare',
  'rabbit',
  'squirrel',
  'chipmunk',
  'marmot',
  'badger',
  'otter',
  'ferret',
  'weasel',
  'hedgehog',
  'turtle',
  'terrapin',
  'tortoise',
  'pangolin',
  'armadillo',
  'frog',
  'toad',
  'newt',
  'lizard',
  'gecko',
  'salamander',
  'croc',
  'snake',
  'serpent',
  'boa',
  'python',
  'wyrm',
  'whale',
  'dolphin',
  'seal',
  'chimera',
  'behemoth',
  'hydra',
  'strider',
  'featherbeast',
  'mount',
  'beast',
]);

const VERTICAL_SLIT_TOKENS = Object.freeze([
  'cat',
  'catfolk',
  'leopard',
  'tiger',
  'lynx',
  'panther',
  'fox',
  'lizard',
  'lizardfolk',
  'gecko',
  'dragon',
  'dragonborn',
  'dragonkin',
  'wyvern',
  'drake',
  'snake',
  'serpent',
  'boa',
  'python',
  'vampire',
  'cockatrice',
  'salamander',
  'croc',
]);

const HORIZONTAL_RECT_TOKENS = Object.freeze([
  'goat',
  'goatman',
  'sheep',
  'ram',
  'bighorn',
  'deer',
  'stag',
  'elk',
  'moose',
  'fawn',
  'horse',
  'stallion',
  'mare',
  'pony',
  'donkey',
  'burro',
  'camel',
  'dromedary',
  'cow',
  'cattle',
  'ox',
  'bull',
  'yak',
  'aurochs',
]);

const GLOWING_CORE_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'skeleton',
  'zombie',
  'ghoul',
  'wraith',
  'specter',
  'golem',
  'construct',
  'automaton',
  'living_plate',
  'plate_armor',
  'colossus',
  'elemental',
]);

const NOCTURNAL_TOKENS = Object.freeze([
  'cat',
  'catfolk',
  'leopard',
  'lynx',
  'panther',
  'wolf',
  'direwolf',
  'warg',
  'werewolf',
  'fox',
  'vampire',
  'bat',
  'giantbat',
  'owl',
  'spider',
  'drow',
  'dragon',
  'wyvern',
]);

const EYELESS_TOKENS = Object.freeze([
  'slime',
  'ooze',
  'jelly',
  'plant',
  'vine',
  'bush',
  'tree',
  'mushroom',
  'spore',
]);

const LIGHT_PRESET_AMBIENT = Object.freeze({
  daylight_workshop: 0.9,
  neutral_inspect: 0.85,
  golden_dusk: 0.42,
  moonlight: 0.12,
});

const CLADE_WORD_RULES = Object.freeze([
  ['skeleton', ['skeleton', 'zombie', 'ghoul', 'wraith', 'specter', 'ghost', 'undead', 'living_plate', 'plate_armor', 'automaton', 'golem', 'construct']],
  ['slime', ['slime', 'ooze', 'jelly', 'jellyfish', 'gel', 'blob', 'amoeba', 'elemental']],
  ['spider', ['spider', 'arachnid', 'tarantula', 'scorpion', 'crab', 'crabs', 'beetle', 'mantis', 'antfolk', 'wasp', 'mimic']],
  ['goblin', ['goblin', 'kobold', 'imp']],
  ['ogre_troll', ['ogre', 'troll', 'orc', 'half_orc', 'giant', 'cyclops', 'goliath', 'colossus', 'treant', 'yeti', 'ettin']],
  ['boarfolk_pig', ['boarfolk', 'boar', 'wildboar', 'pig', 'hog', 'swine', 'tusker', 'warthog', 'piglet']],
  ['poultry_waterfowl', ['chicken', 'hen', 'rooster', 'chick', 'duck', 'mallard', 'goose', 'swan', 'turkey', 'pheasant', 'quail', 'ptarmigan', 'cockatrice', 'peacock', 'crane', 'egret', 'heron', 'stork']],
  ['horse_cattle', ['cattle', 'cow', 'ox', 'bull', 'buffalo', 'yak', 'aurochs', 'bison', 'twinhorn', 'horse', 'stallion', 'mare', 'pony', 'foal', 'donkey', 'burro', 'mule', 'camel', 'dromedary', 'mammoth', 'elephant', 'rhino', 'centaur', 'minotaur', 'charger', 'behemoth', 'mount']],
  ['sheep_goat', ['sheep', 'ram', 'bighorn', 'lamb', 'ewe', 'goat', 'goatman', 'ibex', 'satyr', 'alpaca', 'llama']],
  ['deer', ['deer', 'stag', 'elk', 'moose', 'fawn', 'doe', 'caribou', 'reindeer', 'antelope', 'gazelle', 'sika', 'hare', 'rabbit', 'squirrel', 'chipmunk', 'marmot', 'jerboa', 'hedgehog']],
  ['bear', ['bear', 'ursine', 'grizzly', 'panda', 'badger', 'wolverine']],
  ['dog', ['dog', 'hound', 'mastiff', 'retriever', 'husky', 'shepherd', 'terrier', 'corgi', 'puppy']],
  ['wolf', ['wolf', 'direwolf', 'warg', 'werewolf', 'fox', 'jackal', 'coyote', 'gnoll']],
  ['cat', ['cat', 'catfolk', 'mouser', 'kitten', 'lion', 'tiger', 'leopard', 'lynx', 'panther', 'cougar', 'cheetah', 'caracal', 'otter', 'ferret', 'weasel']],
  ['frog', ['frog', 'toad', 'newt', 'salamander', 'amphibian', 'tadpole']],
  ['lizardfolk', ['lizardfolk', 'lizard', 'gecko', 'iguana', 'croc', 'alligator', 'turtle', 'tortoise', 'terrapin', 'pangolin', 'armadillo', 'snake', 'serpent', 'boa', 'python', 'wyrm', 'hydra', 'dragonborn', 'dragonkin']],
  ['bird_raptor', ['sparrow', 'eagle', 'hawk', 'falcon', 'owl', 'raven', 'crow', 'vulture', 'roc', 'dove', 'rockdove', 'pigeon', 'parakeet', 'finch', 'swallow', 'swallows', 'seagull', 'woodpecker', 'chickadee', 'tit', 'bird', 'harpy', 'griffin', 'bat', 'giantbat', 'chiroptera', 'wyvern', 'drake', 'dragon', 'chimera', 'gargoyle', 'ray', 'fireflies']],
  ['humanoid', ['humanoid', 'human', 'elf', 'dwarf', 'halfling', 'gnome', 'vampire', 'dryad', 'bandit', 'knight', 'mage', 'scholar', 'villager', 'merchant', 'pirate', 'monk', 'assassin', 'cleric', 'paladin', 'archer', 'tiefling', 'aasimar', 'myconid', 'mandrake', 'drow', 'bladekin']],
]);

const SLEEP_EYE_CLIPS = new Set(['sleep', 'deep_sleep', 'curl_sleep', 'head_tuck_sleep', 'dormant_slump']);
const DOZE_EYE_CLIPS = new Set(['doze', 'nod_off', 'standing_doze', 'loaf_settle']);
const HOSTILE_EYE_CLIPS = new Set([
  'tantrum',
  'roar',
  'quarrel',
  'bicker_quarrel',
  'claim',
  'charge',
  'brace',
  'snarl_warning',
  'hiss_arch_back',
  'bipedal_stand_roar',
  'chest_beat_roar',
  'rear_fang_threat',
  'nimble_stab',
  'rigid_hack',
  'tusk_gore',
  'bull_charge',
  'canid_lunge_bite',
  'feline_pounce_rake',
  'beak_peck_spur',
  'raptor_talon_dive',
  'horn_headbutt',
  'antler_gore',
  'rear_kick',
  'bear_maul',
  'rear_double_kick',
  'horn_sweep_charge',
  'venom_fang_strike',
  'tongue_snap_lunge',
  'gel_wobble_slam',
  'tail_whip_sweep',
  'colossal_overhead_smash',
  'heroic_slash',
]);
const FEAR_EYE_CLIPS = new Set(['flee_panic', 'rout', 'startle', 'cower_beg', 'freeze_alert']);

const RESTING_STANCE_CLIPS = new Set([
  'idle',
  'alert',
  'listen',
  'look',
  'scan',
  'glance',
  'check',
  'graze',
  'roar',
  'preen',
  'ground_peck',
  'rooster_crow',
  'wing_fan_display',
  'ruffle_feathers',
  'pack_howl',
  'snarl_warning',
  'shake_coat',
  'sniff_ground',
  'graze_chew',
  'ruminate_cud',
  'freeze_alert',
  'tail_swish',
  'standing_doze',
  'bone_rattle_idle',
  'jaw_clatter',
  'guard_stand',
  'throat_sac_croak',
  'snout_root_soil',
  'doze',
]);

const ACTIVE_WING_CLIPS = new Set([
  'fly',
  'fly_flap',
  'takeoff',
  'land',
  'preen',
  'wing_fan_display',
  'ruffle_feathers',
  'beak_peck_spur',
  'raptor_talon_dive',
  'attack_wing_gust',
  'flee_panic',
  'tantrum',
  'dance',
]);

const AIRBORNE_CLIPS = new Set([
  'fly',
  'fly_flap',
  'takeoff',
  'land',
  'raptor_talon_dive',
  'gel_wobble_slam',
  'tongue_snap_lunge',
  'feline_pounce_rake',
  'beak_peck_spur',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep01(u) {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
}

function normalizeToken(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function extractSubjectTokens(subject) {
  if (typeof subject === 'string') {
    const tokenStr = normalizeToken(subject);
    return { tokenStr, words: tokenStr ? tokenStr.split('_') : [], archetype: '' };
  }
  if (!subject || typeof subject !== 'object') {
    return { tokenStr: '', words: [], archetype: '' };
  }
  const entry = subject.entry && typeof subject.entry === 'object' ? subject.entry : subject;
  const handle = subject.handle && typeof subject.handle === 'object' ? subject.handle : subject;
  const parts = [
    entry.id,
    handle.assetId,
    entry.familyId,
    entry.creatureMeta?.familyId,
    entry.creatureMeta?.species,
    entry.nameEn,
    handle.archetype,
    entry.motionProfile?.archetype,
  ];
  if (Array.isArray(entry.tags)) {
    for (let i = 0; i < entry.tags.length; i += 1) {
      parts.push(entry.tags[i]);
    }
  }
  const archetype = normalizeToken(handle.archetype || entry.motionProfile?.archetype || '');
  const tokenStr = parts.map(normalizeToken).filter(Boolean).join('_');
  const words = tokenStr ? tokenStr.split('_') : [];
  return { tokenStr, words, archetype };
}

function hasWordToken(tokenStr, words, list) {
  if (!tokenStr) return false;
  for (let i = 0; i < list.length; i += 1) {
    const tok = list[i];
    if (tok.indexOf('_') >= 0) {
      if (
        tokenStr === tok ||
        tokenStr.indexOf(`_${tok}_`) >= 0 ||
        tokenStr.indexOf(`${tok}_`) === 0 ||
        tokenStr.endsWith(`_${tok}`)
      ) {
        return true;
      }
    } else if (words.indexOf(tok) >= 0) {
      return true;
    } else if (tok.length >= 4) {
      // Allow compound words such as direwolf, wildboar, giantbat, rockdove
      for (let j = 0; j < words.length; j += 1) {
        const w = words[j];
        if (w.length > tok.length && (w.endsWith(tok) || w.indexOf(tok) === 0)) {
          // Guard known false compound prefixes/suffixes
          if (tok === 'cat' && w.indexOf('cattle') === 0) continue;
          if (tok === 'pig' && w.indexOf('pigeon') === 0) continue;
          if (tok === 'ram' && (w === 'caravan' || w === 'bramble' || w === 'ceramic')) continue;
          if (tok === 'giant' && w === 'giantbat') continue;
          return true;
        }
      }
    }
  }
  return false;
}

function deterministicHash(str) {
  let h = 2166136261;
  const text = String(str || '');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function isExtendedEmergentKey(key) {
  return Boolean(typeof key === 'string' && Object.prototype.hasOwnProperty.call(CUE_SPEC_REGISTRY, key));
}

/**
 * Classifies any creature subject into one of the 17 major clades (or
 * intelligent `humanoid` fallback) using word-safe token matching and rig
 * archetype fallback.
 */
export function resolveCreatureClade(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  if (tokenStr) {
    for (let i = 0; i < CLADE_WORD_RULES.length; i += 1) {
      const [clade, keywords] = CLADE_WORD_RULES[i];
      if (hasWordToken(tokenStr, words, keywords)) {
        // Refine dragonkin/dragonborn -> lizardfolk, pure dragon -> bird_raptor;
        // never route giant beast qualifiers (giant_rat, giant_bat, etc.) to ogre_troll
        if (
          clade === 'ogre_troll' &&
          hasWordToken(tokenStr, words, [
            'giantbat',
            'giant_bat',
            'giant_rat',
            'giant_spider',
            'giant_crab',
            'giant_frog',
            'giant_toad',
            'bat',
            'rat',
            'spider',
            'crab',
            'frog',
            'toad',
          ])
        ) {
          continue;
        }
        return clade;
      }
    }
  }
  if (archetype === 'slime_elemental' || archetype === 'floating_ethereal') return 'slime';
  if (archetype === 'arachnid' || archetype === 'crustacean_arachnid') return 'spider';
  if (archetype === 'avian' || archetype === 'avian_winged' || archetype === 'winged_drake') return 'bird_raptor';
  if (archetype === 'colossal_boss') return 'ogre_troll';
  if (archetype === 'serpentine') return 'lizardfolk';
  if (archetype === 'quadruped') return 'wolf';
  return 'humanoid';
}

/**
 * Classifies a creature entry/handle into `High`, `Medium`, `Low`, or `Instinct`
 * matching `rust/seed_core/src/action_vocab.rs` IntelligenceTier gating.
 */
export function resolveFamilyIntelligenceTier(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  if (!tokenStr && !archetype) return 'Instinct';

  if (hasWordToken(tokenStr, words, INSTINCT_OVERRIDE_TOKENS)) {
    return 'Instinct';
  }
  if (
    hasWordToken(tokenStr, words, HIGH_INTELLIGENCE_TOKENS) ||
    (hasWordToken(tokenStr, words, ['dragon']) &&
      !hasWordToken(tokenStr, words, ['drake', 'wyvern', 'dragonfly']))
  ) {
    return 'High';
  }
  if (
    hasWordToken(tokenStr, words, MEDIUM_INTELLIGENCE_TOKENS) &&
    !(
      hasWordToken(tokenStr, words, ['giant']) &&
      !hasWordToken(tokenStr, words, ['ogre', 'troll', 'cyclops', 'woodland_giant', 'hill_giant', 'frost_giant', 'fire_giant', 'stone_giant']) &&
      hasWordToken(tokenStr, words, ['rat', 'bat', 'giantbat', 'spider', 'crab', 'frog', 'toad', 'beetle', 'slime', 'worm', 'moth', 'wasp', 'bee', 'snail', 'turtle', 'tortoise', 'lizard', 'snake'])
    )
  ) {
    return 'Medium';
  }
  if (
    hasWordToken(tokenStr, words, INSTINCT_CRITTER_TOKENS) ||
    archetype === 'slime_elemental' ||
    archetype === 'floating_ethereal' ||
    archetype === 'arachnid' ||
    archetype === 'crustacean_arachnid' ||
    archetype === 'aquatic_fish' ||
    archetype === 'aquatic'
  ) {
    return 'Instinct';
  }
  if (hasWordToken(tokenStr, words, LOW_BEAST_TOKENS)) {
    return 'Low';
  }
  if (
    archetype === 'quadruped' ||
    archetype === 'avian' ||
    archetype === 'avian_winged' ||
    archetype === 'winged_drake'
  ) {
    return 'Low';
  }
  return 'Instinct';
}

/**
 * Returns the subset of the 5 base Turn-24 extended emergent cues permitted for
 * this creature's `IntelligenceTier`, excluding any clip key already exposed natively.
 */
export function getEligibleExtendedActions(subject, existingKeys = []) {
  const tier = resolveFamilyIntelligenceTier(subject);
  const rank = INTELLIGENCE_TIERS[tier] ?? 0;
  const existing = new Set(Array.isArray(existingKeys) ? existingKeys : []);
  const out = [];
  for (let i = 0; i < EXTENDED_EMERGENT_ACTIONS.length; i += 1) {
    const spec = EXTENDED_EMERGENT_ACTIONS[i];
    if (rank >= spec.minTier && !existing.has(spec.key)) {
      out.push(spec);
    }
  }
  return out;
}

/**
 * Resolves the full clade-specific life, social, and combat action list plus
 * curated legacy clip overrides for StageActionBar in `asset-viewer.html`.
 */
export function getCladeShowcaseActions(subject, existingKeys = []) {
  const clade = resolveCreatureClade(subject);
  const tier = resolveFamilyIntelligenceTier(subject);
  const rank = INTELLIGENCE_TIERS[tier] ?? 0;
  const cfg = CLADE_ACTION_CATALOG[clade] || CLADE_ACTION_CATALOG.humanoid;
  const existing = new Set(Array.isArray(existingKeys) ? existingKeys : []);
  const seen = new Set();
  const actions = [];

  for (let i = 0; i < cfg.actions.length; i += 1) {
    const key = cfg.actions[i];
    if (seen.has(key) || existing.has(key)) continue;
    const baseSpec = CUE_SPEC_REGISTRY[key];
    if (!baseSpec) continue;
    if (rank < baseSpec.minTier) continue;
    seen.add(key);
    const customLabel = cfg.labelOverrides && cfg.labelOverrides[key];
    actions.push(
      customLabel
        ? Object.freeze({ ...baseSpec, label: customLabel })
        : baseSpec
    );
  }

  const overrides = new Map();
  if (cfg.curatedOverrides) {
    const entries = Object.entries(cfg.curatedOverrides);
    for (let i = 0; i < entries.length; i += 1) {
      overrides.set(entries[i][0], entries[i][1]);
    }
  }

  return {
    clade,
    tier,
    actions,
    overrides,
  };
}

/**
 * Returns the effective timing (windup, strike, recovery, total cycle) for a
 * combat or emergent cue, scaled by creature mass.
 */
export function getCueTiming(cueKey, massScale = 1.0) {
  const spec = CUE_SPEC_REGISTRY[cueKey];
  if (!spec) {
    return { windupSec: 0, strikeSec: 0, recoverySec: 0, cycleSec: 1.0, freq: 2.0 };
  }
  const m = clamp(Number.isFinite(massScale) ? massScale : 1.0, 0.55, 2.0);
  if (spec.windupSec > 0 && spec.strikeSec > 0) {
    const timeFactor = clamp(0.75 + 0.25 * m, 0.85, 1.32);
    const windupSec = +(spec.windupSec * timeFactor).toFixed(4);
    const strikeSec = +(spec.strikeSec * (0.9 + 0.1 * m)).toFixed(4);
    const recoverySec = +(spec.recoverySec * timeFactor).toFixed(4);
    const cycleSec = +(windupSec + strikeSec + recoverySec + 0.22).toFixed(4);
    return { windupSec, strikeSec, recoverySec, cycleSec, freq: spec.freq / timeFactor };
  }
  const tempoScale = clamp(1.12 - 0.16 * m, 0.72, 1.25);
  return {
    windupSec: 0,
    strikeSec: 0,
    recoverySec: 0,
    cycleSec: +(Math.PI * 2 / Math.max(0.2, spec.freq * tempoScale)).toFixed(4),
    freq: spec.freq * tempoScale,
  };
}

export function resolveCreaturePupilShape(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  if (hasWordToken(tokenStr, words, GLOWING_CORE_TOKENS) || archetype === 'slime_elemental') {
    return PUPIL_SHAPES.GLOWING_CORE;
  }
  if (hasWordToken(tokenStr, words, VERTICAL_SLIT_TOKENS)) {
    return PUPIL_SHAPES.VERTICAL_SLIT;
  }
  if (hasWordToken(tokenStr, words, HORIZONTAL_RECT_TOKENS)) {
    return PUPIL_SHAPES.HORIZONTAL_RECT;
  }
  return PUPIL_SHAPES.ROUND;
}

export function isNocturnalCreature(subject) {
  const { tokenStr, words } = extractSubjectTokens(subject);
  return hasWordToken(tokenStr, words, NOCTURNAL_TOKENS);
}

/**
 * Deterministic procedural eye state mirror of `ActionVocabulary::sample_eye_state`,
 * expanded to respond to all 17-clade sleep/doze/hostile/fear cues.
 */
export function sampleCreatureEyeState({
  familyId = '',
  subject = null,
  primitive = 'idle',
  ambientLight01 = 0.85,
  alertness01 = 0.2,
  timeSec = 0,
  seed = 1,
  forceMood = null,
} = {}) {
  const src = subject || familyId;
  const { tokenStr, words } = extractSubjectTokens(src);
  const prim = normalizeToken(primitive);
  const light = Number.isFinite(ambientLight01) ? clamp(ambientLight01, 0, 1) : 0.85;
  const alert = Number.isFinite(alertness01) ? clamp(alertness01, 0, 1) : 0.2;
  const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
  const safeSeed = (Number(seed) || 1) >>> 0;

  const pupilShape = resolveCreaturePupilShape(src);
  const nocturnal = isNocturnalCreature(src);

  const basePeriod = 2.8 + ((safeSeed % 17) / 16) * 1.4;
  const cycleIndex = Math.floor(t / Math.max(0.5, basePeriod));
  const jitterHash = ((safeSeed ^ Math.imul(cycleIndex + 1, 2654435761)) >>> 0) % 1000;
  const cyclePeriod = clamp(basePeriod + (jitterHash / 1000 - 0.5) * 0.9, 2.8, 4.8);
  const phaseOffset = (((safeSeed * 37) >>> 0) % 255) / 255 * cyclePeriod;
  const cyclePos = (t + phaseOffset) % cyclePeriod;
  let naturalBlink = 0;
  if (pupilShape !== PUPIL_SHAPES.GLOWING_CORE) {
    if (cyclePos < 0.065) {
      naturalBlink = cyclePos / 0.065;
    } else if (cyclePos < 0.145) {
      naturalBlink = 1 - (cyclePos - 0.065) / 0.08;
    }
  }

  const isSleep = SLEEP_EYE_CLIPS.has(prim);
  const isDoze = DOZE_EYE_CLIPS.has(prim);
  const isHostile =
    forceMood === 'hostile_crimson' ||
    HOSTILE_EYE_CLIPS.has(prim) ||
    prim.indexOf('attack') === 0;
  const isFear = FEAR_EYE_CLIPS.has(prim);

  let blinkClosed = naturalBlink;
  if (isSleep) {
    blinkClosed = 1.0;
  } else if (isDoze) {
    const droop = clamp(0.62 + 0.24 * Math.abs(Math.sin(t * 0.9)), 0.55, 0.9);
    blinkClosed = Math.max(naturalBlink, droop);
  }
  blinkClosed = clamp(blinkClosed, 0, 1);

  const darkness = 1 - light;
  const baseDilation = nocturnal ? 0.3 + 0.66 * darkness : 0.36 + 0.44 * darkness;

  let mood = 'Calm';
  let pupilDilation = baseDilation;
  let irisTintRgb = [0.84, 0.78, 0.46];
  let baseNightGlow = 0;

  if (isSleep) {
    mood = 'Sleeping';
    pupilDilation = 0.28;
    irisTintRgb = [0.42, 0.46, 0.5];
  } else if (isDoze) {
    mood = 'Drowsy';
    pupilDilation = clamp(baseDilation * 0.8, 0.25, 0.75);
    irisTintRgb = [0.62, 0.6, 0.52];
  } else if (isHostile) {
    mood = 'HostileCrimson';
    pupilDilation = clamp(baseDilation + 0.18, 0.45, 0.98);
    irisTintRgb = [0.96, 0.18, 0.12];
    baseNightGlow = nocturnal || darkness > 0.5 ? 0.58 + 0.34 * darkness : 0.42;
  } else if (isFear) {
    mood = 'FearConstricted';
    pupilDilation = 0.24;
    irisTintRgb = [0.94, 0.86, 0.48];
    baseNightGlow = 0.1 * darkness;
  } else if (darkness > 0.55) {
    mood = 'Nocturnal';
    pupilDilation = clamp(baseDilation, 0.62, 0.96);
    if (hasWordToken(tokenStr, words, ['vampire', 'werewolf', 'warg'])) {
      irisTintRgb = [0.94, 0.24, 0.18];
    } else if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.94, 0.8, 0.28];
    } else {
      irisTintRgb = [0.74, 0.84, 0.9];
    }
    if (nocturnal || pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      baseNightGlow = 0.62 * clamp((darkness - 0.45) * 2.0, 0, 1);
    } else if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      baseNightGlow = 0.78;
    } else {
      baseNightGlow = 0.16 * darkness;
    }
  } else if (alert > 0.65) {
    mood = 'Alert';
    pupilDilation = clamp(baseDilation + 0.1, 0.35, 0.88);
    irisTintRgb = [0.95, 0.72, 0.24];
    baseNightGlow = 0.08;
  } else {
    mood = 'Calm';
    pupilDilation = clamp(baseDilation, 0.28, 0.82);
    if (pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      irisTintRgb = [0.95, 0.68, 0.26];
      baseNightGlow = 0.55;
    } else if (pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
      irisTintRgb = [0.9, 0.72, 0.22];
    } else if (pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT) {
      irisTintRgb = [0.76, 0.6, 0.34];
    } else {
      irisTintRgb = [0.78, 0.74, 0.56];
    }
  }

  const openFactor = clamp(1 - blinkClosed, 0, 1);
  return Object.freeze({
    pupilShape,
    mood,
    blinkClosed: Math.round(blinkClosed * 1000) / 1000,
    pupilDilation: Math.round(pupilDilation * 1000) / 1000,
    irisTintRgb: Object.freeze(irisTintRgb),
    catchlightGain: Math.round(0.95 * openFactor * 1000) / 1000,
    nightGlow: Math.round(baseNightGlow * openFactor * 1000) / 1000,
  });
}

function shouldTrackBoneNode(node, rootGroup) {
  if (!node || node === rootGroup) return false;
  if (node.userData && node.userData.isTurn24EyeNode) return false;
  if (node.name === 'posture_gauge') return false;
  return Boolean(node.name && !node.isMesh);
}

function measureGroupDimensions(rootGroup) {
  if (!rootGroup) {
    return { bodyHeightM: 1.0, bodyLengthM: 1.0, bodyWidthM: 0.6, massScale: 1.0 };
  }
  rootGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(rootGroup);
  if (box.isEmpty()) {
    return { bodyHeightM: 1.0, bodyLengthM: 1.0, bodyWidthM: 0.6, massScale: 1.0 };
  }
  const sz = new THREE.Vector3();
  box.getSize(sz);
  const bodyHeightM = Math.max(0.05, Number.isFinite(sz.y) ? sz.y : 1.0);
  const bodyLengthM = Math.max(0.05, Number.isFinite(sz.z) ? Math.max(sz.z, sz.x) : 1.0);
  const bodyWidthM = Math.max(0.05, Number.isFinite(sz.x) ? sz.x : 0.6);
  const massScale = clamp(Math.pow(bodyHeightM * bodyLengthM, 0.28), 0.55, 2.0);
  return { bodyHeightM, bodyLengthM, bodyWidthM, massScale };
}

function classifyBoneRole(nameLower) {
  if (nameLower === 'root') return 'root';
  if (nameLower === 'pelvis' || nameLower === 'hips') return 'pelvis';
  if (nameLower === 'torso' || nameLower === 'spine' || nameLower === 'chest') return 'torso';
  if (nameLower === 'neck' || nameLower.indexOf('neck_') === 0) return 'neck';
  if (nameLower === 'head' || nameLower === 'head_0') return 'head';
  if (nameLower === 'jaw') return 'jaw';
  if (nameLower === 'vocal_sac') return 'vocal_sac';
  if (nameLower === 'core') return 'core';
  if (nameLower === 'crest' || nameLower.indexOf('crest_') === 0) return 'crest';
  if (nameLower === 'ear_l' || nameLower === 'earl') return 'ear_l';
  if (nameLower === 'ear_r' || nameLower === 'earr') return 'ear_r';
  if (nameLower.indexOf('horn_') === 0 || nameLower.indexOf('antler_') === 0) return 'horn';
  if (nameLower === 'tail' || nameLower.indexOf('tail_') === 0) return 'tail';
  if (nameLower === 'arm_l_lower' || nameLower === 'forearm.l') return 'arm_l_lower';
  if (nameLower === 'arm_r_lower' || nameLower === 'forearm.r') return 'arm_r_lower';
  if (nameLower === 'arm_l_upper' || nameLower === 'upperarm.l' || nameLower === 'arm_l') return 'arm_l_upper';
  if (nameLower === 'arm_r_upper' || nameLower === 'upperarm.r' || nameLower === 'arm_r') return 'arm_r_upper';
  if (nameLower === 'leg_fl_lower') return 'leg_fl_lower';
  if (nameLower === 'leg_fr_lower') return 'leg_fr_lower';
  if (nameLower === 'leg_bl_lower') return 'leg_bl_lower';
  if (nameLower === 'leg_br_lower') return 'leg_br_lower';
  if (nameLower === 'leg_fl_upper' || nameLower === 'leg_fl' || nameLower === 'limb_fl') return 'leg_fl_upper';
  if (nameLower === 'leg_fr_upper' || nameLower === 'leg_fr' || nameLower === 'limb_fr') return 'leg_fr_upper';
  if (nameLower === 'leg_bl_upper' || nameLower === 'leg_bl' || nameLower === 'limb_bl') return 'leg_bl_upper';
  if (nameLower === 'leg_br_upper' || nameLower === 'leg_br' || nameLower === 'limb_br') return 'leg_br_upper';
  if (/^leg_[lr]_\d+_lower$/.test(nameLower)) return 'arachnid_leg_lower';
  if (/^leg_[lr]_\d+_upper$/.test(nameLower)) return 'arachnid_leg_upper';
  if (nameLower === 'leg_l_lower' || nameLower === 'shin.l') return 'leg_l_lower';
  if (nameLower === 'leg_r_lower' || nameLower === 'shin.r') return 'leg_r_lower';
  if (nameLower === 'leg_l_upper' || nameLower === 'thigh.l' || nameLower === 'leg_l') return 'leg_l_upper';
  if (nameLower === 'leg_r_upper' || nameLower === 'thigh.r' || nameLower === 'leg_r') return 'leg_r_upper';
  if (nameLower.indexOf('foot_') === 0 || nameLower.indexOf('paw_') === 0 || nameLower.indexOf('hoof_') === 0) return 'foot';
  if (nameLower.indexOf('wing_l_shoulder') === 0 || nameLower === 'wingl') return 'wing_l_shoulder';
  if (nameLower.indexOf('wing_r_shoulder') === 0 || nameLower === 'wingr') return 'wing_r_shoulder';
  if (nameLower.indexOf('wing_l_inner') === 0) return 'wing_l_inner';
  if (nameLower.indexOf('wing_r_inner') === 0) return 'wing_r_inner';
  if (nameLower.indexOf('wing_l_wrist') === 0) return 'wing_l_wrist';
  if (nameLower.indexOf('wing_r_wrist') === 0) return 'wing_r_wrist';
  if (nameLower.indexOf('wing_l_tip') === 0) return 'wing_l_tip';
  if (nameLower.indexOf('wing_r_tip') === 0) return 'wing_r_tip';
  if (nameLower.indexOf('wing_l') === 0) return 'wing_l_other';
  if (nameLower.indexOf('wing_r') === 0) return 'wing_r_other';
  return 'other';
}

function isStanceLegRole(role) {
  return (
    role === 'leg_l_upper' ||
    role === 'leg_l_lower' ||
    role === 'leg_r_upper' ||
    role === 'leg_r_lower' ||
    role === 'leg_fl_upper' ||
    role === 'leg_fl_lower' ||
    role === 'leg_fr_upper' ||
    role === 'leg_fr_lower' ||
    role === 'leg_bl_upper' ||
    role === 'leg_bl_lower' ||
    role === 'leg_br_upper' ||
    role === 'leg_br_lower' ||
    role === 'arachnid_leg_upper' ||
    role === 'arachnid_leg_lower' ||
    role === 'foot'
  );
}

/**
 * Post-sample anatomical stabilizer running immediately after legacy clip
 * evaluation (and after ExtendedCreatureCueDriver) inside assetViewerApp.js:
 *  - Eliminates idle leg jitter ("一直在抖腿") across all 371+ creatures
 *  - Enforces bind-consistent anatomical polarity on elbows, avian knees,
 *    quadruped front carpus, quadruped hind hocks, and biped knees
 *  - Clamps over-folded bird wing wrists in grounded states
 *  - Enforces height-normalized root floor guard (>= -0.18 * bodyHeightM)
 */
export class ShowcaseAnatomicalStabilizer {
  constructor(rootGroup, subject = null) {
    this.rootGroup = rootGroup;
    this.subject = subject;
    const { archetype } = extractSubjectTokens(subject);
    this.archetype = archetype || '';
    this.clade = resolveCreatureClade(subject);
    this.isAvian =
      this.archetype === 'avian' ||
      this.archetype === 'avian_winged' ||
      this.archetype === 'winged_drake' ||
      this.clade === 'poultry_waterfowl' ||
      this.clade === 'bird_raptor';
    this.hasFittedGait = Boolean(subject && typeof subject === 'object' && (subject.fitted || subject.handle?.fitted));

    const dims = measureGroupDimensions(rootGroup);
    this.bodyHeightM = dims.bodyHeightM;
    this.bodyLengthM = dims.bodyLengthM;
    this.bodyWidthM = dims.bodyWidthM;
    this.massScale = dims.massScale;

    this.bones = [];
    this.byNode = new Map();
    this.rootNode = null;
    this.pelvisNode = null;
    this.torsoNode = null;
    this.legsAttachToTorso = false;
    this.wingBindFolded = false;
    this._lastClipKey = '';
    this._seenNegativeHindFlex = new Map();
    this._tmpEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._disposed = false;

    this._captureBindState();
  }

  _inferBendSign(node, role) {
    if (role === 'arm_l_lower' || role === 'arm_r_lower') return -1;
    if (role === 'leg_bl_lower' || role === 'leg_br_lower') return -1;
    if (role === 'leg_fl_lower' || role === 'leg_fr_lower') return 1;
    if (role === 'leg_l_lower' || role === 'leg_r_lower') {
      if (this.isAvian) return -1;
      // Inspect 3D bind-pose upper -> lower -> foot vectors to detect digitigrade vs plantigrade knees
      let footChild = null;
      for (let i = 0; i < node.children.length; i += 1) {
        const ch = node.children[i];
        if (!ch.isMesh && ch.name) {
          footChild = ch;
          break;
        }
      }
      if (footChild) {
        const vUp = node.position;
        const vLo = footChild.position;
        const crossX = vUp.y * vLo.z - vUp.z * vLo.y;
        if (crossX < -0.0015) return -1;
      }
      return 1;
    }
    return 0;
  }

  _captureBindState() {
    if (!this.rootGroup) return;
    let wingAxisX = 0;
    let wingAxisZ = 0;
    let wingSamples = 0;

    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      const nameLower = String(node.name || '').toLowerCase();
      const role = classifyBoneRole(nameLower);
      const bendSign = this._inferBendSign(node, role);
      const restEuler = new THREE.Euler().setFromQuaternion(node.quaternion, 'XYZ');
      const rec = {
        node,
        name: node.name,
        nameLower,
        role,
        bendSign,
        restPos: node.position.clone(),
        restQuat: node.quaternion.clone(),
        restEuler,
        restScale: node.scale.clone(),
      };
      this.bones.push(rec);
      this.byNode.set(node, rec);

      if (role === 'root' && !this.rootNode) this.rootNode = rec;
      else if (role === 'pelvis' && !this.pelvisNode) this.pelvisNode = rec;
      else if (role === 'torso' && !this.torsoNode) this.torsoNode = rec;

      if (
        role === 'wing_l_inner' ||
        role === 'wing_l_wrist' ||
        role === 'wing_r_inner' ||
        role === 'wing_r_wrist'
      ) {
        wingAxisX += Math.abs(node.position.x);
        wingAxisZ += Math.abs(node.position.z);
        wingSamples += 1;
      }
    });

    this.wingBindFolded = wingSamples > 0 && wingAxisZ > wingAxisX * 1.15;

    if (this.torsoNode) {
      for (let i = 0; i < this.bones.length; i += 1) {
        const rec = this.bones[i];
        if (
          (rec.role === 'leg_l_upper' ||
            rec.role === 'leg_r_upper' ||
            rec.role === 'leg_fl_upper' ||
            rec.role === 'leg_bl_upper') &&
          rec.node.parent === this.torsoNode.node
        ) {
          this.legsAttachToTorso = true;
          break;
        }
      }
    }
  }

  getMetrics() {
    const jointPolarities = {};
    for (let i = 0; i < this.bones.length; i += 1) {
      const b = this.bones[i];
      if (b.bendSign !== 0) {
        jointPolarities[b.name] = b.bendSign;
      }
    }
    return {
      bodyHeightM: this.bodyHeightM,
      bodyLengthM: this.bodyLengthM,
      bodyWidthM: this.bodyWidthM,
      massScale: this.massScale,
      archetype: this.archetype,
      clade: this.clade,
      wingBindFolded: this.wingBindFolded,
      legsAttachToTorso: this.legsAttachToTorso,
      jointPolarities,
    };
  }

  stabilize(clipKey = 'idle', _dt = 0, _elapsed = 0) {
    if (this._disposed || this.bones.length === 0) return;
    const key = normalizeToken(clipKey || 'idle');
    if (key !== this._lastClipKey) {
      this._lastClipKey = key;
      this._seenNegativeHindFlex.clear();
    }

    const isIdle = key === 'idle';
    const isRestingStance = RESTING_STANCE_CLIPS.has(key);
    const isGroundedWing = !ACTIVE_WING_CLIPS.has(key);
    const isAirborne = AIRBORNE_CLIPS.has(key);

    // 1. Stabilize idle / resting-stance pelvis/torso jitter & plant stance legs cleanly
    if (isRestingStance) {
      if (isIdle) {
        // Keep leg-bearing base calm so planted legs never tremble
        const baseRec = this.pelvisNode || (this.legsAttachToTorso ? this.torsoNode : null);
        if (baseRec) {
          const maxBreatheY = Math.min(0.008, this.bodyHeightM * 0.008);
          const dy = clamp(baseRec.node.position.y - baseRec.restPos.y, -maxBreatheY * 0.4, maxBreatheY);
          baseRec.node.position.set(baseRec.restPos.x, baseRec.restPos.y + dy, baseRec.restPos.z);
          this._tmpEuler.setFromQuaternion(baseRec.node.quaternion, 'XYZ');
          baseRec.node.rotation.set(
            baseRec.restEuler.x + clamp(this._tmpEuler.x - baseRec.restEuler.x, -0.018, 0.018),
            baseRec.restEuler.y + clamp(this._tmpEuler.y - baseRec.restEuler.y, -0.025, 0.025),
            baseRec.restEuler.z + clamp(this._tmpEuler.z - baseRec.restEuler.z, -0.015, 0.015)
          );
        }
        if (this.rootNode) {
          this.rootNode.node.position.copy(this.rootNode.restPos);
        }
      }

      for (let i = 0; i < this.bones.length; i += 1) {
        const rec = this.bones[i];
        if (!isStanceLegRole(rec.role)) continue;
        rec.node.quaternion.copy(rec.restQuat);
        rec.node.position.copy(rec.restPos);
      }
    }

    // 2. Enforce anatomical joint bend polarity & grounded bird wing-wrist clamp
    for (let i = 0; i < this.bones.length; i += 1) {
      const rec = this.bones[i];

      if (rec.bendSign !== 0) {
        this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
        const rawRx = this._tmpEuler.x;
        let rx = rawRx;

        if (rec.role === 'arm_l_lower' || rec.role === 'arm_r_lower') {
          // Biped elbows bend forward (rx <= 0), NEVER backward
          if (rx > 0) {
            rx = -Math.min(0.88, rx * 0.65);
          }
          rx = clamp(rx, -2.25, 0.0);
        } else if ((rec.role === 'leg_l_lower' || rec.role === 'leg_r_lower') && rec.bendSign < 0) {
          // Avian intertarsal knee / digitigrade knee bends backward-heel (rx <= 0)
          if (rx > 0) {
            rx = -Math.min(0.95, rx * 0.78);
          }
          rx = clamp(rx, -1.65, 0.0);
        } else if (rec.role === 'leg_bl_lower' || rec.role === 'leg_br_lower') {
          // Quadruped hind hock (rx <= 0) - eliminate +77 deg forward whiplash!
          if (rawRx < -0.1) {
            this._seenNegativeHindFlex.set(rec.name, true);
          }
          const clampPositiveOnly =
            this._seenNegativeHindFlex.get(rec.name) ||
            (this.hasFittedGait && (this.clade === 'horse_cattle' || this.clade === 'deer'));
          if (rx > 0) {
            rx = clampPositiveOnly ? 0.0 : -Math.min(0.92, rx * 0.72);
          }
          rx = clamp(rx, -1.55, 0.0);
        } else if (rec.role === 'leg_fl_lower' || rec.role === 'leg_fr_lower') {
          // Quadruped front carpus folds cleanly backward (rx >= 0)
          if (rx < 0) {
            rx = Math.min(0.95, -rx * 0.72);
          }
          rx = clamp(rx, 0.0, 1.85);
        } else if ((rec.role === 'leg_l_lower' || rec.role === 'leg_r_lower') && rec.bendSign > 0) {
          // Plantigrade biped knee bends backward (rx >= 0), never snaps forward
          if (rx < 0) {
            rx = 0.0;
          }
          rx = clamp(rx, 0.0, 1.95);
        }

        if (rx !== rawRx) {
          rec.node.rotation.set(rx, this._tmpEuler.y, this._tmpEuler.z);
        }
      }

      if (isGroundedWing && this.isAvian) {
        if (rec.role === 'wing_l_wrist' || rec.role === 'wing_r_wrist') {
          this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
          const maxWristZ = this.wingBindFolded ? 0.32 : 0.85;
          const clampedZ = clamp(this._tmpEuler.z, -maxWristZ, maxWristZ);
          if (clampedZ !== this._tmpEuler.z) {
            rec.node.rotation.set(this._tmpEuler.x, this._tmpEuler.y, clampedZ);
          }
        } else if (this.wingBindFolded && (rec.role === 'wing_l_shoulder' || rec.role === 'wing_r_shoulder')) {
          this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
          const clampedZ = clamp(this._tmpEuler.z, -0.38, 0.38);
          if (clampedZ !== this._tmpEuler.z) {
            rec.node.rotation.set(this._tmpEuler.x, this._tmpEuler.y, clampedZ);
          }
        }
      }
    }

    // 3. Height-normalized root floor guard (>= -0.18 * bodyHeightM)
    const minDropY = -0.18 * this.bodyHeightM;
    const maxRiseY = (isAirborne ? 1.25 : 0.65) * this.bodyHeightM;
    const primaryRec = this.pelvisNode || this.torsoNode || this.rootNode;
    const rootDy = this.rootNode && this.rootNode !== primaryRec
      ? this.rootNode.node.position.y - this.rootNode.restPos.y
      : 0;
    if (this.rootNode && this.rootNode !== primaryRec && rootDy < minDropY) {
      this.rootNode.node.position.y = this.rootNode.restPos.y + minDropY;
    }
    if (primaryRec) {
      const currentRootDy = this.rootNode && this.rootNode !== primaryRec
        ? this.rootNode.node.position.y - this.rootNode.restPos.y
        : 0;
      const primDy = primaryRec.node.position.y - primaryRec.restPos.y;
      const totalDy = currentRootDy + primDy;
      if (totalDy < minDropY) {
        primaryRec.node.position.y = primaryRec.restPos.y + (minDropY - currentRootDy);
      } else if (totalDy > maxRiseY) {
        primaryRec.node.position.y = primaryRec.restPos.y + (maxRiseY - currentRootDy);
      }
    }
  }

  dispose() {
    this._disposed = true;
    this.bones.length = 0;
    this.byNode.clear();
    this._seenNegativeHindFlex.clear();
    this.rootNode = null;
    this.pelvisNode = null;
    this.torsoNode = null;
    this.rootGroup = null;
    this.subject = null;
  }
}

/**
 * Smooth quaternion-slerp + vector-lerp cross-fader operating directly on a
 * creature's live scene-graph bone transforms without touching source descriptors.
 */
export class CreaturePoseCrossfader {
  constructor(rootGroup, defaultDurationSec = DEFAULT_CROSSFADE_SEC) {
    this.rootGroup = rootGroup;
    this.defaultDurationSec = Math.max(0.05, Number(defaultDurationSec) || DEFAULT_CROSSFADE_SEC);
    this.restPoses = new Map();
    this._fromPoses = new Map();
    this._targetPos = new THREE.Vector3();
    this._targetQuat = new THREE.Quaternion();
    this._targetScale = new THREE.Vector3();
    this._duration = 0;
    this._elapsed = 0;
    this._active = false;
    this._disposed = false;
    this.captureRestPose();
  }

  captureRestPose() {
    this.restPoses.clear();
    if (!this.rootGroup) return;
    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      this.restPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    });
  }

  restoreRestPose() {
    if (this._disposed) return;
    for (const [node, rest] of this.restPoses.entries()) {
      node.position.copy(rest.position);
      node.quaternion.copy(rest.quaternion);
      node.scale.copy(rest.scale);
    }
  }

  beginTransition(durationSec = this.defaultDurationSec) {
    if (this._disposed || this.restPoses.size === 0) return;
    this._fromPoses.clear();
    for (const node of this.restPoses.keys()) {
      this._fromPoses.set(node, {
        position: node.position.clone(),
        quaternion: node.quaternion.clone(),
        scale: node.scale.clone(),
      });
    }
    this._duration = clamp(Number(durationSec) || this.defaultDurationSec, 0.05, 1.0);
    this._elapsed = 0;
    this._active = true;
  }

  isBlending() {
    return this._active && !this._disposed;
  }

  getProgress() {
    if (!this._active || this._duration <= 0) return 1;
    return clamp(this._elapsed / this._duration, 0, 1);
  }

  /**
   * Call immediately AFTER the new clip (and stabilizer) has written its target pose.
   */
  applyBlend(dt) {
    if (this._disposed || !this._active) return false;
    const safeDt = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    this._elapsed = Math.min(this._duration, this._elapsed + safeDt);
    const u = this._duration > 0 ? clamp(this._elapsed / this._duration, 0, 1) : 1;
    const w = u * u * (3 - 2 * u);

    for (const [node, from] of this._fromPoses.entries()) {
      this._targetPos.copy(node.position);
      this._targetQuat.copy(node.quaternion);
      this._targetScale.copy(node.scale);
      node.position.lerpVectors(from.position, this._targetPos, w);
      node.quaternion.slerpQuaternions(from.quaternion, this._targetQuat, w);
      node.scale.lerpVectors(from.scale, this._targetScale, w);
    }

    if (u >= 1) {
      this._active = false;
      this._fromPoses.clear();
    }
    return true;
  }

  dispose() {
    this._disposed = true;
    this._active = false;
    this.restPoses.clear();
    this._fromPoses.clear();
    this.rootGroup = null;
  }
}

/**
 * Scale-aware 17-clade procedural bone-rig driver for all Turn-24 extended
 * emergent cues and curated legacy overrides (`preen`, `sleep`, clade attacks).
 * Strictly height/length-normalized (`bodyHeightM`, `bodyLengthM`), mass-tempo
 * scaled, and articulates quadruped lower legs, 4-segment avian wings, arachnid
 * 8-leg rigs, frog vocal sacs, and slime gel cores.
 */
export class ExtendedCreatureCueDriver {
  constructor(rootGroup, crossfader = null, subject = null) {
    this.rootGroup = rootGroup;
    this.crossfader = crossfader;
    this.subject = subject;
    this.clade = resolveCreatureClade(subject);
    const { archetype } = extractSubjectTokens(subject);
    this.archetype = archetype || '';
    this.isAvian =
      this.archetype === 'avian' ||
      this.archetype === 'avian_winged' ||
      this.archetype === 'winged_drake' ||
      this.clade === 'poultry_waterfowl' ||
      this.clade === 'bird_raptor';
    this.hasFittedGait = Boolean(subject && typeof subject === 'object' && (subject.fitted || subject.handle?.fitted));

    const dims = measureGroupDimensions(rootGroup);
    this.bodyHeightM = dims.bodyHeightM;
    this.bodyLengthM = dims.bodyLengthM;
    this.bodyWidthM = dims.bodyWidthM;
    this.massScale = dims.massScale;

    this.bones = {
      root: null,
      pelvis: null,
      torso: null,
      core: null,
      crest: null,
      necks: [],
      head: null,
      jaw: null,
      vocalSac: null,
      earL: null,
      earR: null,
      armLU: null,
      armLL: null,
      armRU: null,
      armRL: null,
      legFL: null,
      legFLL: null,
      legFR: null,
      legFRL: null,
      legBL: null,
      legBLL: null,
      legBR: null,
      legBRL: null,
      legLU: null,
      legLL: null,
      legRU: null,
      legRL: null,
      arachnidL: [],
      arachnidR: [],
      tails: [],
      wingL: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
      wingR: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
    };
    this.wingBindFolded = false;
    this._deltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._deltaQuat = new THREE.Quaternion();
    this._indexBones();
  }

  _indexBones() {
    if (!this.rootGroup) return;
    const arachL = new Map();
    const arachR = new Map();
    let wingAxisX = 0;
    let wingAxisZ = 0;
    let wingSamples = 0;

    this.rootGroup.traverse((node) => {
      if (!shouldTrackBoneNode(node, this.rootGroup)) return;
      const n = String(node.name || '').toLowerCase();
      if (n === 'root' && !this.bones.root) this.bones.root = node;
      else if ((n === 'pelvis' || n === 'hips') && !this.bones.pelvis) this.bones.pelvis = node;
      else if ((n === 'torso' || n === 'spine' || n === 'chest') && !this.bones.torso) this.bones.torso = node;
      else if (n === 'core' && !this.bones.core) this.bones.core = node;
      else if (n === 'crest' && !this.bones.crest) this.bones.crest = node;
      else if (n === 'neck' || n.indexOf('neck_') === 0) this.bones.necks.push(node);
      else if ((n === 'head' || n === 'head_0') && !this.bones.head) this.bones.head = node;
      else if (n === 'jaw' && !this.bones.jaw) this.bones.jaw = node;
      else if (n === 'vocal_sac' && !this.bones.vocalSac) this.bones.vocalSac = node;
      else if (n === 'ear_l' || n === 'earl') this.bones.earL = node;
      else if (n === 'ear_r' || n === 'earr') this.bones.earR = node;
      else if (n === 'arm_l_upper' || n === 'upperarm.l' || n === 'arm_l') this.bones.armLU = node;
      else if (n === 'arm_l_lower' || n === 'forearm.l') this.bones.armLL = node;
      else if (n === 'arm_r_upper' || n === 'upperarm.r' || n === 'arm_r') this.bones.armRU = node;
      else if (n === 'arm_r_lower' || n === 'forearm.r') this.bones.armRL = node;
      else if (n === 'leg_fl_upper' || n === 'leg_fl' || n === 'limb_fl') this.bones.legFL = node;
      else if (n === 'leg_fl_lower') this.bones.legFLL = node;
      else if (n === 'leg_fr_upper' || n === 'leg_fr' || n === 'limb_fr') this.bones.legFR = node;
      else if (n === 'leg_fr_lower') this.bones.legFRL = node;
      else if (n === 'leg_bl_upper' || n === 'leg_bl' || n === 'limb_bl') this.bones.legBL = node;
      else if (n === 'leg_bl_lower') this.bones.legBLL = node;
      else if (n === 'leg_br_upper' || n === 'leg_br' || n === 'limb_br') this.bones.legBR = node;
      else if (n === 'leg_br_lower') this.bones.legBRL = node;
      else if (n === 'leg_l_upper' || n === 'thigh.l' || n === 'leg_l') this.bones.legLU = node;
      else if (n === 'leg_l_lower' || n === 'shin.l') this.bones.legLL = node;
      else if (n === 'leg_r_upper' || n === 'thigh.r' || n === 'leg_r') this.bones.legRU = node;
      else if (n === 'leg_r_lower' || n === 'shin.r') this.bones.legRL = node;
      else if (n === 'tail' || n.indexOf('tail_') === 0) this.bones.tails.push(node);
      else if (n.indexOf('wing_l') === 0 || n === 'wingl') {
        if (n.indexOf('shoulder') >= 0 || n === 'wingl') this.bones.wingL.shoulder = node;
        else if (n.indexOf('inner') >= 0) {
          this.bones.wingL.inner = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('wrist') >= 0) {
          this.bones.wingL.wrist = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('tip') >= 0) this.bones.wingL.tip = node;
        else this.bones.wingL.extra.push(node);
      } else if (n.indexOf('wing_r') === 0 || n === 'wingr') {
        if (n.indexOf('shoulder') >= 0 || n === 'wingr') this.bones.wingR.shoulder = node;
        else if (n.indexOf('inner') >= 0) {
          this.bones.wingR.inner = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('wrist') >= 0) {
          this.bones.wingR.wrist = node;
          wingAxisX += Math.abs(node.position.x);
          wingAxisZ += Math.abs(node.position.z);
          wingSamples += 1;
        } else if (n.indexOf('tip') >= 0) this.bones.wingR.tip = node;
        else this.bones.wingR.extra.push(node);
      } else {
        const m = /^leg_([lr])_(\d+)_(upper|lower)$/.exec(n);
        if (m) {
          const map = m[1] === 'l' ? arachL : arachR;
          const idx = Number(m[2]);
          const rec = map.get(idx) || { index: idx, upper: null, lower: null };
          rec[m[3]] = node;
          map.set(idx, rec);
        }
      }
    });

    this.bones.arachnidL = Array.from(arachL.values()).sort((a, b) => a.index - b.index);
    this.bones.arachnidR = Array.from(arachR.values()).sort((a, b) => a.index - b.index);
    this.wingBindFolded = wingSamples > 0 && wingAxisZ > wingAxisX * 1.15;
  }

  getCueTiming(cueKey) {
    return getCueTiming(cueKey, this.massScale);
  }

  _rotateOffset(node, rx, ry, rz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    this._deltaEuler.set(rx, ry, rz, 'XYZ');
    this._deltaQuat.setFromEuler(this._deltaEuler);
    if (rest) {
      node.quaternion.copy(rest.quaternion).multiply(this._deltaQuat);
    } else {
      node.quaternion.multiply(this._deltaQuat);
    }
  }

  _positionOffset(node, dx, dy, dz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    if (rest) {
      node.position.set(rest.position.x + dx, rest.position.y + dy, rest.position.z + dz);
    } else {
      node.position.x += dx;
      node.position.y += dy;
      node.position.z += dz;
    }
  }

  _scaleMultiply(node, sx, sy, sz) {
    if (!node) return;
    const rest = this.crossfader?.restPoses?.get(node);
    if (rest) {
      node.scale.set(rest.scale.x * sx, rest.scale.y * sy, rest.scale.z * sz);
    } else {
      node.scale.set(sx, sy, sz);
    }
  }

  _attackEnvelope(tSec, timing) {
    const cycle = Math.max(0.25, timing.cycleSec);
    const localT = ((tSec % cycle) + cycle) % cycle;
    const wEnd = timing.windupSec;
    const sEnd = wEnd + timing.strikeSec;
    const rEnd = sEnd + timing.recoverySec;
    if (localT < wEnd) {
      const u = smoothstep01(localT / Math.max(0.01, wEnd));
      return { stage: 'windup', u, wind: u, strike: 0, recover: 0 };
    }
    if (localT < sEnd) {
      const u = smoothstep01((localT - wEnd) / Math.max(0.01, timing.strikeSec));
      return { stage: 'strike', u, wind: 1 - u, strike: u, recover: 0 };
    }
    if (localT < rEnd) {
      const u = smoothstep01((localT - sEnd) / Math.max(0.01, timing.recoverySec));
      return { stage: 'recovery', u, wind: 0, strike: 1 - u, recover: u };
    }
    return { stage: 'rest', u: 0, wind: 0, strike: 0, recover: 0 };
  }

  _applyWingChain(wing, sideSign, {
    shoulderRx = 0,
    shoulderRy = 0,
    shoulderRz = 0,
    innerRz = 0,
    innerRy = 0,
    wristRz = 0,
    tipRz = 0,
  }) {
    if (!wing) return;
    // sideSign: -1 for LEFT (-X), +1 for RIGHT (+X)
    if (wing.shoulder) this._rotateOffset(wing.shoulder, shoulderRx, shoulderRy, shoulderRz);
    if (wing.inner) this._rotateOffset(wing.inner, 0, innerRy, innerRz);
    if (wing.wrist) this._rotateOffset(wing.wrist, 0, 0, wristRz);
    if (wing.tip) this._rotateOffset(wing.tip, 0, 0, tipRz);
    for (let i = 0; i < wing.extra.length; i += 1) {
      this._rotateOffset(wing.extra[i], 0, 0, shoulderRz * 0.5);
    }
  }

  apply(cueKey, timeSec = 0) {
    const spec = CUE_SPEC_REGISTRY[cueKey];
    if (!spec) return false;
    if (this.crossfader) {
      this.crossfader.restoreRestPose();
    }

    const H = this.bodyHeightM;
    const L = this.bodyLengthM;
    const t = Number.isFinite(timeSec) && timeSec >= 0 ? timeSec : 0;
    const timing = this.getCueTiming(cueKey);
    const ph = t * timing.freq;
    const s = Math.sin(ph);
    const c = Math.cos(ph);
    const s2 = Math.sin(ph * 2);

    // Height/length-normalized pose accumulators
    let rootDx = 0;
    let rootDy = 0;
    let rootDz = 0;
    let rootRx = 0;
    let rootRy = 0;
    let rootRz = 0;
    let torsoRx = 0;
    let torsoRy = 0;
    let torsoRz = 0;
    let torsoSx = 1;
    let torsoSy = 1;
    let torsoSz = 1;
    let headPitch = 0;
    let headYaw = 0;
    let headRoll = 0;
    let neckPitchExtra = 0;
    let neckYawExtra = 0;
    let jawOpen = 0;
    let jawYaw = 0;
    let earPitch = 0;
    let earRoll = 0;
    let tailPitch = 0;
    let tailWag = 0;
    let tailCurl = 0;
    let sacScale = 1;
    let coreDx = 0;
    let coreDy = 0;
    let coreDz = 0;
    let coreRy = 0;
    let crestRz = 0;

    // Biped arms (note: elbow <= 0 bends forward anatomically)
    let armLUx = 0;
    let armLUy = 0;
    let armLUz = 0;
    let armLLx = 0;
    let armRUx = 0;
    let armRUy = 0;
    let armRUz = 0;
    let armRLx = 0;

    // Biped legs (avian knee <= 0, human knee >= 0)
    const bipedKneeSign = this.isAvian ? -1 : 1;
    let legLUx = 0;
    let legLUz = 0;
    let legLLx = 0;
    let legRUx = 0;
    let legRUz = 0;
    let legRLx = 0;

    // Quadruped legs (front carpus >= 0, hind hock <= 0)
    let legFLx = 0;
    let legFLLx = 0;
    let legFLz = 0;
    let legFRx = 0;
    let legFRLx = 0;
    let legFRz = 0;
    let legBLx = 0;
    let legBLLx = 0;
    let legBRx = 0;
    let legBRLx = 0;

    // Wings (separate L/R control for asymmetric preening & flapping)
    const wingLPose = { shoulderRx: 0, shoulderRy: 0, shoulderRz: 0, innerRz: 0, innerRy: 0, wristRz: 0, tipRz: 0 };
    const wingRPose = { shoulderRx: 0, shoulderRy: 0, shoulderRz: 0, innerRz: 0, innerRy: 0, wristRz: 0, tipRz: 0 };

    // Arachnid leg wave profile
    let arachMode = 'idle';

    // --- 1. Birds / Poultry / Raptors ---
    if (cueKey === 'preen') {
      const cycleLen = 3.4 * clamp(0.85 + 0.15 * this.massScale, 0.85, 1.25);
      const cycleIdx = Math.floor(t / cycleLen);
      const u = (t % cycleLen) / cycleLen;
      const side = cycleIdx % 2 === 0 ? -1 : 1; // -1 = LEFT wing (-X), +1 = RIGHT wing (+X)
      let lift = 0;
      let reach = 0;
      let nibble = 0;
      let fluff = 0;
      if (u < 0.22) {
        lift = smoothstep01(u / 0.22);
        reach = smoothstep01(Math.max(0, (u - 0.08) / 0.14)) * 0.5;
      } else if (u < 0.68) {
        const g = (u - 0.22) / 0.46;
        lift = 0.88 + 0.12 * Math.sin(g * Math.PI * 2);
        reach = 1.0;
        nibble = 0.5 + 0.5 * Math.sin(g * Math.PI * 10);
      } else if (u < 0.86) {
        const f = (u - 0.68) / 0.18;
        lift = (1 - smoothstep01(f)) * 0.65;
        reach = 1 - smoothstep01(f);
        fluff = Math.sin(f * Math.PI) * Math.sin(f * Math.PI * 6);
      } else {
        lift = 0;
        reach = 0;
      }

      // Lift and unfold the active wing clearly (>= 25 deg shoulder + inner/wrist unfold!)
      const activeWing = side < 0 ? wingLPose : wingRPose;
      const idleWing = side < 0 ? wingRPose : wingLPose;
      // Left wing (-1): rz < 0 lifts UP, ry > 0 opens OUTWARD from -Z body; Right (+1): opposite
      activeWing.shoulderRz = side * (0.58 * lift) + side * 0.14 * Math.abs(fluff);
      activeWing.shoulderRy = -side * (this.wingBindFolded ? 0.62 : 0.34) * lift;
      activeWing.innerRz = side * 0.28 * lift;
      activeWing.innerRy = -side * 0.22 * lift;
      activeWing.wristRz = -side * 0.34 * lift;
      activeWing.tipRz = side * 0.24 * lift;
      idleWing.shoulderRz = -side * 0.16 * Math.abs(fluff);

      torsoRx = 0.08 * reach;
      torsoRy = side * 0.12 * reach;
      torsoRz = -side * 0.09 * reach + 0.12 * fluff;
      torsoSx = 1 + 0.06 * Math.abs(fluff);
      torsoSz = 1 + 0.06 * Math.abs(fluff);

      // Head and neck pitch down & turn BACK toward the raised wing (side=-1 -> ry<0 turns left!)
      const sweep = Math.sin(u * Math.PI * 8) * 0.16 * reach;
      neckPitchExtra = (0.42 + 0.12 * nibble) * reach;
      neckYawExtra = side * (0.64 * reach) + sweep;
      headPitch = (0.48 + 0.18 * nibble) * reach;
      headYaw = side * (0.52 * reach) - sweep * 0.6;
      headRoll = side * 0.26 * reach;
      jawOpen = (0.14 + 0.24 * nibble) * reach; // crisp beak nibbling >= 14 deg
      tailPitch = -0.14 * reach;
      tailWag = 0.24 * fluff;
    } else if (cueKey === 'ground_peck') {
      const peckWave = Math.pow(Math.max(0, Math.sin(ph)), 2.4);
      const doubleTap = Math.max(0, Math.sin(ph * 3.0)) * peckWave;
      rootDy = -0.05 * H * peckWave;
      torsoRx = 0.38 * peckWave;
      neckPitchExtra = 0.42 * peckWave + 0.18 * doubleTap;
      headPitch = 0.44 * peckWave + 0.24 * doubleTap;
      headYaw = 0.22 * Math.sin(ph * 0.5);
      jawOpen = 0.28 * doubleTap;
      tailPitch = -0.32 * peckWave;
    } else if (cueKey === 'rooster_crow') {
      const swell = smoothstep01(Math.max(0, Math.sin(ph)));
      const trill = Math.sin(ph * 14) * swell;
      torsoRx = -0.22 * swell;
      torsoSx = 1 + 0.08 * swell;
      torsoSz = 1 + 0.06 * swell;
      neckPitchExtra = -0.32 * swell;
      headPitch = -0.36 * swell + 0.05 * trill;
      jawOpen = 0.44 * swell + 0.06 * Math.abs(trill);
      wingLPose.shoulderRz = -0.45 * swell;
      wingRPose.shoulderRz = 0.45 * swell;
      wingLPose.shoulderRy = 0.28 * swell;
      wingRPose.shoulderRy = -0.28 * swell;
      tailPitch = 0.24 * swell;
    } else if (cueKey === 'wing_fan_display') {
      const fan = 0.5 + 0.5 * Math.sin(ph);
      torsoRx = -0.16 * fan;
      wingLPose.shoulderRz = -0.68 * fan;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.85 : 0.28) * fan;
      wingLPose.innerRz = -0.24 * fan;
      wingLPose.wristRz = 0.22 * fan;
      wingLPose.tipRz = -0.18 * fan;
      wingRPose.shoulderRz = 0.68 * fan;
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.85 : 0.28) * fan;
      wingRPose.innerRz = 0.24 * fan;
      wingRPose.wristRz = -0.22 * fan;
      wingRPose.tipRz = 0.18 * fan;
      headPitch = -0.14 * fan;
      headYaw = 0.36 * Math.cos(ph * 0.6);
      tailPitch = 0.34 * fan;
      tailWag = 0.18 * Math.sin(ph * 2);
    } else if (cueKey === 'ruffle_feathers') {
      const burst = Math.pow(Math.max(0, Math.sin(ph)), 2.0);
      const shiv = Math.sin(ph * 11) * burst;
      torsoSx = 1 + 0.12 * burst;
      torsoSy = 1 - 0.04 * burst;
      torsoSz = 1 + 0.12 * burst;
      torsoRz = 0.18 * shiv;
      headRoll = 0.24 * shiv;
      wingLPose.shoulderRz = -0.32 * burst + 0.14 * shiv;
      wingRPose.shoulderRz = 0.32 * burst + 0.14 * shiv;
      tailWag = 0.36 * shiv;
    } else if (cueKey === 'head_tuck_sleep') {
      rootDy = -0.11 * H + 0.008 * H * s;
      torsoRx = 0.12;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
      neckPitchExtra = 0.34;
      neckYawExtra = -0.66;
      headPitch = 0.32 + 0.03 * s;
      headYaw = -0.52;
      headRoll = -0.24;
      legLUx = -0.38;
      legRUx = -0.38;
      legLLx = -0.52;
      legRLx = -0.52;
      tailPitch = -0.12;
    } else if (cueKey === 'beak_peck_spur') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.06 * env.wind + 0.15 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.14 * env.strike) * L;
      torsoRx = -0.24 * env.wind + 0.32 * env.strike;
      headPitch = -0.24 * env.wind + 0.56 * env.strike;
      jawOpen = 0.34 * env.strike;
      wingLPose.shoulderRz = -(0.55 * env.wind + 0.72 * env.strike);
      wingRPose.shoulderRz = 0.55 * env.wind + 0.72 * env.strike;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.65 : 0.2) * (env.wind + env.strike);
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.65 : 0.2) * (env.wind + env.strike);
      legLUx = -0.55 * env.strike;
      legRUx = -0.35 * env.strike;
      legLLx = -0.45 * env.wind - 0.2 * env.strike;
      legRLx = -0.45 * env.wind - 0.2 * env.strike;
    } else if (cueKey === 'raptor_talon_dive') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.14 * env.wind + 0.06 * env.strike) * H;
      rootDz = (-0.08 * env.wind + 0.20 * env.strike) * L;
      rootRx = -0.28 * env.wind + 0.42 * env.strike;
      torsoRx = -0.14 * env.wind + 0.26 * env.strike;
      headPitch = -0.26 * env.wind + 0.18 * env.strike;
      jawOpen = 0.42 * env.strike;
      const spread = 0.75 * env.wind + 0.95 * env.strike;
      wingLPose.shoulderRz = -0.82 * spread;
      wingLPose.shoulderRy = (this.wingBindFolded ? 0.85 : 0.24) * spread;
      wingLPose.innerRz = -0.22 * spread;
      wingLPose.wristRz = 0.18 * spread;
      wingRPose.shoulderRz = 0.82 * spread;
      wingRPose.shoulderRy = -(this.wingBindFolded ? 0.85 : 0.24) * spread;
      wingRPose.innerRz = 0.22 * spread;
      wingRPose.wristRz = -0.18 * spread;
      legLUx = -0.78 * env.strike;
      legRUx = -0.72 * env.strike;
      legLLx = -0.52 * env.wind - 0.18 * env.strike;
      legRLx = -0.52 * env.wind - 0.18 * env.strike;

    // --- 2. Goblins ---
    } else if (cueKey === 'loot_rummage') {
      rootDy = -0.11 * H + 0.015 * H * Math.abs(s);
      torsoRx = 0.42 + 0.08 * s;
      torsoRy = 0.18 * c;
      headPitch = 0.24 - 0.18 * Math.max(0, Math.sin(ph * 0.45));
      headYaw = 0.48 * Math.sin(ph * 0.65);
      earPitch = 0.22 * Math.sin(ph * 1.4);
      armLUx = -0.72 + 0.26 * s;
      armRUx = -0.72 - 0.26 * s;
      armLLx = -0.72 - 0.22 * c;
      armRLx = -0.72 + 0.22 * c;
      legLUx = -0.32;
      legRUx = -0.32;
      legLLx = 0.58 * bipedKneeSign;
      legRLx = 0.58 * bipedKneeSign;
    } else if (cueKey === 'cackle_taunt') {
      const laugh = Math.abs(Math.sin(ph * 2.2));
      rootDy = 0.025 * H * laugh;
      torsoRx = -0.16 - 0.08 * laugh;
      torsoRy = 0.22 * s;
      headPitch = -0.28 - 0.12 * laugh;
      headYaw = 0.26 * c;
      jawOpen = 0.22 + 0.26 * laugh;
      earPitch = 0.24 * laugh;
      armRUx = -1.15 + 0.25 * laugh;
      armRLx = -0.38;
      armLUx = -0.55 + 0.22 * s2;
      armLLx = -0.95;
      armLUz = 0.24;
    } else if (cueKey === 'bicker_quarrel') {
      const shove = Math.sin(ph * 1.8);
      rootDz = 0.06 * L * Math.max(0, shove);
      torsoRx = 0.16 + 0.12 * shove;
      torsoRy = 0.28 * shove;
      headPitch = -0.1 + 0.14 * shove;
      headYaw = 0.32 * c;
      jawOpen = 0.36 * Math.abs(shove);
      earPitch = -0.28;
      armLUx = -0.75 + 0.55 * shove;
      armRUx = -0.75 - 0.55 * shove;
      armLLx = -0.65;
      armRLx = -0.65;
      armLUz = 0.22;
      armRUz = -0.22;
    } else if (cueKey === 'cower_beg') {
      const tremble = Math.sin(ph * 4.5);
      rootDy = -0.13 * H;
      torsoRx = 0.34;
      torsoRz = 0.07 * tremble;
      headPitch = 0.26;
      headYaw = 0.28 * tremble;
      earPitch = -0.48;
      armLUx = -1.25;
      armRUx = -1.25;
      armLUz = 0.22;
      armRUz = -0.22;
      armLLx = -1.25;
      armRLx = -1.25;
      legLUx = -0.42;
      legRUx = -0.42;
      legLLx = 0.72 * bipedKneeSign;
      legRLx = 0.72 * bipedKneeSign;
    } else if (cueKey === 'nimble_stab') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.09 * env.wind - 0.05 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.18 * env.strike) * L;
      rootRy = -0.36 * env.wind + 0.44 * env.strike;
      torsoRx = 0.24 * env.wind + 0.38 * env.strike;
      torsoRy = -0.24 * env.wind + 0.34 * env.strike;
      headPitch = -0.14 * env.wind - 0.08 * env.strike;
      jawOpen = 0.18 * env.strike;
      armRUx = 0.45 * env.wind - 1.32 * env.strike;
      armRLx = -1.05 * env.wind - 0.18 * env.strike;
      armLUx = -0.42 * env.wind + 0.48 * env.strike;
      armLLx = -0.65 * env.wind - 0.42 * env.strike;
      legLUx = -0.38 * env.strike;
      legRUx = 0.34 * env.strike;
      legLLx = 0.45 * env.wind + 0.28 * env.strike;
      legRLx = 0.32 * env.wind;

    // --- 3. Skeletons ---
    } else if (cueKey === 'bone_rattle_idle') {
      const burst = Math.pow(Math.max(0, Math.sin(ph)), 4.0);
      const rattle = Math.sin(ph * 13) * burst;
      torsoRz = 0.08 * rattle;
      torsoRy = 0.06 * rattle;
      headYaw = 0.14 * rattle + 0.08 * Math.sin(ph * 0.5);
      headRoll = 0.12 * rattle;
      jawOpen = 0.14 * Math.abs(rattle);
      armLUz = 0.08 * Math.abs(rattle);
      armRUz = -0.08 * Math.abs(rattle);
      armLLx = -0.16;
      armRLx = -0.16;
    } else if (cueKey === 'jaw_clatter') {
      const chatter = Math.max(0, Math.sin(ph * 5.0)) * (0.4 + 0.6 * Math.max(0, Math.sin(ph)));
      headPitch = -0.08 + 0.06 * chatter;
      headYaw = 0.18 * Math.sin(ph * 0.7);
      headRoll = 0.1 * Math.cos(ph * 0.7);
      jawOpen = 0.34 * chatter;
      armLLx = -0.22;
      armRLx = -0.22;
    } else if (cueKey === 'guard_stand') {
      headYaw = 0.32 * Math.sin(ph * 0.8);
      headPitch = -0.04;
      torsoRy = 0.08 * Math.sin(ph * 0.8);
      armRUx = -0.52;
      armRLx = -0.78;
      armLUx = -0.24;
      armLLx = -0.45;
      armLUz = 0.1;
    } else if (cueKey === 'dormant_slump') {
      rootDy = -0.09 * H;
      torsoRx = 0.36;
      torsoRz = 0.06;
      headPitch = 0.62;
      headRoll = 0.18;
      jawOpen = 0.12;
      armLUx = 0.18;
      armRUx = 0.18;
      armLLx = -0.08;
      armRLx = -0.08;
      legLUx = -0.18;
      legRUx = -0.18;
      legLLx = 0.34;
      legRLx = 0.34;
    } else if (cueKey === 'rigid_hack') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.04 * env.wind + 0.10 * env.strike) * L;
      torsoRx = -0.12 * env.wind + 0.24 * env.strike;
      torsoRy = -0.28 * env.wind + 0.32 * env.strike;
      headPitch = -0.06 * env.wind + 0.10 * env.strike;
      jawOpen = 0.04; // rigid skull, never organic biting!
      armRUx = -1.78 * env.wind + 0.62 * env.strike;
      armRLx = -0.42 * env.wind - 0.14 * env.strike;
      armLUx = -0.35 * env.wind + 0.22 * env.strike;
      armLLx = -0.55;

    // --- 4. Boarfolk / Pigs ---
    } else if (cueKey === 'snout_root_soil') {
      const scoop = Math.sin(ph * 2.0);
      torsoRx = 0.22;
      neckPitchExtra = 0.38;
      headPitch = 0.44 - 0.18 * scoop;
      headYaw = 0.26 * c;
      jawOpen = 0.12 * Math.max(0, scoop);
      tailWag = 0.28 * s2;
      earPitch = 0.14 * s;
    } else if (cueKey === 'mud_wallow_roll') {
      rootDy = -0.14 * H + 0.015 * H * Math.abs(s);
      rootRz = 0.56 * s;
      torsoRz = 0.24 * s;
      headRoll = 0.34 * s;
      headPitch = -0.12;
      earPitch = 0.22 * c;
      tailWag = 0.42 * s2;
      legFLx = -0.45 + 0.35 * s2;
      legFRx = -0.45 - 0.35 * s2;
      legFLLx = 0.65;
      legFRLx = 0.65;
      legBLx = 0.45 - 0.32 * s2;
      legBRx = 0.45 + 0.32 * s2;
      legBLLx = -0.55;
      legBRLx = -0.55;
    } else if (cueKey === 'tusk_scrape') {
      const paw = Math.max(0, s);
      torsoRx = 0.14;
      neckPitchExtra = 0.28;
      headPitch = 0.32;
      headYaw = 0.34 * c;
      legFRx = -0.55 * paw + 0.24 * Math.max(0, -s);
      legFRLx = 0.72 * paw;
      earPitch = -0.22;
      tailWag = 0.22 * s;
    } else if (cueKey === 'war_dance') {
      const stomp = Math.sin(ph * 2.0);
      rootDy = 0.06 * H * Math.abs(stomp);
      rootRy = 0.26 * s;
      torsoRx = 0.12 + 0.08 * Math.abs(stomp);
      headPitch = -0.16 * Math.abs(stomp);
      jawOpen = 0.28 * Math.max(0, stomp);
      armLUx = -1.15 + 0.45 * stomp;
      armRUx = -1.15 - 0.45 * stomp;
      armLLx = -0.75;
      armRLx = -0.75;
      legLUx = 0.42 * stomp;
      legRUx = -0.42 * stomp;
      legLLx = Math.max(0, -stomp) * 0.58 * bipedKneeSign;
      legRLx = Math.max(0, stomp) * 0.58 * bipedKneeSign;
    } else if (cueKey === 'tusk_gore') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.06 * env.wind + 0.15 * env.strike) * L;
      torsoRx = 0.22 * env.wind - 0.18 * env.strike;
      neckPitchExtra = 0.34 * env.wind - 0.28 * env.strike;
      headPitch = 0.46 * env.wind - 0.48 * env.strike;
      headRoll = 0.28 * env.strike;
      jawOpen = 0.16 * env.strike;
      legFLx = 0.22 * env.wind - 0.32 * env.strike;
      legFRx = 0.22 * env.wind - 0.26 * env.strike;
      legFLLx = 0.28 * env.strike;
    } else if (cueKey === 'bull_charge') {
      const env = this._attackEnvelope(t, timing);
      const stride = Math.sin(t * 14) * env.strike;
      rootDy = (-0.05 * env.wind + 0.05 * Math.abs(stride)) * H;
      rootDz = (-0.08 * env.wind + 0.22 * env.strike) * L;
      torsoRx = 0.24 * (env.wind + env.strike);
      neckPitchExtra = 0.42 * (env.wind + env.strike);
      headPitch = 0.38 * env.wind + 0.22 * env.strike;
      legFLx = 0.48 * stride;
      legFRx = -0.48 * stride;
      legFLLx = Math.max(0, -stride) * 0.65;
      legFRLx = Math.max(0, stride) * 0.65;
      legBLx = -0.48 * stride;
      legBRx = 0.48 * stride;
      legBLLx = -Math.max(0, stride) * 0.55;
      legBRLx = -Math.max(0, -stride) * 0.55;

    // --- 5. Wolves / Dogs ---
    } else if (cueKey === 'pack_howl') {
      const howl = 0.55 + 0.45 * Math.sin(ph);
      torsoRx = -0.18 * howl;
      torsoSx = 1 + 0.05 * howl;
      neckPitchExtra = -0.42 * howl;
      headPitch = -0.54 * howl - 0.06 * Math.sin(ph * 5);
      jawOpen = 0.48 * howl;
      earPitch = -0.32 * howl;
      tailPitch = -0.18;
    } else if (cueKey === 'snarl_warning') {
      const growl = Math.sin(ph * 4.0);
      rootDy = -0.08 * H;
      torsoRx = 0.14;
      neckPitchExtra = 0.24;
      headPitch = 0.14 + 0.04 * growl;
      headYaw = 0.14 * s;
      jawOpen = 0.28 + 0.08 * Math.abs(growl);
      earPitch = -0.52;
      tailPitch = 0.24;
      tailWag = 0.12 * growl;
    } else if (cueKey === 'shake_coat') {
      const env = Math.pow(Math.max(0, Math.sin(ph)), 1.4);
      const fast = Math.sin(ph * 9.5) * env;
      const lag1 = Math.sin(ph * 9.5 - 0.7) * env;
      const lag2 = Math.sin(ph * 9.5 - 1.4) * env;
      rootRz = 0.24 * lag1;
      torsoRz = 0.34 * lag1;
      headRoll = 0.48 * fast;
      headYaw = 0.26 * fast;
      earRoll = 0.42 * fast;
      tailWag = 0.56 * lag2;
    } else if (cueKey === 'play_bow') {
      rootDy = -0.06 * H;
      rootRx = 0.24;
      torsoRx = 0.28;
      neckPitchExtra = -0.22;
      headPitch = -0.26 + 0.08 * s;
      headRoll = 0.18 * Math.sin(ph * 0.5);
      jawOpen = 0.24 + 0.06 * Math.abs(s);
      earPitch = 0.28;
      legFLx = -0.62;
      legFRx = -0.62;
      legFLLx = 0.36;
      legFRLx = 0.36;
      legBLx = 0.16;
      legBRx = 0.16;
      tailPitch = 0.55;
      tailWag = 0.68 * s;
    } else if (cueKey === 'sniff_ground') {
      torsoRx = 0.18;
      neckPitchExtra = 0.46;
      headPitch = 0.38 + 0.09 * Math.sin(ph * 3.0);
      headYaw = 0.42 * s;
      earPitch = 0.16;
      tailPitch = 0.18;
      tailWag = 0.22 * s2;
    } else if (cueKey === 'curl_sleep') {
      rootDy = -0.15 * H + 0.009 * H * s;
      rootRz = 0.18;
      torsoRy = 0.36;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
      neckYawExtra = 0.42;
      neckPitchExtra = 0.24;
      headYaw = 0.48;
      headPitch = 0.34 + 0.03 * s;
      headRoll = 0.26;
      earPitch = -0.28;
      tailCurl = 0.52;
      legFLx = -0.58;
      legFRx = -0.44;
      legFLLx = 0.92;
      legFRLx = 0.85;
      legBLx = 0.54;
      legBRx = 0.48;
      legBLLx = -0.78;
      legBRLx = -0.72;
    } else if (cueKey === 'canid_lunge_bite') {
      const env = this._attackEnvelope(t, timing);
      const shake = env.stage === 'recovery' ? Math.sin(env.u * Math.PI * 4) * (1 - env.u) : 0;
      rootDy = (-0.10 * env.wind + 0.06 * env.strike) * H;
      rootDz = (-0.08 * env.wind + 0.18 * env.strike) * L;
      torsoRx = 0.18 * env.wind - 0.14 * env.strike;
      neckPitchExtra = 0.22 * env.wind - 0.16 * env.strike;
      headPitch = -0.18 * env.wind + 0.12 * env.strike;
      headYaw = 0.42 * shake;
      jawOpen = 0.56 * env.wind + 0.08 * env.strike;
      earPitch = -0.46 * (env.wind + env.strike);
      legFLx = 0.32 * env.wind - 0.56 * env.strike;
      legFRx = 0.28 * env.wind - 0.52 * env.strike;
      legFLLx = 0.52 * env.wind + 0.22 * env.strike;
      legFRLx = 0.48 * env.wind + 0.20 * env.strike;
      legBLx = -0.34 * env.wind + 0.42 * env.strike;
      legBRx = -0.34 * env.wind + 0.42 * env.strike;
      legBLLx = -0.48 * env.wind;
      legBRLx = -0.48 * env.wind;

    // --- 6. Cats ---
    } else if (cueKey === 'paw_lick_groom') {
      const lick = 0.5 + 0.5 * Math.sin(ph * 2.0);
      rootDy = -0.05 * H;
      rootRx = -0.14;
      torsoRx = 0.18;
      neckPitchExtra = 0.24;
      headPitch = 0.32 + 0.14 * lick;
      headYaw = 0.24;
      headRoll = -0.18;
      jawOpen = 0.14 * lick;
      legFRx = -0.96 + 0.14 * lick;
      legFRLx = 0.88 - 0.12 * lick;
      tailCurl = 0.34;
    } else if (cueKey === 'hiss_arch_back') {
      rootDy = 0.03 * H;
      rootRx = -0.22;
      torsoRx = 0.36;
      torsoSx = 1.08;
      torsoSz = 1.06;
      neckPitchExtra = 0.16;
      headPitch = -0.14;
      jawOpen = 0.44 + 0.06 * Math.abs(s);
      earPitch = -0.58;
      tailPitch = 0.82;
      tailWag = 0.14 * s;
    } else if (cueKey === 'loaf_settle') {
      rootDy = -0.14 * H + 0.007 * H * s;
      torsoSx = 1 + 0.025 * s;
      torsoSz = 1 + 0.025 * s;
      headPitch = 0.08 + 0.04 * s;
      headYaw = 0.14 * Math.sin(ph * 0.5);
      legFLx = 0.52;
      legFRx = 0.52;
      legFLLx = 0.96;
      legFRLx = 0.96;
      legBLx = 0.58;
      legBRx = 0.58;
      legBLLx = -0.82;
      legBRLx = -0.82;
      tailCurl = 0.48;
    } else if (cueKey === 'sunbeam_bask') {
      const stretch = smoothstep01(0.5 + 0.5 * Math.sin(ph));
      rootDy = (-0.08 - 0.06 * (1 - stretch)) * H;
      torsoRx = 0.24 * stretch - 0.08 * (1 - stretch);
      neckPitchExtra = -0.18 * stretch + 0.16 * (1 - stretch);
      headPitch = -0.22 * stretch + 0.14 * (1 - stretch);
      headRoll = 0.22 * (1 - stretch);
      jawOpen = 0.32 * Math.max(0, stretch - 0.5) * 2;
      legFLx = -0.68 * stretch - 0.22 * (1 - stretch);
      legFRx = -0.68 * stretch - 0.22 * (1 - stretch);
      tailPitch = 0.32 * stretch;
      tailWag = 0.16 * c;
    } else if (cueKey === 'feline_pounce_rake') {
      const env = this._attackEnvelope(t, timing);
      const rake = Math.sin(env.u * Math.PI * 3) * env.strike;
      rootDy = (-0.11 * env.wind + 0.13 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.22 * env.wind - 0.18 * env.strike;
      headPitch = -0.18 * env.wind;
      jawOpen = 0.32 * env.strike;
      earPitch = -0.45 * (env.wind + env.strike);
      legFLx = -0.85 * env.strike + 0.35 * rake;
      legFRx = -0.85 * env.strike - 0.35 * rake;
      legFLLx = 0.52 * env.strike;
      legFRLx = 0.52 * env.strike;
      legBLx = -0.42 * env.wind + 0.48 * env.strike;
      legBRx = -0.42 * env.wind + 0.48 * env.strike;
      legBLLx = -0.62 * env.wind;
      legBRLx = -0.62 * env.wind;

    // --- 7. Sheep / Goats / Deer ---
    } else if (cueKey === 'graze_chew') {
      const dip = 0.65 + 0.35 * Math.sin(ph * 0.6);
      const chew = Math.sin(ph * 3.2);
      torsoRx = 0.16 * dip;
      neckPitchExtra = 0.54 * dip;
      headPitch = 0.42 * dip + 0.08 * chew;
      headYaw = 0.18 * Math.sin(ph * 0.4);
      jawOpen = 0.12 * Math.abs(chew);
      tailWag = 0.16 * s;
    } else if (cueKey === 'ruminate_cud') {
      const cud = Math.sin(ph * 2.2);
      headPitch = 0.06 + 0.03 * cud;
      jawOpen = 0.07 * Math.abs(cud); // closed-mouth cud chew
      jawYaw = 0.10 * cud;
      earPitch = 0.14 * Math.sin(ph * 0.5);
      tailWag = 0.14 * Math.sin(ph * 0.8);
    } else if (cueKey === 'hoof_paw_ground') {
      const scrape = Math.max(0, s);
      torsoRx = 0.08 * scrape;
      headPitch = 0.18 - 0.14 * scrape;
      legFRx = -0.58 * scrape + 0.24 * Math.max(0, -s);
      legFRLx = 0.78 * scrape;
      earPitch = 0.2;
      tailWag = 0.22 * s;
    } else if (cueKey === 'freeze_alert') {
      const scan = Math.sin(ph * 0.8);
      neckPitchExtra = -0.28;
      headPitch = -0.18;
      headYaw = 0.26 * (Math.abs(scan) > 0.6 ? Math.sign(scan) : 0);
      earPitch = 0.42;
      earRoll = 0.16 * scan;
    } else if (cueKey === 'horn_headbutt') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.05 * env.wind + 0.03 * env.strike) * H;
      rootDz = (-0.08 * env.wind + 0.18 * env.strike) * L;
      torsoRx = 0.18 * env.wind + 0.24 * env.strike;
      neckPitchExtra = 0.46 * env.wind + 0.34 * env.strike;
      headPitch = 0.54 * env.wind + 0.26 * env.strike;
      jawOpen = 0.0; // STRICTLY closed jaw - never bites!
      earPitch = -0.32 * (env.wind + env.strike);
      legFLx = 0.26 * env.wind - 0.36 * env.strike;
      legFRx = 0.26 * env.wind - 0.36 * env.strike;
      legBLx = -0.24 * env.wind + 0.32 * env.strike;
      legBRx = -0.24 * env.wind + 0.32 * env.strike;
    } else if (cueKey === 'antler_gore') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.20 * env.wind - 0.12 * env.strike;
      neckPitchExtra = 0.48 * env.wind - 0.22 * env.strike;
      headPitch = 0.46 * env.wind - 0.34 * env.strike;
      headYaw = -0.42 * env.wind + 0.58 * env.strike;
      headRoll = 0.24 * env.strike;
      jawOpen = 0.0; // STRICTLY closed jaw - never bites!
      legFLx = 0.22 * env.wind - 0.32 * env.strike;
      legFRx = 0.22 * env.wind - 0.28 * env.strike;
    } else if (cueKey === 'rear_kick' || cueKey === 'rear_double_kick') {
      const env = this._attackEnvelope(t, timing);
      const dbl = cueKey === 'rear_double_kick' ? 1.0 : 0.72;
      rootDy = (0.04 * env.strike) * H;
      rootRx = 0.12 * env.wind + 0.26 * env.strike;
      torsoRx = 0.12 * env.strike;
      headPitch = 0.24 * env.strike;
      jawOpen = 0.0;
      legBLx = -0.45 * env.wind + 1.05 * env.strike;
      legBLLx = -0.68 * env.wind - 0.12 * env.strike;
      legBRx = (-0.45 * env.wind + 1.05 * env.strike) * dbl;
      legBRLx = (-0.68 * env.wind - 0.12 * env.strike) * dbl;
      tailPitch = 0.36 * env.strike;

    // --- 8. Bears ---
    } else if (cueKey === 'bipedal_stand_roar') {
      const rear = smoothstep01(0.5 + 0.5 * Math.sin(ph));
      rootDy = 0.12 * H * rear;
      rootRx = -0.76 * rear;
      torsoRx = -0.18 * rear;
      headPitch = 0.42 * rear; // compensate pitch to look forward/up while roaring
      jawOpen = 0.56 * rear;
      legFLx = -0.48 * rear;
      legFRx = -0.48 * rear;
      legFLz = 0.28 * rear;
      legFRz = -0.28 * rear;
      legFLLx = 0.62 * rear;
      legFRLx = 0.62 * rear;
      legBLx = 0.62 * rear;
      legBRx = 0.62 * rear;
      legBLLx = -0.35 * rear;
      legBRLx = -0.35 * rear;
    } else if (cueKey === 'back_scratch_tree') {
      rootDy = -0.04 * H + 0.03 * H * s;
      torsoRz = 0.24 * c;
      torsoRy = 0.22 * s;
      headPitch = -0.18;
      headRoll = 0.22 * c;
      earPitch = 0.14;
      legFLx = -0.18 * s;
      legFRx = 0.18 * s;
    } else if (cueKey === 'salmon_scoop') {
      const scoop = Math.pow(Math.max(0, Math.sin(ph)), 2.2);
      rootDy = -0.07 * H;
      torsoRx = 0.24;
      torsoRy = -0.22 + 0.44 * scoop;
      headPitch = 0.34 - 0.22 * scoop;
      jawOpen = 0.32 * scoop;
      legFRx = -0.95 * scoop - 0.25;
      legFRLx = 0.45 * (1 - scoop) + 0.15;
    } else if (cueKey === 'bear_maul') {
      // Heavy 0.58s windup before devastating forepaw slam
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.09 * env.wind - 0.06 * env.strike) * H;
      rootDz = (-0.05 * env.wind + 0.12 * env.strike) * L;
      rootRx = -0.48 * env.wind + 0.16 * env.strike;
      torsoRy = -0.34 * env.wind + 0.42 * env.strike;
      headPitch = 0.22 * env.wind - 0.08 * env.strike;
      jawOpen = 0.52 * env.wind + 0.36 * env.strike;
      legFRx = -1.24 * env.wind + 0.56 * env.strike;
      legFRLx = 0.72 * env.wind + 0.18 * env.strike;
      legFLx = -0.42 * env.wind;
      legFLLx = 0.48 * env.wind;
      legBLx = 0.36 * env.wind;
      legBRx = 0.36 * env.wind;

    // --- 9. Horses / Cattle ---
    } else if (cueKey === 'tail_swish') {
      const snap = Math.pow(Math.abs(Math.sin(ph)), 1.8) * Math.sign(Math.sin(ph));
      tailPitch = 0.16 * Math.abs(snap);
      tailWag = 0.78 * snap;
      earPitch = 0.18 * Math.sin(ph * 1.3);
      headYaw = 0.10 * Math.sin(ph * 0.4);
    } else if (cueKey === 'standing_doze') {
      const nod = Math.pow(Math.max(0, s), 2.4);
      neckPitchExtra = 0.28 + 0.12 * nod;
      headPitch = 0.26 + 0.18 * nod;
      earPitch = -0.26;
      torsoSx = 1 + 0.018 * s;
      torsoSz = 1 + 0.018 * s;
    } else if (cueKey === 'horn_sweep_charge') {
      // Low horned sweep on all 4 planted/driving hooves - NEVER rears like a bear!
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.04 * env.wind - 0.03 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      rootRx = 0.14 * env.wind + 0.16 * env.strike; // leans FORWARD, never rears back!
      torsoRx = 0.14 * (env.wind + env.strike);
      neckPitchExtra = 0.52 * env.wind + 0.22 * env.strike;
      headPitch = 0.48 * env.wind - 0.20 * env.strike;
      headYaw = -0.52 * env.wind + 0.68 * env.strike;
      headRoll = 0.28 * env.strike;
      jawOpen = 0.0; // strictly closed jaw!
      earPitch = -0.35 * (env.wind + env.strike);
      legFLx = 0.20 * env.wind - 0.26 * env.strike;
      legFRx = 0.20 * env.wind - 0.22 * env.strike;
      legBLx = -0.18 * env.wind + 0.28 * env.strike;
      legBRx = -0.18 * env.wind + 0.28 * env.strike;

    // --- 10. Spiders / Frogs / Slimes / Lizardfolk / Ogres / Humanoids ---
    } else if (cueKey === 'web_weave') {
      arachMode = 'weave';
      rootDy = 0.03 * H * s;
      torsoRx = 0.12 * c;
      tailPitch = -0.22 + 0.18 * s2;
      tailWag = 0.26 * s;
      armLUx = -0.35 + 0.28 * s;
      armRUx = -0.35 - 0.28 * s;
    } else if (cueKey === 'rear_fang_threat') {
      arachMode = 'threat';
      const threat = 0.6 + 0.4 * Math.sin(ph);
      rootDy = 0.06 * H * threat;
      torsoRx = -0.34 * threat;
      headPitch = -0.16 * threat;
      jawOpen = 0.42 * threat;
      armLUx = -0.78 * threat;
      armRUx = -0.78 * threat;
      armLUz = 0.42 * threat;
      armRUz = -0.42 * threat;
      tailPitch = 0.18 * threat;
    } else if (cueKey === 'venom_fang_strike') {
      const env = this._attackEnvelope(t, timing);
      arachMode = env.stage === 'windup' ? 'threat' : 'strike';
      rootDy = (0.08 * env.wind - 0.04 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.16 * env.strike) * L;
      torsoRx = -0.34 * env.wind + 0.36 * env.strike;
      jawOpen = 0.48 * env.wind + 0.16 * env.strike;
      armLUx = -0.82 * env.wind + 0.32 * env.strike;
      armRUx = -0.82 * env.wind + 0.32 * env.strike;
      armLUz = 0.44 * env.wind;
      armRUz = -0.44 * env.wind;
    } else if (cueKey === 'throat_sac_croak') {
      const croak = Math.pow(Math.max(0, Math.sin(ph)), 1.6);
      torsoRx = -0.12 * croak;
      torsoSx = 1 + 0.09 * croak;
      torsoSz = 1 + 0.07 * croak;
      headPitch = -0.22 * croak;
      jawOpen = 0.12 * croak;
      sacScale = 1 + 0.62 * croak;
    } else if (cueKey === 'tongue_snap_lunge') {
      // Strictly height-scaled so 0.12m frog NEVER sinks underground!
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.09 * env.wind + 0.16 * env.strike) * H;
      rootDz = (-0.05 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.14 * env.wind - 0.24 * env.strike;
      headPitch = -0.10 * env.wind + 0.16 * env.strike;
      jawOpen = 0.56 * env.strike;
      sacScale = 1 + 0.25 * env.wind;
      legBLx = -0.42 * env.wind + 0.55 * env.strike;
      legBRx = -0.42 * env.wind + 0.55 * env.strike;
      legBLLx = -0.48 * env.wind;
      legBRLx = -0.48 * env.wind;
    } else if (cueKey === 'gel_breathe_pulse') {
      torsoSy = 1 + 0.14 * s;
      const inv = 1 / Math.sqrt(torsoSy);
      torsoSx = inv;
      torsoSz = inv;
      coreDy = 0.04 * H * Math.sin(ph - 0.5);
      crestRz = 0.16 * c;
    } else if (cueKey === 'core_swirl_idle') {
      torsoSy = 1 + 0.06 * s;
      torsoSx = 1 - 0.03 * s;
      torsoSz = 1 - 0.03 * s;
      torsoRz = 0.07 * c;
      coreDx = 0.05 * this.bodyWidthM * c;
      coreDz = 0.05 * this.bodyWidthM * s;
      coreDy = 0.03 * H * s2;
      coreRy = ph * 0.9;
      crestRz = 0.22 * s;
    } else if (cueKey === 'gel_wobble_slam') {
      const env = this._attackEnvelope(t, timing);
      const squash = env.wind * 0.26 + (env.stage === 'recovery' ? Math.sin(env.u * Math.PI) * 0.22 : 0);
      const stretch = env.strike * 0.30;
      torsoSy = clamp(1 - squash + stretch, 0.72, 1.32);
      const inv = 1 / Math.sqrt(torsoSy);
      torsoSx = inv;
      torsoSz = inv;
      rootDy = Math.max(0, 0.22 * env.strike) * H; // NEVER sinks underground!
      rootDz = (-0.06 * env.wind + 0.18 * env.strike) * L;
      coreDz = -0.05 * L * env.strike;
      coreDy = 0.06 * H * env.strike;
      crestRz = 0.28 * (env.wind - env.strike);
    } else if (cueKey === 'sun_bask_flat') {
      rootDy = -0.10 * H + 0.008 * H * s;
      torsoRx = 0.12;
      torsoSx = 1.06 + 0.02 * s;
      torsoSy = 0.94;
      headPitch = -0.16;
      headRoll = 0.14 * Math.sin(ph * 0.5);
      tailWag = 0.14 * s;
    } else if (cueKey === 'tail_whip_sweep') {
      const env = this._attackEnvelope(t, timing);
      rootRy = -0.52 * env.wind + 0.64 * env.strike;
      torsoRy = -0.34 * env.wind + 0.42 * env.strike;
      headYaw = 0.45 * env.wind - 0.36 * env.strike;
      tailWag = -0.78 * env.wind + 0.92 * env.strike;
      armLUx = -0.38 * env.strike;
      armRUx = 0.38 * env.strike;
      armLLx = -0.45;
      armRLx = -0.45;
    } else if (cueKey === 'chest_beat_roar') {
      const beat = Math.sin(ph * 2.4);
      rootDy = 0.02 * H * Math.abs(beat);
      torsoRx = -0.14;
      torsoSx = 1.05;
      headPitch = -0.26;
      jawOpen = 0.52 + 0.10 * Math.abs(beat);
      armLUx = -0.92 + 0.34 * beat;
      armRUx = -0.92 - 0.34 * beat;
      armLUz = 0.38;
      armRUz = -0.38;
      armLLx = -1.25 - 0.25 * beat;
      armRLx = -1.25 + 0.25 * beat;
    } else if (cueKey === 'colossal_overhead_smash') {
      // Heavy 0.72s windup (>= 1.45x slower than goblin's 0.22s!)
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.04 * env.wind - 0.13 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.14 * env.strike) * L;
      torsoRx = -0.28 * env.wind + 0.52 * env.strike;
      headPitch = -0.32 * env.wind + 0.28 * env.strike;
      jawOpen = 0.48 * env.wind + 0.28 * env.strike;
      armLUx = -2.18 * env.wind + 0.88 * env.strike;
      armRUx = -2.18 * env.wind + 0.88 * env.strike;
      armLUz = 0.24 * env.wind;
      armRUz = -0.24 * env.wind;
      armLLx = -0.58 * env.wind - 0.22 * env.strike;
      armRLx = -0.58 * env.wind - 0.22 * env.strike;
      legLUx = -0.28 * env.strike;
      legRUx = -0.22 * env.strike;
      legLLx = 0.46 * env.strike;
      legRLx = 0.36 * env.strike;
    } else if (cueKey === 'heroic_slash') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.05 * env.wind + 0.12 * env.strike) * L;
      torsoRy = -0.42 * env.wind + 0.48 * env.strike;
      torsoRx = -0.10 * env.wind + 0.18 * env.strike;
      armRUx = -1.45 * env.wind + 0.65 * env.strike;
      armRUz = -0.45 * env.wind + 0.25 * env.strike;
      armRLx = -0.72 * env.wind - 0.18 * env.strike;
      armLUx = -0.45;
      armLLx = -0.68;

    // --- 11. Base 5 Turn-24 Extended Emergent Actions (Now Height-Normalized!) ---
    } else if (cueKey === 'doze') {
      const nodCatch = Math.pow(Math.max(0, s), 2.2);
      rootDy = (-0.06 + 0.008 * s) * H;
      torsoRx = 0.14 + 0.04 * s;
      torsoRz = 0.05 * c;
      headPitch = 0.34 + 0.24 * nodCatch;
      headYaw = 0.08 * c;
      headRoll = 0.1 * Math.sin(ph * 0.5);
      earPitch = -0.22;
      tailWag = 0.04 * s;
      armLUx = 0.14;
      armRUx = 0.14;
      armLLx = -0.18;
      armRLx = -0.18;
      torsoSx = 1 + 0.018 * s;
      torsoSz = 1 + 0.018 * s;
    } else if (cueKey === 'sleep') {
      rootDy = (-0.15 + 0.01 * s) * H;
      rootRx = 0.12;
      rootRz = 0.22;
      torsoRx = 0.18;
      torsoRz = 0.12;
      headPitch = 0.44 + 0.03 * s;
      headRoll = 0.28;
      earPitch = -0.34;
      tailWag = 0.02 * s;
      armLUx = 0.32;
      armRUx = 0.32;
      armLLx = -0.45;
      armRLx = -0.45;
      legLUx = -0.42;
      legRUx = -0.42;
      legLLx = 0.68 * bipedKneeSign;
      legRLx = 0.68 * bipedKneeSign;
      legFLx = -0.62;
      legFRx = -0.62;
      legFLLx = 0.85;
      legFRLx = 0.85;
      legBLx = 0.55;
      legBRx = 0.55;
      legBLLx = -0.72;
      legBRLx = -0.72;
      torsoSx = 1 + 0.03 * s;
      torsoSz = 1 + 0.03 * s;
    } else if (cueKey === 'dance') {
      rootDx = 0.04 * this.bodyWidthM * s;
      rootDy = 0.07 * H * Math.abs(s2);
      rootRy = 0.34 * s;
      rootRz = 0.14 * c;
      torsoRx = -0.06 * c;
      torsoRy = 0.26 * s;
      torsoRz = 0.12 * c;
      headPitch = -0.14 * Math.abs(s2);
      headYaw = 0.28 * c;
      headRoll = 0.14 * s;
      jawOpen = 0.22 * Math.max(0, s2);
      armLUx = -0.95 + 0.55 * s;
      armRUx = -0.95 - 0.55 * s;
      armLUz = 0.38 + 0.18 * Math.abs(c);
      armRUz = -0.38 - 0.18 * Math.abs(c);
      armLLx = -0.65 - 0.3 * Math.abs(s);
      armRLx = -0.65 - 0.3 * Math.abs(c);
      legLUx = 0.44 * s2;
      legRUx = -0.44 * s2;
      legLLx = Math.max(0, -s2) * 0.56 * bipedKneeSign;
      legRLx = Math.max(0, s2) * 0.56 * bipedKneeSign;
      legFLx = 0.44 * s2;
      legFRx = -0.44 * s2;
      legFLLx = Math.max(0, -s2) * 0.55;
      legFRLx = Math.max(0, s2) * 0.55;
      legBLx = -0.38 * s2;
      legBRx = 0.38 * s2;
      legBLLx = -Math.max(0, s2) * 0.45;
      legBRLx = -Math.max(0, -s2) * 0.45;
      tailWag = 0.44 * s2;
      earPitch = 0.25 * Math.abs(s);
      wingLPose.shoulderRz = -0.38 * Math.abs(s2);
      wingRPose.shoulderRz = 0.38 * Math.abs(s2);
    } else if (cueKey === 'tantrum') {
      const stomp = Math.sin(ph * 2.4);
      rootDx = 0.03 * this.bodyWidthM * stomp;
      rootDy = 0.06 * H * Math.abs(stomp);
      rootDz = 0.03 * L * c;
      rootRx = 0.14 * stomp;
      rootRy = 0.26 * s;
      rootRz = 0.16 * stomp;
      torsoRx = 0.2 + 0.12 * stomp;
      torsoRy = 0.22 * stomp;
      headPitch = -0.22 + 0.1 * stomp;
      headYaw = 0.44 * stomp;
      jawOpen = 0.54 * Math.abs(stomp);
      armLUx = -0.75 + 0.85 * stomp;
      armRUx = -0.75 - 0.85 * stomp;
      armLUz = 0.28;
      armRUz = -0.28;
      armLLx = -0.5;
      armRLx = -0.5;
      legLUx = 0.62 * stomp;
      legRUx = -0.62 * stomp;
      legLLx = Math.max(0, -stomp) * 0.62 * bipedKneeSign;
      legRLx = Math.max(0, stomp) * 0.62 * bipedKneeSign;
      legFLx = 0.64 * stomp;
      legFRx = -0.64 * stomp;
      legFLLx = Math.max(0, -stomp) * 0.65;
      legFRLx = Math.max(0, stomp) * 0.65;
      legBLx = -0.52 * stomp;
      legBRx = 0.52 * stomp;
      legBLLx = -Math.max(0, stomp) * 0.52;
      legBRLx = -Math.max(0, -stomp) * 0.52;
      earPitch = -0.36;
      tailWag = 0.52 * stomp;
      wingLPose.shoulderRz = -0.52 * Math.abs(stomp);
      wingRPose.shoulderRz = 0.52 * Math.abs(stomp);
    } else if (cueKey === 'flee_panic') {
      const panicWave = Math.sin(ph * 2.2);
      rootDx = 0.03 * this.bodyWidthM * panicWave;
      rootDy = 0.09 * H * Math.abs(s);
      rootDz = 0.09 * L * s;
      rootRx = 0.22;
      rootRy = 0.14 * panicWave;
      rootRz = 0.11 * s;
      torsoRx = 0.24;
      torsoRy = 0.16 * s;
      headPitch = -0.14;
      headYaw = 0.56 * s;
      jawOpen = 0.36 * Math.abs(s);
      armLUx = -1.15 + 0.45 * s;
      armRUx = -1.15 - 0.45 * s;
      armLUz = 0.45;
      armRUz = -0.45;
      armLLx = -0.55;
      armRLx = -0.55;
      legLUx = 0.85 * s;
      legRUx = -0.85 * s;
      legLLx = Math.max(0, -s) * 0.68 * bipedKneeSign;
      legRLx = Math.max(0, s) * 0.68 * bipedKneeSign;
      legFLx = 0.88 * s;
      legFRx = -0.88 * s;
      legFLLx = Math.max(0, -s) * 0.72;
      legFRLx = Math.max(0, s) * 0.72;
      legBLx = -0.78 * s;
      legBRx = 0.78 * s;
      legBLLx = -Math.max(0, s) * 0.62;
      legBRLx = -Math.max(0, -s) * 0.62;
      earPitch = -0.42;
      tailPitch = -0.3;
      tailWag = 0.18 * panicWave;
      wingLPose.shoulderRz = -0.72 * Math.abs(s);
      wingRPose.shoulderRz = 0.72 * Math.abs(s);
    }

    // Clamp root vertical drop strictly by bodyHeightM
    rootDy = Math.max(-0.175 * H, rootDy);

    // Apply transforms to scene graph bones
    const baseNode = this.bones.pelvis || this.bones.torso || this.bones.root;
    if (baseNode) {
      this._positionOffset(baseNode, rootDx, rootDy, rootDz);
      this._rotateOffset(baseNode, rootRx, rootRy, rootRz);
    }
    if (this.bones.torso) {
      if (this.bones.torso === baseNode) {
        this._rotateOffset(this.bones.torso, rootRx + torsoRx, rootRy + torsoRy, rootRz + torsoRz);
      } else {
        this._rotateOffset(this.bones.torso, torsoRx, torsoRy, torsoRz);
      }
      if (torsoSx !== 1 || torsoSy !== 1 || torsoSz !== 1) {
        this._scaleMultiply(this.bones.torso, torsoSx, torsoSy, torsoSz);
      }
    }
    if (this.bones.core) {
      this._positionOffset(this.bones.core, coreDx, coreDy, coreDz);
      this._rotateOffset(this.bones.core, 0, coreRy, 0);
    }
    if (this.bones.crest && crestRz !== 0) {
      this._rotateOffset(this.bones.crest, 0, 0, crestRz);
    }

    const neckCount = this.bones.necks.length;
    for (let i = 0; i < neckCount; i += 1) {
      const share = 0.45 / neckCount;
      const extraShare = 1 / neckCount;
      this._rotateOffset(
        this.bones.necks[i],
        headPitch * share + neckPitchExtra * extraShare,
        headYaw * share + neckYawExtra * extraShare,
        headRoll * share
      );
    }
    if (this.bones.head) {
      const share = neckCount > 0 ? 0.55 : 1.0;
      this._rotateOffset(
        this.bones.head,
        headPitch * share + (neckCount === 0 ? neckPitchExtra : 0),
        headYaw * share + (neckCount === 0 ? neckYawExtra : 0),
        headRoll * share
      );
    }
    if (this.bones.jaw) {
      this._rotateOffset(this.bones.jaw, jawOpen, jawYaw, 0);
    }
    if (this.bones.vocalSac && sacScale !== 1) {
      this._scaleMultiply(this.bones.vocalSac, sacScale, sacScale * 0.92, sacScale);
    }
    if (this.bones.earL) {
      this._rotateOffset(this.bones.earL, earPitch, 0, earPitch * 0.4 + earRoll);
    }
    if (this.bones.earR) {
      this._rotateOffset(this.bones.earR, earPitch, 0, -earPitch * 0.4 + earRoll);
    }

    // Biped arms
    if (this.bones.armLU) this._rotateOffset(this.bones.armLU, armLUx, armLUy, armLUz);
    if (this.bones.armRU) this._rotateOffset(this.bones.armRU, armRUx, armRUy, armRUz);
    if (this.bones.armLL) this._rotateOffset(this.bones.armLL, Math.min(0.02, armLLx), 0, 0);
    if (this.bones.armRL) this._rotateOffset(this.bones.armRL, Math.min(0.02, armRLx), 0, 0);

    // Biped / Avian legs
    if (this.bones.legLU) this._rotateOffset(this.bones.legLU, legLUx, 0, legLUz);
    if (this.bones.legRU) this._rotateOffset(this.bones.legRU, legRUx, 0, legRUz);
    if (this.bones.legLL) this._rotateOffset(this.bones.legLL, legLLx, 0, 0);
    if (this.bones.legRL) this._rotateOffset(this.bones.legRL, legRLx, 0, 0);

    // Quadruped legs (upper + lower!)
    if (this.bones.legFL) this._rotateOffset(this.bones.legFL, legFLx, 0, legFLz);
    if (this.bones.legFLL) this._rotateOffset(this.bones.legFLL, Math.max(-0.02, legFLLx), 0, 0);
    if (this.bones.legFR) this._rotateOffset(this.bones.legFR, legFRx, 0, legFRz);
    if (this.bones.legFRL) this._rotateOffset(this.bones.legFRL, Math.max(-0.02, legFRLx), 0, 0);
    if (this.bones.legBL) this._rotateOffset(this.bones.legBL, legBLx, 0, 0);
    if (this.bones.legBLL) this._rotateOffset(this.bones.legBLL, Math.min(0.02, legBLLx), 0, 0);
    if (this.bones.legBR) this._rotateOffset(this.bones.legBR, legBRx, 0, 0);
    if (this.bones.legBRL) this._rotateOffset(this.bones.legBRL, Math.min(0.02, legBRLx), 0, 0);

    // Arachnid 8-leg articulation
    const applyArachnidSide = (list, sideSign) => {
      for (let i = 0; i < list.length; i += 1) {
        const pair = list[i];
        const phase = ph + i * 1.15 + (sideSign > 0 ? Math.PI * 0.5 : 0);
        let liftZ = 0;
        let sweepY = 0;
        let lowerZ = 0;
        if (arachMode === 'weave') {
          liftZ = sideSign * (0.24 * Math.max(0, Math.sin(phase)));
          sweepY = sideSign * (0.18 * Math.cos(phase));
          lowerZ = -sideSign * (0.28 * Math.max(0, Math.sin(phase)));
        } else if (arachMode === 'threat') {
          if (i === 0 || i === 1) {
            const gain = i === 0 ? 1.0 : 0.65;
            liftZ = sideSign * (0.72 + 0.14 * Math.sin(phase)) * gain;
            sweepY = -sideSign * 0.34 * gain;
            lowerZ = -sideSign * 0.35 * gain;
          }
        } else if (arachMode === 'strike') {
          if (i === 0) {
            liftZ = sideSign * 0.22;
            sweepY = -sideSign * 0.45;
          }
        } else if (cueKey === 'sleep' || cueKey === 'doze') {
          liftZ = -sideSign * 0.22;
          lowerZ = sideSign * 0.42;
        }
        if (pair.upper) this._rotateOffset(pair.upper, 0, sweepY, liftZ);
        if (pair.lower) this._rotateOffset(pair.lower, 0, 0, lowerZ);
      }
    };
    applyArachnidSide(this.bones.arachnidL, -1);
    applyArachnidSide(this.bones.arachnidR, 1);

    // Tail chain
    for (let i = 0; i < this.bones.tails.length; i += 1) {
      const gain = 0.55 + i * 0.26;
      this._rotateOffset(
        this.bones.tails[i],
        tailPitch * (i === 0 ? 1.0 : 0.45),
        tailWag * gain + tailCurl * (0.45 + i * 0.2),
        0
      );
    }

    // 4-segment wings
    this._applyWingChain(this.bones.wingL, -1, wingLPose);
    this._applyWingChain(this.bones.wingR, 1, wingRPose);

    return true;
  }

  dispose() {
    this.rootGroup = null;
    this.crossfader = null;
    this.subject = null;
  }
}

function percentile(sortedArr, p) {
  if (!sortedArr.length) return 0;
  const idx = clamp(Math.floor((sortedArr.length - 1) * p), 0, sortedArr.length - 1);
  return sortedArr[idx];
}

function sampleHeadSkinColor(headNode) {
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  for (let c = 0; c < headNode.children.length; c += 1) {
    const ch = headNode.children[c];
    if (!ch.isMesh || !ch.geometry) continue;
    const col = ch.geometry.getAttribute('color');
    if (!col || col.count === 0) continue;
    const step = Math.max(1, Math.floor(col.count / 96));
    for (let i = 0; i < col.count; i += step) {
      rSum += col.getX(i);
      gSum += col.getY(i);
      bSum += col.getZ(i);
      count += 1;
    }
  }
  if (count === 0) return new THREE.Color(0x5b5046);
  return new THREE.Color(
    clamp(rSum / count, 0.08, 0.95),
    clamp(gSum / count, 0.08, 0.95),
    clamp(bSum / count, 0.08, 0.95)
  );
}

function computeHeadEyeLandmarks(headNode) {
  const verts = [];
  for (let c = 0; c < headNode.children.length; c += 1) {
    const ch = headNode.children[c];
    if (!ch.isMesh || !ch.geometry || ch.userData?.isTurn24EyeNode) continue;
    const pos = ch.geometry.getAttribute('position');
    if (!pos || pos.count < 6) continue;
    for (let i = 0; i < pos.count; i += 1) {
      verts.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
    }
  }
  if (verts.length < 12) return null;

  const xs = verts.map((v) => v[0]).sort((a, b) => a - b);
  const ys = verts.map((v) => v[1]).sort((a, b) => a - b);
  const zs = verts.map((v) => v[2]).sort((a, b) => a - b);

  const minX = percentile(xs, 0.14);
  const maxX = percentile(xs, 0.86);
  const minY = percentile(ys, 0.12);
  const maxY = percentile(ys, 0.78);
  const minZ = percentile(zs, 0.12);
  const maxZ = percentile(zs, 0.9);

  const width = Math.max(0.06, maxX - minX);
  const height = Math.max(0.06, maxY - minY);
  const depth = Math.max(0.06, maxZ - minZ);
  const centerX = (minX + maxX) * 0.5;
  const eyeY = minY + height * 0.58;

  const lateralFace = depth > width * 1.42;
  const eyeRadius = clamp(Math.min(width, height) * 0.125, 0.011, 0.042);

  if (lateralFace) {
    const targetZ = minZ + depth * 0.56;
    const bandY = Math.max(eyeRadius * 2.2, height * 0.24);
    const bandZ = Math.max(eyeRadius * 2.4, depth * 0.18);
    let leftX = minX;
    let rightX = maxX;
    let foundL = false;
    let foundR = false;
    for (let i = 0; i < verts.length; i += 1) {
      const [vx, vy, vz] = verts[i];
      if (Math.abs(vy - eyeY) <= bandY && Math.abs(vz - targetZ) <= bandZ) {
        if (vx < centerX && (!foundL || vx < leftX)) {
          leftX = vx;
          foundL = true;
        }
        if (vx >= centerX && (!foundR || vx > rightX)) {
          rightX = vx;
          foundR = true;
        }
      }
    }
    const halfSpan = Math.min(width * 0.55, Math.max(width * 0.28, (rightX - leftX) * 0.5));
    return {
      radius: eyeRadius,
      lateral: true,
      left: {
        pos: new THREE.Vector3(centerX - halfSpan - eyeRadius * 0.12, eyeY, targetZ),
        yaw: -Math.PI * 0.36,
      },
      right: {
        pos: new THREE.Vector3(centerX + halfSpan + eyeRadius * 0.12, eyeY, targetZ),
        yaw: Math.PI * 0.36,
      },
    };
  }

  const eyeOffsetX = Math.max(eyeRadius * 1.65, width * 0.27);
  const bandX = Math.max(eyeRadius * 1.9, width * 0.18);
  const bandY = Math.max(eyeRadius * 1.9, height * 0.22);
  let frontZL = -Infinity;
  let frontZR = -Infinity;
  for (let i = 0; i < verts.length; i += 1) {
    const [vx, vy, vz] = verts[i];
    if (Math.abs(vy - eyeY) > bandY) continue;
    if (Math.abs(vx - (centerX - eyeOffsetX)) <= bandX && vz > frontZL) {
      frontZL = vz;
    }
    if (Math.abs(vx - (centerX + eyeOffsetX)) <= bandX && vz > frontZR) {
      frontZR = vz;
    }
  }
  const fallbackZ = minZ + depth * 0.84;
  const clampedZ = Math.min(
    maxZ,
    Math.max(minZ + depth * 0.45, Number.isFinite(frontZL) && Number.isFinite(frontZR) ? Math.min(frontZL, frontZR) : fallbackZ)
  );

  return {
    radius: eyeRadius,
    lateral: false,
    left: {
      pos: new THREE.Vector3(centerX - eyeOffsetX, eyeY, clampedZ + eyeRadius * 0.1),
      yaw: -0.14,
    },
    right: {
      pos: new THREE.Vector3(centerX + eyeOffsetX, eyeY, clampedZ + eyeRadius * 0.1),
      yaw: 0.14,
    },
  };
}

/**
 * Living procedural creature eye controller:
 * - Natural irregular blinking + `doze` half-droop + `sleep` full close
 * - Nocturnal pupil dilation (`VerticalSlit` widens into reflective pool at night)
 * - Hostile crimson mood shift (combat / `tantrum` / manual toggle)
 * - Glossy wet cornea lens + specular catchlight dot
 * - Strict idempotent disposal of all allocated geometries and materials
 */
export class LivingEyeController {
  constructor(rootGroup, subject = {}) {
    this.rootGroup = rootGroup;
    this.subject = subject;
    const { tokenStr, words, archetype } = extractSubjectTokens(subject);
    this.familyToken = tokenStr || 'creature';
    this._familyWords = words;
    this.archetype = archetype;
    this.seed = deterministicHash(this.familyToken);
    this.pupilShape = resolveCreaturePupilShape(subject);
    this.nocturnal = isNocturnalCreature(subject);

    this.mounted = false;
    this.explicitNodes = [];
    this.mountedRoots = [];
    this.eyeAssemblies = [];
    this._geos = [];
    this._mats = [];

    this._clock = 0;
    this._ambientOverride = 'auto';
    this._hostileOverride = false;
    this._lightPresetId = 'daylight_workshop';
    this._lastState = sampleCreatureEyeState({
      subject,
      primitive: 'idle',
      ambientLight01: 0.9,
      timeSec: 0,
      seed: this.seed,
    });
    this._disposed = false;

    this._mount();
  }

  _mount() {
    if (!this.rootGroup) return;

    const foundExplicit = [];
    this.rootGroup.traverse((node) => {
      if (node.userData && node.userData.isTurn24EyeNode) return;
      const n = String(node.name || '').toLowerCase();
      const matName = String(node.material?.name || '').toLowerCase();
      if (
        n.indexOf('eye_') === 0 ||
        n.indexOf('pupil_') === 0 ||
        n.indexOf('iris_') === 0 ||
        matName === 'eye_cornea'
      ) {
        foundExplicit.push(node);
      }
    });
    if (foundExplicit.length > 0) {
      this.explicitNodes = foundExplicit;
      this.mounted = true;
      return;
    }

    if (hasWordToken(this.familyToken, this._familyWords, EYELESS_TOKENS) && this.archetype === 'slime_elemental') {
      return;
    }

    let headNode = null;
    this.rootGroup.traverse((node) => {
      if (headNode || node.isMesh) return;
      const n = String(node.name || '').toLowerCase();
      if (n === 'head' || n === 'head_0') headNode = node;
    });
    if (!headNode) return;

    const landmarks = computeHeadEyeLandmarks(headNode);
    if (!landmarks) return;

    const r = landmarks.radius;
    const skinColor = sampleHeadSkinColor(headNode);
    const isGlowing = this.pupilShape === PUPIL_SHAPES.GLOWING_CORE;

    const scleraGeo = new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55);
    scleraGeo.rotateX(Math.PI * 0.5);
    scleraGeo.scale(1.0, 0.88, 0.45);

    const irisGeo = new THREE.CircleGeometry(r * 0.72, 12);
    const pupilGeo =
      this.pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT
        ? new THREE.PlaneGeometry(r * 0.88, r * 0.42)
        : new THREE.CircleGeometry(r * 0.48, 12);
    const corneaGeo = new THREE.SphereGeometry(r * 1.04, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.52);
    corneaGeo.rotateX(Math.PI * 0.5);
    corneaGeo.scale(1.0, 0.9, 0.52);
    const catchGeo = new THREE.CircleGeometry(r * 0.19, 8);
    const lidGeo = new THREE.SphereGeometry(r * 1.14, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.5);
    lidGeo.scale(1.04, 0.96, 0.62);

    this._geos.push(scleraGeo, irisGeo, pupilGeo, corneaGeo, catchGeo, lidGeo);

    const scleraMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0x161214 : 0xf4eee0,
      roughness: isGlowing ? 0.65 : 0.25,
      metalness: 0.0,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0xf59e0b : 0xd9a83c,
      emissive: new THREE.Color(isGlowing ? 0xf59e0b : 0x000000),
      emissiveIntensity: isGlowing ? 0.85 : 0.0,
      roughness: 0.18,
      metalness: 0.05,
    });
    const pupilMat = new THREE.MeshStandardMaterial({
      color: isGlowing ? 0xfff3c4 : 0x0b0e12,
      emissive: new THREE.Color(isGlowing ? 0xffc864 : 0x000000),
      emissiveIntensity: isGlowing ? 1.1 : 0.0,
      roughness: 0.08,
      metalness: 0.02,
    });
    const corneaMat = new THREE.MeshPhysicalMaterial({
      name: 'eye_cornea',
      color: 0xffffff,
      roughness: 0.04,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    });
    const catchMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
    });
    const lidMat = new THREE.MeshStandardMaterial({
      color: skinColor,
      roughness: 0.84,
      metalness: 0.02,
      flatShading: true,
    });

    this._mats.push(scleraMat, irisMat, pupilMat, corneaMat, catchMat, lidMat);

    const sides = [
      ['L', landmarks.left],
      ['R', landmarks.right],
    ];
    for (let i = 0; i < sides.length; i += 1) {
      const [sideKey, cfg] = sides[i];
      const eyeGroup = new THREE.Group();
      eyeGroup.name = `Turn24LivingEye_${sideKey}`;
      eyeGroup.userData.isTurn24EyeNode = true;
      eyeGroup.position.copy(cfg.pos);
      eyeGroup.rotation.y = cfg.yaw;

      const scleraMesh = new THREE.Mesh(scleraGeo, scleraMat);
      scleraMesh.name = `Turn24Sclera_${sideKey}`;
      scleraMesh.userData.isTurn24EyeNode = true;
      eyeGroup.add(scleraMesh);

      const irisMesh = new THREE.Mesh(irisGeo, irisMat);
      irisMesh.name = `Turn24Iris_${sideKey}`;
      irisMesh.userData.isTurn24EyeNode = true;
      irisMesh.position.z = r * 0.44;
      eyeGroup.add(irisMesh);

      const pupilMesh = new THREE.Mesh(pupilGeo, pupilMat);
      pupilMesh.name = `Turn24Pupil_${sideKey}`;
      pupilMesh.userData.isTurn24EyeNode = true;
      pupilMesh.position.z = r * 0.48;
      eyeGroup.add(pupilMesh);

      const corneaMesh = new THREE.Mesh(corneaGeo, corneaMat);
      corneaMesh.name = `Turn24Cornea_${sideKey}`;
      corneaMesh.userData.isTurn24EyeNode = true;
      corneaMesh.position.z = r * 0.06;
      eyeGroup.add(corneaMesh);

      const catchMesh = new THREE.Mesh(catchGeo, catchMat);
      catchMesh.name = `Turn24Catchlight_${sideKey}`;
      catchMesh.userData.isTurn24EyeNode = true;
      catchMesh.position.set(-r * 0.24, r * 0.24, r * 0.56);
      eyeGroup.add(catchMesh);

      const lidPivot = new THREE.Group();
      lidPivot.name = `Turn24EyelidUpper_${sideKey}`;
      lidPivot.userData.isTurn24EyeNode = true;
      lidPivot.position.set(0, 0, r * 0.05);
      const lidMesh = new THREE.Mesh(lidGeo, lidMat);
      lidMesh.userData.isTurn24EyeNode = true;
      lidPivot.add(lidMesh);
      if (isGlowing) {
        lidPivot.visible = false;
      }
      eyeGroup.add(lidPivot);

      headNode.add(eyeGroup);
      this.mountedRoots.push(eyeGroup);
      this.eyeAssemblies.push({
        side: sideKey,
        root: eyeGroup,
        scleraMesh,
        irisMesh,
        pupilMesh,
        corneaMesh,
        catchMesh,
        lidPivot,
      });
    }

    this._irisMat = irisMat;
    this._pupilMat = pupilMat;
    this._catchMat = catchMat;
    this.mounted = true;
    this.update(0, { primitive: 'idle', lightPresetId: this._lightPresetId, paused: false });
  }

  setLightPresetId(presetId) {
    this._lightPresetId = String(presetId || 'daylight_workshop');
    if (this._ambientOverride === 'auto') {
      this.update(0, { lightPresetId: this._lightPresetId, paused: true });
    }
  }

  setAmbientOverride(mode) {
    this._ambientOverride = mode === 'day' || mode === 'night' ? mode : 'auto';
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  getAmbientMode() {
    if (this._ambientOverride === 'day' || this._ambientOverride === 'night') {
      return this._ambientOverride;
    }
    return this.getEffectiveAmbientLight() < 0.45 ? 'night' : 'day';
  }

  getEffectiveAmbientLight() {
    if (this._ambientOverride === 'day') return 0.92;
    if (this._ambientOverride === 'night') return 0.1;
    return LIGHT_PRESET_AMBIENT[this._lightPresetId] ?? 0.85;
  }

  setHostileMood(enabled) {
    this._hostileOverride = Boolean(enabled);
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  isHostileMood() {
    return this._hostileOverride;
  }

  getState() {
    return this._lastState;
  }

  update(dt = 0, options = {}) {
    if (this._disposed) return this._lastState;
    if (options.lightPresetId) {
      this._lightPresetId = String(options.lightPresetId);
    }
    if (!options.paused && Number.isFinite(dt) && dt > 0) {
      this._clock += Math.min(dt, 0.1);
    }

    const state = sampleCreatureEyeState({
      subject: this.subject,
      primitive: options.primitive || 'idle',
      ambientLight01: this.getEffectiveAmbientLight(),
      alertness01: options.alertness01 ?? (this._hostileOverride ? 0.95 : 0.25),
      timeSec: this._clock,
      seed: this.seed,
      forceMood: this._hostileOverride ? 'hostile_crimson' : null,
    });
    this._lastState = state;

    if (!this.mounted) return state;

    if (this.explicitNodes.length > 0) {
      const [ir, ig, ib] = state.irisTintRgb;
      for (let i = 0; i < this.explicitNodes.length; i += 1) {
        const node = this.explicitNodes[i];
        if (node.material && node.material.emissive) {
          node.material.emissive.setRGB(ir, ig, ib);
          node.material.emissiveIntensity = state.nightGlow * 1.1;
        }
      }
      return state;
    }

    const [ir, ig, ib] = state.irisTintRgb;
    if (this._irisMat) {
      this._irisMat.color.setRGB(ir, ig, ib);
      this._irisMat.emissive.setRGB(ir, ig, ib);
      this._irisMat.emissiveIntensity = state.nightGlow * 1.15;
    }
    if (this._pupilMat && this.pupilShape === PUPIL_SHAPES.GLOWING_CORE) {
      const glowPulse = 0.85 + 0.15 * Math.sin(this._clock * 3.4);
      this._pupilMat.emissive.setRGB(ir, ig, ib);
      this._pupilMat.emissiveIntensity = Math.max(0.45, state.nightGlow * 1.35) * glowPulse;
    }
    if (this._catchMat) {
      this._catchMat.opacity = state.catchlightGain;
    }

    const dil = state.pupilDilation;
    const blink = state.blinkClosed;
    for (let i = 0; i < this.eyeAssemblies.length; i += 1) {
      const asm = this.eyeAssemblies[i];
      if (this.pupilShape === PUPIL_SHAPES.VERTICAL_SLIT) {
        const slitWidth = 0.24 + 0.72 * dil;
        const slitHeight = 0.92 + 0.16 * dil;
        asm.pupilMesh.scale.set(slitWidth, slitHeight, 1);
      } else if (this.pupilShape === PUPIL_SHAPES.HORIZONTAL_RECT) {
        const rectW = 0.72 + 0.28 * dil;
        const rectH = 0.34 + 0.56 * dil;
        asm.pupilMesh.scale.set(rectW, rectH, 1);
      } else {
        const rad = 0.44 + 0.56 * dil;
        asm.pupilMesh.scale.set(rad, rad, 1);
      }

      asm.catchMesh.visible = state.catchlightGain > 0.08;
      if (asm.lidPivot.visible) {
        asm.lidPivot.rotation.x = -0.78 + blink * 1.18;
      }
    }

    return state;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (let i = 0; i < this.mountedRoots.length; i += 1) {
      this.mountedRoots[i].removeFromParent();
    }
    this.mountedRoots.length = 0;
    this.eyeAssemblies.length = 0;
    this.explicitNodes.length = 0;
    for (let i = 0; i < this._geos.length; i += 1) {
      this._geos[i].dispose();
    }
    this._geos.length = 0;
    for (let i = 0; i < this._mats.length; i += 1) {
      this._mats[i].dispose();
    }
    this._mats.length = 0;
    this._irisMat = null;
    this._pupilMat = null;
    this._catchMat = null;
    this.mounted = false;
    this.rootGroup = null;
  }
}

export function attachLivingEyeController(rootGroup, subject = {}) {
  return new LivingEyeController(rootGroup, subject);
}
