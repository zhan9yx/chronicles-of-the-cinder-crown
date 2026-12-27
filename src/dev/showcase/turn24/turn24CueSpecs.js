/**
 * @file src/dev/showcase/turn24/turn24CueSpecs.js
 * Core Turn-24 constants, CUE_SPEC_REGISTRY, Wave-7 template display labels,
 * clip sets, and pure token/math/node helpers.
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
  COMPOUND: 'Compound',
});

export const EYE_SCHEMES = Object.freeze({
  OPTION2_NEAR: 'option2_near_rev_c3',
  OPTION1_FAR: 'option1_far_micro_iris',
});

export const EYE_LOD_SWITCH_DISTANCE_M = 4.5;


export const EXTENDED_EMERGENT_ACTIONS = Object.freeze([
  Object.freeze({ key: 'doze', label: '瞌睡', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 1.1 }),
  Object.freeze({ key: 'sleep', label: '睡觉', minTier: INTELLIGENCE_TIERS.Instinct, loopMode: 'loop', freq: 0.75 }),
  Object.freeze({ key: 'dance', label: '跳舞', minTier: INTELLIGENCE_TIERS.Medium, loopMode: 'loop', freq: 4.6 }),
  Object.freeze({ key: 'tantrum', label: '气急败坏', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 6.8 }),
  Object.freeze({ key: 'flee_panic', label: '落荒而逃', minTier: INTELLIGENCE_TIERS.Low, loopMode: 'loop', freq: 8.5 }),
]);

export const DEFAULT_CROSSFADE_SEC = 0.22;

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

  // Dragons / Wyverns / Drakes (ApexRegal dignity — zero tantrum/preen)
  wing_mantle: freezeAction({ key: 'wing_mantle', label: '展翼龙威', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.55 }),
  smoke_exhale: freezeAction({ key: 'smoke_exhale', label: '鼻息吐烟', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.35 }),
  neck_coil_intimidate: freezeAction({ key: 'neck_coil_intimidate', label: '盘颈威慑', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.8 }),
  roost_fold: freezeAction({ key: 'roost_fold', label: '收翼盘踞', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 0.85 }),
  tail_lash: freezeAction({
    key: 'tail_lash',
    label: '重尾横扫',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.85,
    windupSec: 0.44,
    strikeSec: 0.22,
    recoverySec: 0.42,
  }),
  draconic_breath_charge: freezeAction({
    key: 'draconic_breath_charge',
    label: '龙息蓄能',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.6,
    windupSec: 0.56,
    strikeSec: 0.30,
    recoverySec: 0.44,
  }),

  // Constructs / Golems / Automatons (StoicConstruct — zero bone_rattle/tantrum)
  core_hum_idle: freezeAction({ key: 'core_hum_idle', label: '核心充能脉动', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.4 }),
  hydraulic_brace: freezeAction({ key: 'hydraulic_brace', label: '沉重架势格挡', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.5 }),
  gear_vent_steam: freezeAction({ key: 'gear_vent_steam', label: '蒸汽泄压', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.1 }),
  seismic_slam: freezeAction({
    key: 'seismic_slam',
    label: '重拳震地',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.45,
    windupSec: 0.64,
    strikeSec: 0.18,
    recoverySec: 0.46,
  }),

  // Botanical / Plants / Mandrakes / Treants (zero preen/raptor_talon_dive/tantrum)
  root_anchor_sway: freezeAction({ key: 'root_anchor_sway', label: '扎根摇曳', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.2 }),
  canopy_rustle: freezeAction({ key: 'canopy_rustle', label: '冠叶沙响', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.2 }),
  spore_shriek_pulse: freezeAction({ key: 'spore_shriek_pulse', label: '孢子震啸', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.6 }),
  root_tendril_slam: freezeAction({
    key: 'root_tendril_slam',
    label: '根鞭砸击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.9,
    windupSec: 0.42,
    strikeSec: 0.20,
    recoverySec: 0.36,
  }),

  // Aquatic / Fish / Sharks / Whales / Rays (zero heroic_slash/guard_stand/tantrum)
  fin_hover_idle: freezeAction({ key: 'fin_hover_idle', label: '胸鳍悬停', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.5 }),
  tail_burst_dart: freezeAction({ key: 'tail_burst_dart', label: '甩尾冲刺', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.4 }),
  breach_roll: freezeAction({ key: 'breach_roll', label: '跃水翻身', category: 'social', minTier: INTELLIGENCE_TIERS.Instinct, freq: 2.0 }),
  jaw_snap_lunge: freezeAction({
    key: 'jaw_snap_lunge',
    label: '水中咬袭',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.4,
    windupSec: 0.30,
    strikeSec: 0.16,
    recoverySec: 0.30,
  }),

  // Ungulate / Prey ecology
  grazing_alert: freezeAction({ key: 'grazing_alert', label: '低头觅食骤警', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 1.7 }),
  stotting_flee: freezeAction({ key: 'stotting_flee', label: '四足跃腾逃逸', category: 'life', minTier: INTELLIGENCE_TIERS.Instinct, freq: 3.6 }),

  // Canonical 16 ATTACK_STYLES parity (matching CreatureMotionDNA.js & Godot action_vocab.rs)
  horn_butt: freezeAction({
    key: 'horn_butt',
    label: '重角顶撞',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.2,
    windupSec: 0.46,
    strikeSec: 0.20,
    recoverySec: 0.48,
  }),
  hoof_kick: freezeAction({
    key: 'hoof_kick',
    label: '后蹄猛踢',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.5,
    windupSec: 0.34,
    strikeSec: 0.16,
    recoverySec: 0.40,
  }),
  spider_fang_stab: freezeAction({
    key: 'spider_fang_stab',
    label: '螯牙迅刺',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.8,
    windupSec: 0.26,
    strikeSec: 0.14,
    recoverySec: 0.30,
  }),
  tongue_snap: freezeAction({
    key: 'tongue_snap',
    label: '弹舌迅击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 3.0,
    windupSec: 0.22,
    strikeSec: 0.11,
    recoverySec: 0.26,
  }),
  slime_body_slam: freezeAction({
    key: 'slime_body_slam',
    label: '凝胶猛撞',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.0,
    windupSec: 0.44,
    strikeSec: 0.22,
    recoverySec: 0.46,
  }),
  tail_whip: freezeAction({
    key: 'tail_whip',
    label: '长尾鞭击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.3,
    windupSec: 0.38,
    strikeSec: 0.20,
    recoverySec: 0.42,
  }),
  club_overhead: freezeAction({
    key: 'club_overhead',
    label: '重锤砸击',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 1.5,
    windupSec: 0.56,
    strikeSec: 0.24,
    recoverySec: 0.58,
  }),
  shield_bash: freezeAction({
    key: 'shield_bash',
    label: '盾击冲撞',
    category: 'combat',
    minTier: INTELLIGENCE_TIERS.Instinct,
    freq: 2.3,
    windupSec: 0.36,
    strikeSec: 0.18,
    recoverySec: 0.38,
  }),
});

/**
 * Exact 16 canonical combat AttackStyle keys matching `CreatureMotionDNA.js`
 * and `rust/seed_core/src/action_vocab.rs` (100% Godot / Showcase parity).
 */
export const CANONICAL_ATTACK_STYLES = Object.freeze([
  'antler_gore',
  'horn_butt',
  'hoof_kick',
  'bear_maul',
  'canid_lunge_bite',
  'feline_pounce_rake',
  'tusk_gore',
  'beak_peck_spur',
  'raptor_talon_dive',
  'spider_fang_stab',
  'tongue_snap',
  'slime_body_slam',
  'tail_whip',
  'club_overhead',
  'nimble_stab',
  'shield_bash',
]);


export const LIGHT_PRESET_AMBIENT = Object.freeze({
  daylight_workshop: 0.9,
  neutral_inspect: 0.85,
  golden_dusk: 0.42,
  moonlight: 0.12,
});


export const SLEEP_EYE_CLIPS = new Set([
  'sleep',
  'deep_sleep',
  'curl_sleep',
  'curl_sleep_breath',
  'head_tuck_sleep',
  'head_tuck_perch_sleep',
  'dormant_slump',
  'power_down_dormant',
  'roost_fold',
  'roost_fold_dragon',
]);
export const DOZE_EYE_CLIPS = new Set(['doze', 'nod_off', 'standing_doze', 'loaf_settle']);
export const HOSTILE_EYE_CLIPS = new Set([
  'tantrum',
  'tantrum_stomp_flail',
  'roar',
  'quarrel',
  'bicker_quarrel',
  'bicker_quarrel_point',
  'claim',
  'charge',
  'brace',
  'snarl_warning',
  'hiss_arch_back',
  'bipedal_stand_roar',
  'chest_beat_roar',
  'rear_fang_threat',
  'nimble_stab',
  'nimble_double_stab',
  'rigid_hack',
  'tusk_gore',
  'tusk_gore_upward',
  'bull_charge',
  'canid_lunge_bite',
  'feline_pounce_rake',
  'beak_peck_spur',
  'raptor_talon_dive',
  'horn_headbutt',
  'antler_gore',
  'antler_clash_charge',
  'rear_kick',
  'bear_maul',
  'bear_standing_maul',
  'rear_double_kick',
  'horn_sweep_charge',
  'venom_fang_strike',
  'tongue_snap_lunge',
  'pincer_clamp_snap',
  'gel_wobble_slam',
  'tail_whip_sweep',
  'colossal_overhead_smash',
  'overhead_heavy_smash',
  'heroic_slash',
  'slash_horizontal',
  'wing_mantle',
  'draconic_wing_mantle',
  'neck_coil_intimidate',
  'draconic_neck_coil',
  'soar_hover_intimidate',
  'tail_lash',
  'draconic_breath_charge',
  'draconic_crush_stomp',
  'seismic_slam',
  'seismic_golem_slam',
  'spore_shriek_pulse',
  'root_tendril_slam',
  'jaw_snap_lunge',
]);
export const FEAR_EYE_CLIPS = new Set([
  'flee_panic',
  'cower_scurry_flee',
  'rout',
  'startle',
  'cower_beg',
  'freeze_alert',
  'stotting_flee',
  'stotting_flee_leap',
]);

export const RESTING_STANCE_CLIPS = new Set([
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
  'grazing_alert',
  'ruminate_cud',
  'freeze_alert',
  'tail_swish',
  'standing_doze',
  'bone_rattle_idle',
  'jaw_clatter',
  'guard_stand',
  'throat_sac_croak',
  'snout_root_soil',
  'forage_snout_root',
  'drink_lap_water',
  'graze_head_low',
  'grazing_alert_snap',
  'ruminate_cud_chew',
  'ear_flick_listen',
  'tusk_scrape',
  'boar_mud_wallow',
  'wing_mantle',
  'smoke_exhale',
  'neck_coil_intimidate',
  'core_hum_idle',
  'hydraulic_brace',
  'gear_vent_steam',
  'root_anchor_sway',
  'canopy_rustle',
  'doze',
]);

export const ACTIVE_WING_CLIPS = new Set([
  'fly',
  'fly_flap',
  'fly_glide',
  'takeoff',
  'takeoff_thrust',
  'land',
  'land_flare',
  'preen',
  'preen_wing_feather',
  'wing_fan_display',
  'wing_mantle',
  'draconic_wing_mantle',
  'draconic_breath_charge',
  'draconic_crush_stomp',
  'draconic_smoke_exhale',
  'soar_hover_intimidate',
  'ruffle_feathers',
  'beak_peck_spur',
  'raptor_talon_dive',
  'attack_wing_gust',
  'flee_panic',
  'tantrum',
  'tantrum_stomp_flail',
  'dance',
  'celebrate_camp_dance',
]);

export const AIRBORNE_CLIPS = new Set([
  'fly',
  'fly_flap',
  'takeoff',
  'takeoff_thrust',
  'land',
  'land_flare',
  'soar_hover_intimidate',
  'raptor_talon_dive',
  'gel_wobble_slam',
  'tongue_snap_lunge',
  'feline_pounce_rake',
  'beak_peck_spur',
  'stotting_flee_leap',
]);

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function smoothstep01(u) {
  const x = clamp(u, 0, 1);
  return x * x * (3 - 2 * x);
}

export function normalizeToken(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

export function extractSubjectTokens(subject) {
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

export function hasWordToken(tokenStr, words, list) {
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
          // Guard known false compound prefixes/suffixes (e.g. mandrake must NEVER match drake!)
          if (tok === 'cat' && w.indexOf('cattle') === 0) continue;
          if (tok === 'pig' && w.indexOf('pigeon') === 0) continue;
          if (tok === 'drake' && w.indexOf('mandrake') >= 0) continue;
          if (tok === 'dragon' && (w.indexOf('dragonfly') >= 0 || w === 'dragonborn' || w === 'dragonkin')) continue;
          if (tok === 'ray' && (w === 'gray' || w === 'stray' || w === 'spray' || w === 'array' || w === 'tray')) continue;
          if (tok === 'ram' && (w === 'caravan' || w === 'bramble' || w === 'ceramic' || w === 'ramhorn')) continue;
          if (tok === 'mount' && w.indexOf('mountain') >= 0) continue;
          if (tok === 'giant' && (w === 'giantbat' || w === 'giantcrab')) continue;
          return true;
        }
      }
    }
  }
  return false;
}

// Canonical Chinese display labels for all 72 Wave-7 motion library templates.
export const MOTION_LIBRARY_TEMPLATE_LABELS = Object.freeze({
  idle_alert: '警戒待机',
  idle_heavy_breathe: '沉重呼吸',
  walk_cycle: '稳步行进',
  trot_diagonal: '对角小跑',
  run_sprint: '疾速奔跑',
  gallop_bound: '飞奔跃步',
  prowl_stalk: '低伏潜行',
  backstep_guard: '后撤戒备',
  heavy_stomp_march: '重步踏行',
  avian_hop_stride: '禽步轻跃',
  lateral_scuttle: '横向疾爬',
  serpentine_slither: '蛇行蜿蜒',
  swim_cruise: '游弋巡航',
  swim_burst_dart: '急游突进',
  takeoff_thrust: '振翼起飞',
  fly_flap: '振翅飞翔',
  fly_glide: '展翼滑翔',
  land_flare: '张翼着陆',
  slash_horizontal: '横斩劈击',
  overhead_heavy_smash: '蓄力重砸',
  nimble_double_stab: '灵巧二连刺',
  canid_lunge_bite: '低伏扑咬',
  feline_pounce_rake: '迅捷扑抓',
  tusk_gore_upward: '獠牙上挑',
  antler_clash_charge: '顶角冲撞',
  bear_standing_maul: '立掌重拍',
  tail_whip_sweep: '甩尾横扫',
  draconic_breath_charge: '龙息蓄能',
  draconic_crush_stomp: '龙足震踏',
  raptor_talon_dive: '俯冲利爪',
  tongue_snap_lunge: '弹舌扑击',
  pincer_clamp_snap: '巨螯猛夹',
  root_tendril_slam: '根鞭猛砸',
  seismic_golem_slam: '震地重拳',
  hit_flinch_recoil: '受击后仰',
  stagger_death_collapse: '踉跄倒地',
  graze_head_low: '低头啃草',
  grazing_alert_snap: '觅食骤警',
  ruminate_cud_chew: '闭口反刍',
  forage_snout_root: '拱土觅食',
  drink_lap_water: '低头饮水',
  preen_wing_feather: '理羽梳理',
  groom_paw_lick: '舔爪理毛',
  shake_water_burst: '猛力甩水',
  ear_flick_listen: '动耳倾听',
  upright_sniff_alert: '直立嗅警',
  nibble_hold_food: '捧食细啃',
  web_weave_abdomen: '织网吐丝',
  sand_burrow_settle: '掘沙潜伏',
  sun_bask_sprawl: '舒展晒背',
  curl_sleep_breath: '蜷身呼吸',
  head_tuck_perch_sleep: '藏头栖眠',
  roost_fold_dragon: '收翼盘踞',
  power_down_dormant: '休眠待机',
  sit_haunch_rest: '坐姿歇息',
  crouch_ambush_low: '低蹲伏击',
  draconic_wing_mantle: '展翼龙威',
  draconic_smoke_exhale: '鼻息吐烟',
  draconic_neck_coil: '盘颈威慑',
  soar_hover_intimidate: '盘旋威吓',
  pack_howl_sky: '仰首长嚎',
  chest_beat_roar: '捶胸震吼',
  spore_shriek_pulse: '孢子震啸',
  core_hum_pulse: '核心脉动',
  gear_vent_steam: '蒸汽泄压',
  horn_alarm_blow: '吹响警号',
  fire_huddle_warm: '围炉取暖',
  bicker_quarrel_point: '指点争吵',
  tantrum_stomp_flail: '跺脚撒泼',
  celebrate_camp_dance: '营地欢舞',
  stotting_flee_leap: '跃腾逃逸',
  cower_scurry_flee: '畏缩逃窜',
});

export function deterministicHash(str) {
  let h = 2166136261;
  const text = String(str || '');
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shouldTrackBoneNode(node, rootGroup) {
  if (!node || node === rootGroup) return false;
  if (node.userData && node.userData.isTurn24EyeNode) return false;
  if (node.name === 'posture_gauge') return false;
  return Boolean(node.name && !node.isMesh);
}

export function measureGroupDimensions(rootGroup) {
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
