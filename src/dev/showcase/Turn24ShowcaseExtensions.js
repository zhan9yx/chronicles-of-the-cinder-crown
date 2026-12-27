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
import { classifyMotionSpecies } from '../../core/creature_motion/MotionClassification.js';
import { resolveMotionPosturePreview } from '../../core/creature_motion/MotionProgramRuntime.js';
import { getRegisteredMotionProgramV2 } from './MotionStageV2.js';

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

export const CREATURE_CLADES = Object.freeze([
  'dragon',
  'construct',
  'plant',
  'aquatic',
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

/**
 * Curated per-clade action rosters and legacy clip overrides across all 22
 * clades (including dragon, construct, plant, aquatic, and humanoid).
 */
export const CLADE_ACTION_CATALOG = Object.freeze({
  dragon: Object.freeze({
    actions: Object.freeze([
      'wing_mantle',
      'smoke_exhale',
      'neck_coil_intimidate',
      'roost_fold',
      'tail_lash',
      'draconic_breath_charge',
      'doze',
      'sleep',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'tail_lash',
      attack_charge: 'draconic_breath_charge',
      sleep: 'roost_fold',
    }),
  }),
  construct: Object.freeze({
    actions: Object.freeze([
      'core_hum_idle',
      'hydraulic_brace',
      'gear_vent_steam',
      'seismic_slam',
      'dormant_slump',
    ]),
    labelOverrides: Object.freeze({ dormant_slump: '断电休眠' }),
    curatedOverrides: Object.freeze({
      attack: 'seismic_slam',
      attack_charge: 'seismic_slam',
      sleep: 'dormant_slump',
    }),
  }),
  plant: Object.freeze({
    actions: Object.freeze([
      'root_anchor_sway',
      'canopy_rustle',
      'spore_shriek_pulse',
      'root_tendril_slam',
      'doze',
      'sleep',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'root_tendril_slam',
      attack_charge: 'spore_shriek_pulse',
      sleep: 'sleep',
    }),
  }),
  aquatic: Object.freeze({
    actions: Object.freeze([
      'fin_hover_idle',
      'tail_burst_dart',
      'breach_roll',
      'jaw_snap_lunge',
    ]),
    labelOverrides: Object.freeze({}),
    curatedOverrides: Object.freeze({
      attack: 'jaw_snap_lunge',
      attack_charge: 'tail_burst_dart',
    }),
  }),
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
      'grazing_alert',
      'ruminate_cud',
      'hoof_paw_ground',
      'freeze_alert',
      'stotting_flee',
      'antler_gore',
      'rear_kick',
      'doze',
      'sleep',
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

const COMPOUND_EYE_TOKENS = Object.freeze([
  'spider',
  'arachnid',
  'tarantula',
  'scorpion',
  'crab',
  'crabs',
  'giantcrab',
  'beetle',
  'mantis',
  'antfolk',
  'bee',
  'honeybee',
  'wasp',
  'butterfly',
  'butterflies',
  'moth',
  'fireflies',
  'firefly',
  'dragonfly',
  'shrimp',
  'locust',
  'cicada',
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
  ['plant', ['mandrake', 'treant', 'dryad', 'man_eating_plant', 'myconid', 'vine_lurker', 'spore_walker', 'thorn_stalker', 'plant', 'vine']],
  ['construct', ['golem', 'construct', 'automaton', 'living_plate', 'plate_armor', 'bronze_colossus', 'clockwork', 'colossus']],
  ['dragon', ['dragon', 'wyvern', 'drake', 'wyrm', 'hydra', 'chimera', 'firedrake', 'icedrake', 'taildrake', 'blinddrake', 'frilldrake', 'prismdrake', 'sandwyrm', 'seawyrm', 'azurewyvern', 'saddle_drake']],
  ['aquatic', ['fish', 'koi', 'trout', 'carp', 'salmon', 'shark', 'landshark', 'whale', 'dolphin', 'wingsand_ray', 'manta', 'stingray', 'squid', 'octopus', 'dunefish', 'seahorse', 'eel', 'jellyfish']],
  ['skeleton', ['skeleton', 'zombie', 'ghoul', 'wraith', 'specter', 'ghost', 'undead']],
  ['slime', ['slime', 'ooze', 'jelly', 'gel', 'blob', 'amoeba', 'elemental']],
  ['spider', ['spider', 'arachnid', 'tarantula', 'scorpion', 'crab', 'crabs', 'giantcrab', 'beetle', 'mantis', 'antfolk', 'wasp', 'honeybee', 'butterfly', 'butterflies', 'fireflies', 'mimic']],
  ['goblin', ['goblin', 'kobold', 'imp']],
  ['ogre_troll', ['ogre', 'troll', 'orc', 'half_orc', 'giant', 'cyclops', 'goliath', 'yeti', 'ettin']],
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
  ['lizardfolk', ['lizardfolk', 'lizard', 'gecko', 'iguana', 'croc', 'alligator', 'turtle', 'tortoise', 'terrapin', 'pangolin', 'armadillo', 'snake', 'serpent', 'boa', 'python', 'dragonborn', 'dragonkin']],
  ['bird_raptor', ['sparrow', 'eagle', 'hawk', 'falcon', 'owl', 'raven', 'crow', 'vulture', 'roc', 'dove', 'rockdove', 'pigeon', 'parakeet', 'finch', 'swallow', 'swallows', 'seagull', 'woodpecker', 'chickadee', 'tit', 'bird', 'harpy', 'griffin', 'bat', 'giantbat', 'chiroptera', 'gargoyle']],
  ['humanoid', ['humanoid', 'human', 'elf', 'dwarf', 'halfling', 'gnome', 'vampire', 'bandit', 'knight', 'mage', 'scholar', 'villager', 'merchant', 'pirate', 'monk', 'assassin', 'cleric', 'paladin', 'archer', 'tiefling', 'aasimar', 'drow', 'bladekin']],
]);

const CLADE_DIGNITY_FORBIDDEN = Object.freeze({
  dragon: new Set(['tantrum', 'preen', 'ground_peck', 'ruffle_feathers', 'head_tuck_sleep', 'ruminate_cud', 'graze_chew', 'flee_panic', 'dance']),
  construct: new Set(['tantrum', 'preen', 'bone_rattle_idle', 'jaw_clatter', 'flee_panic', 'dance']),
  plant: new Set(['tantrum', 'preen', 'ground_peck', 'ruffle_feathers', 'head_tuck_sleep', 'raptor_talon_dive']),
  aquatic: new Set(['tantrum', 'preen', 'heroic_slash', 'guard_stand', 'ruminate_cud', 'dance']),
  humanoid: new Set(['hiss_arch_back', 'loot_rummage', 'celebrate_camp_dance']),
  lizardfolk: new Set(['hiss_arch_back', 'loot_rummage', 'celebrate_camp_dance']),
  boarfolk_pig: new Set(['ruminate_cud', 'ruminate_cud_chew', 'antler_clash_charge', 'antler_gore', 'stotting_flee', 'stotting_flee_leap']),
  bear: new Set(['forage_snout_root', 'snout_root_soil']),
  slime: new Set(['spore_shriek_pulse', 'swim_cruise']),
});

const SLEEP_EYE_CLIPS = new Set([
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
const DOZE_EYE_CLIPS = new Set(['doze', 'nod_off', 'standing_doze', 'loaf_settle']);
const HOSTILE_EYE_CLIPS = new Set([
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
const FEAR_EYE_CLIPS = new Set([
  'flee_panic',
  'cower_scurry_flee',
  'rout',
  'startle',
  'cower_beg',
  'freeze_alert',
  'stotting_flee',
  'stotting_flee_leap',
]);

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

const ACTIVE_WING_CLIPS = new Set([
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

const AIRBORNE_CLIPS = new Set([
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
const MOTION_LIBRARY_TEMPLATE_LABELS = Object.freeze({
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

const LEGACY_TO_CANONICAL_TEMPLATE = Object.freeze({
  idle: 'idle_alert',
  walk: 'walk_cycle',
  trot: 'trot_diagonal',
  run: 'run_sprint',
  gallop: 'gallop_bound',
  prowl: 'prowl_stalk',
  backstep: 'backstep_guard',
  takeoff: 'takeoff_thrust',
  land: 'land_flare',
  swim: 'swim_cruise',
  tail_burst_dart: 'swim_burst_dart',
  tantrum: 'tantrum_stomp_flail',
  preen: 'preen_wing_feather',
  dance: 'celebrate_camp_dance',
  celebrate_dance: 'celebrate_camp_dance',
  flee_panic: 'cower_scurry_flee',
  stotting_flee: 'stotting_flee_leap',
  graze: 'graze_head_low',
  graze_chew: 'graze_head_low',
  grazing_alert: 'grazing_alert_snap',
  ruminate: 'ruminate_cud_chew',
  ruminate_cud: 'ruminate_cud_chew',
  wing_mantle: 'draconic_wing_mantle',
  smoke_exhale: 'draconic_smoke_exhale',
  neck_coil_intimidate: 'draconic_neck_coil',
  roost_fold: 'roost_fold_dragon',
  tail_lash: 'tail_whip_sweep',
  sleep: 'curl_sleep_breath',
  curl_sleep: 'curl_sleep_breath',
  head_tuck_sleep: 'head_tuck_perch_sleep',
  dormant_slump: 'power_down_dormant',
  core_hum_idle: 'core_hum_pulse',
  bicker_quarrel: 'bicker_quarrel_point',
  pack_howl: 'pack_howl_sky',
  howl: 'pack_howl_sky',
  drink: 'drink_lap_water',
  shake_water: 'shake_water_burst',
  shake_coat: 'shake_water_burst',
  paw_lick_groom: 'groom_paw_lick',
  snout_root_soil: 'forage_snout_root',
  web_weave: 'web_weave_abdomen',
  sun_bask: 'sun_bask_sprawl',
  sun_bask_flat: 'sun_bask_sprawl',
  sit: 'sit_haunch_rest',
  crouch: 'crouch_ambush_low',
  hit_flinch: 'hit_flinch_recoil',
  death: 'stagger_death_collapse',
  seismic_slam: 'seismic_golem_slam',
  colossal_overhead_smash: 'overhead_heavy_smash',
  heroic_slash: 'slash_horizontal',
  nimble_stab: 'nimble_double_stab',
  tusk_gore: 'tusk_gore_upward',
  antler_gore: 'antler_clash_charge',
  bear_maul: 'bear_standing_maul',
  bone_rattle_idle: 'bone_rattle',
  boar_mud_wallow: 'mud_wallow_roll',
  spider_web_drop: 'web_weave_abdomen',
  spider_threat_rear: 'rear_fang_threat',
  dragonkin_flame_roar: 'draconic_breath_charge',
  wolf_snarl_stalk: 'prowl_stalk',
  werewolf_moon_howl: 'pack_howl_sky',
  bear_rear_roar: 'chest_beat_roar',
  treant_root_slam: 'root_tendril_slam',
  plant_tendril_snap: 'root_tendril_slam',
  harpy_shriek_gust: 'soar_hover_intimidate',
  leopard_stalk_pounce: 'feline_pounce_rake',
  blow_alarm_horn: 'horn_alarm_blow',
  warm_fire: 'fire_huddle_warm',
  celebrate_beat: 'celebrate_camp_dance',
  doze_nod: 'curl_sleep_breath',
  point_taunt: 'bicker_quarrel_point',
  slime_split_pulse: 'core_hum_pulse',
  elemental_core_surge: 'core_hum_pulse',
});

export const SPECIES_ACTION_CLIP_LABELS_ZH = Object.freeze({
  antfolk_mandible_rally: '蚁族振颚集结',
  bandit_whistle_signal: '盗贼口哨传讯',
  bat_echo_screech: '蝠翼回声啸',
  bat_swoop_dive: '俯冲扑咬',
  bear_rear_roar: '人立咆哮',
  blow_alarm_horn: '吹响警号',
  boar_mud_wallow: '打滚蹭泥',
  boulder_heave: '巨石投掷',
  campfire_banter: '营火闲谈',
  celebrate_beat: '击节欢呼',
  corpse_feast: '伏地进食',
  cower_rain: '抱头避雨',
  doze_nod: '低头打盹',
  dragonkin_flame_roar: '龙裔炎啸',
  dryad_vine_bloom: '藤蔓绽放',
  elemental_core_surge: '元素核心涌动',
  ghost_phase_wail: '幽魂哀鸣',
  goatman_ram_butt: '角抵冲撞',
  grab_weapon: '执械戒备',
  griffin_sky_pounce: '狮鹫天降扑击',
  harpy_shriek_gust: '鹰身啸风',
  leopard_stalk_pounce: '伏地扑跃',
  lizard_swim_ambush: '潜游伏击',
  plant_tendril_snap: '藤鞭突袭',
  point_taunt: '指点挑衅',
  rat_burrow_scurry: '刨穴疾逃',
  roast_food: '篝火烤食',
  rock_toss: '投掷石块',
  shamble_lunge: '蹒跚扑击',
  slime_absorb: '吞噬汲取',
  slime_split_pulse: '凝胶脉动',
  spider_threat_rear: '前足扬起亮螯',
  spider_web_drop: '垂丝织网',
  treant_root_slam: '古木根砸',
  troll_regen_crouch: '伏身再生',
  vampire_cape_stalk: '暗夜披风潜行',
  warm_fire: '围炉取暖',
  werewolf_moon_howl: '望月长嚎',
  wolf_snarl_stalk: '低吼潜行',
});

export const ACTION_GROUP_ORDER = Object.freeze(['locomotion', 'ecology', 'combat', 'reaction']);
export const ACTION_GROUP_LABELS_ZH = Object.freeze({
  locomotion: '基础步态',
  ecology: '生态习性',
  combat: '战斗招式',
  reaction: '反应与休眠',
});

export const SEMANTIC_SLOT_MAP = Object.freeze({
  // Locomotion slots
  idle: 'idle',
  idle_alert: 'idle',
  idle_heavy_breathe: 'idle',
  guard_stand: 'guard_stand',
  walk: 'walk',
  walk_cycle: 'walk',
  quadruped_walk: 'walk',
  humanoid_walk: 'walk',
  avian_stride_walk: 'walk',
  trot: 'trot',
  trot_diagonal: 'trot',
  quadruped_trot: 'trot',
  run: 'run',
  run_sprint: 'run',
  humanoid_run: 'run',
  gallop: 'gallop',
  gallop_bound: 'gallop',
  quadruped_gallop_transverse: 'gallop',
  quadruped_gallop_rotary: 'gallop',
  canter: 'gallop',
  prowl: 'prowl',
  prowl_stalk: 'prowl',
  wolf_snarl_stalk: 'prowl',
  backstep: 'backstep',
  backstep_guard: 'backstep',
  heavy_stomp_march: 'heavy_march',
  avian_hop_stride: 'hop_stride',
  lateral_scuttle: 'scuttle',
  scuttle: 'scuttle',
  serpentine_slither: 'slither',
  swim: 'swim',
  swim_cruise: 'swim',
  swim_burst_dart: 'swim_burst',
  tail_burst_dart: 'swim_burst',
  takeoff: 'takeoff',
  takeoff_thrust: 'takeoff',
  fly: 'fly_flap',
  fly_flap: 'fly_flap',
  fly_glide: 'fly_glide',
  land: 'land',
  land_flare: 'land',

  // Ecology slots
  graze: 'snout_forage',
  graze_head_low: 'snout_forage',
  graze_chew: 'snout_forage',
  snout_root_soil: 'snout_forage',
  forage_snout_root: 'snout_forage',
  grazing_alert: 'grazing_alert',
  grazing_alert_snap: 'grazing_alert',
  ruminate: 'ruminate',
  ruminate_cud: 'ruminate',
  ruminate_cud_chew: 'ruminate',
  drink: 'drink',
  drink_lap_water: 'drink',
  mud_wallow_roll: 'wallow_mud',
  boar_mud_wallow: 'wallow_mud',
  tusk_scrape: 'tusk_scrape',
  ear_flick_listen: 'ear_alert',
  freeze_alert: 'freeze_alert',
  upright_sniff_alert: 'sniff_alert',
  sniff_ground: 'sniff_alert',
  shake_coat: 'shake_coat',
  shake_water: 'shake_coat',
  shake_water_burst: 'shake_coat',
  preen: 'preen',
  preen_wing_feather: 'preen',
  ground_peck: 'ground_peck',
  rooster_crow: 'rooster_crow',
  wing_fan_display: 'wing_display',
  ruffle_feathers: 'ruffle_feathers',
  groom_paw_lick: 'groom',
  paw_lick_groom: 'groom',
  hiss_arch_back: 'hiss_arch_back',
  loaf_settle: 'loaf_settle',
  sunbeam_bask: 'sun_bask',
  sun_bask: 'sun_bask',
  sun_bask_flat: 'sun_bask',
  sun_bask_sprawl: 'sun_bask',
  sand_burrow_settle: 'burrow',
  web_weave: 'web_weave',
  web_weave_abdomen: 'web_weave',
  spider_web_drop: 'web_weave',
  rear_fang_threat: 'fang_threat',
  spider_threat_rear: 'fang_threat',
  pack_howl: 'howl',
  pack_howl_sky: 'howl',
  howl: 'howl',
  werewolf_moon_howl: 'howl',
  roar: 'roar',
  chest_beat_roar: 'roar',
  bipedal_stand_roar: 'roar',
  bear_rear_roar: 'roar',
  draconic_wing_mantle: 'wing_mantle',
  wing_mantle: 'wing_mantle',
  draconic_smoke_exhale: 'smoke_exhale',
  smoke_exhale: 'smoke_exhale',
  draconic_neck_coil: 'neck_coil',
  neck_coil_intimidate: 'neck_coil',
  soar_hover_intimidate: 'soar_intimidate',
  harpy_shriek_gust: 'soar_intimidate',
  core_hum_idle: 'core_pulse',
  core_hum_pulse: 'core_pulse',
  slime_split_pulse: 'core_pulse',
  elemental_core_surge: 'core_pulse',
  gel_breathe_pulse: 'gel_pulse',
  core_swirl_idle: 'core_swirl',
  gear_vent_steam: 'gear_vent',
  hydraulic_brace: 'hydraulic_brace',
  root_anchor_sway: 'root_sway',
  canopy_rustle: 'canopy_rustle',
  spore_shriek_pulse: 'spore_shriek',
  horn_alarm_blow: 'horn_alarm',
  blow_alarm_horn: 'horn_alarm',
  fire_huddle_warm: 'warm_fire',
  warm_fire: 'warm_fire',
  bicker_quarrel: 'quarrel',
  bicker_quarrel_point: 'quarrel',
  point_taunt: 'quarrel',
  loot_rummage: 'loot_rummage',
  cackle_taunt: 'cackle_taunt',
  cower_beg: 'cower_beg',
  celebrate_camp_dance: 'dance',
  dance: 'dance',
  celebrate_beat: 'dance',
  war_dance: 'war_dance',
  tantrum: 'tantrum',
  tantrum_stomp_flail: 'tantrum',
  bone_rattle: 'bone_rattle',
  bone_rattle_idle: 'bone_rattle',
  jaw_clatter: 'jaw_clatter',
  tail_swish: 'tail_swish',
  hoof_paw_ground: 'hoof_paw',
  play_bow: 'play_bow',
  snarl_warning: 'snarl',
  back_scratch_tree: 'back_scratch',
  salmon_scoop: 'salmon_scoop',
  throat_sac_croak: 'croak',
  fin_hover_idle: 'fin_hover',
  breach_roll: 'breach_roll',
  nibble_hold_food: 'nibble_food',

  // Combat slots
  attack: 'attack_primary',
  tusk_gore: 'gore_primary',
  tusk_gore_upward: 'gore_primary',
  attack_charge: 'charge_primary',
  bull_charge: 'charge_primary',
  antler_clash_charge: 'antler_charge',
  antler_gore: 'antler_charge',
  horn_headbutt: 'horn_charge',
  horn_sweep_charge: 'horn_charge',
  goatman_ram_butt: 'horn_charge',
  rear_kick: 'rear_kick',
  rear_double_kick: 'rear_kick',
  slash_horizontal: 'slash_primary',
  heroic_slash: 'slash_primary',
  overhead_heavy_smash: 'heavy_smash',
  colossal_overhead_smash: 'heavy_smash',
  seismic_golem_slam: 'seismic_slam',
  seismic_slam: 'seismic_slam',
  nimble_double_stab: 'stab_primary',
  nimble_stab: 'stab_primary',
  rigid_hack: 'hack_primary',
  canid_lunge_bite: 'lunge_bite',
  attack_bite: 'lunge_bite',
  jaw_snap_lunge: 'lunge_bite',
  feline_pounce_rake: 'pounce_rake',
  leopard_stalk_pounce: 'pounce_rake',
  attack_pounce: 'pounce_rake',
  bear_standing_maul: 'bear_maul',
  bear_maul: 'bear_maul',
  tail_whip_sweep: 'tail_whip',
  tail_lash: 'tail_whip',
  draconic_breath_charge: 'breath_attack',
  attack_breath: 'breath_attack',
  dragonkin_flame_roar: 'breath_attack',
  draconic_crush_stomp: 'stomp_attack',
  attack_stomp: 'stomp_attack',
  raptor_talon_dive: 'talon_dive',
  bat_swoop_dive: 'talon_dive',
  beak_peck_spur: 'beak_attack',
  tongue_snap_lunge: 'tongue_attack',
  pincer_clamp_snap: 'pincer_attack',
  venom_fang_strike: 'fang_attack',
  root_tendril_slam: 'tendril_slam',
  treant_root_slam: 'tendril_slam',
  plant_tendril_snap: 'tendril_slam',
  gel_wobble_slam: 'gel_slam',
  crouch_ambush_low: 'crouch_ambush',
  crouch: 'crouch_ambush',

  // Reaction & Rest slots
  hit_flinch: 'flinch',
  hit_flinch_recoil: 'flinch',
  stagger: 'stagger',
  death: 'death',
  stagger_death_collapse: 'death',
  sleep: 'sleep_rest',
  doze: 'sleep_rest',
  doze_nod: 'sleep_rest',
  standing_doze: 'sleep_rest',
  curl_sleep: 'sleep_rest',
  curl_sleep_breath: 'sleep_rest',
  head_tuck_sleep: 'sleep_rest',
  head_tuck_perch_sleep: 'sleep_rest',
  roost_fold: 'sleep_rest',
  roost_fold_dragon: 'sleep_rest',
  dormant_slump: 'sleep_rest',
  power_down_dormant: 'sleep_rest',
  sit_haunch_rest: 'sit_rest',
  flee_panic: 'flee',
  cower_scurry_flee: 'flee',
  stotting_flee: 'stotting_flee',
  stotting_flee_leap: 'stotting_flee',
  rat_burrow_scurry: 'flee',
});

const LOCOMOTION_GROUP_KEYS = new Set([
  'idle', 'idle_alert', 'idle_heavy_breathe', 'guard_stand',
  'walk', 'walk_cycle', 'quadruped_walk', 'humanoid_walk', 'avian_stride_walk',
  'trot', 'trot_diagonal', 'quadruped_trot',
  'run', 'run_sprint', 'humanoid_run',
  'gallop', 'gallop_bound', 'quadruped_gallop_transverse', 'quadruped_gallop_rotary', 'canter',
  'prowl', 'prowl_stalk', 'backstep', 'backstep_guard',
  'heavy_stomp_march', 'avian_hop_stride', 'lateral_scuttle', 'scuttle', 'serpentine_slither',
  'swim', 'swim_cruise', 'swim_burst_dart', 'tail_burst_dart',
  'takeoff', 'takeoff_thrust', 'fly', 'fly_flap', 'fly_glide', 'land', 'land_flare',
  'fin_hover_idle',
]);

const COMBAT_GROUP_KEYS = new Set([
  'attack', 'attack_charge', 'attack_bite', 'attack_claw_l', 'attack_claw_r',
  'attack_tail_sweep', 'attack_pounce', 'attack_wing_gust', 'attack_breath', 'attack_stomp',
  'attack_breach_slam', 'attack_thrust', 'attack_sweep', 'attack_cleave', 'attack_smash', 'attack_cast',
  'tusk_gore', 'tusk_gore_upward', 'bull_charge', 'antler_clash_charge', 'antler_gore',
  'horn_headbutt', 'horn_sweep_charge', 'horn_butt', 'goatman_ram_butt', 'rear_kick', 'rear_double_kick', 'hoof_kick',
  'slash_horizontal', 'heroic_slash', 'overhead_heavy_smash', 'colossal_overhead_smash', 'club_overhead',
  'seismic_golem_slam', 'seismic_slam', 'nimble_double_stab', 'nimble_stab', 'rigid_hack',
  'canid_lunge_bite', 'jaw_snap_lunge', 'feline_pounce_rake', 'leopard_stalk_pounce',
  'bear_standing_maul', 'bear_maul', 'tail_whip_sweep', 'tail_lash', 'tail_whip',
  'draconic_breath_charge', 'dragonkin_flame_roar', 'draconic_crush_stomp', 'raptor_talon_dive',
  'bat_swoop_dive', 'beak_peck_spur', 'tongue_snap_lunge', 'tongue_snap', 'pincer_clamp_snap',
  'venom_fang_strike', 'spider_fang_stab', 'root_tendril_slam', 'treant_root_slam', 'plant_tendril_snap',
  'gel_wobble_slam', 'slime_body_slam', 'shield_bash', 'crouch_ambush_low', 'boulder_heave', 'rock_toss',
  'shamble_lunge', 'griffin_sky_pounce', 'lizard_swim_ambush',
]);

const REACTION_GROUP_KEYS = new Set([
  'hit_flinch', 'hit_flinch_recoil', 'stagger', 'death', 'stagger_death_collapse',
  'sleep', 'doze', 'doze_nod', 'standing_doze', 'curl_sleep', 'curl_sleep_breath',
  'head_tuck_sleep', 'head_tuck_perch_sleep', 'roost_fold', 'roost_fold_dragon',
  'dormant_slump', 'power_down_dormant', 'sit_haunch_rest', 'lie_down',
  'flee_panic', 'cower_scurry_flee', 'stotting_flee', 'stotting_flee_leap',
  'rat_burrow_scurry', 'cower_rain', 'troll_regen_crouch',
]);

export function resolveSemanticSlot(actionKey) {
  const clean = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(clean);
  return SEMANTIC_SLOT_MAP[clean] || SEMANTIC_SLOT_MAP[canon] || canon || clean;
}

export function classifyActionGroup(actionKey, spec = null) {
  const clean = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(clean);
  if (REACTION_GROUP_KEYS.has(clean) || REACTION_GROUP_KEYS.has(canon)) return 'reaction';
  if (LOCOMOTION_GROUP_KEYS.has(clean) || LOCOMOTION_GROUP_KEYS.has(canon)) return 'locomotion';
  if (COMBAT_GROUP_KEYS.has(clean) || COMBAT_GROUP_KEYS.has(canon) || spec?.category === 'combat') return 'combat';
  return 'ecology';
}

const MOTION_LIBRARY_CLADE_SHORTHAND = Object.freeze({
  bird: 'poultry_waterfowl_songbird',
  avian: 'poultry_waterfowl_songbird',
  poultry: 'poultry_waterfowl_songbird',
  poultry_waterfowl: 'poultry_waterfowl_songbird',
  songbird: 'poultry_waterfowl_songbird',
  raptor: 'bird_raptor',
  boarfolk: 'horse_cattle_swine',
  boarfolk_pig: 'horse_cattle_swine',
  swine: 'horse_cattle_swine',
  horse_cattle: 'horse_cattle_swine',
  sheep_goat: 'horse_cattle_swine',
  quadruped_herbivore: 'deer_cervid',
  herbivore: 'deer_cervid',
  deer: 'deer_cervid',
  wolf: 'wolf_canid',
  dog: 'wolf_canid',
  canid: 'wolf_canid',
  cat: 'cat_felid',
  felid: 'cat_felid',
  bear: 'bear_ursid',
  slime: 'amorphous_slime_elemental',
  construct: 'construct_golem',
  golem: 'construct_golem',
  skeleton: 'skeleton_undead',
  undead: 'skeleton_undead',
  plant: 'botanical_treant_mandrake',
  botanical: 'botanical_treant_mandrake',
  aquatic: 'aquatic_swimmer',
  fish: 'aquatic_swimmer',
  spider: 'arachnid_insect',
  arachnid: 'arachnid_insect',
  crab: 'crustacean_crab',
  frog: 'amphibian_frog',
  lizardfolk: 'lizardfolk_reptile',
  turtle: 'chelonian_turtle',
  bat: 'chiroptera_bat',
  dragon: 'dragon',
  wyrm: 'draconic_wyrm_serpent',
  ogre: 'ogre_troll',
  troll: 'ogre_troll',
  goblin: 'goblin',
  human: 'humanoid',
  humanoid: 'humanoid',
});

const MOTION_LIBRARY_STRICT_DIGNITY_TIERS = new Set([
  'ApexRegal',
  'StoicConstruct',
  'MindlessUndead',
]);

const MOTION_LIBRARY_FLIGHT_TEMPLATES = new Set([
  'takeoff_thrust',
  'fly_flap',
  'fly_glide',
  'land_flare',
  'soar_hover_intimidate',
  'raptor_talon_dive',
  'takeoff',
  'fly',
  'land',
]);

// Graceful pure-data runtime store for `data/motion_library/**` (all 4 Wave-7 JSON files).
let _motionLibraryRuntime = null;
let _libraryLoadPromise = null;
const _libraryListeners = new Set();

export function onMotionLibraryRulesLoaded(listener) {
  if (typeof listener !== 'function') return () => {};
  _libraryListeners.add(listener);
  if (_motionLibraryRuntime) {
    try {
      listener(getMotionLibraryState());
    } catch {
      // Ignore subscriber error
    }
  }
  return () => {
    _libraryListeners.delete(listener);
  };
}

function notifyMotionLibraryListeners() {
  const state = getMotionLibraryState();
  for (const fn of _libraryListeners) {
    try {
      fn(state);
    } catch {
      // Ignore subscriber error
    }
  }
}

function compilePatternList(patterns) {
  const out = [];
  if (!Array.isArray(patterns)) return out;
  for (let i = 0; i < patterns.length; i += 1) {
    try {
      out.push(new RegExp(String(patterns[i]), 'i'));
    } catch {
      // Ignore malformed pattern defensively
    }
  }
  return out;
}

function normalizeMotionLibrarySource(sourceRaw) {
  const s = String(sourceRaw || '').replace(/\\/g, '/').replace(/\/+$/, '');
  if (!s) return 'registered';
  if (s === './data/motion_library' || s === 'data/motion_library' || s.endsWith('/data/motion_library')) {
    return 'data/motion_library';
  }
  return s;
}

function mapTemplateCategoryToShowcaseCategory(cat) {
  if (cat === 'combat_impact') return 'combat';
  if (cat === 'social_dignity') return 'social';
  return 'life';
}

export function registerMotionLibraryData(libraryData) {
  if (!libraryData || typeof libraryData !== 'object') {
    _motionLibraryRuntime = null;
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }

  // 1. Legacy & explicit clade overrides / forbidden lists
  const cladeById = new Map();
  const rawOverrides = libraryData.taxonomy?.cladeOverrides || libraryData.cladeOverrides;
  if (rawOverrides && typeof rawOverrides === 'object') {
    for (const [id, clade] of Object.entries(rawOverrides)) {
      if (typeof id === 'string' && typeof clade === 'string' && clade.length > 0) {
        cladeById.set(normalizeToken(id), normalizeToken(clade));
      }
    }
  }
  const forbiddenByClade = new Map();
  const rawDignity = libraryData.taxonomy?.forbiddenByClade || libraryData.forbiddenByClade;
  if (rawDignity && typeof rawDignity === 'object') {
    for (const [clade, arr] of Object.entries(rawDignity)) {
      if (Array.isArray(arr)) {
        forbiddenByClade.set(normalizeToken(clade), new Set(arr.map(normalizeToken)));
      }
    }
  }

  // 2. Wave-7 26-clade dignity matrix (`clade_dignity_matrix_26.json`)
  const cladeMatrixSource = libraryData.cladeDignityMatrix || libraryData.clades || libraryData.taxonomy;
  const rawCladesArr = Array.isArray(cladeMatrixSource)
    ? cladeMatrixSource
    : Array.isArray(cladeMatrixSource?.clades)
      ? cladeMatrixSource.clades
      : [];
  const cladeMap = new Map();
  const cladesSorted = [];
  for (let i = 0; i < rawCladesArr.length; i += 1) {
    const cl = rawCladesArr[i];
    if (!cl || typeof cl !== 'object' || !cl.id) continue;
    const id = normalizeToken(cl.id);
    const hardBanArr = Array.isArray(cl.hardBan) ? cl.hardBan.map(normalizeToken) : [];
    const whitelistArr = Array.isArray(cl.whitelist) ? cl.whitelist.map(normalizeToken) : [];
    const rec = {
      id,
      archetype: normalizeToken(cl.archetype || ''),
      intelligenceTier: String(cl.intelligenceTier || 'Instinct'),
      dignityTier: String(cl.dignityTier || 'WildPredator'),
      priority: Number.isFinite(cl.priority) ? Number(cl.priority) : 0,
      matchRegexes: compilePatternList(cl.matchPatterns),
      excludeRegexes: compilePatternList(cl.excludePatterns),
      whitelist: whitelistArr,
      whitelistSet: new Set(whitelistArr),
      hardBan: hardBanArr,
      hardBanSet: new Set(hardBanArr),
    };
    cladeMap.set(id, rec);
    cladesSorted.push(rec);
    if (!forbiddenByClade.has(id)) {
      forbiddenByClade.set(id, new Set(hardBanArr));
    } else {
      const existingSet = forbiddenByClade.get(id);
      for (const hb of hardBanArr) existingSet.add(hb);
    }
  }
  cladesSorted.sort((a, b) => b.priority - a.priority);

  // 3. Wave-7 72 motion templates (`motion_templates_72.json`) or legacy dict
  const rawTemplates = libraryData.templates;
  const templateMap = new Map();
  const templatesObj = {};
  let jointAliasTable = {};
  let bendSignContract = {};
  if (Array.isArray(rawTemplates)) {
    for (const tpl of rawTemplates) {
      if (tpl && typeof tpl === 'object' && tpl.id) {
        const tid = normalizeToken(tpl.id);
        templateMap.set(tid, tpl);
        templatesObj[tid] = tpl;
      }
    }
  } else if (rawTemplates && typeof rawTemplates === 'object') {
    if (Array.isArray(rawTemplates.templates)) {
      for (const tpl of rawTemplates.templates) {
        if (tpl && typeof tpl === 'object' && tpl.id) {
          const tid = normalizeToken(tpl.id);
          templateMap.set(tid, tpl);
          templatesObj[tid] = tpl;
        }
      }
    } else {
      for (const [k, v] of Object.entries(rawTemplates)) {
        if (v && typeof v === 'object') {
          const tid = normalizeToken(k);
          templateMap.set(tid, v);
          templatesObj[tid] = v;
        }
      }
    }
    if (rawTemplates.jointAliasTable && typeof rawTemplates.jointAliasTable === 'object') {
      jointAliasTable = { ...rawTemplates.jointAliasTable };
    }
    if (rawTemplates.bendSignContract && typeof rawTemplates.bendSignContract === 'object') {
      bendSignContract = { ...rawTemplates.bendSignContract };
    }
  }

  // 4. Wave-7 10 archetypes (`archetypes_10.json`)
  const rawArchetypes = libraryData.archetypes;
  const archetypeMap = new Map();
  const rawArchList = Array.isArray(rawArchetypes)
    ? rawArchetypes
    : Array.isArray(rawArchetypes?.archetypes)
      ? rawArchetypes.archetypes
      : [];
  for (const ar of rawArchList) {
    if (ar && typeof ar === 'object' && ar.id) {
      archetypeMap.set(normalizeToken(ar.id), ar);
    }
  }
  if (rawArchetypes?.conventions?.jointAliasTable && Object.keys(jointAliasTable).length === 0) {
    jointAliasTable = { ...rawArchetypes.conventions.jointAliasTable };
  }
  if (rawArchetypes?.conventions?.bendSignContract && Object.keys(bendSignContract).length === 0) {
    bendSignContract = { ...rawArchetypes.conventions.bendSignContract };
  }

  // 5. Wave-7 20 ROM joint constraints (`rom_constraints.json`)
  const rawRom = libraryData.romConstraints || libraryData.rom;
  const romJoints = {};
  const romOverrides = {};
  if (rawRom && typeof rawRom === 'object') {
    const srcJoints = rawRom.joints && typeof rawRom.joints === 'object' ? rawRom.joints : rawRom;
    for (const [jk, jv] of Object.entries(srcJoints)) {
      if (jv && typeof jv === 'object' && Array.isArray(jv.rx)) {
        romJoints[jk] = jv;
      }
    }
    if (rawRom.perArchetypeOverrides && typeof rawRom.perArchetypeOverrides === 'object') {
      for (const [ak, av] of Object.entries(rawRom.perArchetypeOverrides)) {
        if (av && typeof av === 'object') {
          romOverrides[normalizeToken(ak)] = av;
        }
      }
    }
    if (rawRom.jointAliasTable && Object.keys(jointAliasTable).length === 0) {
      jointAliasTable = { ...rawRom.jointAliasTable };
    }
    if (rawRom.bendSignContract && Object.keys(bendSignContract).length === 0) {
      bendSignContract = { ...rawRom.bendSignContract };
    }
  }

  const loaded =
    templateMap.size > 0 ||
    cladeMap.size > 0 ||
    archetypeMap.size > 0 ||
    Object.keys(romJoints).length > 0 ||
    cladeById.size > 0 ||
    forbiddenByClade.size > 0;

  if (!loaded) {
    _motionLibraryRuntime = null;
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }

  const rawTraitGates = cladeMatrixSource?.anatomicalTraitGates || libraryData.anatomicalTraitGates || {};
  const anatomicalTraitGates = new Map();
  if (rawTraitGates && typeof rawTraitGates === 'object') {
    for (const [k, v] of Object.entries(rawTraitGates)) {
      if (!v || typeof v !== 'object') continue;
      anatomicalTraitGates.set(normalizeToken(k), {
        requireAnyTraits: Array.isArray(v.requireAnyTraits) ? v.requireAnyTraits.map(normalizeToken) : [],
        forbidTraits: Array.isArray(v.forbidTraits) ? v.forbidTraits.map(normalizeToken) : [],
      });
    }
  }

  const rawSubClades = Array.isArray(cladeMatrixSource?.subCladeRules)
    ? cladeMatrixSource.subCladeRules
    : Array.isArray(libraryData.subCladeRules)
      ? libraryData.subCladeRules
      : [];
  const subCladeRules = [];
  for (const sr of rawSubClades) {
    if (!sr || typeof sr !== 'object' || !sr.id) continue;
    let matchRe = null;
    let excludeRe = null;
    try {
      if (sr.matchPattern) matchRe = new RegExp(String(sr.matchPattern), 'i');
      if (sr.excludePattern) excludeRe = new RegExp(String(sr.excludePattern), 'i');
    } catch {
      continue;
    }
    subCladeRules.push({
      id: normalizeToken(sr.id),
      parentClade: normalizeToken(sr.parentClade || ''),
      matchRe,
      excludeRe,
      dignityTierOverride: sr.dignityTierOverride ? String(sr.dignityTierOverride) : null,
      banSet: new Set(Array.isArray(sr.banActions) ? sr.banActions.map(normalizeToken) : []),
    });
  }

  _motionLibraryRuntime = {
    source: normalizeMotionLibrarySource(libraryData.source || 'registered'),
    cladeById,
    forbiddenByClade,
    cladeMap,
    cladesSorted,
    templates: templatesObj,
    templateMap,
    archetypeMap,
    romJoints,
    romOverrides,
    jointAliasTable,
    bendSignContract,
    anatomicalTraitGates,
    subCladeRules,
  };
  notifyMotionLibraryListeners();
  return getMotionLibraryState();
}

export function clearMotionLibraryData() {
  _motionLibraryRuntime = null;
  _libraryLoadPromise = null;
}

export function getMotionLibraryState() {
  if (!_motionLibraryRuntime) {
    return {
      loaded: false,
      usingBuiltinFallback: true,
      source: 'builtin',
      cladeOverrides: 0,
      dignityRules: 0,
      templates: 0,
      clades: 0,
      archetypes: 0,
      romJoints: 0,
    };
  }
  return {
    loaded: true,
    usingBuiltinFallback: false,
    source: _motionLibraryRuntime.source,
    cladeOverrides: _motionLibraryRuntime.cladeById.size,
    dignityRules: _motionLibraryRuntime.forbiddenByClade.size,
    templates: _motionLibraryRuntime.templateMap.size,
    clades: _motionLibraryRuntime.cladeMap.size,
    archetypes: _motionLibraryRuntime.archetypeMap.size,
    romJoints: Object.keys(_motionLibraryRuntime.romJoints).length,
  };
}

export function getMotionLibraryTemplates() {
  if (!_motionLibraryRuntime) return [];
  return Array.from(_motionLibraryRuntime.templateMap.keys());
}

export function getMotionLibraryTemplate(templateId) {
  if (!_motionLibraryRuntime) return null;
  return _motionLibraryRuntime.templateMap.get(normalizeToken(templateId)) || null;
}

export function resolveCanonicalTemplateId(actionKey) {
  const clean = normalizeToken(actionKey);
  if (_motionLibraryRuntime?.templateMap?.has(clean)) return clean;
  return LEGACY_TO_CANONICAL_TEMPLATE[clean] || clean;
}

const ANATOMY_CLADE_ROUTES = Object.freeze({
  proboscidean: ['horse_cattle', 'megafauna_proboscidean'],
  crustacean: ['spider', 'crustacean_crab'],
  arthropod: ['spider', 'arachnid_insect'],
  rodent_lagomorph: ['deer', 'rodent_lagomorph'],
  aquatic: ['aquatic', 'aquatic_swimmer'],
  amphibian: ['frog', 'amphibian_frog'],
});

function readMotionSubject(subject) {
  const entry = subject?.entry ?? subject;
  const handle = subject?.handle ?? subject;
  const ids = typeof subject === 'string'
    ? [subject]
    : [entry?.id, handle?.assetId, entry?.speciesId, entry?.familyId].filter(Boolean);
  return { entry, handle, ids, taxonomy: entry?.speciesTaxonomy ?? handle?.speciesTaxonomy };
}

function getAnatomyClades(subject) {
  const { ids, taxonomy } = readMotionSubject(subject);
  const words = ids.flatMap(id => String(id).toLowerCase().split(/[^a-z0-9]+/));
  if (words.includes('mandrake')) return ['plant', 'botanical_treant_mandrake'];
  if (words.includes('clockwork')) return ['construct', 'construct_golem'];
  const kind = classifyMotionSpecies(ids, taxonomy);
  if (kind === 'drake' && words.some(word => /^(skeleton|skeletal|undead)$/.test(word))) {
    return ['skeleton', 'skeleton_undead'];
  }
  return ANATOMY_CLADE_ROUTES[kind] ?? null;
}

export function inferSubjectAnatomicalTraits(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  const { entry, handle } = readMotionSubject(subject);
  const taxClade = normalizeToken(entry?.speciesTaxonomy?.clade || handle?.speciesTaxonomy?.clade || '');
  const traits = new Set();

  const boneNames = [];
  if (handle?.joints && typeof handle.joints === 'object') {
    if (handle.joints instanceof Map) {
      for (const k of handle.joints.keys()) boneNames.push(String(k).toLowerCase());
    } else {
      for (const k of Object.keys(handle.joints)) boneNames.push(String(k).toLowerCase());
    }
  }
  const hasWingBones =
    boneNames.some((n) => n.startsWith('wing_l')) &&
    boneNames.some((n) => n.startsWith('wing_r'));

  const isBipedFolk = hasWordToken(tokenStr, words, ['dragonkin', 'dragonborn', 'boarfolk', 'lizardfolk']);
  const isWinglessArachnid = hasWordToken(tokenStr, words, ['spider', 'tarantula', 'scorpion', 'crab', 'tick', 'mite', 'ant', 'antfolk', 'beetle']);
  const isWingedSpecies =
    !isBipedFolk &&
    !isWinglessArachnid &&
    (hasWingBones ||
      archetype === 'avian' ||
      archetype === 'avian_winged' ||
      archetype === 'winged_drake' ||
      archetype === 'draconic_winged_apex' ||
      hasWordToken(tokenStr, words, [
        'bird', 'eagle', 'hawk', 'falcon', 'owl', 'raven', 'crow', 'vulture', 'harpy', 'roc', 'griffin', 'gryphon',
        'chicken', 'rooster', 'hen', 'duck', 'goose', 'swan', 'sparrow', 'swallow', 'pigeon', 'dove', 'crane', 'egret',
        'bat', 'giantbat', 'dragon', 'wyvern', 'drake', 'icedrake', 'firedrake', 'taildrake', 'wasp', 'bee', 'honeybee',
        'moth', 'butterfly', 'dragonfly', 'cockatrice', 'pheasant',
      ]));
  if (isWingedSpecies) traits.add('has_wings');

  const isSwine =
    !hasWordToken(tokenStr, words, ['boarfolk', 'pigeon']) &&
    hasWordToken(tokenStr, words, ['boar', 'wildboar', 'pig', 'piglet', 'hog', 'swine', 'warthog', 'tusker']);
  if (isSwine) traits.add('snout_rooter');

  const isBear = taxClade === 'bear_ursid' || hasWordToken(tokenStr, words, ['bear', 'grizzly', 'owlbear', 'ursid', 'ursine', 'panda']);
  if (isBear) traits.add('bear_ursid');

  const isProboscidean =
    taxClade === 'megafauna_proboscidean' ||
    hasWordToken(tokenStr, words, ['elephant', 'mammoth', 'archmammoth', 'mastodon', 'oliphant', 'proboscidean', 'rhino', 'rhinoceros', 'hippo', 'hippopotamus']);
  if (isProboscidean) traits.add('proboscidean');

  const isEquine = hasWordToken(tokenStr, words, ['horse', 'steed', 'pony', 'warhorse', 'mare', 'stallion', 'donkey', 'mule', 'mustang']) && !hasWordToken(tokenStr, words, ['seahorse', 'centaur']);
  const isRuminant =
    !isSwine && !isBear && !isProboscidean && !isEquine && !isBipedFolk &&
    (taxClade === 'deer_cervid' ||
      hasWordToken(tokenStr, words, [
        'cow', 'cattle', 'ox', 'oxen', 'bull', 'buffalo', 'bison', 'yak', 'aurochs',
        'sheep', 'ram', 'bighorn', 'lamb', 'ewe', 'goat', 'ibex',
        'deer', 'stag', 'elk', 'moose', 'doe', 'fawn', 'sika', 'caribou', 'reindeer',
        'antelope', 'gazelle', 'camel', 'alpaca', 'llama',
      ]));
  if (isRuminant) traits.add('ruminant');

  if (!isSwine && !isEquine && hasWordToken(tokenStr, words, ['deer', 'stag', 'elk', 'moose', 'sika', 'caribou', 'reindeer', 'antelope', 'ram', 'bighorn', 'goat', 'ibex', 'goatman', 'bull', 'ox', 'yak', 'buffalo', 'bison', 'aurochs', 'minotaur'])) {
    traits.add('has_antlers');
    traits.add('has_horns');
  }
  if (!isSwine && !isEquine && hasWordToken(tokenStr, words, ['deer', 'stag', 'elk', 'doe', 'fawn', 'sika', 'antelope', 'gazelle', 'impala', 'hare', 'rabbit'])) {
    traits.add('stotting_prey');
  }
  if (!isBipedFolk && (taxClade === 'cat_felid' || hasWordToken(tokenStr, words, ['cat', 'catfolk', 'lion', 'tiger', 'panther', 'leopard', 'cougar', 'lynx', 'felid', 'sabertooth', 'sabretooth', 'kitten', 'cheetah', 'caracal']))) {
    traits.add('feline');
  }
  if (hasWordToken(tokenStr, words, ['goblin', 'hobgoblin', 'bugbear', 'kobold', 'gremlin', 'imp', 'orc'])) {
    traits.add('camp_social');
  }
  if (isBipedFolk || taxClade === 'humanoid' || hasWordToken(tokenStr, words, ['human', 'humanoid', 'elf', 'dwarf', 'tiefling', 'aasimar', 'halfling', 'gnome', 'vampire', 'bladekin', 'goliath', 'drow'])) {
    traits.add('humanoid');
  }
  return traits;
}

const BUILTIN_TRAIT_GATES = Object.freeze({
  fly_flap: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  fly_glide: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  takeoff_thrust: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  land_flare: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  soar_hover_intimidate: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  raptor_talon_dive: { requireAnyTraits: ['has_wings'], forbidTraits: [] },
  ruminate_cud_chew: { requireAnyTraits: ['ruminant'], forbidTraits: [] },
  ruminate_cud: { requireAnyTraits: ['ruminant'], forbidTraits: [] },
  antler_clash_charge: { requireAnyTraits: ['has_antlers', 'has_horns'], forbidTraits: [] },
  antler_gore: { requireAnyTraits: ['has_antlers', 'has_horns'], forbidTraits: [] },
  stotting_flee_leap: { requireAnyTraits: ['stotting_prey'], forbidTraits: [] },
  stotting_flee: { requireAnyTraits: ['stotting_prey'], forbidTraits: [] },
  forage_snout_root: { requireAnyTraits: ['snout_rooter'], forbidTraits: ['bear_ursid', 'proboscidean', 'humanoid'] },
  snout_root_soil: { requireAnyTraits: ['snout_rooter'], forbidTraits: ['bear_ursid', 'proboscidean', 'humanoid'] },
  rear_double_kick: { requireAnyTraits: [], forbidTraits: ['proboscidean'] },
  tusk_gore_upward: { requireAnyTraits: [], forbidTraits: ['proboscidean'] },
  hiss_arch_back: { requireAnyTraits: ['feline'], forbidTraits: [] },
  loot_rummage: { requireAnyTraits: ['camp_social'], forbidTraits: [] },
  celebrate_camp_dance: { requireAnyTraits: ['camp_social'], forbidTraits: [] },
});

function buildSubjectProbeString(subject) {
  return typeof subject === 'string'
    ? subject.trim()
    : [
        subject?.entry?.id,
        subject?.handle?.assetId,
        subject?.entry?.familyId,
        subject?.entry?.creatureMeta?.familyId,
        subject?.entry?.creatureMeta?.species,
        subject?.entry?.nameEn,
        subject?.id,
      ]
        .filter(Boolean)
        .join(' ');
}

function resolveMatchingSubCladeRule(subject, mlClade = null) {
  if (!_motionLibraryRuntime?.subCladeRules?.length) return null;
  const probe = buildSubjectProbeString(subject);
  if (!probe) return null;
  for (const rule of _motionLibraryRuntime.subCladeRules) {
    if (mlClade && rule.parentClade && rule.parentClade !== mlClade.id) continue;
    if (rule.matchRe && !rule.matchRe.test(probe)) continue;
    if (rule.excludeRe && rule.excludeRe.test(probe)) continue;
    return rule;
  }
  return null;
}

function passesAnatomicalTraitGate(subject, actionKey) {
  const raw = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(raw);
  const gateMap = _motionLibraryRuntime?.anatomicalTraitGates;
  const gate = gateMap?.get(raw) || gateMap?.get(canon) || BUILTIN_TRAIT_GATES[raw] || BUILTIN_TRAIT_GATES[canon];
  if (!gate) return true;
  const traits = inferSubjectAnatomicalTraits(subject);
  if (gate.forbidTraits?.length) {
    for (const ft of gate.forbidTraits) {
      if (traits.has(ft)) return false;
    }
  }
  if (gate.requireAnyTraits?.length) {
    let ok = false;
    for (const rt of gate.requireAnyTraits) {
      if (traits.has(rt)) { ok = true; break; }
    }
    if (!ok) return false;
  }
  return true;
}

export function resolveMotionLibraryClade(subject) {
  if (!_motionLibraryRuntime || _motionLibraryRuntime.cladesSorted.length === 0) return null;
  const rawStr = buildSubjectProbeString(subject);
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  const direct = normalizeToken(rawStr);
  if (direct && _motionLibraryRuntime.cladeMap.has(direct)) {
    return _motionLibraryRuntime.cladeMap.get(direct);
  }
  if (hasWordToken(tokenStr, words, ['boarfolk', 'dragonkin', 'dragonborn'])) {
    const hum = _motionLibraryRuntime.cladeMap.get('humanoid');
    if (hum) return hum;
  }
  const anatomyClades = getAnatomyClades(subject);
  const anatomy = anatomyClades && _motionLibraryRuntime.cladeMap.get(anatomyClades[1]);
  if (anatomy && !anatomy.excludeRegexes.some(re => re.test(rawStr))) return anatomy;
  const probe = rawStr || tokenStr;
  if (probe) {
    for (let i = 0; i < _motionLibraryRuntime.cladesSorted.length; i += 1) {
      const cl = _motionLibraryRuntime.cladesSorted[i];
      if (!cl.matchRegexes.some((re) => re.test(probe))) continue;
      if (cl.excludeRegexes.some((re) => re.test(probe))) continue;
      return cl;
    }
  }
  if (direct && MOTION_LIBRARY_CLADE_SHORTHAND[direct]) {
    const mapped = _motionLibraryRuntime.cladeMap.get(MOTION_LIBRARY_CLADE_SHORTHAND[direct]);
    if (mapped) return mapped;
  }
  for (let i = 0; i < words.length; i += 1) {
    const mappedId = MOTION_LIBRARY_CLADE_SHORTHAND[words[i]];
    if (mappedId && _motionLibraryRuntime.cladeMap.has(mappedId)) {
      return _motionLibraryRuntime.cladeMap.get(mappedId);
    }
  }
  if (archetype) {
    if (archetype === 'avian' || archetype === 'avian_winged' || archetype === 'avian_percher_and_raptor') {
      return _motionLibraryRuntime.cladeMap.get('poultry_waterfowl_songbird') || null;
    }
    if (archetype === 'winged_drake' || archetype === 'draconic_winged_apex') {
      return _motionLibraryRuntime.cladeMap.get('dragon') || null;
    }
    if (archetype === 'slime_elemental' || archetype === 'floating_ethereal' || archetype === 'amorphous_slime') {
      return _motionLibraryRuntime.cladeMap.get('amorphous_slime_elemental') || null;
    }
    if (archetype === 'aquatic' || archetype === 'aquatic_fish' || archetype === 'aquatic_swimmer') {
      return _motionLibraryRuntime.cladeMap.get('aquatic_swimmer') || null;
    }
    if (archetype === 'arachnid' || archetype === 'crustacean_arachnid' || archetype === 'arachnid_multileg') {
      return _motionLibraryRuntime.cladeMap.get('arachnid_insect') || null;
    }
    if (archetype === 'quadruped' || archetype === 'digitigrade_predator') {
      return _motionLibraryRuntime.cladeMap.get('wolf_canid') || null;
    }
    if (archetype === 'ungulate_quadruped') {
      return _motionLibraryRuntime.cladeMap.get('deer_cervid') || null;
    }
  }
  return _motionLibraryRuntime.cladeMap.get('humanoid') || null;
}

export function isMotionLibraryActionAllowed(subject, actionKey) {
  const raw = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(raw);
  if (!passesAnatomicalTraitGate(subject, raw)) return false;
  const mlClade = resolveMotionLibraryClade(subject);
  if (!mlClade) return true;
  if (mlClade.hardBanSet.has(raw) || mlClade.hardBanSet.has(canon)) return false;
  const subRule = resolveMatchingSubCladeRule(subject, mlClade);
  if (subRule && (subRule.banSet.has(raw) || subRule.banSet.has(canon))) return false;
  if (_motionLibraryRuntime?.templateMap?.has(canon) && mlClade.whitelistSet.size > 0) {
    return mlClade.whitelistSet.has(canon);
  }
  return true;
}

function normalizeJointAliasKey(jointOrBone) {
  const raw = String(jointOrBone || '').trim();
  if (_motionLibraryRuntime?.jointAliasTable && Object.prototype.hasOwnProperty.call(_motionLibraryRuntime.jointAliasTable, raw)) {
    return raw;
  }
  const low = raw.toLowerCase();
  if (_motionLibraryRuntime?.jointAliasTable && Object.prototype.hasOwnProperty.call(_motionLibraryRuntime.jointAliasTable, low)) {
    return low;
  }
  const map = {
    chest: 'torso',
    beak_lower: 'jaw',
    ear_l: 'ear',
    ear_r: 'ear',
    arm_l_upper: 'arm_L',
    'upperarm.l': 'arm_L',
    arm_l: 'arm_L',
    arm_r_upper: 'arm_R',
    'upperarm.r': 'arm_R',
    arm_r: 'arm_R',
    arm_l_lower: 'forearm_L',
    'forearm.l': 'forearm_L',
    forearm_l: 'forearm_L',
    arm_r_lower: 'forearm_R',
    'forearm.r': 'forearm_R',
    forearm_r: 'forearm_R',
    leg_l_upper: 'leg_L',
    'thigh.l': 'leg_L',
    leg_l: 'leg_L',
    leg_r_upper: 'leg_R',
    'thigh.r': 'leg_R',
    leg_r: 'leg_R',
    leg_fl_upper: 'leg_FL',
    leg_fl: 'leg_FL',
    leg_fr_upper: 'leg_FR',
    leg_fr: 'leg_FR',
    leg_bl_upper: 'leg_BL',
    leg_bl: 'leg_BL',
    leg_br_upper: 'leg_BR',
    leg_br: 'leg_BR',
    leg_l_lower: 'knee_L',
    leg_fl_lower: 'knee_L',
    leg_bl_lower: 'knee_L',
    'shin.l': 'knee_L',
    knee_l: 'knee_L',
    leg_r_lower: 'knee_R',
    leg_fr_lower: 'knee_R',
    leg_br_lower: 'knee_R',
    'shin.r': 'knee_R',
    knee_r: 'knee_R',
    foot_l: 'foot_L',
    'foot.l': 'foot_L',
    foot_r: 'foot_R',
    'foot.r': 'foot_R',
    wing_l_shoulder: 'wing_L',
    wing_l: 'wing_L',
    wing_r_shoulder: 'wing_R',
    wing_r: 'wing_R',
    wing_l_inner: 'wing_elbow_L',
    wing_l_elbow: 'wing_elbow_L',
    wing_elbow_l: 'wing_elbow_L',
    wing_r_inner: 'wing_elbow_R',
    wing_r_elbow: 'wing_elbow_R',
    wing_elbow_r: 'wing_elbow_R',
    wing_l_wrist: 'wing_wrist_L',
    wing_l_outer: 'wing_wrist_L',
    wing_l_tip: 'wing_wrist_L',
    wing_wrist_l: 'wing_wrist_L',
    wing_r_wrist: 'wing_wrist_R',
    wing_r_outer: 'wing_wrist_R',
    wing_r_tip: 'wing_wrist_R',
    wing_wrist_r: 'wing_wrist_R',
    pincer_l: 'pincer_L',
    pincer_r: 'pincer_R',
    fin_l: 'fin_L',
    fin_r: 'fin_R',
  };
  if (map[low]) return map[low];
  if (low.startsWith('neck')) return 'neck';
  if (low.startsWith('spine') || low.startsWith('segment_')) return 'spine';
  if (low.startsWith('tail')) return 'tail_0';
  if (low.startsWith('tentacle')) return 'tentacle_0';
  return raw;
}

function resolveArchetypeBendSign(archetypeId, jointName = '') {
  const aid = normalizeToken(archetypeId || '');
  const ar = _motionLibraryRuntime?.archetypeMap?.get(aid);
  if (ar) {
    if (Number.isFinite(ar.bendSign)) return ar.bendSign >= 0 ? 1 : -1;
    if (ar.bendSignByPair && typeof ar.bendSignByPair === 'object') {
      const jl = String(jointName || '').toLowerCase();
      if ((jl.includes('fl') || jl.includes('fr') || jl.includes('fore')) && Number.isFinite(ar.bendSignByPair.fore)) {
        return ar.bendSignByPair.fore >= 0 ? 1 : -1;
      }
      if (Number.isFinite(ar.bendSignByPair.hind)) {
        return ar.bendSignByPair.hind >= 0 ? 1 : -1;
      }
    }
  }
  if (aid === 'avian_percher_and_raptor' || aid === 'digitigrade_predator') return -1;
  return 1;
}

function resolveRomLimit(jointOrBone, archetypeId = '', bendSignOverride = 0) {
  if (!_motionLibraryRuntime || !_motionLibraryRuntime.romJoints) return null;
  const aliasKey = normalizeJointAliasKey(jointOrBone);
  const aliasInfo = _motionLibraryRuntime.jointAliasTable?.[aliasKey] || null;
  let romKey = aliasInfo?.romKey || (_motionLibraryRuntime.romJoints[aliasKey] ? aliasKey : '');
  if (!romKey || romKey === 'core') return null;
  const side = String(aliasInfo?.side || 'C').toUpperCase();
  const aid = normalizeToken(archetypeId || '');
  if (aliasInfo?.digitigradeRomKey) {
    const bsign = Math.abs(bendSignOverride) >= 0.5 ? bendSignOverride : resolveArchetypeBendSign(aid, jointOrBone);
    if (bsign < 0) romKey = aliasInfo.digitigradeRomKey;
  }
  const baseLim = _motionLibraryRuntime.romJoints[romKey];
  if (!baseLim) return null;
  const ovLim = aid && _motionLibraryRuntime.romOverrides?.[aid]?.[romKey];
  const merged = ovLim ? { ...baseLim, ...ovLim } : { ...baseLim };
  if (ovLim && !Object.prototype.hasOwnProperty.call(ovLim, 'bend')) {
    delete merged.bend;
  }
  return { ...merged, _romKey: romKey, _side: side };
}

export function clampMotionLibraryJointDeg(
  jointOrBone,
  rxDeg,
  ryDeg,
  rzDeg,
  { archetypeId = '', isFlight = false, bendSign = 0 } = {}
) {
  const lim = resolveRomLimit(jointOrBone, archetypeId, bendSign);
  if (!lim) return { rx: rxDeg, ry: ryDeg, rz: rzDeg };
  let rx = rxDeg;
  let ry = ryDeg;
  let rz = rzDeg;
  if (Array.isArray(lim.rx) && lim.rx.length >= 2) rx = clamp(rx, lim.rx[0], lim.rx[1]);
  if (Array.isArray(lim.ry) && lim.ry.length >= 2) ry = clamp(ry, lim.ry[0], lim.ry[1]);

  let rzRange = null;
  if (lim._romKey === 'wing_wrist_outer') {
    rzRange = isFlight ? lim.rz_flight : lim.rz_idle;
  }
  if (!rzRange) {
    if (lim._side === 'L' && Array.isArray(lim.rz_L)) rzRange = lim.rz_L;
    else if (lim._side === 'R' && Array.isArray(lim.rz_R)) rzRange = lim.rz_R;
    else if (Array.isArray(lim.rz)) rzRange = lim.rz;
  }
  if (Array.isArray(rzRange) && rzRange.length >= 2) rz = clamp(rz, rzRange[0], rzRange[1]);

  if (lim.unidirectionalLock === 'positive_only') {
    if (lim._romKey === 'wing_elbow') rz = Math.max(0, rz);
    else rx = Math.max(0, rx);
  } else if (lim.unidirectionalLock === 'negative_only') {
    if (lim._romKey === 'wing_elbow') rz = Math.min(0, rz);
    else rx = Math.min(0, rx);
  }

  if (Number.isFinite(lim.bend) && lim.bend > 0 && lim.bend < 90) {
    const mag = Math.hypot(rx, ry);
    if (mag > lim.bend) {
      const sc = lim.bend / mag;
      rx *= sc;
      ry *= sc;
    }
  }
  return { rx, ry, rz };
}

export function checkMotionLibraryRomViolations(
  jointEulersDeg,
  { archetypeId = '', isFlight = false, bendSign = 0, toleranceDeg = 0.05 } = {}
) {
  const violations = [];
  if (!jointEulersDeg || typeof jointEulersDeg !== 'object') return violations;
  for (const [jName, ang] of Object.entries(jointEulersDeg)) {
    if (!ang || typeof ang !== 'object') continue;
    const clamped = clampMotionLibraryJointDeg(jName, ang.rx || 0, ang.ry || 0, ang.rz || 0, {
      archetypeId,
      isFlight,
      bendSign,
    });
    if (
      Math.abs((ang.rx || 0) - clamped.rx) > toleranceDeg ||
      Math.abs((ang.ry || 0) - clamped.ry) > toleranceDeg ||
      Math.abs((ang.rz || 0) - clamped.rz) > toleranceDeg
    ) {
      violations.push({ joint: jName, actualDeg: ang, clampedDeg: clamped, archetypeId });
    }
  }
  return violations;
}

function sampleKeyframeChannel(keyframes, u) {
  if (!Array.isArray(keyframes) || keyframes.length === 0) return 0;
  if (keyframes.length === 1 || u <= keyframes[0][0]) return Number(keyframes[0][1]) || 0;
  const last = keyframes[keyframes.length - 1];
  if (u >= last[0]) return Number(last[1]) || 0;
  for (let i = 0; i < keyframes.length - 1; i += 1) {
    const p0 = keyframes[i];
    const p1 = keyframes[i + 1];
    if (u >= p0[0] && u <= p1[0]) {
      const span = p1[0] - p0[0];
      if (span <= 1e-6) return Number(p1[1]) || 0;
      const alpha = (u - p0[0]) / span;
      return p0[1] + (p1[1] - p0[1]) * alpha;
    }
  }
  return Number(last[1]) || 0;
}

export function evaluateMotionLibraryTemplate(
  templateId,
  timeSec = 0,
  { archetypeId = '', bendSign = 0, intensity = 1.0, normalizedU = null } = {}
) {
  const tpl = getMotionLibraryTemplate(templateId);
  if (!tpl || !tpl.channels || typeof tpl.channels !== 'object') return null;
  const tid = normalizeToken(tpl.id || templateId);
  const dur = Math.max(0.1, Number(tpl.durationSec) || 1.2);
  const u =
    Number.isFinite(normalizedU)
      ? clamp(normalizedU, 0, 1)
      : tpl.loop !== false
        ? (((timeSec / dur) % 1) + 1) % 1
        : clamp(timeSec / dur, 0, 1);
  const inten = clamp(Number.isFinite(intensity) ? intensity : 1.0, 0.05, 1.5);
  const aid = normalizeToken(archetypeId || (Array.isArray(tpl.archetypes) ? tpl.archetypes[0] : '') || 'agile_biped');
  const isFlight = MOTION_LIBRARY_FLIGHT_TEMPLATES.has(tid);
  const deg2rad = Math.PI / 180;

  const jointEulersDeg = {};
  const jointEulersRad = {};
  const jointTranslations = {};
  const jointScales = {};

  for (const [jName, ch] of Object.entries(tpl.channels)) {
    if (!ch || typeof ch !== 'object') continue;
    let rx = ch.rx ? sampleKeyframeChannel(ch.rx, u) * inten : 0;
    const ry = ch.ry ? sampleKeyframeChannel(ch.ry, u) * inten : 0;
    const rz = ch.rz ? sampleKeyframeChannel(ch.rz, u) * inten : 0;
    let bsign = bendSign;
    if (jName === 'knee_L' || jName === 'knee_R') {
      if (Math.abs(bsign) < 0.5) bsign = resolveArchetypeBendSign(aid, jName);
      rx = bsign * Math.abs(rx);
    }
    const clamped = clampMotionLibraryJointDeg(jName, rx, ry, rz, {
      archetypeId: aid,
      isFlight,
      bendSign: bsign,
    });
    jointEulersDeg[jName] = clamped;
    jointEulersRad[jName] = {
      rx: clamped.rx * deg2rad,
      ry: clamped.ry * deg2rad,
      rz: clamped.rz * deg2rad,
    };
    if (ch.tx || ch.ty || ch.tz) {
      jointTranslations[jName] = {
        tx: ch.tx ? sampleKeyframeChannel(ch.tx, u) * inten : 0,
        ty: ch.ty ? sampleKeyframeChannel(ch.ty, u) * inten : 0,
        tz: ch.tz ? sampleKeyframeChannel(ch.tz, u) * inten : 0,
      };
    }
    if (ch.sx || ch.sy || ch.sz) {
      jointScales[jName] = {
        sx: ch.sx ? sampleKeyframeChannel(ch.sx, u) : 1,
        sy: ch.sy ? sampleKeyframeChannel(ch.sy, u) : 1,
        sz: ch.sz ? sampleKeyframeChannel(ch.sz, u) : 1,
      };
    }
  }

  const romViolations = checkMotionLibraryRomViolations(jointEulersDeg, {
    archetypeId: aid,
    isFlight,
    bendSign,
  });

  return {
    templateId: tid,
    u,
    durationSec: dur,
    loop: tpl.loop !== false,
    archetypeId: aid,
    jointEulersDeg,
    jointEulersRad,
    jointTranslations,
    jointScales,
    romViolations,
  };
}

/**
 * Loads pure-data `data/motion_library/{archetypes_10,clade_dignity_matrix_26,motion_templates_72,rom_constraints}.json`
 * (with secondary legacy filename fallback only if primary files are absent).
 * Works safely in both browser (`fetch` on Vite/GitHub Pages) and Node (`fs.readFileSync`).
 */
export async function loadMotionLibraryRules(basePath = './data/motion_library') {
  const cleanBase = String(basePath || './data/motion_library').replace(/\/+$/, '');
  const isDefaultBase = cleanBase === './data/motion_library' || cleanBase === 'data/motion_library';
  if (isDefaultBase && _motionLibraryRuntime && _motionLibraryRuntime.source === 'data/motion_library') {
    return getMotionLibraryState();
  }
  if (isDefaultBase && _libraryLoadPromise) {
    return _libraryLoadPromise;
  }
  const isNode = typeof process !== 'undefined' && Boolean(process.versions?.node) && !/^https?:\/\//.test(cleanBase);

  const run = async () => {
    let fsMod = null;
    let pathMod = null;
    if (isNode) {
      [fsMod, pathMod] = await Promise.all([import('node:fs'), import('node:path')]);
    }

    const tryReadJson = async (relName) => {
      if (isNode && fsMod && pathMod) {
        const candidateBases = isDefaultBase ? [cleanBase, 'public/data/motion_library'] : [cleanBase];
        for (let i = 0; i < candidateBases.length; i += 1) {
          try {
            const full = pathMod.resolve(candidateBases[i], relName);
            if (!fsMod.existsSync(full)) continue;
            const text = fsMod.readFileSync(full, 'utf8');
            return JSON.parse(text);
          } catch {
            // Try next candidate
          }
        }
        return null;
      }
      if (typeof fetch === 'function') {
        try {
          const res = await fetch(`${cleanBase}/${relName}`);
          if (!res.ok) return null;
          return await res.json();
        } catch {
          return null;
        }
      }
      return null;
    };

    let [archetypes, cladeDignityMatrix, templates, romConstraints] = await Promise.all([
      tryReadJson('archetypes_10.json'),
      tryReadJson('clade_dignity_matrix_26.json'),
      tryReadJson('motion_templates_72.json'),
      tryReadJson('rom_constraints.json'),
    ]);

    if (!archetypes && !cladeDignityMatrix && !templates && !romConstraints) {
      const [legacyTax, legacyTpl, legacyRom, legacyArch] = await Promise.all([
        tryReadJson('taxonomy_4d.json'),
        tryReadJson('templates_72.json'),
        tryReadJson('rom_limits.json'),
        tryReadJson('archetypes.json'),
      ]);
      if (!legacyTax && !legacyTpl && !legacyRom && !legacyArch) {
        return {
          loaded: false,
          usingBuiltinFallback: true,
          source: 'builtin',
          cladeOverrides: 0,
          dignityRules: 0,
          templates: 0,
          clades: 0,
          archetypes: 0,
          romJoints: 0,
        };
      }
      cladeDignityMatrix = legacyTax || {};
      templates = legacyTpl || {};
      romConstraints = legacyRom || {};
      archetypes = legacyArch || {};
    }

    return registerMotionLibraryData({
      source: cleanBase,
      archetypes: archetypes || {},
      cladeDignityMatrix: cladeDignityMatrix || {},
      taxonomy: cladeDignityMatrix || {},
      templates: templates || {},
      romConstraints: romConstraints || {},
    });
  };

  if (isDefaultBase) {
    _libraryLoadPromise = run().finally(() => {
      if (!_motionLibraryRuntime) _libraryLoadPromise = null;
    });
    return _libraryLoadPromise;
  }
  return run();
}

// Auto-load the 4 Wave-7 JSON files in browser Showcase (Vite / GitHub Pages) without mutating Node test cold-start.
if (typeof window !== 'undefined' && typeof fetch === 'function') {
  void loadMotionLibraryRules('./data/motion_library');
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
  if (typeof key !== 'string') return false;
  if (Object.prototype.hasOwnProperty.call(CUE_SPEC_REGISTRY, key)) return true;
  if (_motionLibraryRuntime?.templateMap?.has(normalizeToken(key))) return true;
  return false;
}

/**
 * Classifies any creature subject into one of the 22 clades (including true
 * `dragon`, `construct`, `plant`, `aquatic`, and `humanoid`) using pure-data
 * `data/motion_library/` overrides when loaded, word-safe token matching, and
 * rig archetype fallback.
 */
export function resolveCreatureClade(subject) {
  const { tokenStr, words, archetype } = extractSubjectTokens(subject);
  const explicitId = normalizeToken(
    typeof subject === 'string'
      ? subject
      : subject?.entry?.id || subject?.handle?.assetId || subject?.id || ''
  );
  if (_motionLibraryRuntime && explicitId && _motionLibraryRuntime.cladeById.has(explicitId)) {
    const mapped = _motionLibraryRuntime.cladeById.get(explicitId);
    if (CLADE_ACTION_CATALOG[mapped]) return mapped;
  }
  const anatomy = getAnatomyClades(subject);
  if (anatomy) return anatomy[0];
  if (tokenStr) {
    for (let i = 0; i < CLADE_WORD_RULES.length; i += 1) {
      const [clade, keywords] = CLADE_WORD_RULES[i];
      if (hasWordToken(tokenStr, words, keywords)) {
        // Refine dragonkin/dragonborn -> lizardfolk (humanoid draconic bipeds); pure dragons/wyverns/drakes -> dragon
        if (clade === 'dragon' && hasWordToken(tokenStr, words, ['dragonborn', 'dragonkin'])) {
          continue;
        }
        // Never route skeleton/undead assets tagged `undead_construct` into construct!
        if (
          clade === 'construct' &&
          hasWordToken(tokenStr, words, ['skeleton', 'skeletal', 'zombie', 'ghoul', 'wraith', 'specter', 'ghost', 'undead'])
        ) {
          continue;
        }
        // Never route giant beast qualifiers (giant_rat, giant_bat, etc.) to ogre_troll
        if (
          clade === 'ogre_troll' &&
          hasWordToken(tokenStr, words, [
            'giantbat',
            'giant_bat',
            'giant_rat',
            'giant_spider',
            'giant_crab',
            'giantcrab',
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
  if (archetype === 'aquatic' || archetype === 'aquatic_fish' || archetype === 'serpentine_aquatic') return 'aquatic';
  if (archetype === 'arachnid' || archetype === 'crustacean_arachnid') return 'spider';
  if (archetype === 'winged_drake' || archetype === 'draconic_winged_apex') return 'dragon';
  if (archetype === 'avian' || archetype === 'avian_winged') return 'bird_raptor';
  if (archetype === 'colossal_boss') return 'ogre_troll';
  if (archetype === 'serpentine') return 'lizardfolk';
  if (archetype === 'quadruped') return 'wolf';
  return 'humanoid';
}

export function resolveCreatureDignity(subject) {
  const { entry, handle } = readMotionSubject(subject);
  const declared = entry?.speciesTaxonomy?.dignityTier || handle?.speciesTaxonomy?.dignityTier;
  if (typeof declared === 'string' && declared.trim()) return declared.trim();
  const mlClade = resolveMotionLibraryClade(subject);
  const subRule = resolveMatchingSubCladeRule(subject, mlClade);
  if (subRule?.dignityTierOverride) return subRule.dignityTierOverride;
  if (mlClade?.dignityTier) return mlClade.dignityTier;
  const clade = resolveCreatureClade(subject);
  if (clade === 'dragon') return 'ApexRegal';
  if (clade === 'construct') return 'StoicConstruct';
  if (clade === 'plant') return 'Botanical';
  if (clade === 'aquatic') return 'Aquatic';
  if (clade === 'skeleton' || clade === 'slime') return 'MindlessUndead';
  if (clade === 'deer' || clade === 'sheep_goat' || clade === 'poultry_waterfowl' || clade === 'frog') return 'SkittishPrey';
  if (clade === 'goblin' || clade === 'ogre_troll' || clade === 'humanoid') return 'MischievousSocial';
  return 'WildPredator';
}

function isActionForbiddenForClade(clade, actionKey, subject = null) {
  const raw = normalizeToken(actionKey);
  const canon = resolveCanonicalTemplateId(raw);
  const builtin = CLADE_DIGNITY_FORBIDDEN[clade];
  if (builtin && (builtin.has(actionKey) || builtin.has(raw) || builtin.has(canon))) return true;
  if (subject && !passesAnatomicalTraitGate(subject, raw)) return true;
  if (_motionLibraryRuntime) {
    if (_motionLibraryRuntime.forbiddenByClade.has(clade)) {
      const fset = _motionLibraryRuntime.forbiddenByClade.get(clade);
      if (fset.has(raw) || fset.has(canon)) return true;
    }
    const mlClade = subject ? resolveMotionLibraryClade(subject) : resolveMotionLibraryClade(clade);
    if (mlClade && (mlClade.hardBanSet.has(raw) || mlClade.hardBanSet.has(canon))) {
      return true;
    }
    if (subject) {
      const subRule = resolveMatchingSubCladeRule(subject, mlClade);
      if (subRule && (subRule.banSet.has(raw) || subRule.banSet.has(canon))) {
        return true;
      }
    }
  }
  return false;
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
  const clade = resolveCreatureClade(subject);
  const tier = resolveFamilyIntelligenceTier(subject);
  const rank = INTELLIGENCE_TIERS[tier] ?? 0;
  const existing = new Set(Array.isArray(existingKeys) ? existingKeys : []);
  const out = [];
  for (let i = 0; i < EXTENDED_EMERGENT_ACTIONS.length; i += 1) {
    const spec = EXTENDED_EMERGENT_ACTIONS[i];
    if (isActionForbiddenForClade(clade, spec.key, subject)) continue;
    if (rank >= spec.minTier && !existing.has(spec.key)) {
      out.push(spec);
    }
  }
  return out;
}

/**
 * Resolves the full clade-specific life, social, and combat action list plus
 * curated legacy clip overrides for StageActionBar in `asset-viewer.html`.
 * When Wave-7 `clade_dignity_matrix_26.json` + `motion_templates_72.json` are
 * loaded, enforces hardBan gating and appends clade-whitelisted canonical actions.
 */
export function getSpeciesActionClipsForSubject(subject, program = null) {
  const mp = program ?? readMotionSubject(subject).handle?.motionProgram ?? getRegisteredMotionProgramV2();
  const clips = Array.isArray(mp?.speciesActionClips)
    ? mp.speciesActionClips
    : Array.isArray(mp?.activityMapping?.speciesActionClips)
      ? mp.activityMapping.speciesActionClips
      : [];
  if (clips.length === 0) return [];
  const { tokenStr, words, entry, handle } = extractAndReadSubject(subject);
  const clade = resolveCreatureClade(subject);
  const preset = String(handle?.resolvedMotionFit?.preset ?? handle?.motionFit?.preset ?? entry?.motionFit?.preset ?? '').toLowerCase();
  const isBiped = preset === 'humanoid' || hasWordToken(tokenStr, words, ['boarfolk', 'dragonkin', 'dragonborn', 'lizardfolk']);
  const out = [];
  for (const clip of clips) {
    if (!clip?.clipId || !Array.isArray(clip.species) || clip.species.length === 0) continue;
    const allowedTopos = Array.isArray(clip.allowedTopologies) ? clip.allowedTopologies : [];
    // Filter by topology compatibility when rig topology is known
    const inferredArch = String(handle?.archetype ?? entry?.motionProfile?.archetype ?? '').toLowerCase();
    if (allowedTopos.length > 0 && isBiped && !allowedTopos.includes('humanoid')) continue;
    if (allowedTopos.length > 0 && inferredArch === 'quadruped' && !allowedTopos.some((t) => t === 'swine_bear' || t === 'ruminant' || t === 'canid_felid' || t === 'equine')) continue;
    if (allowedTopos.length > 0 && inferredArch === 'arachnid' && !allowedTopos.includes('arachnid')) continue;
    if (allowedTopos.length > 0 && (inferredArch === 'slime_elemental' || inferredArch === 'floating_ethereal') && !allowedTopos.includes('slime_amorphous')) continue;
    const matched = clip.species.some((sp) => {
      const s = normalizeToken(sp);
      if (!s) return false;
      // Do not match boar species clip onto biped boarfolk
      if (s === 'boar' && hasWordToken(tokenStr, words, ['boarfolk'])) return false;
      if (s === 'dragon' && hasWordToken(tokenStr, words, ['dragonkin', 'dragonborn'])) return false;
      return hasWordToken(tokenStr, words, [s]);
    });
    if (!matched) continue;
    if (isActionForbiddenForClade(clade, clip.clipId, subject)) continue;
    out.push(
      Object.freeze({
        key: clip.clipId,
        clipId: clip.clipId,
        label: SPECIES_ACTION_CLIP_LABELS_ZH[clip.clipId] || clip.displayName || clip.clipId,
        category: mapTemplateCategoryToShowcaseCategory(clip.category),
        group: classifyActionGroup(clip.clipId),
        minTier: INTELLIGENCE_TIERS.Instinct,
        loopMode: clip.loop === false ? 'once' : 'loop',
        freq: +(Math.PI * 2 / Math.max(0.25, (Number(clip.durationMs) || 1200) / 1000)).toFixed(4),
        durationSec: (Number(clip.durationMs) || 1200) / 1000,
        fromSpeciesActionClip: true,
        fallback: clip.fallback || 'idle',
      })
    );
  }
  return out;
}

function extractAndReadSubject(subject) {
  return { ...extractSubjectTokens(subject), ...readMotionSubject(subject) };
}

/**
 * Canonical 3-level deduplication across primary, extra, Turn24, ML72, and Phase A2
 * speciesActionClips: deduplicates strictly by (1) canonicalActionId, (2) semanticSlot,
 * and (3) normalized Chinese labelZh, and sorts cleanly into the 4 semantic groups.
 */
export function deduplicateCanonicalActions(items = [], { maxCount = 16, preserveKeys = null } = {}) {
  const seenCanonical = new Set();
  const seenSlot = new Set();
  const seenLabel = new Set();
  const kept = [];

  for (let i = 0; i < items.length; i += 1) {
    const it = items[i];
    if (!it || !it.key) continue;
    const rawKey = normalizeToken(it.key);
    const canonId = resolveCanonicalTemplateId(rawKey);
    const slot = resolveSemanticSlot(rawKey);
    const labelZh = String(it.label || it.key).trim();
    const forceKeep = preserveKeys && preserveKeys.has(it.key);

    if (!forceKeep && (seenCanonical.has(canonId) || seenSlot.has(slot) || seenLabel.has(labelZh))) {
      continue;
    }
    seenCanonical.add(canonId);
    seenSlot.add(slot);
    seenLabel.add(labelZh);
    kept.push({
      ...it,
      canonicalActionId: canonId,
      semanticSlot: slot,
      group: it.group || classifyActionGroup(it.key, it),
    });
  }

  let finalItems = kept;
  if (Number.isFinite(maxCount) && kept.length > maxCount) {
    // Keep locomotion, combat, core reaction (hit_flinch/stagger/sleep/death), and top species ecology items first
    const scored = kept.map((it, idx) => {
      let priority = 50;
      if (it.slot === 'primary' || it.sourceLayer === 'primary') priority = 100;
      else if (it.semanticSlot === 'walk' || it.semanticSlot === 'trot' || it.semanticSlot === 'run' || it.semanticSlot === 'gallop' || it.semanticSlot === 'idle') priority = 98;
      else if (it.semanticSlot === 'sleep_rest' || it.semanticSlot === 'death' || it.semanticSlot === 'flinch') priority = 95;
      else if (it.fromSpeciesActionClip) priority = 88;
      else if (it.sourceLayer === 'turn24') priority = 85;
      else if (it.group === 'combat') priority = 82;
      else if (it.sourceLayer === 'extra') priority = 78;
      else if (it.fromMotionLibrary) priority = 70;
      if (it.semanticSlot === 'stagger') priority = Math.max(priority, 76);
      if (it.semanticSlot === 'flee') priority = Math.max(priority, 86);
      return { it, idx, priority };
    });
    scored.sort((a, b) => (b.priority - a.priority) || (a.idx - b.idx));
    const chosenSet = new Set(scored.slice(0, maxCount).map((s) => s.idx));
    finalItems = kept.filter((_, idx) => chosenSet.has(idx));
  }

  return finalItems.sort((a, b) => {
    const ga = ACTION_GROUP_ORDER.indexOf(a.group);
    const gb = ACTION_GROUP_ORDER.indexOf(b.group);
    if (ga !== gb) return (ga < 0 ? 99 : ga) - (gb < 0 ? 99 : gb);
    return 0;
  });
}

export function getCladeShowcaseActions(subject, existingKeys = []) {
  const clade = resolveCreatureClade(subject);
  const mlClade = resolveMotionLibraryClade(subject);
  const subRule = resolveMatchingSubCladeRule(subject, mlClade);
  const tier = resolveFamilyIntelligenceTier(subject);
  const rank = INTELLIGENCE_TIERS[tier] ?? 0;
  const cfg = CLADE_ACTION_CATALOG[clade] || CLADE_ACTION_CATALOG.humanoid;
  const existing = new Set(Array.isArray(existingKeys) ? existingKeys : []);
  const { entry, handle, ids, taxonomy } = readMotionSubject(subject);
  const program = handle?.motionProgram ?? getRegisteredMotionProgramV2();
  const posturePreview = activity => resolveMotionPosturePreview(program, {
    activity,
    assetId: ids[0],
    speciesId: handle?.speciesId ?? entry?.speciesId,
    archetype: handle?.archetype ?? entry?.motionProfile?.archetype,
    preset: (handle?.resolvedMotionFit ?? handle?.motionFit ?? entry?.motionFit)?.preset,
    speciesTaxonomy: taxonomy,
    environment: subject?.environment,
    boundAnchors: (handle?.resolvedMotionFit ?? handle?.motionFit)?.anchors?.map(a => a.id),
  });
  const postures = new Set([...existing].map(key => posturePreview(key)?.identity).filter(Boolean));
  const acceptPosture = key => {
    const preview = posturePreview(key);
    const reason = preview?.resolved?.reason;
    if (reason === 'TopologyExplicitlyForbidden' || reason === 'MissingRequiredCapability') return false;
    if (!preview?.identity) return true;
    if (postures.has(preview.identity)) return false;
    postures.add(preview.identity);
    return true;
  };

  // Pre-seed 3-level dedup sets with existing primary/extra actions so clade additions never duplicate them.
  const seenCanon = new Set();
  const seenSlot = new Set();
  const seenLabel = new Set();
  for (const ek of existing) {
    seenCanon.add(resolveCanonicalTemplateId(ek));
    seenSlot.add(resolveSemanticSlot(ek));
  }

  const actions = [];
  const canonicalActions = [];
  const mlLoaded = Boolean(_motionLibraryRuntime?.templateMap?.size > 0);
  const dignity =
    entry?.speciesTaxonomy?.dignityTier ||
    handle?.speciesTaxonomy?.dignityTier ||
    subRule?.dignityTierOverride ||
    (mlClade ? mlClade.dignityTier : resolveCreatureDignity(subject));

  const tryPush = (spec, allowSlotDup = false) => {
    const rawKey = normalizeToken(spec.key);
    const canonId = resolveCanonicalTemplateId(rawKey);
    const slot = resolveSemanticSlot(rawKey);
    const labelZh = String(spec.label || spec.key).trim();
    if (existing.has(spec.key) || seenCanon.has(canonId) || seenLabel.has(labelZh)) return false;
    if (!allowSlotDup && seenSlot.has(slot)) return false;
    if (!acceptPosture(spec.key)) return false;
    seenCanon.add(canonId);
    seenSlot.add(slot);
    seenLabel.add(labelZh);
    actions.push(spec);
    return true;
  };

  // When Wave-7 ML72 runtime is loaded, emit canonical ML72 templates first so canonical keys
  // (e.g. `tantrum_stomp_flail`, `preen_wing_feather`, `draconic_wing_mantle`) win deduplication.
  if (mlClade && mlLoaded) {
    for (let i = 0; i < mlClade.whitelist.length; i += 1) {
      const tplId = mlClade.whitelist[i];
      if (isActionForbiddenForClade(clade, tplId, subject)) continue;
      const tpl = _motionLibraryRuntime.templateMap.get(tplId);
      if (!tpl) continue;
      const spec = Object.freeze({
        key: tplId,
        templateId: tplId,
        label: MOTION_LIBRARY_TEMPLATE_LABELS[tplId] || tplId,
        category: mapTemplateCategoryToShowcaseCategory(tpl.category),
        group: classifyActionGroup(tplId),
        minTier: INTELLIGENCE_TIERS.Instinct,
        loopMode: tpl.loop === false ? 'once' : 'loop',
        freq: +(Math.PI * 2 / Math.max(0.2, Number(tpl.durationSec) || 1.2)).toFixed(4),
        durationSec: Number(tpl.durationSec) || 1.2,
        fromMotionLibrary: true,
        dignityTier: dignity,
        archetype: mlClade.archetype,
      });
      canonicalActions.push(spec);
    }
  }

  // When Wave-7 ML72 runtime is loaded, emit canonical ML72 templates FIRST so canonical IDs
  // (e.g. `roost_fold_dragon`, `draconic_wing_mantle`, `tantrum_stomp_flail`, `preen_wing_feather`)
  // win deduplication over generic Turn24 `doze` / `sleep` / `tantrum` / `preen`.
  if (mlLoaded) {
    for (let i = 0; i < canonicalActions.length; i += 1) {
      tryPush(canonicalActions[i], false);
    }
  }

  // Turn-24 curated species actions (when ML72 is loaded, skip Turn24 keys shadowed by a canonical ML72 template
  // whose canonical ID is already queued in canonicalActions so canonical IDs stay primary).
  const canonQueuedSet = new Set(canonicalActions.map((s) => s.templateId));
  for (let i = 0; i < cfg.actions.length; i += 1) {
    const key = cfg.actions[i];
    if (isActionForbiddenForClade(clade, key, subject)) continue;
    const baseSpec = CUE_SPEC_REGISTRY[key];
    if (!baseSpec) continue;
    if (rank < baseSpec.minTier) continue;
    const canonId = resolveCanonicalTemplateId(key);
    if (mlLoaded && canonId !== key && canonQueuedSet.has(canonId)) continue;
    const customLabel = cfg.labelOverrides && cfg.labelOverrides[key];
    const spec = Object.freeze({
      ...baseSpec,
      ...(customLabel ? { label: customLabel } : {}),
      group: classifyActionGroup(key, baseSpec),
      sourceLayer: 'turn24',
    });
    tryPush(spec, !mlLoaded);
  }

  if (!mlLoaded) {
    for (let i = 0; i < canonicalActions.length; i += 1) {
      tryPush(canonicalActions[i], false);
    }
  }

  const speciesClips = getSpeciesActionClipsForSubject(subject, program);
  for (let i = 0; i < speciesClips.length; i += 1) {
    tryPush(speciesClips[i], false);
  }

  const overrides = new Map();
  if (cfg.curatedOverrides) {
    const entries = Object.entries(cfg.curatedOverrides);
    for (let i = 0; i < entries.length; i += 1) {
      if (!isActionForbiddenForClade(clade, entries[i][1], subject)) {
        overrides.set(entries[i][0], entries[i][1]);
      }
    }
  }

  return {
    clade,
    dignity,
    tier,
    actions,
    canonicalActions,
    speciesActionClips: speciesClips,
    overrides,
    motionLibraryClade: mlClade ? mlClade.id : null,
    motionLibraryArchetype: mlClade ? mlClade.archetype : null,
    subCladeRule: subRule ? subRule.id : null,
    usingBuiltinFallback: !Boolean(_motionLibraryRuntime),
  };
}

/**
 * Returns the effective timing (windup, strike, recovery, total cycle) for a
 * combat or emergent cue, scaled by creature mass.
 */
export function getCueTiming(cueKey, massScale = 1.0) {
  const spec = CUE_SPEC_REGISTRY[cueKey];
  if (!spec) {
    const tpl = getMotionLibraryTemplate(cueKey);
    if (tpl) {
      const m = clamp(Number.isFinite(massScale) ? massScale : 1.0, 0.55, 2.0);
      const dur = Math.max(0.2, Number(tpl.durationSec) || 1.2);
      const isCombat = tpl.category === 'combat_impact';
      if (isCombat) {
        const timeFactor = clamp(0.75 + 0.25 * m, 0.85, 1.32);
        const cycleSec = +(dur * timeFactor).toFixed(4);
        return {
          windupSec: +(cycleSec * 0.36).toFixed(4),
          strikeSec: +(cycleSec * 0.22).toFixed(4),
          recoverySec: +(cycleSec * 0.42).toFixed(4),
          cycleSec,
          freq: +(Math.PI * 2 / cycleSec).toFixed(4),
        };
      }
      return {
        windupSec: 0,
        strikeSec: 0,
        recoverySec: 0,
        cycleSec: +dur.toFixed(4),
        freq: +(Math.PI * 2 / dur).toFixed(4),
      };
    }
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
  if (
    hasWordToken(tokenStr, words, COMPOUND_EYE_TOKENS) ||
    archetype === 'arachnid' ||
    archetype === 'crustacean_arachnid'
  ) {
    return PUPIL_SHAPES.COMPOUND;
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
  if (pupilShape !== PUPIL_SHAPES.GLOWING_CORE && pupilShape !== PUPIL_SHAPES.COMPOUND) {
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
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._disposed = false;

    this._captureBindState();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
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

  stabilize(clipKey = 'idle', _dt = 0, _elapsed = 0, options = null) {
    if (this._disposed || this.bones.length === 0) return;
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyStabilizer === true
    ) {
      this.v2BypassSkipCount += 1;
      return { skipped: true, reason: 'v2_authoritative_pose', route: 'v2', boneWrites: 0 };
    }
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

    const mlClade = resolveMotionLibraryClade(this.subject);
    const mlArchId = mlClade?.archetype || (this.isAvian ? 'avian_percher_and_raptor' : '');
    const isFlight = MOTION_LIBRARY_FLIGHT_TEMPLATES.has(key);
    const rad2deg = 180 / Math.PI;
    const deg2rad = Math.PI / 180;

    // 2. Enforce anatomical joint bend polarity, Wave-7 ROM clamping, & grounded bird wing-wrist clamp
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

      if (_motionLibraryRuntime?.romJoints && Object.keys(_motionLibraryRuntime.romJoints).length > 0) {
        this._tmpEuler.setFromQuaternion(rec.node.quaternion, 'XYZ');
        const dRxDeg = (this._tmpEuler.x - rec.restEuler.x) * rad2deg;
        const dRyDeg = (this._tmpEuler.y - rec.restEuler.y) * rad2deg;
        const dRzDeg = (this._tmpEuler.z - rec.restEuler.z) * rad2deg;
        const clampedDeg = clampMotionLibraryJointDeg(rec.name, dRxDeg, dRyDeg, dRzDeg, {
          archetypeId: mlArchId,
          isFlight,
          bendSign: rec.bendSign,
        });
        if (
          Math.abs(clampedDeg.rx - dRxDeg) > 0.01 ||
          Math.abs(clampedDeg.ry - dRyDeg) > 0.01 ||
          Math.abs(clampedDeg.rz - dRzDeg) > 0.01
        ) {
          rec.node.rotation.set(
            rec.restEuler.x + clampedDeg.rx * deg2rad,
            rec.restEuler.y + clampedDeg.ry * deg2rad,
            rec.restEuler.z + clampedDeg.rz * deg2rad
          );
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
    this.v2BypassActive = false;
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
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._disposed = false;
    this.captureRestPose();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    if (this.v2BypassActive) {
      this._active = false;
      this._fromPoses.clear();
    }
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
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

  beginTransition(durationSec = this.defaultDurationSec, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCrossfade === true
    ) {
      this._active = false;
      this._fromPoses.clear();
      this.v2BypassSkipCount += 1;
      return false;
    }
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
  applyBlend(dt, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCrossfade === true
    ) {
      this._active = false;
      this._fromPoses.clear();
      this.v2BypassSkipCount += 1;
      return false;
    }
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
    this.v2BypassActive = false;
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
      spine: null,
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
      footL: null,
      footR: null,
      pincerL: null,
      pincerR: null,
      finL: null,
      finR: null,
      arachnidL: [],
      arachnidR: [],
      tails: [],
      wingL: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
      wingR: { shoulder: null, inner: null, wrist: null, tip: null, extra: [] },
    };
    this._lastTemplateSample = null;
    this.wingBindFolded = false;
    this._deltaEuler = new THREE.Euler(0, 0, 0, 'XYZ');
    this._deltaQuat = new THREE.Quaternion();
    this.v2BypassActive = false;
    this.v2BypassSkipCount = 0;
    this._indexBones();
  }

  setV2Bypass(active) {
    this.v2BypassActive = Boolean(active);
    return this.v2BypassActive;
  }

  isV2Bypassed() {
    return this.v2BypassActive;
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
      else if (n === 'spine' && !this.bones.spine) this.bones.spine = node;
      else if ((n === 'torso' || n === 'chest') && !this.bones.torso) this.bones.torso = node;
      else if (n === 'core' && !this.bones.core) this.bones.core = node;
      else if (n === 'crest' && !this.bones.crest) this.bones.crest = node;
      else if (n === 'neck' || n.indexOf('neck_') === 0) this.bones.necks.push(node);
      else if ((n === 'head' || n === 'head_0') && !this.bones.head) this.bones.head = node;
      else if ((n === 'jaw' || n === 'beak_lower') && !this.bones.jaw) this.bones.jaw = node;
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
      else if (n === 'foot_l' || n === 'foot.l') this.bones.footL = node;
      else if (n === 'foot_r' || n === 'foot.r') this.bones.footR = node;
      else if (n === 'pincer_l') this.bones.pincerL = node;
      else if (n === 'pincer_r') this.bones.pincerR = node;
      else if (n === 'fin_l') this.bones.finL = node;
      else if (n === 'fin_r') this.bones.finR = node;
      else if (n === 'tail' || n.indexOf('tail_') === 0) this.bones.tails.push(node);
      else if (n.indexOf('wing_l') === 0 || n === 'wingl') {
        if (n.indexOf('shoulder') >= 0 || n === 'wingl' || n === 'wing_l') this.bones.wingL.shoulder = node;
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
        if (n.indexOf('shoulder') >= 0 || n === 'wingr' || n === 'wing_r') this.bones.wingR.shoulder = node;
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

    if (!this.bones.torso && this.bones.spine) {
      this.bones.torso = this.bones.spine;
    }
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

  getLastTemplateSample() {
    return this._lastTemplateSample;
  }

  _applyMotionLibraryTemplate(templateKey, timeSec = 0) {
    const mlClade = resolveMotionLibraryClade(this.subject);
    if (mlClade && mlClade.hardBanSet.has(normalizeToken(templateKey))) {
      return false;
    }
    const aid = mlClade?.archetype || (this.isAvian ? 'avian_percher_and_raptor' : '');
    const bsign = this.isAvian ? -1 : resolveArchetypeBendSign(aid);
    const sample = evaluateMotionLibraryTemplate(templateKey, timeSec, {
      archetypeId: aid,
      bendSign: bsign,
      intensity: 1.0,
    });
    if (!sample) return false;
    if (this.crossfader) {
      this.crossfader.restoreRestPose();
    }
    this._lastTemplateSample = sample;

    const r = sample.jointEulersRad;
    const tr = sample.jointTranslations;
    const sc = sample.jointScales;
    const H = this.bodyHeightM;
    const baseNode = this.bones.pelvis || this.bones.torso || this.bones.root;

    if (baseNode && tr.pelvis) {
      const clampedDy = Math.max(-0.175 * H, tr.pelvis.ty || 0);
      this._positionOffset(baseNode, tr.pelvis.tx || 0, clampedDy, tr.pelvis.tz || 0);
    }
    if (baseNode && r.pelvis) {
      this._rotateOffset(baseNode, r.pelvis.rx, r.pelvis.ry, r.pelvis.rz);
    }
    if (this.bones.spine && r.spine) {
      this._rotateOffset(this.bones.spine, r.spine.rx, r.spine.ry, r.spine.rz);
    }
    const torsoNode = this.bones.torso || (!this.bones.spine ? null : this.bones.spine);
    if (torsoNode && r.torso) {
      if (torsoNode === baseNode && r.pelvis) {
        this._rotateOffset(torsoNode, r.pelvis.rx + r.torso.rx, r.pelvis.ry + r.torso.ry, r.pelvis.rz + r.torso.rz);
      } else {
        this._rotateOffset(torsoNode, r.torso.rx, r.torso.ry, r.torso.rz);
      }
    }
    if (r.neck && this.bones.necks.length > 0) {
      const invN = 1 / this.bones.necks.length;
      for (let i = 0; i < this.bones.necks.length; i += 1) {
        this._rotateOffset(this.bones.necks[i], r.neck.rx * invN, r.neck.ry * invN, r.neck.rz * invN);
      }
    }
    if (this.bones.head && (r.head || (r.neck && this.bones.necks.length === 0))) {
      const hx = (r.head?.rx || 0) + (this.bones.necks.length === 0 ? (r.neck?.rx || 0) * 0.5 : 0);
      const hy = (r.head?.ry || 0) + (this.bones.necks.length === 0 ? (r.neck?.ry || 0) * 0.5 : 0);
      const hz = (r.head?.rz || 0) + (this.bones.necks.length === 0 ? (r.neck?.rz || 0) * 0.5 : 0);
      this._rotateOffset(this.bones.head, hx, hy, hz);
    }
    if (this.bones.jaw && r.jaw) {
      this._rotateOffset(this.bones.jaw, r.jaw.rx, r.jaw.ry, r.jaw.rz);
    }
    if (r.ear) {
      if (this.bones.earL) this._rotateOffset(this.bones.earL, r.ear.rx, r.ear.ry, r.ear.rz);
      if (this.bones.earR) this._rotateOffset(this.bones.earR, r.ear.rx, -r.ear.ry, -r.ear.rz);
    }

    const armLRot = r.arm_L || r.pincer_L || r.fin_L;
    const armRRot = r.arm_R || r.pincer_R || r.fin_R;
    if (this.bones.armLU && armLRot) this._rotateOffset(this.bones.armLU, armLRot.rx, armLRot.ry, armLRot.rz);
    if (this.bones.armRU && armRRot) this._rotateOffset(this.bones.armRU, armRRot.rx, armRRot.ry, armRRot.rz);
    if (this.bones.armLL && r.forearm_L) this._rotateOffset(this.bones.armLL, r.forearm_L.rx, r.forearm_L.ry, r.forearm_L.rz);
    if (this.bones.armRL && r.forearm_R) this._rotateOffset(this.bones.armRL, r.forearm_R.rx, r.forearm_R.ry, r.forearm_R.rz);
    if (this.bones.pincerL && r.pincer_L) this._rotateOffset(this.bones.pincerL, r.pincer_L.rx, r.pincer_L.ry, r.pincer_L.rz);
    if (this.bones.pincerR && r.pincer_R) this._rotateOffset(this.bones.pincerR, r.pincer_R.rx, r.pincer_R.ry, r.pincer_R.rz);
    if (this.bones.finL && r.fin_L) this._rotateOffset(this.bones.finL, r.fin_L.rx, r.fin_L.ry, r.fin_L.rz);
    if (this.bones.finR && r.fin_R) this._rotateOffset(this.bones.finR, r.fin_R.rx, r.fin_R.ry, r.fin_R.rz);

    const isQuadrupedRig = Boolean(this.bones.legFL && this.bones.legBL);
    if (!isQuadrupedRig) {
      if (this.bones.legLU && r.leg_L) this._rotateOffset(this.bones.legLU, r.leg_L.rx, r.leg_L.ry, r.leg_L.rz);
      if (this.bones.legRU && r.leg_R) this._rotateOffset(this.bones.legRU, r.leg_R.rx, r.leg_R.ry, r.leg_R.rz);
      if (this.bones.legLL && r.knee_L) this._rotateOffset(this.bones.legLL, r.knee_L.rx, r.knee_L.ry, r.knee_L.rz);
      if (this.bones.legRL && r.knee_R) this._rotateOffset(this.bones.legRL, r.knee_R.rx, r.knee_R.ry, r.knee_R.rz);
      if (this.bones.footL && r.foot_L) this._rotateOffset(this.bones.footL, r.foot_L.rx, r.foot_L.ry, r.foot_L.rz);
      if (this.bones.footR && r.foot_R) this._rotateOffset(this.bones.footR, r.foot_R.rx, r.foot_R.ry, r.foot_R.rz);
    } else {
      // NEVER copy biped leg_L/leg_R channels onto quadruped FL+BL in lockstep pacing!
      const hasQuadChannels = Boolean(r.leg_FL || r.leg_FR || r.leg_BL || r.leg_BR);
      if (hasQuadChannels) {
        if (this.bones.legFL && r.leg_FL) this._rotateOffset(this.bones.legFL, r.leg_FL.rx, r.leg_FL.ry, r.leg_FL.rz);
        if (this.bones.legFR && r.leg_FR) this._rotateOffset(this.bones.legFR, r.leg_FR.rx, r.leg_FR.ry, r.leg_FR.rz);
        if (this.bones.legBL && r.leg_BL) this._rotateOffset(this.bones.legBL, r.leg_BL.rx, r.leg_BL.ry, r.leg_BL.rz);
        if (this.bones.legBR && r.leg_BR) this._rotateOffset(this.bones.legBR, r.leg_BR.rx, r.leg_BR.ry, r.leg_BR.rz);
      }
      if (r.knee_FL && this.bones.legFLL) this._rotateOffset(this.bones.legFLL, Math.abs(r.knee_FL.rx), 0, 0);
      if (r.knee_FR && this.bones.legFRL) this._rotateOffset(this.bones.legFRL, Math.abs(r.knee_FR.rx), 0, 0);
      if (r.knee_BL && this.bones.legBLL) this._rotateOffset(this.bones.legBLL, -Math.abs(r.knee_BL.rx), 0, 0);
      if (r.knee_BR && this.bones.legBRL) this._rotateOffset(this.bones.legBRL, -Math.abs(r.knee_BR.rx), 0, 0);
    }

    if (r.wing_L || r.wing_elbow_L || r.wing_wrist_L) {
      this._applyWingChain(this.bones.wingL, -1, {
        shoulderRx: r.wing_L?.rx || 0,
        shoulderRy: r.wing_L?.ry || 0,
        shoulderRz: r.wing_L?.rz || 0,
        innerRz: r.wing_elbow_L?.rz ?? (r.wing_L?.rz || 0) * 0.45,
        innerRy: r.wing_elbow_L?.ry || 0,
        wristRz: r.wing_wrist_L?.rz ?? (r.wing_L?.rz || 0) * 0.25,
        tipRz: (r.wing_wrist_L?.rz ?? 0) * 0.5,
      });
    }
    if (r.wing_R || r.wing_elbow_R || r.wing_wrist_R) {
      this._applyWingChain(this.bones.wingR, 1, {
        shoulderRx: r.wing_R?.rx || 0,
        shoulderRy: r.wing_R?.ry || 0,
        shoulderRz: r.wing_R?.rz || 0,
        innerRz: r.wing_elbow_R?.rz ?? (r.wing_R?.rz || 0) * 0.45,
        innerRy: r.wing_elbow_R?.ry || 0,
        wristRz: r.wing_wrist_R?.rz ?? (r.wing_R?.rz || 0) * 0.25,
        tipRz: (r.wing_wrist_R?.rz ?? 0) * 0.5,
      });
    }

    for (let i = 0; i < this.bones.tails.length; i += 1) {
      const trRot = r[`tail_${i}`] || (i > 0 ? r.tail_1 || r.tail_0 : r.tail_0);
      if (trRot) {
        this._rotateOffset(this.bones.tails[i], trRot.rx, trRot.ry, trRot.rz);
      }
    }

    if (this.bones.core) {
      if (tr.core) this._positionOffset(this.bones.core, tr.core.tx || 0, tr.core.ty || 0, tr.core.tz || 0);
      if (r.core) this._rotateOffset(this.bones.core, r.core.rx, r.core.ry, r.core.rz);
      if (sc.core) this._scaleMultiply(this.bones.core, sc.core.sx, sc.core.sy, sc.core.sz);
    } else if (torsoNode && sc.core) {
      this._scaleMultiply(torsoNode, sc.core.sx, sc.core.sy, sc.core.sz);
    }

    return true;
  }

  apply(cueKey, timeSec = 0, options = null) {
    if (
      this.v2BypassActive ||
      options?.isV2Migrated === true ||
      options?.route === 'v2' ||
      options?.skipLegacyCueDriver === true
    ) {
      this.v2BypassSkipCount += 1;
      return false;
    }
    this._lastTemplateSample = null;
    if (_motionLibraryRuntime?.templateMap?.has(normalizeToken(cueKey))) {
      return this._applyMotionLibraryTemplate(cueKey, timeSec);
    }
    const mlClade = resolveMotionLibraryClade(this.subject);
    if (mlClade && MOTION_LIBRARY_STRICT_DIGNITY_TIERS.has(mlClade.dignityTier)) {
      const canon = resolveCanonicalTemplateId(cueKey);
      if (mlClade.hardBanSet.has(normalizeToken(cueKey)) || mlClade.hardBanSet.has(canon)) {
        return false;
      }
    }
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
    } else if (cueKey === 'horn_headbutt' || cueKey === 'horn_butt') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.09 * env.wind + 0.03 * env.strike) * H;
      rootDz = (-0.10 * env.wind + 0.30 * env.strike) * L;
      torsoRx = 0.26 * env.wind + 0.22 * env.strike;
      neckPitchExtra = 0.56 * env.wind + 0.28 * env.strike;
      headPitch = 0.58 * env.wind + 0.20 * env.strike;
      jawOpen = 0.0; // STRICTLY closed jaw - never bites!
      earPitch = -0.32 * (env.wind + env.strike);
      legFLx = 0.25 * env.wind - 0.34 * env.strike;
      legFRx = 0.25 * env.wind - 0.34 * env.strike;
      legBLx = -0.22 * env.wind + 0.30 * env.strike;
      legBRx = -0.22 * env.wind + 0.30 * env.strike;
      tailPitch = -0.25 * env.wind;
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
    } else if (cueKey === 'rear_kick' || cueKey === 'rear_double_kick' || cueKey === 'hoof_kick') {
      const env = this._attackEnvelope(t, timing);
      const dbl = cueKey === 'rear_double_kick' || cueKey === 'hoof_kick' ? 1.0 : 0.72;
      rootDy = (-0.05 * env.wind + 0.04 * env.strike) * H;
      rootDz = (-0.12 * env.wind + 0.16 * env.strike) * L;
      rootRx = 0.22 * env.wind + 0.28 * env.strike;
      torsoRx = 0.16 * env.wind + 0.14 * env.strike;
      headPitch = 0.25 * env.wind + 0.14 * env.strike;
      headYaw = -0.28 * env.strike;
      jawOpen = 0.0;
      legFLx = -0.18 * env.wind;
      legFRx = -0.18 * env.wind;
      legBLx = -0.42 * env.wind + 0.96 * env.strike;
      legBLLx = -0.64 * env.wind - 0.12 * env.strike;
      legBRx = (-0.42 * env.wind + 0.96 * env.strike) * dbl;
      legBRLx = (-0.64 * env.wind - 0.12 * env.strike) * dbl;
      tailPitch = 0.45 * env.strike;
      tailWag = 0.35 * env.strike;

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
    } else if (cueKey === 'venom_fang_strike' || cueKey === 'spider_fang_stab') {
      const env = this._attackEnvelope(t, timing);
      arachMode = env.stage === 'windup' ? 'threat' : 'strike';
      rootDy = (0.14 * env.wind - 0.08 * env.strike) * H;
      rootDz = (-0.09 * env.wind + 0.28 * env.strike) * L;
      rootRy = 0.45 * env.wind - 0.52 * env.strike;
      torsoRx = -0.42 * env.wind + 0.48 * env.strike;
      headPitch = -0.24 * env.wind + 0.46 * env.strike;
      jawOpen = 0.48 * env.wind + 0.18 * env.strike;
      armLUx = -0.84 * env.wind + 0.42 * env.strike;
      armRUx = -0.84 * env.wind + 0.42 * env.strike;
      armLUz = 0.44 * env.wind;
      armRUz = -0.44 * env.wind;
      tailPitch = -0.36 * env.wind + 0.26 * env.strike;
    } else if (cueKey === 'throat_sac_croak') {
      const croak = Math.pow(Math.max(0, Math.sin(ph)), 1.6);
      torsoRx = -0.12 * croak;
      torsoSx = 1 + 0.09 * croak;
      torsoSz = 1 + 0.07 * croak;
      headPitch = -0.22 * croak;
      jawOpen = 0.12 * croak;
      sacScale = 1 + 0.62 * croak;
    } else if (cueKey === 'tongue_snap_lunge' || cueKey === 'tongue_snap') {
      // Strictly height-scaled so 0.12m frog NEVER sinks underground!
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.08 * env.wind + 0.14 * env.strike) * H;
      rootDz = (-0.05 * env.wind + 0.16 * env.strike) * L;
      torsoRx = 0.14 * env.wind - 0.22 * env.strike;
      headPitch = -0.16 * env.wind + 0.24 * env.strike;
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
    } else if (cueKey === 'gel_wobble_slam' || cueKey === 'slime_body_slam') {
      const env = this._attackEnvelope(t, timing);
      const squash = env.wind * 0.26 + (env.stage === 'recovery' ? Math.sin(env.u * Math.PI) * 0.22 : 0);
      const stretch = env.strike * 0.30;
      torsoSy = clamp(1 - squash + stretch, 0.72, 1.32);
      const inv = 1 / Math.sqrt(torsoSy);
      torsoSx = inv;
      torsoSz = inv;
      rootDy = Math.max(0, 0.26 * env.strike - 0.08 * env.wind) * H; // NEVER sinks underground!
      rootDz = (-0.06 * env.wind + 0.24 * env.strike) * L;
      torsoRx = -0.34 * env.wind + 0.52 * env.strike;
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
    } else if (cueKey === 'tail_whip_sweep' || cueKey === 'tail_whip') {
      const env = this._attackEnvelope(t, timing);
      rootDz = 0.14 * L * env.strike;
      rootRy = -0.54 * env.wind + 0.72 * env.strike;
      torsoRy = -0.34 * env.wind + 0.44 * env.strike;
      headYaw = 0.45 * env.wind - 0.36 * env.strike;
      tailWag = -0.86 * env.wind + 1.12 * env.strike;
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
    } else if (cueKey === 'colossal_overhead_smash' || cueKey === 'club_overhead') {
      // Heavy windup overhead smash (matches CreatureActions club_overhead)
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.06 * env.wind - 0.11 * env.strike) * H;
      rootDz = (-0.06 * env.wind + 0.20 * env.strike) * L;
      torsoRx = -0.34 * env.wind + 0.54 * env.strike;
      headPitch = -0.30 * env.wind + 0.30 * env.strike;
      jawOpen = cueKey === 'club_overhead' ? 0.0 : 0.48 * env.wind + 0.28 * env.strike;
      armLUx = -1.92 * env.wind + 0.92 * env.strike;
      armRUx = -1.92 * env.wind + 0.92 * env.strike;
      armLUz = 0.22 * env.wind;
      armRUz = -0.22 * env.wind;
      armLLx = -0.52 * env.wind - 0.18 * env.strike;
      armRLx = -0.52 * env.wind - 0.18 * env.strike;
      legLUx = -0.24 * env.strike;
      legRUx = -0.20 * env.strike;
      legLLx = 0.42 * env.strike * bipedKneeSign;
      legRLx = 0.34 * env.strike * bipedKneeSign;
    } else if (cueKey === 'shield_bash') {
      // Heavy bracing off-hand forward bash (matches CreatureActions shield_bash)
      const env = this._attackEnvelope(t, timing);
      rootDy = (-0.06 * env.wind) * H;
      rootDz = (-0.05 * env.wind + 0.24 * env.strike) * L;
      rootRy = -0.44 * env.wind + 0.54 * env.strike;
      rootRz = -0.18 * env.strike;
      torsoRy = -0.30 * env.wind + 0.40 * env.strike;
      headPitch = 0.22 * env.wind + 0.14 * env.strike;
      headYaw = 0.24 * env.wind - 0.28 * env.strike;
      jawOpen = 0.0;
      armLUx = -0.72 * env.wind - 0.48 * env.strike;
      armLUz = 0.26 * env.wind - 0.16 * env.strike;
      armLLx = -0.55 * (env.wind + env.strike);
      armRUx = 0.25 * env.wind - 0.35 * env.strike;
      armRLx = -0.48 * (env.wind + env.strike);
      legLUx = -0.32 * env.strike;
      legRUx = 0.24 * env.strike;
      legLLx = 0.36 * env.strike * bipedKneeSign;
      legRLx = 0.22 * env.wind * bipedKneeSign;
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

    // --- 10B. Dragon / Construct / Plant / Aquatic / Ungulate Species-Authentic Cues ---
    } else if (cueKey === 'wing_mantle') {
      const swell = 0.5 + 0.5 * s;
      torsoRx = -0.22 - 0.06 * swell;
      headPitch = -0.24 + 0.08 * c;
      headYaw = 0.18 * s;
      jawOpen = 0.18 * swell;
      tailPitch = 0.28;
      tailWag = 0.22 * c;
      wingLPose.shoulderRz = -0.92 - 0.18 * swell;
      wingRPose.shoulderRz = 0.92 + 0.18 * swell;
      wingLPose.innerRz = -0.32 * swell;
      wingRPose.innerRz = 0.32 * swell;
      wingLPose.wristRz = 0.24;
      wingRPose.wristRz = -0.24;
    } else if (cueKey === 'smoke_exhale') {
      const inhale = Math.max(0, s);
      const exhale = Math.max(0, -s);
      torsoRx = -0.10 * inhale + 0.08 * exhale;
      torsoSx = 1 + 0.06 * inhale;
      torsoSz = 1 + 0.05 * inhale;
      headPitch = -0.16 * inhale + 0.14 * exhale;
      jawOpen = 0.16 * exhale;
      tailWag = 0.10 * c;
    } else if (cueKey === 'neck_coil_intimidate') {
      torsoRx = -0.16;
      torsoRy = 0.18 * s;
      neckPitchExtra = -0.34 + 0.12 * c;
      neckYawExtra = 0.36 * s;
      headPitch = 0.28;
      headYaw = -0.22 * s;
      jawOpen = 0.26 + 0.12 * Math.abs(s);
      tailWag = -0.32 * s;
    } else if (cueKey === 'roost_fold') {
      rootDy = -0.14 * H + 0.008 * H * s;
      torsoRx = 0.10;
      headPitch = 0.24 + 0.04 * s;
      headYaw = 0.14;
      tailCurl = 0.45;
      wingLPose.shoulderRz = 0.22;
      wingRPose.shoulderRz = -0.22;
      wingLPose.wristRz = -0.45;
      wingRPose.wristRz = 0.45;
    } else if (cueKey === 'tail_lash') {
      const env = this._attackEnvelope(t, timing);
      rootRy = 0.44 * env.wind - 0.58 * env.strike;
      torsoRy = 0.36 * env.wind - 0.54 * env.strike;
      headYaw = -0.32 * env.wind + 0.42 * env.strike;
      tailWag = 0.92 * env.wind - 1.32 * env.strike;
      tailPitch = 0.18 * env.strike;
      wingLPose.shoulderRz = -0.48 * env.strike;
      wingRPose.shoulderRz = 0.48 * env.strike;
    } else if (cueKey === 'draconic_breath_charge') {
      const env = this._attackEnvelope(t, timing);
      torsoRx = -0.32 * env.wind + 0.26 * env.strike;
      torsoSx = 1 + 0.08 * env.wind;
      headPitch = -0.42 * env.wind + 0.18 * env.strike;
      jawOpen = 0.34 * env.wind + 0.72 * env.strike;
      wingLPose.shoulderRz = -0.82 * env.wind - 0.35 * env.strike;
      wingRPose.shoulderRz = 0.82 * env.wind + 0.35 * env.strike;
    } else if (cueKey === 'core_hum_idle') {
      const pulse = Math.sin(ph * 1.5);
      torsoSx = 1 + 0.03 * pulse;
      torsoSz = 1 + 0.03 * pulse;
      coreDy = 0.03 * H * pulse;
      coreRy = ph * 0.4;
      headPitch = 0.03 * pulse;
    } else if (cueKey === 'hydraulic_brace') {
      rootDy = -0.06 * H;
      torsoRx = 0.10;
      armLUx = -0.78;
      armRUx = -0.62;
      armLUz = 0.26;
      armRUz = -0.26;
      armLLx = -1.05;
      armRLx = -0.92;
    } else if (cueKey === 'gear_vent_steam') {
      const vent = Math.pow(Math.max(0, Math.sin(ph * 1.8)), 3);
      torsoRx = -0.10 * vent;
      torsoSx = 1 + 0.05 * vent;
      headPitch = -0.14 * vent;
      armLUz = 0.22 * vent;
      armRUz = -0.22 * vent;
    } else if (cueKey === 'seismic_slam') {
      const env = this._attackEnvelope(t, timing);
      rootDy = (0.04 * env.wind - 0.14 * env.strike) * H;
      torsoRx = -0.26 * env.wind + 0.48 * env.strike;
      armLUx = -2.05 * env.wind + 0.84 * env.strike;
      armRUx = -2.05 * env.wind + 0.84 * env.strike;
      armLLx = -0.52 * env.wind - 0.24 * env.strike;
      armRLx = -0.52 * env.wind - 0.24 * env.strike;
      legLUx = -0.24 * env.strike;
      legRUx = -0.24 * env.strike;
      legLLx = 0.42 * env.strike * bipedKneeSign;
      legRLx = 0.42 * env.strike * bipedKneeSign;
    } else if (cueKey === 'root_anchor_sway') {
      torsoRz = 0.10 * s;
      torsoRy = 0.08 * c;
      headRoll = 0.14 * Math.sin(ph - 0.5);
      armLUz = 0.18 + 0.08 * s;
      armRUz = -0.18 + 0.08 * s;
    } else if (cueKey === 'canopy_rustle') {
      const rustle = Math.sin(ph * 3.8);
      torsoRz = 0.08 * rustle;
      headRoll = 0.18 * rustle;
      headYaw = 0.14 * c;
      armLUx = -0.45 + 0.14 * rustle;
      armRUx = -0.45 - 0.14 * rustle;
    } else if (cueKey === 'spore_shriek_pulse') {
      const shriek = Math.pow(Math.max(0, Math.sin(ph * 1.6)), 2);
      torsoRx = -0.22 * shriek;
      torsoSx = 1 + 0.07 * shriek;
      headPitch = -0.34 * shriek;
      jawOpen = 0.68 * shriek;
      armLUx = -1.15 * shriek;
      armRUx = -1.15 * shriek;
      armLUz = 0.42 * shriek;
      armRUz = -0.42 * shriek;
    } else if (cueKey === 'root_tendril_slam') {
      const env = this._attackEnvelope(t, timing);
      torsoRx = -0.22 * env.wind + 0.44 * env.strike;
      torsoRy = -0.26 * env.wind + 0.34 * env.strike;
      armLUx = -1.65 * env.wind + 0.72 * env.strike;
      armRUx = -1.45 * env.wind + 0.64 * env.strike;
      armLLx = -0.42 * env.wind - 0.18 * env.strike;
      armRLx = -0.42 * env.wind - 0.18 * env.strike;
    } else if (cueKey === 'fin_hover_idle') {
      rootDy = 0.03 * H * s;
      torsoRz = 0.06 * c;
      tailWag = 0.24 * s;
      armLUz = 0.22 * s;
      armRUz = -0.22 * s;
    } else if (cueKey === 'tail_burst_dart') {
      rootDz = 0.10 * L * Math.max(0, s);
      torsoRy = 0.18 * s2;
      tailWag = 0.88 * s2;
    } else if (cueKey === 'breach_roll') {
      const arc = Math.max(0, s);
      rootDy = 0.16 * H * arc;
      rootRx = -0.36 * Math.cos(ph);
      rootRz = 0.48 * arc;
      tailWag = 0.55 * c;
    } else if (cueKey === 'jaw_snap_lunge') {
      const env = this._attackEnvelope(t, timing);
      rootDz = (-0.05 * env.wind + 0.16 * env.strike) * L;
      headPitch = -0.18 * env.wind + 0.22 * env.strike;
      jawOpen = 0.68 * env.wind + 0.12 * env.strike;
      tailWag = 0.72 * env.strike;
    } else if (cueKey === 'grazing_alert') {
      const alertPhase = s > 0.25 ? 1 : 0;
      torsoRx = alertPhase ? -0.12 : 0.32;
      headPitch = alertPhase ? -0.24 : 0.56 + 0.08 * s2;
      headYaw = alertPhase ? 0.28 * c : 0.06 * s;
      earPitch = alertPhase ? 0.42 : -0.12;
      jawOpen = alertPhase ? 0 : 0.14 * Math.abs(s2);
    } else if (cueKey === 'stotting_flee') {
      const arc = Math.max(0, s);
      rootDy = 0.22 * H * arc;
      rootDz = 0.10 * L * arc;
      torsoRx = -0.24 * arc + 0.16 * (1 - arc);
      legFLx = -0.45 * arc + 0.25 * (1 - arc);
      legFRx = -0.45 * arc + 0.25 * (1 - arc);
      legBLx = 0.52 * arc - 0.25 * (1 - arc);
      legBRx = 0.52 * arc - 0.25 * (1 - arc);
      tailPitch = 0.62;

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
    this.v2BypassActive = false;
    this.rootGroup = null;
    this.crossfader = null;
    this.subject = null;
  }
}

const OPTION_B_SIDES = new Set(['L', 'R', 'C']);
const OPTION_B_MAX_SOCKETS = 8;
const OPTION_B_HEX_RE = /^#[0-9a-f]{6}$/i;
const OPTION_B_PUPIL_SHAPES = new Set(Object.values(PUPIL_SHAPES));
const OPTION_B_AXIS_ROTATION = Object.freeze({
  z: Object.freeze([0, 0, 0]),
  '-z': Object.freeze([0, Math.PI, 0]),
  x: Object.freeze([0, Math.PI / 2, 0]),
  '-x': Object.freeze([0, -Math.PI / 2, 0]),
  y: Object.freeze([-Math.PI / 2, 0, 0]),
  '-y': Object.freeze([Math.PI / 2, 0, 0]),
});
const OPTION_B_AXIS_DIR = Object.freeze({
  z: Object.freeze([0, 0, 1]),
  '-z': Object.freeze([0, 0, -1]),
  x: Object.freeze([1, 0, 0]),
  '-x': Object.freeze([-1, 0, 0]),
  y: Object.freeze([0, 1, 0]),
  '-y': Object.freeze([0, -1, 0]),
});

function axisFromNormal(nx, ny, nz) {
  const ax = Math.abs(nx);
  const ay = Math.abs(ny);
  const az = Math.abs(nz);
  if (ax >= ay && ax >= az) return nx < 0 ? '-x' : 'x';
  if (ay >= ax && ay >= az) return ny < 0 ? '-y' : 'y';
  return nz < 0 ? '-z' : 'z';
}

function resolveOwningBoneForCornea(mesh) {
  let cur = mesh?.parent || null;
  while (cur) {
    if (typeof cur.name === 'string' && cur.name.length > 0) return cur;
    cur = cur.parent || null;
  }
  return mesh?.parent || null;
}

function getMeshToBoneMatrix(mesh, bone) {
  const m = new THREE.Matrix4();
  const chain = [];
  let cur = mesh;
  while (cur && cur !== bone) {
    chain.push(cur);
    cur = cur.parent;
  }
  for (let i = chain.length - 1; i >= 0; i -= 1) {
    if (typeof chain[i].updateMatrix === 'function') chain[i].updateMatrix();
    if (chain[i].matrix) m.multiply(chain[i].matrix);
  }
  return m;
}

/**
 * Extract per-eye connected clusters (local bbox, center, area-weighted outward normal,
 * dominant orthogonal axis) from explicit baked `eye_cornea` mesh nodes in each owning bone's
 * local frame.
 */
export function extractBakedCorneaClusters(explicitNodes, runtimeVs = null) {
  if (!Array.isArray(explicitNodes) || explicitNodes.length === 0) return [];
  const step = Number.isFinite(runtimeVs) && runtimeVs > 0 ? runtimeVs : 0.01;
  const invStep = 1 / step;
  const clusters = [];
  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const triCross = new THREE.Vector3();
  const triN = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  for (let nIdx = 0; nIdx < explicitNodes.length; nIdx += 1) {
    const node = explicitNodes[nIdx];
    const geo = node?.geometry;
    const pos = geo?.getAttribute?.('position');
    if (!pos || pos.count < 3) continue;
    const nrm = geo.getAttribute?.('normal') || null;
    const idx = geo.index || null;
    const triCount = idx ? Math.floor(idx.count / 3) : Math.floor(pos.count / 3);
    if (triCount <= 0) continue;

    const bone = resolveOwningBoneForCornea(node);
    const boneName = bone?.name || '';
    const mat = getMeshToBoneMatrix(node, bone);
    const isIdentity =
      Math.abs(mat.elements[0] - 1) < 1e-6 &&
      Math.abs(mat.elements[5] - 1) < 1e-6 &&
      Math.abs(mat.elements[10] - 1) < 1e-6 &&
      Math.abs(mat.elements[12]) < 1e-6 &&
      Math.abs(mat.elements[13]) < 1e-6 &&
      Math.abs(mat.elements[14]) < 1e-6;
    if (!isIdentity) normalMat.getNormalMatrix(mat);

    const cellMap = new Map();
    const cellCoords = new Map();

    for (let t = 0; t < triCount; t += 1) {
      const i0 = idx ? idx.getX(t * 3) : t * 3;
      const i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
      const i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
      v0.fromBufferAttribute(pos, i0);
      v1.fromBufferAttribute(pos, i1);
      v2.fromBufferAttribute(pos, i2);
      if (!isIdentity) {
        v0.applyMatrix4(mat);
        v1.applyMatrix4(mat);
        v2.applyMatrix4(mat);
      }
      if (
        !Number.isFinite(v0.x) || !Number.isFinite(v0.y) || !Number.isFinite(v0.z) ||
        !Number.isFinite(v1.x) || !Number.isFinite(v1.y) || !Number.isFinite(v1.z) ||
        !Number.isFinite(v2.x) || !Number.isFinite(v2.y) || !Number.isFinite(v2.z)
      ) {
        continue;
      }

      e1.subVectors(v1, v0);
      e2.subVectors(v2, v0);
      triCross.crossVectors(e1, e2);
      const area = triCross.length() * 0.5;
      if (!(area > 1e-12)) continue;

      if (nrm) {
        triN.set(
          nrm.getX(i0) + nrm.getX(i1) + nrm.getX(i2),
          nrm.getY(i0) + nrm.getY(i1) + nrm.getY(i2),
          nrm.getZ(i0) + nrm.getZ(i1) + nrm.getZ(i2)
        );
        if (!isIdentity) triN.applyMatrix3(normalMat);
        if (triN.lengthSq() > 1e-12) triN.normalize();
        else triN.copy(triCross).normalize();
      } else {
        triN.copy(triCross).normalize();
      }

      const cx = (v0.x + v1.x + v2.x) / 3;
      const cy = (v0.y + v1.y + v2.y) / 3;
      const cz = (v0.z + v1.z + v2.z) / 3;
      const ix = Math.round(cx * invStep);
      const iy = Math.round(cy * invStep);
      const iz = Math.round(cz * invStep);
      const key = `${ix},${iy},${iz}`;
      let cell = cellMap.get(key);
      if (!cell) {
        cell = {
          minX: Infinity, minY: Infinity, minZ: Infinity,
          maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
          ax: 0, ay: 0, az: 0,
          triCount: 0,
        };
        cellMap.set(key, cell);
        cellCoords.set(key, [ix, iy, iz]);
      }
      const verts = [v0, v1, v2];
      for (let k = 0; k < 3; k += 1) {
        const vv = verts[k];
        if (vv.x < cell.minX) cell.minX = vv.x;
        if (vv.x > cell.maxX) cell.maxX = vv.x;
        if (vv.y < cell.minY) cell.minY = vv.y;
        if (vv.y > cell.maxY) cell.maxY = vv.y;
        if (vv.z < cell.minZ) cell.minZ = vv.z;
        if (vv.z > cell.maxZ) cell.maxZ = vv.z;
      }
      cell.ax += triN.x * area;
      cell.ay += triN.y * area;
      cell.az += triN.z * area;
      cell.triCount += 1;
    }

    const visited = new Set();
    for (const startKey of cellMap.keys()) {
      if (visited.has(startKey)) continue;
      const queue = [startKey];
      visited.add(startKey);
      let minX = Infinity, minY = Infinity, minZ = Infinity;
      let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
      let ax = 0, ay = 0, az = 0;
      let triTotal = 0;

      for (let q = 0; q < queue.length; q += 1) {
        const curKey = queue[q];
        const cell = cellMap.get(curKey);
        if (cell.minX < minX) minX = cell.minX;
        if (cell.maxX > maxX) maxX = cell.maxX;
        if (cell.minY < minY) minY = cell.minY;
        if (cell.maxY > maxY) maxY = cell.maxY;
        if (cell.minZ < minZ) minZ = cell.minZ;
        if (cell.maxZ > maxZ) maxZ = cell.maxZ;
        ax += cell.ax;
        ay += cell.ay;
        az += cell.az;
        triTotal += cell.triCount;

        const [cx0, cy0, cz0] = cellCoords.get(curKey);
        for (let dx = -1; dx <= 1; dx += 1) {
          for (let dy = -1; dy <= 1; dy += 1) {
            for (let dz = -1; dz <= 1; dz += 1) {
              if (dx === 0 && dy === 0 && dz === 0) continue;
              const nKey = `${cx0 + dx},${cy0 + dy},${cz0 + dz}`;
              if (!visited.has(nKey) && cellMap.has(nKey)) {
                visited.add(nKey);
                queue.push(nKey);
              }
            }
          }
        }
      }

      if (triTotal <= 0) continue;
      const len = Math.hypot(ax, ay, az) || 1;
      const ux = ax / len;
      const uy = ay / len;
      const uz = az / len;
      const center = [(minX + maxX) * 0.5, (minY + maxY) * 0.5, (minZ + maxZ) * 0.5];
      const side = center[0] < -step * 0.25 ? 'L' : center[0] > step * 0.25 ? 'R' : 'C';
      clusters.push({
        node,
        boneName,
        side,
        min: [minX, minY, minZ],
        max: [maxX, maxY, maxZ],
        center,
        areaNormal: [ax, ay, az],
        unitNormal: [ux, uy, uz],
        dominantAxis: axisFromNormal(ux, uy, uz),
        triCount: triTotal,
      });
    }
  }
  return clusters;
}

/**
 * Reconcile validated Option B `eyeSockets[]` against extracted baked `eye_cornea` clusters
 * at runtime `voxelSize`, snapping stale voxelSize, drifting centers, mismatched facing axes,
 * and oversized eyelid-spanning bounds tightly to the actual baked cornea opening.
 */
export function reconcileEyeSocketsWithBakedCornea(sockets, clusters, runtimeVs = null) {
  if (!Array.isArray(sockets) || sockets.length === 0 || !Array.isArray(clusters) || clusters.length === 0) {
    return {
      sockets: Array.isArray(sockets) ? [...sockets] : [],
      matchedPairs: [],
      fullyCoveredNodes: new Set(),
      reconciledCount: 0,
      adjustments: [],
    };
  }

  const usedClusterIdx = new Set();
  const matchedPairs = [];
  const resolvedSockets = [];
  const adjustments = [];
  let reconciledCount = 0;

  for (let i = 0; i < sockets.length; i += 1) {
    const s = sockets[i];
    let bestIdx = -1;
    let bestScore = Infinity;

    for (let cIdx = 0; cIdx < clusters.length; cIdx += 1) {
      if (usedClusterIdx.has(cIdx)) continue;
      const c = clusters[cIdx];
      if (c.boneName && s.bone && c.boneName !== s.bone) continue;
      const dist = Math.hypot(
        s.center[0] - c.center[0],
        s.center[1] - c.center[1],
        s.center[2] - c.center[2]
      );
      const sameSide = c.side === s.side || s.side === 'C' || c.side === 'C';
      // Prefer exact L/R side match even when stale voxelSize shifted socket center by 10cm.
      const score = sameSide ? dist : dist + 100;
      if (score < bestScore) {
        bestScore = score;
        bestIdx = cIdx;
      }
    }

    if (bestIdx < 0) {
      resolvedSockets.push(s);
      continue;
    }

    usedClusterIdx.add(bestIdx);
    const c = clusters[bestIdx];
    const vs = Number.isFinite(runtimeVs) && runtimeVs > 0 ? runtimeVs : s.voxelSize;
    const sockDir = OPTION_B_AXIS_DIR[s.axis] || [0, 0, 1];
    const align =
      sockDir[0] * c.unitNormal[0] +
      sockDir[1] * c.unitNormal[1] +
      sockDir[2] * c.unitNormal[2];
    const resolvedAxis = align < 0.35 ? c.dominantAxis : s.axis;
    const axIdx = resolvedAxis.endsWith('x') ? 0 : resolvedAxis.endsWith('y') ? 1 : 2;
    const axSign = resolvedAxis.startsWith('-') ? -1 : 1;

    const volMin = [c.min[0], c.min[1], c.min[2]];
    const volMax = [c.max[0], c.max[1], c.max[2]];
    // Flat single-face baked corneas (e.g. lateral 2x2 eyes where inner faces are culled)
    // have zero thickness along the facing axis; extend 1 voxel inward from the exposed front face.
    if (volMax[axIdx] - volMin[axIdx] < vs * 0.5) {
      if (axSign > 0) volMin[axIdx] = volMax[axIdx] - vs;
      else volMax[axIdx] = volMin[axIdx] + vs;
    }
    for (let k = 0; k < 3; k += 1) {
      if (k === axIdx) continue;
      if (volMax[k] - volMin[k] < vs * 0.5) {
        const mid = (volMin[k] + volMax[k]) * 0.5;
        volMin[k] = mid - vs * 0.5;
        volMax[k] = mid + vs * 0.5;
      }
    }
    const volCenter = [
      (volMin[0] + volMax[0]) * 0.5,
      (volMin[1] + volMax[1]) * 0.5,
      (volMin[2] + volMax[2]) * 0.5,
    ];

    const sockSpan = [
      s.bounds.max[0] - s.bounds.min[0],
      s.bounds.max[1] - s.bounds.min[1],
      s.bounds.max[2] - s.bounds.min[2],
    ];
    const volSpan = [
      volMax[0] - volMin[0],
      volMax[1] - volMin[1],
      volMax[2] - volMin[2],
    ];

    const vsMismatch = Math.abs(s.voxelSize - vs) > 1e-5;
    const facingMismatch = resolvedAxis !== s.axis;
    const centerDrift = Math.hypot(
      s.center[0] - volCenter[0],
      s.center[1] - volCenter[1],
      s.center[2] - volCenter[2]
    );
    const oversized =
      sockSpan[0] > volSpan[0] + vs * 0.51 ||
      sockSpan[1] > volSpan[1] + vs * 0.51 ||
      sockSpan[2] > volSpan[2] + vs * 0.51;
    const undersized =
      sockSpan[0] < volSpan[0] - vs * 0.51 ||
      sockSpan[1] < volSpan[1] - vs * 0.51 ||
      sockSpan[2] < volSpan[2] - vs * 0.51;
    const sockFront = axSign > 0
      ? s.center[axIdx] + sockSpan[axIdx] * 0.5
      : s.center[axIdx] - sockSpan[axIdx] * 0.5;
    const volFront = axSign > 0 ? volMax[axIdx] : volMin[axIdx];
    const frontDrift = Math.abs(sockFront - volFront);

    const needsReconcile =
      vsMismatch ||
      facingMismatch ||
      centerDrift > vs * 0.5 ||
      oversized ||
      undersized ||
      frontDrift > vs * 0.25;

    let finalSocket = s;
    if (needsReconcile) {
      reconciledCount += 1;
      finalSocket = Object.freeze({
        ...s,
        center: Object.freeze(volCenter),
        bounds: Object.freeze({
          min: Object.freeze(volMin),
          max: Object.freeze(volMax),
        }),
        axis: resolvedAxis,
        voxelSize: vs,
        reconciledFromBaked: true,
      });
      adjustments.push({
        side: s.side,
        bone: s.bone,
        vsMismatch,
        facingMismatch,
        centerDriftVoxels: +(centerDrift / vs).toFixed(3),
        oversized,
        undersized,
        frontDriftVoxels: +(frontDrift / vs).toFixed(3),
        origAxis: s.axis,
        resolvedAxis,
        origVs: s.voxelSize,
        resolvedVs: vs,
      });
    }

    resolvedSockets.push(finalSocket);
    matchedPairs.push({ socketIndex: i, socket: finalSocket, cluster: c });
  }

  const totalByNode = new Map();
  const matchedByNode = new Map();
  for (let i = 0; i < clusters.length; i += 1) {
    const node = clusters[i].node;
    totalByNode.set(node, (totalByNode.get(node) || 0) + 1);
  }
  for (let i = 0; i < matchedPairs.length; i += 1) {
    const node = matchedPairs[i].cluster.node;
    matchedByNode.set(node, (matchedByNode.get(node) || 0) + 1);
  }
  const fullyCoveredNodes = new Set();
  for (const [node, total] of totalByNode.entries()) {
    if ((matchedByNode.get(node) || 0) >= total && total > 0) {
      fullyCoveredNodes.add(node);
    }
  }

  return {
    sockets: resolvedSockets,
    matchedPairs,
    fullyCoveredNodes,
    reconciledCount,
    adjustments,
  };
}

// Socket colors arrive as numeric 0xRRGGBB or '#rrggbb' strings; both normalize to '#rrggbb'.
function readOptionBHex(v) {
  if (Number.isInteger(v) && v >= 0 && v <= 0xffffff) return `#${v.toString(16).padStart(6, '0')}`;
  return typeof v === 'string' && OPTION_B_HEX_RE.test(v) ? v.toLowerCase() : null;
}

function readOptionBVec3(v) {
  return Array.isArray(v) && v.length === 3 && v.every(Number.isFinite) ? Object.freeze([v[0], v[1], v[2]]) : null;
}

// Option B facings must be orthogonal grid axes; oblique facings are rejected, not rounded.
function snapOptionBFacing(facing) {
  const len = Math.hypot(facing[0], facing[1], facing[2]);
  if (!(len > 1e-9)) return null;
  for (let i = 0; i < 3; i += 1) {
    if (Math.abs(facing[i]) >= 0.999 * len) {
      return (facing[i] < 0 ? '-' : '') + 'xyz'[i];
    }
  }
  return null;
}

/**
 * Read and validate Option B `eyeSockets[]` pure-data sidecars (Skill 11 eye standard).
 * Coordinates are meters in the local frame of `bone`. Invalid sockets are dropped.
 * @returns {ReadonlyArray<object>}
 */
export function readOptionBEyeSockets(subject = {}) {
  const raw = subject?.handle?.eyeSockets ?? subject?.entry?.eyeSockets ?? subject?.eyeSockets;
  if (!Array.isArray(raw) || raw.length === 0) return Object.freeze([]);
  const out = [];
  for (const s of raw) {
    if (out.length >= OPTION_B_MAX_SOCKETS) break;
    if (!s || typeof s !== 'object') continue;
    const center = readOptionBVec3(s.center);
    const min = readOptionBVec3(s.bounds?.min);
    const max = readOptionBVec3(s.bounds?.max);
    const facing = readOptionBVec3(s.facing);
    const axis = facing ? snapOptionBFacing(facing) : null;
    if (!center || !min || !max || !axis) continue;
    if (!OPTION_B_SIDES.has(s.side) || typeof s.bone !== 'string' || s.bone.length === 0) continue;
    if (!(Number.isFinite(s.voxelSize) && s.voxelSize > 0)) continue;
    if (!(max[0] > min[0] && max[1] > min[1] && max[2] > min[2])) continue;
    out.push(
      Object.freeze({
        side: s.side,
        bone: s.bone,
        center,
        bounds: Object.freeze({ min, max }),
        axis,
        voxelSize: s.voxelSize,
        pupilShape: OPTION_B_PUPIL_SHAPES.has(s.pupilShape) ? s.pupilShape : null,
        irisHex: readOptionBHex(s.irisHex),
        eyelidHex: readOptionBHex(s.eyelidHex),
        nocturnal: s.nocturnal === true,
      })
    );
  }
  return Object.freeze(out);
}

// Strictly bounded integer micro-voxel pupil aperture [cols, rows] (ALWAYS <= 60% of eye face span;
// eliminates the old 100%-spanning pure-black line bar across VerticalSlit and HorizontalRect eyes).
export function computeBoundedPupilMicro(shape, dilation, microCols, microRows) {
  const d = clamp(Number.isFinite(dilation) ? dilation : 0.5, 0, 1);
  const maxC = Math.max(1, Math.floor(microCols * 0.6));
  const maxR = Math.max(1, Math.floor(microRows * 0.6));
  if (shape === PUPIL_SHAPES.VERTICAL_SLIT) {
    const pc = clamp(Math.round(1 + d * d * (maxC - 1)), 1, maxC);
    const pr = clamp(Math.round(Math.max(1, maxR * (0.72 + 0.28 * d))), 1, maxR);
    return [pc, pr];
  }
  if (shape === PUPIL_SHAPES.HORIZONTAL_RECT) {
    const pc = clamp(Math.round(Math.max(1, maxC * (0.72 + 0.28 * d))), 1, maxC);
    const pr = clamp(Math.round(1 + d * d * (maxR - 1)), 1, maxR);
    return [pc, pr];
  }
  const side = Math.min(maxC, maxR);
  const sq = clamp(Math.round(1 + d * (side - 1)), 1, side);
  return [sq, sq];
}

// Grid-aligned center offset for an integer span inside a grid of `total` cells of size `cell`.
function optionBGridCenter(total, count, cell) {
  const lead = Math.floor((total - count) / 2);
  return -(total * cell) / 2 + (lead + count / 2) * cell;
}

// Pick luminous nocturnal iris rim hue: emerald if iris is green-dominant, otherwise rich nocturnal amber-gold.
function resolveNocturnalRimHex(irisColor) {
  if (irisColor && irisColor.g > irisColor.r * 1.15 && irisColor.g > irisColor.b * 1.05) {
    return '#48ee8c';
  }
  return '#fac848';
}

/**
 * Living procedural creature eye controller (Approved Option 2 Near LOD0 + Option 1 Far LOD1):
 * - Mounts ONLY when the asset provides validated `eyeSockets[]` sidecars or explicit
 *   `eye_cornea` voxel buffers (`material.name` / `userData.materialKey`); otherwise it
 *   stays unmounted and adds 0 meshes
 * - Distance-adaptive LOD switching (ZERO Option 3):
 *   - Near (LOD0, distance < 4.5m): Option 2 (Rev C3 crisp stylized RPG voxel eye) flush
 *     recessed inside the 1v orbital socket along exact `socket.facing` (`±X` side-eyed,
 *     `+Z` front-eyed) with clean upper-down flush `eyelid_skin` shutter + dark lash crease,
 *     vivid luminous nocturnal amber-gold/emerald iris rim + bright catchlight in Night mode
 *   - Far (LOD1, distance >= 4.5m): Option 1 (Refined luminous micro-iris + strictly bounded
 *     dark pupil <= 60% height/width) for crisp readability from afar
 * - Supports `Compound` arthropod faceted ommatidia sockets (zero silent `null` drops)
 * - NEVER synthesizes `SphereGeometry` / `CircleGeometry` eyeballs or protruding slabs
 * - Strict idempotent GPU disposal of every geometry and material it created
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
    this.eyeSockets = readOptionBEyeSockets(subject);
    this.nocturnal = isNocturnalCreature(subject) || this.eyeSockets.some((s) => s.nocturnal);

    this.mounted = false;
    this.optionB = false;
    this.eyeScheme = 'option2_near_option1_far';
    this.explicitNodes = [];
    this._hiddenExplicitNodes = [];
    this.reconciledSockets = [];
    this.reconciliationReport = null;
    this.mountedRoots = [];
    this.eyeAssemblies = [];
    this._geos = [];
    this._mats = [];

    this._clock = 0;
    this._ambientOverride = 'auto';
    this._hostileOverride = false;
    this._lodOverride = 'auto';
    this._activeLod = 0;
    this._lastDistanceM = 1.8;
    this._lightPresetId = 'daylight_workshop';
    this._tmpWorldPos = new THREE.Vector3();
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
    if (hasWordToken(this.familyToken, this._familyWords, EYELESS_TOKENS) && this.archetype === 'slime_elemental') {
      return;
    }

    const foundExplicit = [];
    this.rootGroup.traverse((node) => {
      if (node.userData && node.userData.isTurn24EyeNode) return;
      if (!node.isMesh) return;
      const matName = String(node.material?.name || '').toLowerCase();
      const matKey = String(node.userData?.materialKey || '').toLowerCase();
      if (matName === 'eye_cornea' || matKey === 'eye_cornea') {
        foundExplicit.push(node);
      }
    });
    for (let i = 0; i < foundExplicit.length; i += 1) {
      const mat = foundExplicit[i].material;
      if (mat && Number.isFinite(mat.roughness) && mat.roughness > 0.08) mat.roughness = 0.06;
    }
    this.explicitNodes = foundExplicit;

    const runtimeVs =
      this.subject?.handle?.stats?.voxelSizeMeters ??
      this.subject?.voxelSizeMeters ??
      this.subject?.entry?.voxelSizeMeters ??
      null;

    let socketsToMount = this.eyeSockets;
    let coveredExplicitNodes = null;
    if (foundExplicit.length > 0 && this.eyeSockets.length > 0) {
      const clusters = extractBakedCorneaClusters(foundExplicit, runtimeVs);
      const reconciled = reconcileEyeSocketsWithBakedCornea(this.eyeSockets, clusters, runtimeVs);
      socketsToMount = reconciled.sockets;
      coveredExplicitNodes = reconciled.fullyCoveredNodes;
      this.reconciledSockets = Object.freeze(socketsToMount);
      this.reconciliationReport = Object.freeze({
        bakedClusterCount: clusters.length,
        reconciledCount: reconciled.reconciledCount,
        hiddenExplicitCount: 0,
        adjustments: Object.freeze(reconciled.adjustments),
      });
    } else {
      this.reconciledSockets = Object.freeze([...this.eyeSockets]);
    }

    const mountedByBone = new Map();
    for (let i = 0; i < socketsToMount.length; i += 1) {
      const ok = this._mountOptionBSocket(socketsToMount[i], i);
      if (ok) {
        const bName = socketsToMount[i].bone;
        mountedByBone.set(bName, (mountedByBone.get(bName) || 0) + 1);
      }
    }
    this.optionB = this.eyeAssemblies.length > 0;

    // Suppress baked eye_cornea meshes that were replaced by procedural Option 2 assemblies
    // so creatures NEVER show two pairs of eyes simultaneously.
    if (this.optionB && coveredExplicitNodes && coveredExplicitNodes.size > 0) {
      for (const node of coveredExplicitNodes) {
        const ownerBone = resolveOwningBoneForCornea(node);
        const ownerName = ownerBone?.name || '';
        if (ownerName && !(mountedByBone.get(ownerName) > 0)) continue;
        this._hiddenExplicitNodes.push({ node, prevVisible: node.visible });
        node.visible = false;
      }
      if (this.reconciliationReport) {
        this.reconciliationReport = Object.freeze({
          ...this.reconciliationReport,
          hiddenExplicitCount: this._hiddenExplicitNodes.length,
        });
      }
    }

    if (foundExplicit.length > 0 || this.optionB) {
      this.mounted = true;
      this.update(0, { primitive: 'idle', lightPresetId: this._lightPresetId, paused: false });
    }
  }

  _mountOptionBSocket(socket, index) {
    const bone = this.rootGroup.getObjectByName(socket.bone);
    if (!bone) return false;
    const vs = socket.voxelSize;
    const pv = vs / 2;
    const { min, max } = socket.bounds;
    const dx = max[0] - min[0];
    const dy = max[1] - min[1];
    const dz = max[2] - min[2];
    const ax = socket.axis.replace('-', '');
    const [width, height, depth] = ax === 'x' ? [dz, dy, dx] : ax === 'y' ? [dx, dz, dy] : [dx, dy, dz];
    const cols = Math.max(1, Math.round(width / vs));
    const rows = Math.max(1, Math.round(height / vs));

    if (!this._voxelGeo) {
      this._voxelGeo = new THREE.BoxGeometry(1, 1, 1);
      this._geos.push(this._voxelGeo);
    }

    const irisColor = socket.irisHex ? new THREE.Color(socket.irisHex) : new THREE.Color('#d8a030');
    const nocturnalRimHex = resolveNocturnalRimHex(irisColor);
    const nocturnalRimColor = new THREE.Color(nocturnalRimHex);
    const limbalColor = irisColor.clone().multiplyScalar(0.45);
    const lidBaseHex = socket.eyelidHex ?? '#5a4636';
    const lashColor = new THREE.Color(lidBaseHex).multiplyScalar(0.32);
    const backingColor = new THREE.Color(lidBaseHex).multiplyScalar(0.42);

    const backingMat = new THREE.MeshStandardMaterial({
      name: 'eye_socket_backing',
      color: backingColor,
      roughness: 0.88,
      metalness: 0,
      flatShading: true,
    });
    const lidMat = new THREE.MeshStandardMaterial({
      name: 'eyelid_skin',
      color: lidBaseHex,
      roughness: 0.82,
      metalness: 0,
      flatShading: true,
    });
    const lashMat = new THREE.MeshStandardMaterial({
      name: 'eyelid_lash_crease',
      color: lashColor,
      roughness: 0.88,
      metalness: 0,
      flatShading: true,
    });
    const scleraMat = new THREE.MeshStandardMaterial({
      name: 'eye_sclera_corner',
      color: '#ede6d8',
      roughness: 0.22,
      metalness: 0,
      flatShading: true,
    });
    const irisMat = new THREE.MeshStandardMaterial({
      name: 'eye_iris_base',
      color: irisColor,
      roughness: 0.14,
      metalness: 0.02,
      emissive: irisColor,
      emissiveIntensity: 0,
      flatShading: true,
    });
    const irisRimMat = new THREE.MeshStandardMaterial({
      name: 'eye_nocturnal_iris_rim',
      color: irisColor.clone().lerp(nocturnalRimColor, 0.35),
      roughness: 0.10,
      metalness: 0.02,
      emissive: nocturnalRimColor,
      emissiveIntensity: 0,
      flatShading: true,
    });
    const limbalMat = new THREE.MeshStandardMaterial({
      name: 'eye_limbal_ring',
      color: limbalColor,
      roughness: 0.24,
      metalness: 0.02,
      flatShading: true,
    });
    const pupilMat = new THREE.MeshStandardMaterial({
      name: 'eye_pupil_aperture',
      color: '#120e0c',
      roughness: 0.06,
      metalness: 0.02,
      emissive: '#000000',
      emissiveIntensity: 0,
      flatShading: true,
    });
    const catchMat = new THREE.MeshBasicMaterial({ name: 'eye_catchlight', color: '#fffdf2' });
    const compoundDarkMat = new THREE.MeshStandardMaterial({
      name: 'eye_compound_facet_dark',
      color: irisColor.clone().multiplyScalar(0.55),
      roughness: 0.14,
      metalness: 0.18,
      emissive: irisColor,
      emissiveIntensity: 0.05,
      flatShading: true,
    });
    const compoundBrightMat = new THREE.MeshStandardMaterial({
      name: 'eye_compound_facet_bright',
      color: irisColor.clone().lerp(new THREE.Color('#ffffff'), 0.22),
      roughness: 0.08,
      metalness: 0.24,
      emissive: irisColor,
      emissiveIntensity: 0.12,
      flatShading: true,
    });

    this._mats.push(
      backingMat,
      lidMat,
      lashMat,
      scleraMat,
      irisMat,
      irisRimMat,
      limbalMat,
      pupilMat,
      catchMat,
      compoundDarkMat,
      compoundBrightMat
    );

    const makeVoxel = (mat, name) => {
      const mesh = new THREE.Mesh(this._voxelGeo, mat);
      mesh.name = name;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
      mesh.userData.isTurn24EyeNode = true;
      return mesh;
    };

    const group = new THREE.Group();
    group.name = `Turn24OptionBEye_${socket.side}${index}`;
    group.userData.isTurn24EyeNode = true;
    group.position.set(socket.center[0], socket.center[1], socket.center[2]);
    const rot = OPTION_B_AXIS_ROTATION[socket.axis];
    group.rotation.set(rot[0], rot[1], rot[2]);

    // Solid recessed orbital backing seals the cavity whenever baked eye_cornea is hidden
    const backing = makeVoxel(backingMat, `${group.name}_backing`);
    const backDepth = Math.max(pv * 0.4, depth - pv * 0.48);
    backing.scale.set(cols * vs, rows * vs, backDepth);
    backing.position.set(0, 0, -depth * 0.5 + backDepth * 0.5);

    // Shared flush eyelid shutter + Rev C3 lash crease
    const lid = makeVoxel(lidMat, `${group.name}_eyelid`);
    const lashBar = makeVoxel(lashMat, `${group.name}_lash_bar`);
    // Shared bounded pupil & primary specular catchlight (kept directly referenced for API compatibility)
    const pupil = makeVoxel(pupilMat, `${group.name}_pupil`);
    const catchlight = makeVoxel(catchMat, `${group.name}_catchlight`);

    // LOD0 Near subtree: Option 2 (Rev C3 crisp stylized RPG voxel eye + luminous nocturnal iris rim)
    const nearGroup = new THREE.Group();
    nearGroup.name = `${group.name}_lod0_option2_near`;
    nearGroup.userData.isTurn24EyeNode = true;
    const scleraOuter = makeVoxel(scleraMat, `${group.name}_sclera_outer`);
    const irisBase = makeVoxel(irisMat, `${group.name}_iris_base`);
    const irisRim = makeVoxel(irisRimMat, `${group.name}_iris_rim`);
    nearGroup.add(irisBase, scleraOuter, irisRim);

    // LOD1 Far subtree: Option 1 (Refined luminous micro-iris + outer limbal ring + bounded pupil)
    const farGroup = new THREE.Group();
    farGroup.name = `${group.name}_lod1_option1_far`;
    farGroup.userData.isTurn24EyeNode = true;
    const farLimbal = makeVoxel(limbalMat, `${group.name}_far_limbal`);
    const farIris = makeVoxel(irisRimMat, `${group.name}_far_iris`);
    farGroup.add(farLimbal, farIris);
    farGroup.visible = false;

    // Compound arthropod ommatidia subtree (2x2 faceted chitin grid, flush recessed)
    const compoundGroup = new THREE.Group();
    compoundGroup.name = `${group.name}_compound_facets`;
    compoundGroup.userData.isTurn24EyeNode = true;
    const compoundFacets = [];
    for (let r = 0; r < 2; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const fMat = (r + c) % 2 === 0 ? compoundDarkMat : compoundBrightMat;
        const fm = makeVoxel(fMat, `${group.name}_facet_${c}_${r}`);
        compoundFacets.push(fm);
        compoundGroup.add(fm);
      }
    }
    compoundGroup.visible = false;

    group.add(backing, nearGroup, farGroup, compoundGroup, pupil, catchlight, lid, lashBar);
    bone.add(group);
    this.mountedRoots.push(group);

    this.eyeAssemblies.push({
      socket,
      group,
      backing,
      nearGroup,
      farGroup,
      compoundGroup,
      compoundFacets,
      scleraOuter,
      irisBase,
      irisRim,
      farLimbal,
      farIris,
      lid,
      lashBar,
      pupil,
      catchlight,
      backingMat,
      lidMat,
      lashMat,
      scleraMat,
      irisMat,
      irisRimMat,
      limbalMat,
      pupilMat,
      catchMat,
      compoundDarkMat,
      compoundBrightMat,
      irisColor,
      nocturnalRimColor,
      vs,
      pv,
      cols,
      rows,
      depth,
      microCols: cols * 2,
      microRows: rows * 2,
      front: depth / 2,
      lodLevel: 0,
      lodMode: EYE_SCHEMES.OPTION2_NEAR,
      pupilWidthRatio: 0,
      pupilHeightRatio: 0,
      flushRecessed: true,
    });
    return true;
  }

  _resolveLodForAssembly(a, options = {}) {
    if (this._lodOverride === 'near' || this._lodOverride === 0) return 0;
    if (this._lodOverride === 'far' || this._lodOverride === 1) return 1;
    let dist = Number.isFinite(options.distanceM) ? options.distanceM : null;
    if (dist === null && options.camera && options.camera.position) {
      a.group.getWorldPosition(this._tmpWorldPos);
      dist = options.camera.position.distanceTo(this._tmpWorldPos);
    }
    if (dist === null) dist = this._lastDistanceM;
    else this._lastDistanceM = dist;
    return dist >= EYE_LOD_SWITCH_DISTANCE_M ? 1 : 0;
  }

  _updateOptionBAssembly(a, state, options = {}) {
    const { vs, pv, cols, rows, microCols, microRows, front } = a;
    const W = cols * vs;
    const H = rows * vs;
    const shape = a.socket.pupilShape ?? state.pupilShape ?? this.pupilShape;
    const isCompound = shape === PUPIL_SHAPES.COMPOUND;
    const lod = this._resolveLodForAssembly(a, options);
    a.lodLevel = lod;
    a.lodMode = lod === 1 ? EYE_SCHEMES.OPTION1_FAR : EYE_SCHEMES.OPTION2_NEAR;
    this._activeLod = lod;

    // Strictly flush recessed Z coordinates inside the 1v orbital socket (ZERO floating protruding slab!)
    const zBack = front - pv * 0.42;
    const zIris = front - pv * 0.34;
    const zRim = front - pv * 0.25;
    const zPupil = front - pv * 0.16;
    const zCatch = front - pv * 0.08;
    const zLid = front - pv * 0.22;
    const zLash = front - pv * 0.04;

    // Clean upper-down flush eyelid_skin shutter (integer whole-voxel rows from top)
    const closedRows = isCompound ? 0 : Math.min(rows, Math.round(clamp(state.blinkClosed, 0, 1) * rows));
    a.lid.visible = closedRows > 0;
    if (closedRows > 0) {
      a.lid.scale.set(W, closedRows * vs, pv * 0.44);
      a.lid.position.set(0, H * 0.5 - (closedRows * vs) * 0.5, zLid);
    } else {
      // Keep hidden shutter strictly retracted flush inside socket bounds
      a.lid.scale.set(W, 0.0001, pv * 0.44);
      a.lid.position.set(0, H * 0.5, zLid);
    }

    // Rev C3 signature crisp horizontal lash crease on Half-Blink or Closed-Blink (Option 2 Near)
    const showLash = !isCompound && lod === 0 && closedRows > 0;
    a.lashBar.visible = showLash;
    if (showLash) {
      const lashY = closedRows >= rows ? 0 : H * 0.5 - closedRows * vs + pv * 0.12;
      a.lashBar.scale.set(W, pv * 0.24, pv * 0.08);
      a.lashBar.position.set(0, lashY, zLash);
    }

    // Strictly bounded pupil aperture (<= 60% height & width — ZERO 100%-spanning black bar!)
    const [pc, pr] = computeBoundedPupilMicro(shape, state.pupilDilation, microCols, microRows);
    a.pupilWidthRatio = pc / microCols;
    a.pupilHeightRatio = pr / microRows;

    const darkNight = this.getEffectiveAmbientLight() < 0.45;
    const isNightEye = darkNight || state.mood === 'Nocturnal';
    const openFactor = clamp(1 - state.blinkClosed, 0, 1);
    const isFullyClosed = closedRows >= rows;

    // Toggle LOD subtrees cleanly: Compound vs LOD0 (Option 2 Near) vs LOD1 (Option 1 Far)
    a.compoundGroup.visible = isCompound;
    a.nearGroup.visible = !isCompound && lod === 0 && !isFullyClosed;
    a.farGroup.visible = !isCompound && lod === 1 && !isFullyClosed;

    if (isCompound) {
      // Faceted ommatidia micro-voxel grid flush inside the socket
      a.pupil.visible = false;
      const fw = W * 0.5;
      const fh = H * 0.5;
      for (let i = 0; i < a.compoundFacets.length; i += 1) {
        const fc = i % 2;
        const fr = Math.floor(i / 2);
        const fm = a.compoundFacets[i];
        fm.scale.set(fw * 0.96, fh * 0.96, pv * 0.34);
        fm.position.set(-W * 0.25 + fc * fw, H * 0.25 - fr * fh, zRim);
      }
      const glow = Math.max(state.nightGlow, this._hostileOverride ? 0.55 : 0.08);
      if (this._hostileOverride) {
        const [ir, ig, ib] = state.irisTintRgb;
        a.compoundBrightMat.emissive.setRGB(ir, ig, ib);
        a.compoundDarkMat.emissive.setRGB(ir, ig, ib);
      } else {
        a.compoundBrightMat.emissive.copy(a.irisColor);
        a.compoundDarkMat.emissive.copy(a.irisColor);
      }
      a.compoundBrightMat.emissiveIntensity = glow;
      a.compoundDarkMat.emissiveIntensity = glow * 0.45;
    } else if (lod === 0) {
      // Option 2 Near (Rev C3 crisp stylized RPG voxel eye)
      a.pupil.visible = !isFullyClosed;
      a.irisBase.scale.set(W, H, pv * 0.22);
      a.irisBase.position.set(0, 0, zBack);

      // Soft warm sclera corner accent on outer corner (Rev C3 readability)
      const isSideFaced = a.socket.axis === 'x' || a.socket.axis === '-x';
      const outerSign = isSideFaced
        ? (a.socket.axis === 'x' ? 1 : -1)
        : (a.socket.side === 'L' ? -1 : 1);
      const scleraW = Math.max(pv, W * 0.24);
      a.scleraOuter.visible = shape !== PUPIL_SHAPES.GLOWING_CORE;
      a.scleraOuter.scale.set(scleraW, H, pv * 0.24);
      a.scleraOuter.position.set(outerSign * (W * 0.5 - scleraW * 0.5), 0, zIris);

      // Luminous iris rim surrounding the bounded dilated pupil (Fixes Cat Night-Eye flatness!)
      const rimW = Math.min(W, (pc + 2) * pv);
      const rimH = Math.min(H, (pr + 2) * pv);
      a.irisRim.scale.set(rimW, rimH, pv * 0.24);
      a.irisRim.position.set(0, 0, zRim);
    } else {
      // Option 1 Far (Refined luminous micro-iris + bounded dark pupil <= 60%)
      a.pupil.visible = !isFullyClosed;
      a.farLimbal.scale.set(W, H, pv * 0.22);
      a.farLimbal.position.set(0, 0, zBack);
      const innerW = Math.max(pv * 2, W - pv * 0.6);
      const innerH = Math.max(pv * 2, H - pv * 0.6);
      a.farIris.scale.set(innerW, innerH, pv * 0.24);
      a.farIris.position.set(0, 0, zRim);
    }

    // Bounded dark pupil flush inside the iris rim
    if (a.pupil.visible) {
      a.pupil.scale.set(pc * pv, pr * pv, pv * 0.20);
      a.pupil.position.set(optionBGridCenter(microCols, pc, pv), optionBGridCenter(microRows, pr, pv), zPupil);
    }

    // Crisp specular catchlight flush inside cornea (bright white-gold in night mode too!)
    const catchCol = a.socket.side === 'R' ? Math.min(1, microCols - 1) : Math.max(0, microCols - 2);
    const catchRow = Math.min(1, microRows - 1);
    a.catchlight.visible = !isFullyClosed && state.catchlightGain > 0.15 && catchRow >= closedRows * 2;
    a.catchlight.scale.set(pv, pv, pv * 0.14);
    a.catchlight.position.set(
      -(microCols * pv) / 2 + (catchCol + 0.5) * pv,
      (microRows * pv) / 2 - (catchRow + 0.5) * pv,
      zCatch
    );

    // Night-Eye Luminous Rim & Hostile Mood Tint (Cat Night-Eye Fix!)
    let rimGlow = 0;
    let pupilGlow = 0;
    if (this._hostileOverride) {
      const [ir, ig, ib] = state.irisTintRgb;
      a.irisRimMat.emissive.setRGB(ir, ig, ib);
      a.irisMat.emissive.setRGB(ir, ig, ib);
      a.pupilMat.emissive.setRGB(ir, ig, ib);
      rimGlow = 0.72 * openFactor;
      pupilGlow = 0.55 * openFactor;
    } else if (isNightEye && (a.socket.nocturnal || this.nocturnal || shape === PUPIL_SHAPES.VERTICAL_SLIT)) {
      // Bright glowing nocturnal amber-gold / emerald iris rim matching Option 1's rich look!
      a.irisRimMat.emissive.copy(a.nocturnalRimColor);
      a.irisMat.emissive.copy(a.nocturnalRimColor);
      a.pupilMat.emissive.copy(a.nocturnalRimColor);
      rimGlow = Math.max(0.78, state.nightGlow * 1.35) * openFactor;
      pupilGlow = Math.max(0.24, state.nightGlow * 0.42) * openFactor;
      a.scleraMat.color.set('#b8a57a');
    } else if (isNightEye) {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.copy(a.irisColor);
      rimGlow = Math.max(0.32, state.nightGlow * 0.85) * openFactor;
      pupilGlow = Math.max(0.10, state.nightGlow * 0.30) * openFactor;
      a.scleraMat.color.set('#cfc6b4');
    } else if (shape === PUPIL_SHAPES.GLOWING_CORE) {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.copy(a.irisColor);
      rimGlow = 0.58 * openFactor;
      pupilGlow = 0.42 * openFactor;
      a.scleraMat.color.set('#ede6d8');
    } else {
      a.irisRimMat.emissive.copy(a.irisColor);
      a.irisMat.emissive.copy(a.irisColor);
      a.pupilMat.emissive.setRGB(0, 0, 0);
      rimGlow = Math.max(0.08, state.nightGlow * 0.5) * openFactor;
      pupilGlow = 0;
      a.scleraMat.color.set('#ede6d8');
    }

    a.irisRimMat.emissiveIntensity = rimGlow;
    a.irisMat.emissiveIntensity = rimGlow * 0.65;
    a.pupilMat.emissiveIntensity = pupilGlow;
  }

  setEyeLodOverride(mode) {
    if (mode === 'near' || mode === 0 || mode === EYE_SCHEMES.OPTION2_NEAR) {
      this._lodOverride = 'near';
    } else if (mode === 'far' || mode === 1 || mode === EYE_SCHEMES.OPTION1_FAR) {
      this._lodOverride = 'far';
    } else {
      this._lodOverride = 'auto';
    }
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
  }

  getEyeLod() {
    return this._activeLod;
  }

  getEyeScheme() {
    return this._activeLod === 1 ? EYE_SCHEMES.OPTION1_FAR : EYE_SCHEMES.OPTION2_NEAR;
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

  triggerBlink(durationSec = 0.22) {
    if (this._disposed) return false;
    this._manualBlinkRemaining = Math.max(0.08, Math.min(0.6, Number(durationSec) || 0.22));
    this._manualBlinkDuration = this._manualBlinkRemaining;
    this.update(0, { lightPresetId: this._lightPresetId, paused: true });
    return true;
  }

  getState() {
    return this._lastState;
  }

  update(dt = 0, options = {}) {
    if (this._disposed) return this._lastState;
    if (options.lightPresetId) {
      this._lightPresetId = String(options.lightPresetId);
    }
    const safeDt = !options.paused && Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    if (safeDt > 0) {
      this._clock += safeDt;
    }

    const baseState = sampleCreatureEyeState({
      subject: this.subject,
      primitive: options.primitive || 'idle',
      ambientLight01: this.getEffectiveAmbientLight(),
      alertness01: options.alertness01 ?? (this._hostileOverride ? 0.95 : 0.25),
      timeSec: this._clock,
      seed: this.seed,
      forceMood: this._hostileOverride ? 'hostile_crimson' : null,
    });

    let state = baseState;
    if (this._manualBlinkRemaining > 0) {
      const dur = this._manualBlinkDuration || 0.22;
      const progress =
        safeDt === 0 && this._manualBlinkRemaining === dur
          ? 0.5
          : clamp(1 - this._manualBlinkRemaining / dur, 0, 1);
      const pulse = Math.sin(progress * Math.PI);
      const mergedBlink = Math.max(baseState.blinkClosed, clamp(pulse, 0, 1));
      if (safeDt > 0) {
        this._manualBlinkRemaining = Math.max(0, this._manualBlinkRemaining - safeDt);
      }
      if (mergedBlink !== baseState.blinkClosed) {
        state = Object.freeze({
          ...baseState,
          blinkClosed: Math.round(mergedBlink * 1000) / 1000,
          catchlightGain: mergedBlink > 0.7 ? 0 : baseState.catchlightGain,
        });
      }
    }
    this._lastState = state;

    if (!this.mounted) return state;

    if (this.explicitNodes.length > 0) {
      const [ir, ig, ib] = state.irisTintRgb;
      const hostileBoost = this._hostileOverride ? 0.55 : 0;
      const intensity = Math.max(state.nightGlow * 1.1, hostileBoost);
      for (let i = 0; i < this.explicitNodes.length; i += 1) {
        const node = this.explicitNodes[i];
        if (!node.visible) continue;
        if (node.material && node.material.emissive) {
          node.material.emissive.setRGB(ir, ig, ib);
          node.material.emissiveIntensity = intensity;
        }
      }
    }
    for (let i = 0; i < this.eyeAssemblies.length; i += 1) {
      this._updateOptionBAssembly(this.eyeAssemblies[i], state, options);
    }

    return state;
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    for (let i = 0; i < this._hiddenExplicitNodes.length; i += 1) {
      const rec = this._hiddenExplicitNodes[i];
      if (rec?.node) rec.node.visible = rec.prevVisible;
    }
    this._hiddenExplicitNodes.length = 0;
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
    this._voxelGeo = null;
    this._irisMat = null;
    this._pupilMat = null;
    this._catchMat = null;
    this.mounted = false;
    this.optionB = false;
    this.rootGroup = null;
  }
}

export function attachLivingEyeController(rootGroup, subject = {}) {
  return new LivingEyeController(rootGroup, subject);
}
