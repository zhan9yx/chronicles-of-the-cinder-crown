/** Extra pose names are independent of the five legacy slots. Times are in seconds. */
import { ATTACK_STYLES, motionDNA } from './CreatureMotionDNA.js';
import { commitJoint, jointLimits } from './JointConstraints.js';

export const actionNames = Object.freeze({
  idle:'待机',walk:'行走',run:'奔跑',attack:'攻击',special:'特技',
  prowl:'潜行',swim:'游动',dive:'下潜',surface:'浮升',bank:'侧滚',takeoff:'起飞',fly_flap:'振翅',fly_glide:'滑翔',
  land:'降落',backstep:'后撤',attack_bite:'咬击',attack_claw_l:'左爪',attack_claw_r:'右爪',
  attack_tail_sweep:'扫尾',attack_charge:'冲撞',attack_pounce:'扑击',attack_wing_gust:'翼击',
  attack_breath:'吐息',attack_stomp:'踏击',attack_breach_slam:'跃水拍击',
  hit_flinch:'受击',stagger:'踉跄',roar:'长啸',graze:'低头觅食',sleep:'休息',death:'倒下',
});

const ARCHETYPE_CANON_MAP = Object.freeze({
  quadruped: 'quadruped',
  biped: 'biped',
  avian: 'avian_winged',
  avian_winged: 'avian_winged',
  winged_drake: 'avian_winged',
  arachnid: 'crustacean_arachnid',
  crustacean_arachnid: 'crustacean_arachnid',
  aquatic: 'aquatic',
  serpentine_aquatic: 'aquatic',
  serpentine: 'serpentine',
  gel: 'gel',
  slime: 'gel',
  slime_elemental: 'gel',
  floating_ethereal: 'floating_ethereal',
  colossal_boss: 'biped',
});

export function normalizeArchetypeKey(archetype) {
  if (typeof archetype !== 'string' || !archetype) return 'quadruped';
  return Object.hasOwn(ARCHETYPE_CANON_MAP, archetype) ? ARCHETYPE_CANON_MAP[archetype] : archetype;
}

function makeSpeciesClipSpec(spec) {
  return Object.freeze({
    key: spec.key,
    label: spec.label,
    labelEn: spec.labelEn,
    category: spec.category,
    species: Object.freeze([...spec.species]),
    archetypes: Object.freeze([...spec.archetypes]),
    fallback: spec.fallback,
    baseClip: spec.baseClip ?? 'idle',
    duration: spec.duration,
    loop: Boolean(spec.loop),
    layer: spec.layer,
    channels: Object.freeze([...spec.channels]),
    usesGelDeform: Boolean(spec.usesGelDeform),
    description: spec.description,
  });
}

export const SPECIES_AUTHENTIC_CLIPS = Object.freeze({
  wolf_snarl_stalk: makeSpeciesClipSpec({
    key: 'wolf_snarl_stalk',
    label: '恶狼低伏潜袭',
    labelEn: 'Wolf Snarl Stalk',
    category: 'predatory_stalk',
    species: ['wolf', 'hound', 'direwolf', 'canid'],
    archetypes: ['quadruped'],
    fallback: 'prowl',
    duration: 1.2,
    loop: true,
    layer: 'locomotion',
    channels: ['torso', 'spine', 'head', 'neck', 'jaw', 'ears', 'legs', 'tail'],
    description: 'Low crouched predatory stalk with hackle arch, pinned ears, and rhythmic snarl jaw pulse',
  }),
  bear_rear_roar: makeSpeciesClipSpec({
    key: 'bear_rear_roar',
    label: '巨熊人立咆哮',
    labelEn: 'Bear Rear Roar',
    category: 'intimidation',
    species: ['bear', 'grizzly', 'mossback_bear'],
    archetypes: ['quadruped', 'biped'],
    fallback: 'roar',
    duration: 1.5,
    loop: false,
    layer: 'social',
    channels: ['torso', 'head', 'neck', 'jaw', 'ears', 'legs', 'arm_L', 'arm_R', 'tail'],
    description: 'Rearing high onto braced hind legs with forepaws spread wide, chest thrust skyward, and bellowing jaw',
  }),
  boar_mud_wallow: makeSpeciesClipSpec({
    key: 'boar_mud_wallow',
    label: '野猪滚泥拱土',
    labelEn: 'Boar Mud Wallow',
    category: 'habit_forage',
    species: ['boar', 'pig', 'swine'],
    archetypes: ['quadruped'],
    fallback: 'graze',
    duration: 1.4,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'head', 'neck', 'jaw', 'ears', 'legs', 'tail'],
    description: 'Low-side rolling mud wiggle with energetic head shake, flopping ears, and rooting snout',
  }),
  slime_split_pulse: makeSpeciesClipSpec({
    key: 'slime_split_pulse',
    label: '史莱姆分裂搏动',
    labelEn: 'Slime Split Pulse',
    category: 'species_signature',
    species: ['slime', 'mire_gel', 'ooze'],
    archetypes: ['gel', 'floating_ethereal'],
    fallback: 'special',
    duration: 1.2,
    loop: true,
    layer: 'combat',
    channels: ['torso', 'core'],
    usesGelDeform: true,
    description: 'Rhythmic dual-lobe horizontal mitotic stretch and central pinch with gelatinous wobble recoil',
  }),
  slime_absorb: makeSpeciesClipSpec({
    key: 'slime_absorb',
    label: '史莱姆吞噬包裹',
    labelEn: 'Slime Absorb',
    category: 'combat_special',
    species: ['slime', 'mire_gel', 'ooze'],
    archetypes: ['gel', 'floating_ethereal'],
    fallback: 'attack',
    duration: 1.3,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'core'],
    usesGelDeform: true,
    description: 'Engulfing forward surge transitioning into vertical dome swell and rippling digestive settle',
  }),
  spider_web_drop: makeSpeciesClipSpec({
    key: 'spider_web_drop',
    label: '洞蛛悬丝垂降',
    labelEn: 'Spider Web Drop',
    category: 'ambush',
    species: ['spider', 'cave_weaver', 'arachnid'],
    archetypes: ['crustacean_arachnid'],
    fallback: 'prowl',
    duration: 1.4,
    loop: true,
    layer: 'locomotion',
    channels: ['torso', 'head', 'jaw', 'legs', 'arm_L', 'arm_R', 'tail'],
    description: 'Silk-line vertical dangle descent with twisting suspension and pedipalp strike spread',
  }),
  spider_threat_rear: makeSpeciesClipSpec({
    key: 'spider_threat_rear',
    label: '洞蛛扬肢威吓',
    labelEn: 'Spider Threat Rear',
    category: 'intimidation',
    species: ['spider', 'cave_weaver', 'arachnid'],
    archetypes: ['crustacean_arachnid'],
    fallback: 'roar',
    duration: 1.3,
    loop: true,
    layer: 'social',
    channels: ['torso', 'head', 'jaw', 'legs', 'arm_L', 'arm_R', 'tail'],
    description: 'Rearing cephalothorax with front leg pairs raised high in alternating waving threat display',
  }),
  bat_echo_screech: makeSpeciesClipSpec({
    key: 'bat_echo_screech',
    label: '巨蝠回声尖啸',
    labelEn: 'Bat Echo Screech',
    category: 'perception_combat',
    species: ['bat', 'giant_bat', 'cave_bat'],
    archetypes: ['avian_winged'],
    fallback: 'roar',
    duration: 1.2,
    loop: true,
    layer: 'perception',
    channels: ['torso', 'wings', 'head', 'neck', 'jaw', 'ears', 'legs'],
    description: 'Hovering wing-flare with rapid sonar ear-twitch and head-tilting ultrasonic screech pulse',
  }),
  bat_swoop_dive: makeSpeciesClipSpec({
    key: 'bat_swoop_dive',
    label: '巨蝠折翼俯冲',
    labelEn: 'Bat Swoop Dive',
    category: 'aerial_combat',
    species: ['bat', 'giant_bat', 'raptor', 'wyvern'],
    archetypes: ['avian_winged'],
    fallback: 'fly_flap',
    duration: 1.3,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'wings', 'head', 'neck', 'jaw', 'legs', 'tail'],
    description: 'Swept-back delta-wing diving plunge breaking into flared-wing talon pull-up',
  }),
  lizard_swim_ambush: makeSpeciesClipSpec({
    key: 'lizard_swim_ambush',
    label: '蜥蜴游弋伏击',
    labelEn: 'Lizard Swim Ambush',
    category: 'ambush',
    species: ['lizardfolk', 'lizard', 'crocodilian', 'marsh_stalker'],
    archetypes: ['aquatic', 'serpentine', 'biped', 'quadruped'],
    fallback: 'swim',
    duration: 1.3,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'spine', 'head', 'neck', 'jaw', 'tail', 'legs', 'arm_L', 'arm_R'],
    description: 'Low-profile serpentine S-wave propulsion glide snapping into a sudden jaw-first ambush lunge',
  }),
  shamble_lunge: makeSpeciesClipSpec({
    key: 'shamble_lunge',
    label: '行尸蹒跚扑抓',
    labelEn: 'Shamble Lunge',
    category: 'combat_locomotion',
    species: ['zombie', 'ghoul', 'undead'],
    archetypes: ['biped'],
    fallback: 'attack',
    duration: 1.35,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs'],
    description: 'Asymmetric undead limp-stagger breaking abruptly into an outstretched two-arm grapple lunge',
  }),
  corpse_feast: makeSpeciesClipSpec({
    key: 'corpse_feast',
    label: '食尸俯身啃噬',
    labelEn: 'Corpse Feast',
    category: 'habit_forage',
    species: ['zombie', 'ghoul', 'scavenger', 'wolf'],
    archetypes: ['biped', 'quadruped'],
    fallback: 'graze',
    duration: 1.4,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs'],
    description: 'Hunched low-crouch tearing and gnawing cadence interrupted by twitching paranoid head checks',
  }),
  boulder_heave: makeSpeciesClipSpec({
    key: 'boulder_heave',
    label: '食人魔巨石抛掷',
    labelEn: 'Boulder Heave',
    category: 'combat_heavy',
    species: ['ogre', 'troll', 'giant', 'brute'],
    archetypes: ['biped'],
    fallback: 'attack_stomp',
    duration: 1.5,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs'],
    description: 'Deep squat pickup into overhead two-hand lift followed by heavy torso-twist throw follow-through',
  }),
  troll_regen_crouch: makeSpeciesClipSpec({
    key: 'troll_regen_crouch',
    label: '巨魔蜷蹲再生',
    labelEn: 'Troll Regen Crouch',
    category: 'habit_recovery',
    species: ['troll', 'ogre'],
    archetypes: ['biped'],
    fallback: 'sleep',
    duration: 1.6,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs'],
    description: 'Hunched self-hugging squat with heavy pulsing regeneration breathing and shoulder shudder',
  }),
  goatman_ram_butt: makeSpeciesClipSpec({
    key: 'goatman_ram_butt',
    label: '羊头人刨蹄顶撞',
    labelEn: 'Goatman Ram Butt',
    category: 'combat_charge',
    species: ['goatman', 'boarfolk', 'ram', 'minotaur'],
    archetypes: ['biped', 'quadruped'],
    fallback: 'attack_charge',
    duration: 1.35,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs', 'tail'],
    description: 'Hoof-scrape windup driving into head-lowered horn charge impact and snorting recoil',
  }),
  rat_burrow_scurry: makeSpeciesClipSpec({
    key: 'rat_burrow_scurry',
    label: '巨鼠刨洞疾窜',
    labelEn: 'Rat Burrow Scurry',
    category: 'habit_forage',
    species: ['giant_rat', 'rat', 'rodent', 'squirrel', 'badger'],
    archetypes: ['quadruped'],
    fallback: 'prowl',
    duration: 1.1,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'head', 'neck', 'ears', 'legs', 'tail'],
    description: 'Frantic nose-down digging forepaws with whipping tail snapping into skittish upright look-around',
  }),
  bandit_whistle_signal: makeSpeciesClipSpec({
    key: 'bandit_whistle_signal',
    label: '匪徒哨音呼应',
    labelEn: 'Bandit Whistle Signal',
    category: 'social_tactical',
    species: ['bandit', 'raider', 'goblin', 'orc'],
    archetypes: ['biped'],
    fallback: 'signal',
    duration: 1.45,
    loop: false,
    layer: 'social',
    channels: ['torso', 'head', 'neck', 'jaw', 'arm_L', 'arm_R', 'legs'],
    description: 'Hand-to-mouth lookout whistle followed by an overhead sweeping rally gesture to allies',
  }),
});

export const BOTW_CAMP_CLIPS = Object.freeze({
  roast_food: Object.freeze({
    key: 'roast_food',
    group: 'botw_camp',
    label: '篝火烤食',
    labelEn: 'Roast Food',
    category: 'camp_forage',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton', 'lizardfolk', 'troll']),
    archetypes: Object.freeze(['biped']),
    fallback: 'graze',
    duration: 1.5,
    loop: true,
    layer: 'contact',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Crouched over hearth slowly turning a roasting skewer with eager sniffing bob',
  }),
  warm_fire: Object.freeze({
    key: 'warm_fire',
    group: 'botw_camp',
    label: '围火取暖',
    labelEn: 'Warm Fire',
    category: 'camp_rest',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton', 'lizardfolk', 'troll']),
    archetypes: Object.freeze(['biped']),
    fallback: 'idle',
    duration: 1.6,
    loop: true,
    layer: 'contact',
    channels: Object.freeze(['torso', 'neck', 'head', 'arm_L', 'arm_R', 'legs', 'ears']),
    usesGelDeform: false,
    description: 'Crouched close to embers extending both hands forward with rhythmic warming sway',
  }),
  doze_nod: Object.freeze({
    key: 'doze_nod',
    group: 'botw_camp',
    label: '哨岗打盹',
    labelEn: 'Doze Nod',
    category: 'camp_watch',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton']),
    archetypes: Object.freeze(['biped']),
    fallback: 'sleep',
    duration: 1.5,
    loop: true,
    layer: 'base',
    channels: Object.freeze(['torso', 'neck', 'head', 'ears', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Heavy drooping head dip on sentry watch ending in a startled snap-back',
  }),
  blow_alarm_horn: Object.freeze({
    key: 'blow_alarm_horn',
    group: 'botw_camp',
    label: '吹响警号',
    labelEn: 'Blow Alarm Horn',
    category: 'camp_alert',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'goatman']),
    archetypes: Object.freeze(['biped']),
    fallback: 'roar',
    duration: 1.4,
    loop: false,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'ears', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Deep inhale lean-back with horn clamped to lips and wide rallying blast',
  }),
  point_taunt: Object.freeze({
    key: 'point_taunt',
    group: 'botw_camp',
    label: '指点挑衅',
    labelEn: 'Point Taunt',
    category: 'camp_social',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton', 'lizardfolk']),
    archetypes: Object.freeze(['biped']),
    fallback: 'roar',
    duration: 1.3,
    loop: false,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Aggressive jabbing callout arm toward intruder with mocking torso twist and cackle',
  }),
  rock_toss: Object.freeze({
    key: 'rock_toss',
    group: 'botw_camp',
    label: '投掷石块',
    labelEn: 'Rock Toss',
    category: 'camp_combat',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'troll', 'ogre']),
    archetypes: Object.freeze(['biped']),
    fallback: 'attack',
    duration: 1.8,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Low stone scoop into coiled torso windup and whip-arm overhead throw',
  }),
  cower_rain: Object.freeze({
    key: 'cower_rain',
    group: 'botw_camp',
    label: '抱头避雨',
    labelEn: 'Cower Rain',
    category: 'camp_weather',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton']),
    archetypes: Object.freeze(['biped']),
    fallback: 'idle',
    duration: 1.4,
    loop: true,
    layer: 'contact',
    channels: Object.freeze(['torso', 'neck', 'head', 'ears', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Hunched low under downpour with forearms shielding crown and rapid shiver chills',
  }),
  campfire_banter: Object.freeze({
    key: 'campfire_banter',
    group: 'botw_camp',
    label: '篝火闲谈',
    labelEn: 'Campfire Banter',
    category: 'camp_social',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton']),
    archetypes: Object.freeze(['biped']),
    fallback: 'roar',
    duration: 1.6,
    loop: true,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Lively conversational camp banter with alternating hand sweeps and head nods',
  }),
  celebrate_beat: Object.freeze({
    key: 'celebrate_beat',
    group: 'botw_camp',
    label: '捶胸欢庆',
    labelEn: 'Celebrate Beat',
    category: 'camp_social',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'troll', 'ogre']),
    archetypes: Object.freeze(['biped']),
    fallback: 'roar',
    duration: 1.3,
    loop: true,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'ears', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Alternating rhythmic chest-drum beat with joyful campfire bounce hops',
  }),
  grab_weapon: Object.freeze({
    key: 'grab_weapon',
    group: 'botw_camp',
    label: '俯身抄械',
    labelEn: 'Grab Weapon',
    category: 'camp_combat',
    species: Object.freeze(['goblin', 'orc', 'kobold', 'bandit', 'boarfolk', 'skeleton']),
    archetypes: Object.freeze(['biped']),
    fallback: 'attack',
    duration: 1.6,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Rapid stoop toward weapon rack followed by sweeping draw-up into combat guard',
  }),
});

export const EXPANSION_SPECIES_CLIPS = Object.freeze({
  dragonkin_flame_roar: Object.freeze({
    key: 'dragonkin_flame_roar',
    group: 'expansion_species',
    label: '龙裔烈焰咆哮',
    labelEn: 'Dragonkin Flame Roar',
    category: 'combat_breath',
    species: Object.freeze(['dragonkin', 'drake', 'dragon', 'wyvern']),
    archetypes: Object.freeze(['biped', 'avian_winged']),
    fallback: 'attack_breath',
    duration: 1.45,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'wings', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Deep chest inhale coil followed by flaring wing-spread forward flame roar',
  }),
  griffin_sky_pounce: Object.freeze({
    key: 'griffin_sky_pounce',
    group: 'expansion_species',
    label: '狮鹫空降扑袭',
    labelEn: 'Griffin Sky Pounce',
    category: 'aerial_combat',
    species: Object.freeze(['griffin', 'gryphon', 'hippogriff']),
    archetypes: Object.freeze(['quadruped', 'avian_winged']),
    fallback: 'attack_pounce',
    duration: 1.35,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'wings', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Crouch wing-load launch into soaring talon-forward pounce and braced strike landing',
  }),
  harpy_shriek_gust: Object.freeze({
    key: 'harpy_shriek_gust',
    group: 'expansion_species',
    label: '鹰身女妖尖啸狂风',
    labelEn: 'Harpy Shriek Gust',
    category: 'aerial_combat',
    species: Object.freeze(['harpy', 'siren', 'avian_predator']),
    archetypes: Object.freeze(['avian_winged', 'biped']),
    fallback: 'attack_wing_gust',
    duration: 1.3,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'ears', 'wings', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Hover draw-back into twin sweeping wing-gust beats and piercing sonic shriek',
  }),
  dryad_vine_bloom: Object.freeze({
    key: 'dryad_vine_bloom',
    group: 'expansion_species',
    label: '树精藤蔓绽放',
    labelEn: 'Dryad Vine Bloom',
    category: 'nature_cast',
    species: Object.freeze(['dryad', 'forest_spirit', 'nymph']),
    archetypes: Object.freeze(['biped']),
    fallback: 'special',
    duration: 1.5,
    loop: true,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'ears', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Graceful root-gathering sway unfolding skyward into blooming bough-arm channel',
  }),
  treant_root_slam: Object.freeze({
    key: 'treant_root_slam',
    group: 'expansion_species',
    label: '树人巨根震地',
    labelEn: 'Treant Root Slam',
    category: 'combat_heavy',
    species: Object.freeze(['treant', 'ent', 'ancient_tree']),
    archetypes: Object.freeze(['biped']),
    fallback: 'attack_stomp',
    duration: 1.55,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'arm_L', 'arm_R', 'legs']),
    usesGelDeform: false,
    description: 'Towering arboreal heave raising massive branch arms overhead into twin seismic slam',
  }),
  vampire_cape_stalk: Object.freeze({
    key: 'vampire_cape_stalk',
    group: 'expansion_species',
    label: '血族披风潜袭',
    labelEn: 'Vampire Cape Stalk',
    category: 'predatory_stalk',
    species: Object.freeze(['vampire', 'nosferatu', 'blood_lord']),
    archetypes: Object.freeze(['biped']),
    fallback: 'prowl',
    duration: 1.4,
    loop: true,
    layer: 'locomotion',
    channels: Object.freeze(['torso', 'neck', 'head', 'ears', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Fluid nocturnal glide with shroud-arm raised across chin, billowing cloak, and low claw poise',
  }),
  werewolf_moon_howl: Object.freeze({
    key: 'werewolf_moon_howl',
    group: 'expansion_species',
    label: '狼人望月长嚎',
    labelEn: 'Werewolf Moon Howl',
    category: 'intimidation',
    species: Object.freeze(['werewolf', 'lycan', 'warg']),
    archetypes: Object.freeze(['biped', 'quadruped']),
    fallback: 'roar',
    duration: 1.6,
    loop: false,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'ears', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Feral crouch gather erupting into skyward chest arch, flung claws, and sustained lunar howl',
  }),
  ghost_phase_wail: Object.freeze({
    key: 'ghost_phase_wail',
    group: 'expansion_species',
    label: '幽魂相位哀嚎',
    labelEn: 'Ghost Phase Wail',
    category: 'ethereal_wail',
    species: Object.freeze(['ghost', 'specter', 'wraith', 'banshee']),
    archetypes: Object.freeze(['floating_ethereal', 'gel']),
    fallback: 'drift',
    duration: 1.45,
    loop: true,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'arm_L', 'arm_R', 'tail', 'core']),
    usesGelDeform: true,
    description: 'Spectral phase-stretch hover with clawing outstretched arms and haunting banshee wail',
  }),
  elemental_core_surge: Object.freeze({
    key: 'elemental_core_surge',
    group: 'expansion_species',
    label: '元素核心涌能',
    labelEn: 'Elemental Core Surge',
    category: 'elemental_combat',
    species: Object.freeze(['fire_elemental', 'ice_elemental', 'elemental']),
    archetypes: Object.freeze(['floating_ethereal', 'gel']),
    fallback: 'special',
    duration: 1.35,
    loop: true,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'arm_L', 'arm_R', 'tail', 'core']),
    usesGelDeform: true,
    description: 'Core compression charge detonating into vertical surge, radial arm flare, and orbiting shard burst',
  }),
  plant_tendril_snap: Object.freeze({
    key: 'plant_tendril_snap',
    group: 'expansion_species',
    label: '食人花藤蔓噬咬',
    labelEn: 'Plant Tendril Snap',
    category: 'ambush',
    species: Object.freeze(['man_eating_plant', 'carnivorous_plant', 'plant']),
    archetypes: Object.freeze(['serpentine', 'gel', 'floating_ethereal']),
    fallback: 'attack_bite',
    duration: 1.3,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'tail']),
    usesGelDeform: false,
    description: 'Rooted stalk coil-back and lashing vine spread snapping violently forward into ensnaring chomp',
  }),
  antfolk_mandible_rally: Object.freeze({
    key: 'antfolk_mandible_rally',
    group: 'expansion_species',
    label: '蚁族大颚集结',
    labelEn: 'Antfolk Mandible Rally',
    category: 'social_tactical',
    species: Object.freeze(['antfolk', 'insectoid', 'mantis']),
    archetypes: Object.freeze(['biped', 'crustacean_arachnid']),
    fallback: 'signal',
    duration: 1.25,
    loop: true,
    layer: 'social',
    channels: Object.freeze(['torso', 'neck', 'head', 'ears', 'arm_L', 'arm_R', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Crisp insectoid hive rally with clattering mandibles, sweeping antennae, and raised signal arm',
  }),
  leopard_stalk_pounce: Object.freeze({
    key: 'leopard_stalk_pounce',
    group: 'expansion_species',
    label: '雪豹潜伏飞扑',
    labelEn: 'Leopard Stalk Pounce',
    category: 'predatory_stalk',
    species: Object.freeze(['snow_leopard', 'leopard', 'panther', 'feline', 'cat']),
    archetypes: Object.freeze(['quadruped']),
    fallback: 'attack_pounce',
    duration: 1.4,
    loop: false,
    layer: 'combat',
    channels: Object.freeze(['torso', 'neck', 'head', 'jaw', 'legs', 'tail']),
    usesGelDeform: false,
    description: 'Ground-hugging stealth haunch wiggle launching into stretched four-paw feline pounce with rudder tail',
  }),
});

export const EXTENDED_CREATURE_CLIPS = Object.freeze({
  ...SPECIES_AUTHENTIC_CLIPS,
  ...BOTW_CAMP_CLIPS,
  ...EXPANSION_SPECIES_CLIPS,
});

export const speciesActionNames = Object.freeze(
  Object.fromEntries(Object.values(SPECIES_AUTHENTIC_CLIPS).map((spec) => [spec.key, spec.label]))
);

export const botwCampActionNames = Object.freeze(
  Object.fromEntries(Object.values(BOTW_CAMP_CLIPS).map((spec) => [spec.key, spec.label]))
);

export const expansionActionNames = Object.freeze(
  Object.fromEntries(Object.values(EXPANSION_SPECIES_CLIPS).map((spec) => [spec.key, spec.label]))
);

export const allActionNames = Object.freeze({
  ...actionNames,
  ...speciesActionNames,
});

export const extendedActionNames = Object.freeze({
  ...actionNames,
  ...speciesActionNames,
  ...botwCampActionNames,
  ...expansionActionNames,
});

export function isSpeciesAuthenticClip(key) {
  return typeof key === 'string' && Object.hasOwn(SPECIES_AUTHENTIC_CLIPS, key);
}

export function isBotwCampClip(key) {
  return typeof key === 'string' && Object.hasOwn(BOTW_CAMP_CLIPS, key);
}

export function isExpansionSpeciesClip(key) {
  return typeof key === 'string' && Object.hasOwn(EXPANSION_SPECIES_CLIPS, key);
}

export function isExtendedCreatureClip(key) {
  return typeof key === 'string' && Object.hasOwn(EXTENDED_CREATURE_CLIPS, key);
}

export function getExtendedCreatureClip(key) {
  return isExtendedCreatureClip(key) ? EXTENDED_CREATURE_CLIPS[key] : null;
}

const REVAMP_ARCHETYPES_ALL = Object.freeze([
  'quadruped',
  'biped',
  'avian_winged',
  'crustacean_arachnid',
  'aquatic',
  'serpentine',
  'gel',
  'floating_ethereal',
]);

/**
 * Frozen Track #8 revamp clips (amphibian vocal-sac/tongue-lash, bear maul, and 10-clade smooth flee).
 * Kept strictly separate from frozen base/species/BotW/expansion maps to preserve exact backward-compatible key counts.
 */
export const REVAMP_ACTION_CLIPS = Object.freeze({
  croak: Object.freeze({
    key: 'croak',
    label: 'Vocal Sac Croak',
    duration: 1.4,
    loop: true,
    fallback: 'idle',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_vocal',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  throat_sac_croak: Object.freeze({
    key: 'throat_sac_croak',
    label: 'Throat Sac Croak',
    duration: 1.4,
    loop: true,
    fallback: 'idle',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_vocal',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  throat_puff: Object.freeze({
    key: 'throat_puff',
    label: 'Throat Sac Puff',
    duration: 1.35,
    loop: true,
    fallback: 'idle',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_vocal',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  bellow: Object.freeze({
    key: 'bellow',
    label: 'Vocal Bellow',
    duration: 1.45,
    loop: false,
    fallback: 'roar',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'amphibian_vocal',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  intimidate: Object.freeze({
    key: 'intimidate',
    label: 'Intimidate Display',
    duration: 1.45,
    loop: false,
    fallback: 'roar',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'amphibian_vocal',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  tongue_lash: Object.freeze({
    key: 'tongue_lash',
    label: 'Tongue Lash',
    duration: 1.0,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_attack',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  tongue_snap: Object.freeze({
    key: 'tongue_snap',
    label: 'Tongue Snap',
    duration: 1.0,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_attack',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  tongue_snap_lunge: Object.freeze({
    key: 'tongue_snap_lunge',
    label: 'Tongue Snap Lunge',
    duration: 1.0,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped']),
    category: 'amphibian_attack',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  snatch: Object.freeze({
    key: 'snatch',
    label: 'Tongue Snatch',
    duration: 1.0,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped', 'biped']),
    category: 'amphibian_attack',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  bear_maul: Object.freeze({
    key: 'bear_maul',
    label: 'Bear Rear Maul',
    duration: 1.32,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped', 'biped']),
    category: 'bear_combat',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  maul: Object.freeze({
    key: 'maul',
    label: 'Heavy Claw Maul',
    duration: 1.32,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped', 'biped']),
    category: 'bear_combat',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  swipe: Object.freeze({
    key: 'swipe',
    label: 'Sweeping Claw Swipe',
    duration: 1.24,
    loop: false,
    fallback: 'attack',
    archetypes: Object.freeze(['quadruped', 'biped']),
    category: 'bear_combat',
    group: 'revamp_signature',
    usesGelDeform: false,
  }),
  flee: Object.freeze({
    key: 'flee',
    label: 'Escape Flee',
    duration: 1.0,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  flee_panic: Object.freeze({
    key: 'flee_panic',
    label: 'Urgent Escape Flee',
    duration: 1.0,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  cower_scurry_flee: Object.freeze({
    key: 'cower_scurry_flee',
    label: 'Low Scurry Flee',
    duration: 1.0,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  stotting_flee: Object.freeze({
    key: 'stotting_flee',
    label: 'Bounding Stotting Flee',
    duration: 1.15,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  stotting_flee_leap: Object.freeze({
    key: 'stotting_flee_leap',
    label: 'Bounding Stotting Leap',
    duration: 1.15,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  rout: Object.freeze({
    key: 'rout',
    label: 'Full Tilt Rout',
    duration: 1.0,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
  retreat: Object.freeze({
    key: 'retreat',
    label: 'Guarded Retreat',
    duration: 1.05,
    loop: true,
    fallback: 'run',
    archetypes: REVAMP_ARCHETYPES_ALL,
    category: 'flee',
    group: 'revamp_flee',
    usesGelDeform: false,
  }),
});

export const SIGNATURE_AND_FLEE_CLIPS = REVAMP_ACTION_CLIPS;

function makeSpeciesSkillSpec(spec) {
  return Object.freeze({
    key: spec.key,
    label: spec.label,
    labelEn: spec.labelEn,
    category: spec.category,
    group: 'species_skill',
    species: Object.freeze([...spec.species]),
    archetypes: Object.freeze([...spec.archetypes]),
    fallback: spec.fallback,
    duration: spec.duration,
    loop: Boolean(spec.loop),
    layer: spec.layer,
    channels: Object.freeze([...spec.channels]),
    usesGelDeform: false,
    vfxEvent: spec.vfxEvent ?? null,
    vfxWindow: spec.vfxWindow ? Object.freeze([spec.vfxWindow[0], spec.vfxWindow[1]]) : null,
    emitterBone: spec.emitterBone ?? null,
    fallbackEmitterBone: spec.fallbackEmitterBone ?? null,
    description: spec.description,
  });
}

/**
 * Frozen Track #8 Wave 2 catalog of 14 species-authentic special skills & living-ecology behaviors.
 * Kept strictly separate from frozen base/species/BotW/expansion maps to preserve exact key counts.
 */
export const SPECIES_SKILL_CLIPS = Object.freeze({
  venom_sting: makeSpeciesSkillSpec({
    key: 'venom_sting',
    label: '毒针突刺',
    labelEn: 'Venom Sting',
    category: 'combat_venom',
    species: ['wasp', 'bee', 'hornet', 'scorpion', 'spider', 'mantis'],
    archetypes: ['crustacean_arachnid', 'avian_winged', 'quadruped'],
    fallback: 'attack',
    duration: 1.15,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'tail', 'wings', 'arms', 'legs', 'head'],
    vfxEvent: 'venom_sting',
    vfxWindow: [0.40, 0.56],
    emitterBone: 'tail_tip',
    fallbackEmitterBone: 'abdomen',
    description: 'High-arched abdomen or stinger tail windup followed by explosive overhead piercing jab',
  }),
  venom_spit: makeSpeciesSkillSpec({
    key: 'venom_spit',
    label: '毒液喷射',
    labelEn: 'Venom Spit',
    category: 'combat_venom',
    species: ['snake', 'viper', 'cobra', 'spider', 'venom_toad', 'toad', 'salamander', 'drake'],
    archetypes: ['serpentine', 'quadruped', 'crustacean_arachnid', 'avian_winged', 'biped'],
    fallback: 'attack',
    duration: 1.15,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'neck', 'head', 'jaw', 'vocal_sac', 'legs', 'tail'],
    vfxEvent: 'venom_spit',
    vfxWindow: [0.38, 0.54],
    emitterBone: 'jaw',
    fallbackEmitterBone: 'head',
    description: 'Coiled high neck draw-back and slight throat-sac swell snapping forward into wide-jaw venom spit',
  }),
  poison_spray: makeSpeciesSkillSpec({
    key: 'poison_spray',
    label: '毒雾扫喷',
    labelEn: 'Poison Spray',
    category: 'combat_venom',
    species: ['venom_toad', 'toad', 'beetle', 'spider', 'scorpion', 'mire_creature'],
    archetypes: ['quadruped', 'crustacean_arachnid', 'serpentine', 'biped'],
    fallback: 'special',
    duration: 1.45,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'neck', 'head', 'jaw', 'vocal_sac', 'legs'],
    vfxEvent: 'poison_spray',
    vfxWindow: [0.32, 0.68],
    emitterBone: 'throat_sac',
    fallbackEmitterBone: 'jaw',
    description: 'Wide low braced stance with glandular sac swell and rhythmic sweeping toxic mist spray arc',
  }),
  silk_shoot: makeSpeciesSkillSpec({
    key: 'silk_shoot',
    label: '急射蛛丝',
    labelEn: 'Silk Shoot',
    category: 'combat_silk',
    species: ['spider', 'weaver', 'arachnid'],
    archetypes: ['crustacean_arachnid'],
    fallback: 'attack',
    duration: 1.10,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'tail', 'arms', 'legs', 'head'],
    vfxEvent: 'silk_shoot',
    vfxWindow: [0.36, 0.54],
    emitterBone: 'abdomen',
    fallbackEmitterBone: 'tail_0',
    description: 'Agile crouch prosoma dip with lifted spinneret aim and snappy abdominal recoil firing silk snare',
  }),
  web_weave: makeSpeciesSkillSpec({
    key: 'web_weave',
    label: '织网锚丝',
    labelEn: 'Web Weave',
    category: 'ecology_craft',
    species: ['spider', 'weaver', 'arachnid'],
    archetypes: ['crustacean_arachnid'],
    fallback: 'weave',
    duration: 1.60,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'tail', 'legs', 'arms', 'head'],
    vfxEvent: 'web_weave',
    vfxWindow: [0.22, 0.78],
    emitterBone: 'abdomen',
    fallbackEmitterBone: 'tail_0',
    description: 'Low rear-leg crouch sweeping abdomen in smooth figure-8 anchoring pattern with alternating foreleg taps',
  }),
  sniff_treasure: makeSpeciesSkillSpec({
    key: 'sniff_treasure',
    label: '嗅探寻宝',
    labelEn: 'Sniff Treasure',
    category: 'ecology_companion',
    species: ['dog', 'hound', 'fox', 'canine', 'wolf'],
    archetypes: ['quadruped'],
    fallback: 'sniff',
    duration: 2.00,
    loop: false,
    layer: 'perception',
    channels: ['torso', 'neck', 'head', 'jaw', 'ears', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Nose-to-ground sweeping sniff transitioning to eager forepaw dig tap and proud alert bark',
  }),
  circle_play: makeSpeciesSkillSpec({
    key: 'circle_play',
    label: '撒欢绕跑',
    labelEn: 'Circle Play',
    category: 'ecology_companion',
    species: ['dog', 'puppy', 'fox', 'canine', 'pet'],
    archetypes: ['quadruped'],
    fallback: 'play_bow',
    duration: 1.50,
    loop: true,
    layer: 'social',
    channels: ['torso', 'neck', 'head', 'jaw', 'ears', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Playful zoomies circling gallop with inward banking lean, high wagging tail, and open panting smile',
  }),
  stalk_chase: makeSpeciesSkillSpec({
    key: 'stalk_chase',
    label: '伏地扑追',
    labelEn: 'Stalk Chase',
    category: 'ecology_companion',
    species: ['cat', 'feline', 'fox', 'leopard', 'lynx'],
    archetypes: ['quadruped'],
    fallback: 'prowl',
    duration: 1.80,
    loop: false,
    layer: 'social',
    channels: ['torso', 'neck', 'head', 'ears', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Ultra-low belly stalk with haunch wiggle launching into playful batting-paw chase pounce and nimble landing',
  }),
  groom_stretch: makeSpeciesSkillSpec({
    key: 'groom_stretch',
    label: '伸懒腰理毛',
    labelEn: 'Groom Stretch',
    category: 'ecology_rest',
    species: ['cat', 'dog', 'feline', 'canine', 'pet'],
    archetypes: ['quadruped'],
    fallback: 'groom',
    duration: 2.20,
    loop: false,
    layer: 'contact',
    channels: ['torso', 'neck', 'head', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Deep forepaw-extended chest-drop morning stretch with high arched rump transitioning to seated paw-lick groom',
  }),
  flock_dart: makeSpeciesSkillSpec({
    key: 'flock_dart',
    label: '群游疾掠',
    labelEn: 'Flock Dart',
    category: 'ecology_flock',
    species: ['fish', 'koi', 'trout', 'salmon', 'sparrow', 'dove', 'crow', 'bird', 'duck'],
    archetypes: ['aquatic', 'avian_winged'],
    fallback: 'swim',
    duration: 1.20,
    loop: true,
    layer: 'locomotion',
    channels: ['torso', 'spine', 'tail', 'wings', 'head'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Coordinated banking turn and synchronized dart acceleration for schooling fish and flocking birds',
  }),
  perch_peck: makeSpeciesSkillSpec({
    key: 'perch_peck',
    label: '栖枝双啄',
    labelEn: 'Perch Peck',
    category: 'ecology_forage',
    species: ['sparrow', 'dove', 'crow', 'hawk', 'duck', 'bird', 'avian'],
    archetypes: ['avian_winged'],
    fallback: 'peck',
    duration: 1.60,
    loop: true,
    layer: 'contact',
    channels: ['torso', 'neck', 'head', 'jaw', 'wings', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Perched upright hop-settle into crisp double beak pecks followed by alert side-to-side head cocking',
  }),
  breath_channel: makeSpeciesSkillSpec({
    key: 'breath_channel',
    label: '龙息持续吐息',
    labelEn: 'Breath Channel',
    category: 'combat_breath',
    species: ['drake', 'dragon', 'wyvern', 'salamander', 'firejet_salamander'],
    archetypes: ['avian_winged', 'quadruped', 'serpentine', 'biped'],
    fallback: 'attack_breath',
    duration: 1.80,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'neck', 'head', 'jaw', 'wings', 'legs', 'tail'],
    vfxEvent: 'breath_channel',
    vfxWindow: [0.35, 0.80],
    emitterBone: 'jaw',
    fallbackEmitterBone: 'head',
    description: 'Deep reared inhale windup with flared wings into sustained open-jaw sweeping breath cone',
  }),
  pack_howl: makeSpeciesSkillSpec({
    key: 'pack_howl',
    label: '群狼仰天长嚎',
    labelEn: 'Pack Howl',
    category: 'ecology_social',
    species: ['wolf', 'direwolf', 'hound', 'fox', 'warg', 'canine'],
    archetypes: ['quadruped', 'biped'],
    fallback: 'roar',
    duration: 1.80,
    loop: false,
    layer: 'social',
    channels: ['torso', 'neck', 'head', 'jaw', 'ears', 'legs', 'tail'],
    vfxEvent: null,
    vfxWindow: null,
    emitterBone: null,
    description: 'Alpha chest lift with planted forepaws, snout raised skyward, sustained howling jaw, and resonant chest heave',
  }),
  spore_burst: makeSpeciesSkillSpec({
    key: 'spore_burst',
    label: '孢子震散',
    labelEn: 'Spore Burst',
    category: 'combat_spore',
    species: ['lantern_toad', 'mire_toad', 'toad', 'mushroom', 'myconid', 'swamp_monster'],
    archetypes: ['quadruped', 'biped', 'gel', 'floating_ethereal'],
    fallback: 'special',
    duration: 1.50,
    loop: false,
    layer: 'combat',
    channels: ['torso', 'neck', 'head', 'vocal_sac', 'arms', 'legs'],
    vfxEvent: 'spore_burst',
    vfxWindow: [0.38, 0.66],
    emitterBone: 'torso',
    fallbackEmitterBone: 'throat_sac',
    description: 'Deep crouch compression with amphibian throat-sac inflation snapping into radial spore burst shudder',
  }),
});

export function isSpeciesSkillClip(clip) {
  return typeof clip === 'string' && Object.hasOwn(SPECIES_SKILL_CLIPS, clip);
}

export function getSpeciesSkillClip(clip) {
  return isSpeciesSkillClip(clip) ? SPECIES_SKILL_CLIPS[clip] : null;
}

function resolveSkillEmitterBone(spec, rigJointNames = null) {
  if (!spec || !spec.vfxEvent) return null;
  if (!rigJointNames) return spec.emitterBone;
  const hasName = (n) => {
    if (!n) return false;
    if (rigJointNames instanceof Set) return rigJointNames.has(n);
    if (Array.isArray(rigJointNames)) return rigJointNames.includes(n);
    if (typeof rigJointNames === 'object') return Object.hasOwn(rigJointNames, n);
    return false;
  };
  if (spec.key === 'spore_burst') {
    for (const sac of ['throat_sac', 'vocal_sac', 'venom_sac']) {
      if (hasName(sac)) return sac;
    }
    return hasName(spec.emitterBone) ? spec.emitterBone : (spec.fallbackEmitterBone ?? spec.emitterBone);
  }
  if (spec.key === 'poison_spray') {
    for (const sac of ['throat_sac', 'vocal_sac', 'venom_sac']) {
      if (hasName(sac)) return sac;
    }
    return hasName('jaw') ? 'jaw' : (spec.emitterBone ?? 'jaw');
  }
  if (hasName(spec.emitterBone)) return spec.emitterBone;
  if (spec.fallbackEmitterBone && hasName(spec.fallbackEmitterBone)) return spec.fallbackEmitterBone;
  return spec.emitterBone;
}

/**
 * Sample structured VFX trigger hook state for any of the 14 species skill clips.
 * Returns `{ active, vfxEvent, phase01, intensity, emitterBone }`.
 */
export function sampleSkillVfxEvent(clip, elapsed, duration = null, rigJointNames = null) {
  const spec = getSpeciesSkillClip(clip);
  if (!spec || !spec.vfxEvent || !spec.vfxWindow) {
    return Object.freeze({
      active: false,
      vfxEvent: null,
      phase01: spec ? phase01(Number.isFinite(elapsed) ? elapsed : 0, (Number.isFinite(duration) && duration > 1e-4 ? duration : spec.duration)) : 0,
      intensity: 0,
      emitterBone: null,
    });
  }
  const dur = Number.isFinite(duration) && duration > 1e-4 ? duration : spec.duration;
  const t = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const u = phase01(t, dur);
  const [winStart, winEnd] = spec.vfxWindow;
  const active = u >= winStart && u <= winEnd;
  let intensity = 0;
  if (active) {
    const span = Math.max(1e-4, winEnd - winStart);
    const local = clampVal((u - winStart) / span, 0, 1);
    intensity = clampVal(sin(PI * local), 0, 1);
  }
  return Object.freeze({
    active,
    vfxEvent: spec.vfxEvent,
    phase01: u,
    intensity,
    emitterBone: resolveSkillEmitterBone(spec, rigJointNames),
  });
}

const FLEE_CLIP_SET = new Set([
  'flee',
  'flee_panic',
  'cower_scurry_flee',
  'stotting_flee',
  'stotting_flee_leap',
  'rout',
  'retreat',
]);
const AMPHIBIAN_VOCAL_CLIP_SET = new Set([
  'croak',
  'throat_sac_croak',
  'throat_puff',
  'bellow',
  'intimidate',
]);
const TONGUE_LASH_CLIP_SET = new Set([
  'tongue_lash',
  'tongue_snap',
  'tongue_snap_lunge',
  'snatch',
]);
const BEAR_MAUL_CLIP_SET = new Set(['bear_maul', 'maul', 'swipe']);
export const VOCAL_SAC_BONE_RE = /^(?:throat_sac|vocal_sac|venom_sac|cheek_sac|cheek_sac_[lr])$/i;
export const TONGUE_BONE_RE = /^tongue(?:_\w+)?$/i;

export function isRevampActionClip(key) {
  return typeof key === 'string' && (Object.hasOwn(REVAMP_ACTION_CLIPS, key) || Object.hasOwn(SPECIES_SKILL_CLIPS, key));
}

export function getRevampActionClip(key) {
  if (typeof key !== 'string') return null;
  if (Object.hasOwn(REVAMP_ACTION_CLIPS, key)) return REVAMP_ACTION_CLIPS[key];
  if (Object.hasOwn(SPECIES_SKILL_CLIPS, key)) return SPECIES_SKILL_CLIPS[key];
  return null;
}

export function isFleeActionClip(key) {
  return typeof key === 'string' && FLEE_CLIP_SET.has(key);
}

export function isAmphibianVocalClip(key) {
  return typeof key === 'string' && AMPHIBIAN_VOCAL_CLIP_SET.has(key);
}

export function isTongueLashClip(key) {
  return typeof key === 'string' && TONGUE_LASH_CLIP_SET.has(key);
}

export function isBearMaulClip(key) {
  return typeof key === 'string' && BEAR_MAUL_CLIP_SET.has(key);
}

export function isAmphibianDna(dna, meta = null) {
  if (meta?.speciesTaxonomy?.clade === 'amphibian_frog') return true;
  if (meta?.preset === 'amphibian' || dna?.presetHint === 'amphibian') return true;
  if (dna?.attackStyle === 'tongue_snap' || dna?.clade === 'amphibian' || dna?.subClade === 'amphibian') return true;
  const text = `${meta?.id ?? ''} ${meta?.assetId ?? ''} ${meta?.name ?? ''} ${Array.isArray(meta?.tags) ? meta.tags.join(' ') : ''}`;
  return /(?:frog|toad|bullfrog|amphibian)/i.test(text);
}

/** Smooth C2 inflation envelope for amphibian vocal-sac croak/bellow/idle breathing. */
export function sampleAmphibianVocalEnvelope(clip, elapsed, isAmphibian = true) {
  const t = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  if (isAmphibianVocalClip(clip) || (isAmphibian && (clip === 'roar' || clip === 'special'))) {
    const dur = clip === 'bellow' || clip === 'intimidate' || clip === 'roar' ? 1.45 : 1.40;
    const u = phase01(t, dur);
    if (clip === 'bellow' || clip === 'intimidate' || clip === 'roar') {
      const up = u < 0.22 ? smooth(u / 0.22) : 1;
      const dn = u > 0.76 ? 1 - smooth((u - 0.76) / 0.24) : 1;
      const crest = 0.92 + 0.08 * sin(TAU * 2 * u);
      const puff = clampVal(up * dn * crest, 0, 1);
      return { puff, mouthClosed: isAmphibian, active: true };
    }
    // Rhythmic two-pulse C2 croak envelope
    let p1 = 0;
    let p2 = 0;
    if (u >= 0.04 && u <= 0.50) {
      const s = sin(PI * (u - 0.04) / 0.46);
      p1 = s * s;
    }
    if (u >= 0.52 && u <= 0.96) {
      const s = sin(PI * (u - 0.52) / 0.44);
      p2 = 0.86 * s * s;
    }
    return { puff: clampVal(Math.max(p1, p2), 0, 1), mouthClosed: true, active: true };
  }
  if (clip === 'venom_spit') {
    const u = phase01(t, SPECIES_SKILL_CLIPS.venom_spit.duration);
    const puff = u < 0.34 ? 0.42 * smooth(u / 0.34) : u < 0.58 ? 0.42 * (1 - smooth((u - 0.34) / 0.24)) : 0;
    return { puff: clampVal(puff, 0, 1), mouthClosed: false, active: false };
  }
  if (clip === 'poison_spray') {
    const u = phase01(t, SPECIES_SKILL_CLIPS.poison_spray.duration);
    const up = u < 0.28 ? smooth(u / 0.28) : 1;
    const dn = u > 0.72 ? 1 - smooth((u - 0.72) / 0.28) : 1;
    const puff = 0.58 * up * dn * (0.90 + 0.10 * sin(TAU * 2 * u));
    return { puff: clampVal(puff, 0, 1), mouthClosed: false, active: false };
  }
  if (clip === 'spore_burst') {
    const u = phase01(t, SPECIES_SKILL_CLIPS.spore_burst.duration);
    const swell = u < 0.38 ? 0.62 * smooth(u / 0.38) : u < 0.68 ? 0.62 * (1 - 0.65 * smooth((u - 0.38) / 0.30)) : 0.22 * (1 - smooth((u - 0.68) / 0.32));
    return { puff: clampVal(swell, 0, 1), mouthClosed: false, active: false };
  }
  if (isAmphibian && clip === 'idle') {
    // Calm breathing throat pulse (~1.2 Hz, p in [0.10, 0.18])
    const puff = 0.14 + 0.04 * sin(TAU * 1.2 * t);
    return { puff, mouthClosed: true, active: false };
  }
  return { puff: 0, mouthClosed: false, active: false };
}

/**
 * 5-phase amphibian tongue-lash choreography over normalized phase u in [0, 1]:
 *   0.00-0.18 Aim & Crouch Coil (tongue retracted 0.001)
 *   0.18-0.36 Jaw Open Wide + Explosive Tongue Shoot along +Z (scale.z -> 5.2)
 *   0.36-0.56 Sticky Impact Hold (jaw wide open, tongue ~5.15 with subtle tug)
 *   0.56-0.78 Elastic Snap-Back (tongue retracts to 0.001 BEFORE jaw closes)
 *   0.78-1.00 Mouth Close & Swallow Settle (tongue 0.001, brief vocal-sac swallow pulse)
 */
function setJointScale(joint, x, y, z) {
  if (!joint) return;
  if (joint.scale && typeof joint.scale.set === 'function') {
    joint.scale.set(x, y, z);
  } else if (joint.scale && typeof joint.scale === 'object') {
    joint.scale.x = x;
    joint.scale.y = y;
    joint.scale.z = z;
    if (typeof joint.scale.set !== 'function') {
      joint.scale.set = function set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; };
    }
    if (typeof joint.scale.setScalar !== 'function') {
      joint.scale.setScalar = function setScalar(s) { this.x = s; this.y = s; this.z = s; return this; };
    }
  } else {
    joint.scale = {
      x, y, z,
      set(nx, ny, nz) { this.x = nx; this.y = ny; this.z = nz; return this; },
      setScalar(s) { this.x = s; this.y = s; this.z = s; return this; },
    };
  }
}

export function sampleTongueLashPhase(elapsed, duration = 1.0) {
  const dur = Number.isFinite(duration) && duration > 1e-4 ? duration : 1.0;
  const u = phase01(Number.isFinite(elapsed) ? elapsed : 0, dur);
  let coil = 0;
  let shoot = 0;
  let hold = 0;
  let retract = 0;
  let swallow = 0;
  let jawOpen = 0;
  let sx = 0.001;
  let sy = 0.001;
  let sz = 0.001;
  let vocalSwallow = 0;

  if (u < 0.18) {
    const k = u / 0.18;
    coil = smooth(k);
    jawOpen = 0.22 * smooth(Math.max(0, (k - 0.45) / 0.55));
  } else if (u < 0.36) {
    const k = (u - 0.18) / 0.18;
    const easeOut = 1 - Math.pow(1 - k, 3);
    coil = 1 - smooth(k);
    shoot = easeOut;
    jawOpen = 0.22 + 0.78 * smooth(Math.min(1, k / 0.65));
    sx = 1.0;
    sy = 0.88;
    sz = 0.001 + (5.2 - 0.001) * easeOut;
  } else if (u < 0.56) {
    const k = (u - 0.36) / 0.20;
    hold = 1;
    jawOpen = 0.96 + 0.04 * sin(PI * k);
    sx = 1.0;
    sy = 0.88;
    sz = 5.15 + 0.22 * sin(TAU * k);
  } else if (u < 0.78) {
    const k = (u - 0.56) / 0.22;
    retract = smooth(k);
    const kLen = smooth(Math.min(1, k / 0.78));
    const kTip = smooth(Math.max(0, (k - 0.70) / 0.30));
    sx = 1.0 * (1 - kTip) + 0.001 * kTip;
    sy = 0.88 * (1 - kTip) + 0.001 * kTip;
    sz = 5.15 * (1 - kLen) + 0.001 * kLen;
    // Keep jaw wide open while tongue zips back inside, then start closing
    jawOpen = k < 0.60 ? 0.96 - 0.10 * (k / 0.60) : 0.86 * (1 - smooth((k - 0.60) / 0.40) * 0.68);
  } else {
    const k = (u - 0.78) / 0.22;
    swallow = smooth(k);
    jawOpen = 0.28 * (1 - smooth(Math.min(1, k / 0.55)));
    const swSin = sin(PI * k);
    vocalSwallow = 0.28 * swSin * swSin;
  }

  const active = u >= 0.18 && u < 0.78;
  if (!active) {
    sx = 0.001;
    sy = 0.001;
    sz = 0.001;
  }

  return {
    u,
    active,
    coil,
    shoot,
    hold,
    retract,
    swallow,
    jawOpen: clampVal(jawOpen, 0, 1),
    tongueScale: { x: sx, y: sy, z: sz },
    vocalSwallow,
  };
}

/** Resolve one of the 10 smooth flee locomotion clades. */
export function resolveFleeClade(dna = null, idOrArchetype = '', preset = '') {
  const sub = dna?.subClade ?? '';
  const clade = dna?.clade ?? '';
  const arch = normalizeArchetypeKey(dna?.archetype ?? idOrArchetype ?? 'quadruped');
  const p = preset || dna?.presetHint || '';
  if (p === 'gel' || arch === 'gel' || sub === 'slime' || clade === 'slime_ethereal') {
    return arch === 'floating_ethereal' && sub !== 'slime' ? 'avian' : 'slime';
  }
  if (p === 'amphibian' || sub === 'amphibian' || clade === 'amphibian' || sub === 'hopper_mammal') return 'hopper';
  if (sub === 'multi_limb') return 'multi_limb';
  if (sub === 'treant_golem' || clade === 'brute_colossus' || dna?.archetype === 'colossal_boss') return 'treant_golem';
  if (arch === 'crustacean_arachnid' || p === 'arachnid' || clade === 'arachnid' || sub === 'spider' || sub === 'scorpion' || sub === 'crab' || sub === 'beetle') {
    return 'arachnid';
  }
  if (arch === 'serpentine' || sub === 'serpent') return 'serpent';
  if (arch === 'aquatic' || p === 'aquatic' || sub === 'aquatic') return 'aquatic';
  if (arch === 'avian_winged' || p === 'avian' || clade === 'avian' || sub === 'bat' || sub === 'drake') return 'avian';
  if (arch === 'biped' || p === 'humanoid' || p === 'digitigrade_biped' || clade === 'humanoid') return 'biped';
  return 'quadruped';
}

const COMMON_REACTIONS = Object.freeze(['hit_flinch', 'stagger', 'death']);
const BIPED_CAMP_LIFE = Object.freeze(Object.keys(BOTW_CAMP_CLIPS));
const EMPTY_CAMP_LIFE = Object.freeze([]);

export const ARCHETYPE_ACTION_CATALOG = Object.freeze({
  quadruped: Object.freeze({
    archetype: 'quadruped',
    aliases: Object.freeze(['quadruped']),
    locomotion: Object.freeze(['idle', 'walk', 'trot', 'run', 'gallop', 'prowl', 'backstep', 'hop', 'turn']),
    combat: Object.freeze(['attack', 'attack_bite', 'attack_charge', 'attack_pounce', 'attack_stomp', 'attack_tail_sweep']),
    habitForage: Object.freeze(['graze', 'sleep', 'sip', 'chew', 'ruminate', 'root', 'wake', 'settle', 'bask', 'groom', 'scratch', 'startle', 'relax', 'brace', 'huddle', 'pull', 'unload', 'refuse', 'dig']),
    socialAlert: Object.freeze(['roar', 'alert', 'look', 'scan', 'listen', 'sniff', 'nod', 'claim', 'yield', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['wolf_snarl_stalk', 'bear_rear_roar', 'boar_mud_wallow', 'lizard_swim_ambush', 'corpse_feast', 'goatman_ram_butt', 'rat_burrow_scurry', 'griffin_sky_pounce', 'werewolf_moon_howl', 'leopard_stalk_pounce']),
  }),
  biped: Object.freeze({
    archetype: 'biped',
    aliases: Object.freeze(['biped', 'colossal_boss']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'backstep', 'crouch', 'sit', 'lie_down', 'turn']),
    combat: Object.freeze(['attack', 'attack_charge', 'attack_stomp', 'attack_claw_l', 'attack_claw_r', 'attack_tail_sweep', 'attack_thrust', 'attack_sweep', 'attack_cleave', 'attack_smash', 'attack_cast', 'draw_bow', 'guard_shield']),
    habitForage: Object.freeze(['sleep', 'crouch', 'sit', 'lie_down', 'sip', 'chew', 'wake', 'settle', 'bask', 'groom', 'scratch', 'startle', 'relax', 'brace', 'huddle', 'pull', 'unload', 'refuse', 'dig']),
    socialAlert: Object.freeze(['roar', 'look', 'scan', 'listen', 'sniff', 'speak', 'nod', 'offer', 'claim', 'yield', 'signal', 'horn', 'check', 'parley', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: BIPED_CAMP_LIFE,
    speciesSignature: Object.freeze(['bear_rear_roar', 'lizard_swim_ambush', 'shamble_lunge', 'corpse_feast', 'boulder_heave', 'troll_regen_crouch', 'goatman_ram_butt', 'bandit_whistle_signal', 'dragonkin_flame_roar', 'harpy_shriek_gust', 'dryad_vine_bloom', 'treant_root_slam', 'vampire_cape_stalk', 'werewolf_moon_howl', 'antfolk_mandible_rally']),
  }),
  avian_winged: Object.freeze({
    archetype: 'avian_winged',
    aliases: Object.freeze(['avian_winged', 'avian', 'winged_drake']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'backstep', 'takeoff', 'fly_flap', 'fly_glide', 'land', 'bank', 'hang', 'turn']),
    combat: Object.freeze(['attack', 'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_pounce', 'attack_wing_gust', 'attack_breath', 'attack_tail_sweep']),
    habitForage: Object.freeze(['graze', 'sleep', 'preen', 'sip', 'peck', 'wake', 'settle', 'bask', 'groom', 'startle', 'relax', 'brace', 'huddle', 'nest', 'hang', 'fan']),
    socialAlert: Object.freeze(['roar', 'look', 'scan', 'listen', 'nod', 'claim', 'yield', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['bat_echo_screech', 'bat_swoop_dive', 'dragonkin_flame_roar', 'griffin_sky_pounce', 'harpy_shriek_gust']),
  }),
  crustacean_arachnid: Object.freeze({
    archetype: 'crustacean_arachnid',
    aliases: Object.freeze(['crustacean_arachnid', 'arachnid']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'prowl', 'backstep', 'turn']),
    combat: Object.freeze(['attack', 'attack_bite', 'attack_claw_l', 'attack_claw_r', 'attack_charge']),
    habitForage: Object.freeze(['sleep', 'wake', 'settle', 'bask', 'startle', 'relax', 'brace', 'huddle', 'dig', 'shed', 'weave']),
    socialAlert: Object.freeze(['look', 'scan', 'listen', 'sniff', 'signal', 'claim', 'yield', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['spider_web_drop', 'spider_threat_rear', 'antfolk_mandible_rally']),
  }),
  aquatic: Object.freeze({
    archetype: 'aquatic',
    aliases: Object.freeze(['aquatic', 'serpentine_aquatic']),
    locomotion: Object.freeze(['idle', 'swim', 'dive', 'surface', 'bank', 'turn']),
    combat: Object.freeze(['attack', 'attack_bite', 'attack_charge', 'attack_tail_sweep', 'attack_breach_slam']),
    habitForage: Object.freeze(['sleep', 'wake', 'settle', 'bask', 'startle', 'relax', 'brace', 'huddle', 'nest']),
    socialAlert: Object.freeze(['roar', 'look', 'scan', 'listen', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['lizard_swim_ambush']),
  }),
  serpentine: Object.freeze({
    archetype: 'serpentine',
    aliases: Object.freeze(['serpentine']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'prowl', 'coil', 'turn']),
    combat: Object.freeze(['attack', 'attack_bite', 'attack_charge', 'attack_tail_sweep', 'attack_breath']),
    habitForage: Object.freeze(['sleep', 'wake', 'settle', 'bask', 'startle', 'relax', 'brace', 'huddle', 'shed', 'coil']),
    socialAlert: Object.freeze(['roar', 'look', 'scan', 'listen', 'sniff', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['lizard_swim_ambush', 'plant_tendril_snap']),
  }),
  gel: Object.freeze({
    archetype: 'gel',
    aliases: Object.freeze(['gel', 'slime', 'slime_elemental']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'prowl', 'backstep', 'drift']),
    combat: Object.freeze(['attack', 'attack_charge', 'attack_pounce', 'special']),
    habitForage: Object.freeze(['sleep', 'wake', 'settle', 'bask', 'startle', 'relax', 'brace', 'huddle', 'drift']),
    socialAlert: Object.freeze(['look', 'scan', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['slime_split_pulse', 'slime_absorb', 'ghost_phase_wail', 'elemental_core_surge', 'plant_tendril_snap']),
  }),
  floating_ethereal: Object.freeze({
    archetype: 'floating_ethereal',
    aliases: Object.freeze(['floating_ethereal']),
    locomotion: Object.freeze(['idle', 'walk', 'run', 'bank', 'drift', 'turn']),
    combat: Object.freeze(['attack', 'attack_breath', 'attack_cast', 'special']),
    habitForage: Object.freeze(['sleep', 'wake', 'settle', 'bask', 'startle', 'relax', 'brace', 'huddle', 'drift']),
    socialAlert: Object.freeze(['roar', 'look', 'scan', 'listen', 'speak', 'signal', 'glance']),
    reactions: COMMON_REACTIONS,
    campLife: EMPTY_CAMP_LIFE,
    speciesSignature: Object.freeze(['slime_split_pulse', 'slime_absorb', 'ghost_phase_wail', 'elemental_core_surge', 'plant_tendril_snap']),
  }),
});

export function getArchetypeActionCatalog(archetype) {
  const key = normalizeArchetypeKey(archetype);
  return Object.hasOwn(ARCHETYPE_ACTION_CATALOG, key)
    ? ARCHETYPE_ACTION_CATALOG[key]
    : ARCHETYPE_ACTION_CATALOG.quadruped;
}

const aliases={breath_fire:'attack_breath',breach_slam:'attack_breach_slam',tail_sweep:'attack_tail_sweep',bite:'attack_bite'};
export const actionAliases = Object.freeze({...aliases});
export function actionKey(key,special) {
  if(key==='special') return typeof special==='string' && special.length>0 ? special : key;
  return Object.hasOwn(aliases,key)?aliases[key]:key;
}

const wings=['takeoff','fly_flap','fly_glide','land','attack_wing_gust'];
const claws=['attack_claw_l','attack_claw_r'];
const defaults={
  quadruped:['prowl','backstep','attack_bite','attack_charge','attack_pounce','attack_stomp','graze'],
  winged_drake:['prowl','backstep',...wings,...claws,'attack_bite','attack_pounce','attack_breath','roar'],
  avian:[...wings,'backstep','attack_pounce'],
  biped:['backstep','attack_charge','attack_stomp','roar'],
  arachnid:['prowl','backstep',...claws,'attack_charge'],
  serpentine_aquatic:['swim','dive','attack_charge'],
  serpentine:[],
  slime_elemental:['attack_charge'],
  floating_ethereal:[],
};

export function actionDefaults(type) {
  return Object.freeze([...(Object.hasOwn(defaults,type)?defaults[type]:[])]);
}

function repertoire(type,id) {
  if(type==='serpentine_aquatic' && /whale/.test(id))
    return [...defaults[type],'surface','bank','roar','attack_breach_slam'];
  if(type==='quadruped') {
    if(/deer|stag|elk|cow|horse|goat|sheep/.test(id)) return ['backstep','graze','attack_charge','attack_stomp'];
    if(/wolf|bear|hound|lion|tiger/.test(id)) return ['prowl','backstep','attack_bite','attack_pounce','roar'];
  }
  return Object.hasOwn(defaults,type)?defaults[type]:[];
}

export function actionsFor(type,nodes,declared,id='') {
  if(type==='wagon') return [];
  const has=re=>nodes.some(n=>re.test(n.name));
  const tails=has(/^(tail|segment|spine)_/)?['attack_tail_sweep']:[];
  const list=declared??[...repertoire(type,id),...tails,'hit_flinch','stagger','sleep','death'];
  if(!Array.isArray(list) || list.some(k=>typeof k!=='string' || (!Object.hasOwn(actionNames,k) && !Object.hasOwn(EXTENDED_CREATURE_CLIPS,k))))
    throw RangeError('Unknown creature action');
  return Object.freeze([...new Set(['idle','walk','run','attack','special',...list])]);
}

const extended=new Set(['dive','surface','bank','roar','hit_flinch','stagger','sleep','death','takeoff','land']);
const smooth=v=>v<=0?0:v>=1?1:v*v*(3-2*v);
const {sin,cos,PI}=Math;

// S6/W500A: Whales and dragons can gape during a charge. A canid's
// running charge precedes the separate lunge/bite phase.
// herbivores, humanoids, beaked birds, and slimes stay closed on generic attack/charge.
const bites=new Set(['attack','attack_bite','attack_breach_slam','attack_charge']);
const nonBitingStyles=new Set([
  'antler_gore','horn_butt','hoof_kick','tusk_gore','beak_peck_spur',
  'club_overhead','nimble_stab','shield_bash','slime_body_slam','tail_whip',
]);
const legacy={windup:.48,strike:.19,recovery:.59};

const TAU = Math.PI * 2;
const clampVal = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const phase01 = (t, dur) => {
  if (!Number.isFinite(t) || !Number.isFinite(dur) || dur <= 1e-6) return 0;
  const m = t % dur;
  return (m < 0 ? m + dur : m) / dur;
};
const bellWindow = (u, start, end) => {
  if (u <= start || u >= end) return 0;
  const x = (u - start) / (end - start);
  return sin(PI * x);
};

export function jawAngle(key,t,max,rest,dna=legacy) {
  const {windup:w,strike:s,recovery:r}=dna;
  if(dna===legacy) t%=w+s+r;
  let open;
  if(Object.hasOwn(EXTENDED_CREATURE_CLIPS,key)) {
    const spec=EXTENDED_CREATURE_CLIPS[key];
    const u=phase01(t,spec.duration);
    const phi=u*TAU;
    switch(key) {
      case 'wolf_snarl_stalk': open=0.22+0.34*(0.5+0.5*sin(2*phi-0.4)); break;
      case 'bear_rear_roar': {
        const rear=0.22+0.78*sin(PI*u)**0.8;
        open=clampVal(0.20+0.76*rear*(0.86+0.14*sin(10*PI*u)),0,1);
        break;
      }
      case 'boar_mud_wallow': open=0.10+0.24*(0.5+0.5*sin(3*phi)); break;
      case 'spider_web_drop': open=0.25+0.42*(0.5+0.5*sin(2*phi)); break;
      case 'spider_threat_rear': open=0.42+0.44*(0.5+0.5*sin(3*phi)); break;
      case 'bat_echo_screech': open=0.28+0.68*(0.5+0.5*sin(3*phi)); break;
      case 'bat_swoop_dive': open=0.14+0.62*bellWindow(u,0.52,0.96); break;
      case 'lizard_swim_ambush': open=0.10+0.78*bellWindow(u,0.50,0.86); break;
      case 'shamble_lunge': open=0.26+0.62*bellWindow(u,0.44,0.90); break;
      case 'corpse_feast': {
        const chk=bellWindow(u,0.62,0.88);
        open=(0.18+0.56*(0.5+0.5*sin(4*phi)))*(1-0.65*chk);
        break;
      }
      case 'boulder_heave': open=0.15+0.64*bellWindow(u,0.34,0.92); break;
      case 'troll_regen_crouch': open=0.14+0.32*(0.5+0.5*sin(phi)); break;
      case 'goatman_ram_butt': open=0.12+0.42*bellWindow(u,0.66,0.98); break;
      case 'bandit_whistle_signal': open=0.22*bellWindow(u,0.02,0.48); break;
      // 10 BotW camp-life clips
      case 'roast_food': open=0.06+0.18*Math.max(0,sin(2*phi)); break;
      case 'blow_alarm_horn': open=0.14+0.52*smooth(0.5+0.5*sin(phi-0.4)); break;
      case 'point_taunt': open=0.12+0.54*Math.abs(sin(3*phi)); break;
      case 'campfire_banter': open=0.08+0.38*Math.abs(sin(3*phi)); break;
      case 'celebrate_beat': open=0.14+0.50*Math.abs(sin(2*phi)); break;
      // 12 Wave 11 expansion species clips
      case 'dragonkin_flame_roar': open=0.14+0.84*bellWindow(u,0.30,0.84)*(0.88+0.12*sin(12*PI*u)); break;
      case 'harpy_shriek_gust': open=0.18+0.76*bellWindow(u,0.28,0.82)*(0.86+0.14*sin(14*PI*u)); break;
      case 'treant_root_slam': open=0.10+0.54*bellWindow(u,0.36,0.78); break;
      case 'werewolf_moon_howl': open=0.16+0.80*bellWindow(u,0.20,0.86)*(0.90+0.10*sin(10*PI*u)); break;
      case 'ghost_phase_wail': open=0.28+0.66*(0.5+0.5*sin(2*phi-0.3)); break;
      case 'plant_tendril_snap': {
        const gape=bellWindow(u,0.06,0.48);
        const snap=bellWindow(u,0.44,0.72);
        open=clampVal(0.12+0.84*gape-0.42*snap,0.05,1);
        break;
      }
      case 'leopard_stalk_pounce': open=0.08+0.68*bellWindow(u,0.34,0.78); break;
      default: return rest;
    }
    return rest+(max-rest)*clampVal(open,0,1);
  }
  if(isFleeActionClip(key)) {
    return rest;
  }
  if(isAmphibianVocalClip(key)) {
    if (isAmphibianDna(dna)) return 0;
    const dur = key === 'bellow' || key === 'intimidate' ? 1.45 : 1.40;
    const u = phase01(t, dur);
    open = smooth(u / 0.22) * (1 - smooth((u - 0.75) / 0.25));
    return rest + (max - rest) * clampVal(open, 0, 1);
  }
  if (Object.hasOwn(SPECIES_SKILL_CLIPS, key)) {
    const spec = SPECIES_SKILL_CLIPS[key];
    const u = phase01(t, spec.duration);
    switch (key) {
      case 'venom_spit':
        open = clampVal(0.96 * bellWindow(u, 0.32, 0.62), 0, 1);
        break;
      case 'poison_spray':
        open = clampVal(0.64 * bellWindow(u, 0.28, 0.74), 0, 1);
        break;
      case 'sniff_treasure':
        open = clampVal(0.66 * bellWindow(u, 0.74, 0.96), 0, 1);
        break;
      case 'circle_play':
        open = clampVal(0.28 + 0.06 * sin(TAU * 2 * u), 0, 1);
        break;
      case 'perch_peck':
        open = clampVal(0.36 * (bellWindow(u, 0.20, 0.38) + bellWindow(u, 0.42, 0.60)), 0, 1);
        break;
      case 'breath_channel':
        open = clampVal(0.96 * bellWindow(u, 0.32, 0.86), 0, 1);
        break;
      case 'pack_howl':
        open = clampVal(0.78 * bellWindow(u, 0.16, 0.86) * (0.94 + 0.06 * sin(TAU * 3 * u)), 0, 1);
        break;
      case 'venom_sting':
        open = clampVal(0.24 * bellWindow(u, 0.34, 0.62), 0, 1);
        break;
      default:
        open = 0;
        break;
    }
    return rest + (max - rest) * open;
  }
  if(isTongueLashClip(key) || (key === 'attack' && dna?.attackStyle === 'tongue_snap')) {
    const dur = isTongueLashClip(key) ? 1.0 : Math.max(0.28, (w + s + r) || 1.0);
    const tl = sampleTongueLashPhase(t, dur);
    return rest + (max - rest) * tl.jawOpen;
  }
  if(isBearMaulClip(key) || (key === 'attack' && dna?.attackStyle === 'bear_maul')) {
    const dur = isBearMaulClip(key) ? 1.32 : Math.max(0.5, (w + s + r) || 1.32);
    const u = phase01(t, dur);
    const rearEnv = bellWindow(u, 0.04, 0.72);
    return rest + (max - rest) * clampVal(0.84 * rearEnv, 0, 1);
  }
  if(key==='roar') {
    if (isAmphibianDna(dna)) return 0;
    const u=t%1;
    open=smooth(u/.22)*(1-smooth((u-.75)/.25))*(.96+.04*sin(22*u));
  } else if(key==='attack_breath') {
    open=smooth(t/w)*(1-smooth((t-w-s)/r));
  } else if(bites.has(key)) {
    const isAquatic = dna.archetype==='aquatic' || dna.archetype==='serpentine_aquatic';
    if (key==='attack_charge' && dna.attackStyle==='canid_lunge_bite') return rest;
    if ((key==='attack' || key==='attack_charge') && !isAquatic && (
      (dna.attackStyle && nonBitingStyles.has(dna.attackStyle)) ||
      dna.idle==='graze' ||
      dna.archetype==='biped'
    )) return rest;
    const u=(t-w)/s,v=(t-w-s)/r;
    open=smooth(Math.max(0,t/w)**.7)*(1-smooth(Math.max(0,u)**1.9));
    if(v>0 && v<1) open+=.09*sin(PI*v)**2*(1-v);
    if(key==='attack_charge') open*=.65;
  } else return rest;
  return rest+(max-rest)*open;
}

/** S6: Biped leg_L/leg_R are hind-support legs, never forepaws. */
export function isFrontLimb(b, dna) {
  const name = b?.joint?.name ?? '';
  if (/_B[RL](?:_|$)/i.test(name)) return false;
  if (b?.role === 'leg' && !/_F[RL](?:_|$)/i.test(name)) {
    const arch = dna?.archetype;
    if (arch === 'biped' || arch === 'avian_winged' || arch === 'avian') return false;
  }
  return Boolean(b?.front);
}

const FOLDED_WING_REST = [0.06, 0.0, -0.22, 0.04];

function resolveDims(b, dna, dims) {
  const h = dims?.heightM ?? dna?.heightM ??
    (b?.joint?.pivotLocal?.y > 0.02 ? Math.max(0.12, b.joint.pivotLocal.y * 1.9) : 1.0);
  const rawL = dims?.lengthM ?? dna?.lengthM;
  const heightM = Math.max(0.05, h);
  const lengthM = Math.max(0.05, rawL ?? heightM);
  // Upright bipeds have narrow sagittal chest depth L relative to stature H;
  // scale attack lunge reach against standing stride reference rather than raw chest thickness or full height.
  const isUprightBiped = dna?.archetype === 'biped' && (heightM / lengthM > 1.8 || rawL == null);
  const lungeRefM = isUprightBiped
    ? Math.max(rawL != null ? lengthM : 0, 0.45 * heightM)
    : lengthM;
  return { heightM, lengthM, lungeRefM, isUprightBiped };
}

function isLegLikeBone(b) {
  const name = b?.joint?.name || '';
  return b?.role === 'leg' || b?.role === 'front' || b?.role === 'hind' || /^(?:leg|front|hind)_/.test(name);
}

function isFootLikeBone(b) {
  const name = b?.joint?.name || '';
  return Boolean(b?.end) || /^(?:paw|hoof|foot)(?:_|$)/.test(name) || /_(?:paw|hoof|foot)$/.test(name);
}

function isHindLimbBone(b, d) {
  const name = b?.joint?.name || '';
  if (/^hind_/i.test(name) || /_(?:BL|BR|RL|RR)(?:_|$)/i.test(name)) return true;
  if (/^front_/i.test(name) || /_(?:FL|FR)(?:_|$)/i.test(name)) return false;
  return !isFrontLimb(b, d);
}

function resolveBoneSide(b) {
  const name = b?.joint?.name || '';
  if (/_(?:L|FL|BL|RL)(?:_|$)/i.test(name)) return -1;
  if (/_(?:R|FR|BR|RR)(?:_|$)/i.test(name)) return 1;
  return b?.side === -1 || b?.side === 1 ? b.side : 1;
}

function canonicalLegBendSign(b, d, front) {
  const name = b?.joint?.name || '';
  const lim = b?.joint?.limits?.rx;
  if (lim && lim[0] === 0 && lim[1] > 0) return 1;
  if (lim && lim[1] === 0 && lim[0] < 0) return -1;
  if (/^leg_F[LR]/.test(name) || /^front_[LR]/.test(name)) return 1;
  if (/^leg_[BR][LR]/.test(name) || /^hind_[LR]/.test(name)) return -1;
  if (d?.archetype === 'quadruped') return front ? 1 : -1;
  if (d?.archetype === 'avian' || d?.archetype === 'avian_winged' || d?.archetype === 'winged_drake') return -1;
  if (b?.bendSign === -1 || b?.bendSign === 1) return b.bendSign;
  return 1;
}

function resolveLimitAwareLegSign(b, d, front) {
  const lim = b?.joint?.limits?.rx;
  if (lim && lim[0] === 0 && lim[1] > 0) return 1;
  if (lim && lim[1] === 0 && lim[0] < 0) return -1;
  if (lim && Math.abs(lim[0]) > Math.abs(lim[1]) * 1.5 && lim[0] < 0) return -1;
  if (lim && Math.abs(lim[1]) > Math.abs(lim[0]) * 1.5 && lim[1] > 0) return 1;
  return canonicalLegBendSign(b, d, front);
}

function applyLegPitchSafe(b, d, front, upperDelta, lowerFlexMag = null, upperRange = null) {
  const r = b.joint.rotation;
  const limRx = b.joint.limits?.rx;
  if (!b.lower) {
    // Cap upper leg pitch so hip/shoulder sockets never tear open during attack or collapse
    const next = r.x + upperDelta;
    const lo = upperRange ? upperRange[0] : (!front && d?.archetype === 'quadruped' ? -0.56 : -0.78);
    const hi = upperRange ? upperRange[1] : (!front && d?.archetype === 'quadruped' ? 0.44 : 0.58);
    let clamped = Math.max(lo, Math.min(hi, next));
    if (limRx) clamped = clampVal(clamped, limRx[0], limRx[1]);
    r.x = clamped;
  } else {
    const sign = resolveLimitAwareLegSign(b, d, front);
    const flex = lowerFlexMag != null ? Math.abs(lowerFlexMag) : Math.abs(upperDelta) * 0.45;
    const candidate = r.x + sign * flex;
    let clamped = sign > 0 ? Math.max(0, Math.min(1.15, candidate)) : Math.min(0, Math.max(-1.15, candidate));
    if (limRx) clamped = clampVal(clamped, limRx[0], limRx[1]);
    r.x = clamped;
  }
}

function applyArmSafe(b, upperRx, upperRy, upperRz, lowerFlexMag) {
  const r = b.joint.rotation;
  const lim = b.joint.limits;
  if (b.lower) {
    const target = -Math.abs(lowerFlexMag);
    r.x = lim?.rx ? clampVal(Math.min(0, target), lim.rx[0], Math.min(0, lim.rx[1])) : Math.min(0, target);
  } else {
    r.x += upperRx;
    r.y += upperRy;
    r.z += upperRz;
    if (lim) {
      r.x = clampVal(r.x, lim.rx[0], lim.rx[1]);
      r.y = clampVal(r.y, lim.ry[0], lim.ry[1]);
      r.z = clampVal(r.z, lim.rz[0], lim.rz[1]);
    }
  }
}

export function sampleSpeciesGelDeform(clip, t, heightM = 1.0) {
  const H = Math.max(0.05, Number.isFinite(heightM) ? heightM : 1.0);
  const spec = EXTENDED_CREATURE_CLIPS[clip];
  const dur = spec?.duration ?? 1.25;
  const u = phase01(t, dur);
  const phi = u * TAU;
  let sx = 1;
  let sy = 1;
  let sz = 1;
  let ox = 0;
  let oy = 0;
  let oz = 0;
  let rx = 0;
  let ry = 0;
  let rz = 0;
  let coreRot = [0, 0, 0];
  let crestRot = [0, 0, 0];
  let stage = 'idle';

  if (clip === 'slime_split_pulse') {
    if (u < 0.36) {
      const k = smooth(u / 0.36);
      sx = 1 + 0.36 * k;
      sy = 1 - 0.25 * k;
      sz = 1 - 0.08 * k;
      rz = 0.08 * sin(PI * k);
      stage = 'fission_stretch';
    } else if (u < 0.62) {
      const k = smooth((u - 0.36) / 0.26);
      sx = 1.36 - 0.54 * k;
      sy = 0.75 + 0.51 * k;
      sz = 0.92 + 0.08 * k;
      oy = 0.045 * H * sin(PI * k);
      rz = -0.10 * sin(PI * k);
      stage = 'pinch_recoil';
    } else {
      const k = (u - 0.62) / 0.38;
      const damp = (1 - k) * sin(4 * PI * k);
      sx = 0.82 + 0.18 * smooth(k) + 0.14 * damp;
      sy = 1.26 - 0.26 * smooth(k) - 0.12 * damp;
      sz = 1 + 0.05 * damp;
      rz = 0.12 * damp;
      stage = 'wobble_settle';
    }
    ry = 0.18 * sin(phi);
    coreRot = [0.22 * sin(2 * phi), 0.42 * sin(phi), 0.32 * cos(2 * phi)];
    crestRot = [-0.26 * sin(2 * phi - 0.5), 0.28 * cos(phi), 0.24 * sin(2 * phi - 0.5)];
  } else if (clip === 'slime_absorb') {
    if (u < 0.32) {
      const k = smooth(u / 0.32);
      sx = 1 + 0.08 * k;
      sy = 1 - 0.22 * k;
      sz = 1 + 0.30 * k;
      oz = 0.18 * H * k;
      rx = 0.26 * k;
      stage = 'engulf_surge';
    } else if (u < 0.70) {
      const k = smooth((u - 0.32) / 0.38);
      sx = 1.08 + 0.10 * sin(PI * k);
      sy = 0.78 + 0.54 * sin(PI * (0.2 + 0.8 * k));
      sz = 1.30 - 0.16 * k;
      oz = 0.18 * H * (1 - 0.35 * k);
      oy = 0.035 * H * sin(PI * k);
      rx = 0.26 - 0.38 * k;
      stage = 'dome_swell';
    } else {
      const k = (u - 0.70) / 0.30;
      const rip = (1 - k) * sin(5 * PI * k);
      sx = 1.08 - 0.08 * smooth(k) + 0.09 * rip;
      sy = 1.08 - 0.08 * smooth(k) - 0.09 * rip;
      sz = 1.14 - 0.14 * smooth(k) + 0.07 * rip;
      oz = 0.117 * H * (1 - smooth(k));
      rx = -0.12 * (1 - smooth(k)) + 0.08 * rip;
      stage = 'gel_ripple';
    }
    ry = 0.12 * sin(2 * phi);
    coreRot = [0.30 * sin(phi), 0.55 * sin(phi), 0.22 * cos(2 * phi)];
    crestRot = [0.34 * cos(phi - 0.4), -0.25 * sin(phi), 0.26 * sin(3 * phi)];
  } else if (clip === 'ghost_phase_wail') {
    const wail = 0.5 + 0.5 * sin(phi - 0.3);
    const shimmer = sin(3 * phi);
    sx = 0.94 - 0.08 * wail + 0.05 * shimmer;
    sy = 1.04 + 0.18 * wail;
    sz = 0.96 + 0.06 * cos(2 * phi);
    oy = (0.04 + 0.06 * wail) * H;
    rx = -0.14 * wail + 0.06 * cos(phi);
    ry = 0.16 * sin(phi);
    rz = 0.10 * cos(phi);
    coreRot = [0.18 * sin(2 * phi), 0.36 * sin(phi), 0.16 * cos(phi)];
    crestRot = [-0.20 * wail, 0.18 * sin(phi), 0.12 * shimmer];
    stage = wail > 0.55 ? 'phase_wail_peak' : 'spectral_drift';
  } else if (clip === 'elemental_core_surge') {
    const charge = u < 0.38 ? 1 - smooth((u - 0.28) / 0.10) : 0;
    const burst = bellWindow(u, 0.30, 0.78);
    const ripple = (1 - u) * sin(6 * PI * u) * (u > 0.65 ? 1 : 0);
    sx = 1 + 0.14 * charge - 0.10 * burst + 0.08 * ripple;
    sy = 1 - 0.14 * charge + 0.24 * burst - 0.06 * ripple;
    sz = 1 + 0.12 * charge - 0.08 * burst + 0.06 * ripple;
    oy = (0.02 * charge + 0.11 * burst) * H;
    rx = 0.14 * charge - 0.22 * burst;
    ry = 0.22 * sin(phi);
    rz = 0.08 * sin(2 * phi);
    coreRot = [0.24 * burst, 0.62 * sin(2 * phi), 0.28 * cos(2 * phi)];
    crestRot = [-0.24 * burst, 0.20 * cos(phi), 0.18 * sin(3 * phi)];
    stage = burst > 0.35 ? 'core_nova_surge' : charge > 0.3 ? 'core_compress' : 'harmonic_hover';
  }

  sx = clampVal(sx, 0.65, 1.48);
  sy = clampVal(sy, 0.65, 1.48);
  sz = clampVal(sz, 0.65, 1.48);
  oy = Math.max(0, oy);

  return Object.freeze({
    scale: Object.freeze([sx, sy, sz]),
    offsetM: Object.freeze([ox, oy, oz]),
    rot: Object.freeze([rx, ry, rz]),
    coreRot: Object.freeze(coreRot),
    crestRot: Object.freeze(crestRot),
    stage,
    u,
  });
}

export function applySpeciesAuthenticPose(clip, b, d, elapsed, beat, dims) {
  const spec = EXTENDED_CREATURE_CLIPS[clip];
  if (!spec || !b?.joint || b.joint.name === 'root') return false;
  const { joint, role, segment: seg } = b;
  const r = joint.rotation;
  const p = joint.position;
  const name = joint.name || '';
  const body = Boolean(b.main);
  const torso = Boolean(b.body) && !body;
  const neck = role === 'neck' || role === 'head';
  const isHead = role === 'head' || name === 'head';
  const tail = role === 'tail' || role === 'segment' || role === 'abdomen';
  const ear = role === 'ear';
  const arm = role === 'arm';
  const leg = isLegLikeBone(b);
  const foot = isFootLikeBone(b);
  const wing = role === 'wing' || /^wing_/.test(name);
  const cloak = role === 'cloak' || /^cloak_/.test(name);
  const hair = role === 'hair' || /^hair_/.test(name);
  const bough = role === 'bough' || /^bough_/.test(name);
  const orb = role === 'orb' || role === 'shard' || role === 'wisp' || role === 'halo' || /^(?:orb|shard|wisp|halo)_/.test(name);
  const vine = role === 'vine' || /^vine_/.test(name);
  const mandible = role === 'mandible' || /^mandible_/.test(name);
  const antenna = role === 'antenna' || /^antenna_/.test(name);
  const s = resolveBoneSide(b);
  const hind = isHindLimbBone(b, d);
  const front = !hind;
  const share = b.share ?? 1;
  const H = dims.heightM;
  const L = dims.lengthM;
  const lungeL = dims.lungeRefM ?? L;
  const u = phase01(elapsed, spec.duration);
  const phi = u * TAU;
  const pivotY = joint.pivotLocal?.y ?? 0;
  const pivotZ = joint.pivotLocal?.z ?? 0;
  const arch = normalizeArchetypeKey(d?.archetype);

  switch (clip) {
    case 'wolf_snarl_stalk': {
      const stepPhase = phi + (front ? (s < 0 ? 0 : PI) : (s < 0 ? PI : 0));
      const step = sin(stepPhase);
      const snarl = 0.5 + 0.5 * sin(2 * phi - 0.4);
      if (body) {
        p.y -= Math.min(0.06, 0.08 * H) * (0.85 + 0.15 * cos(2 * phi));
        p.z += 0.045 * L * sin(phi);
        r.x += 0.10 + 0.04 * cos(2 * phi);
        r.y += 0.11 * sin(phi);
        r.z += 0.05 * cos(phi);
      }
      if (torso) {
        r.x += -0.09 - 0.04 * snarl;
        r.y += -0.14 * sin(phi);
        r.z += -0.05 * cos(phi);
      }
      if (role === 'neck') {
        r.x += (0.28 + 0.06 * snarl) * share;
        r.y += 0.10 * sin(phi) * share;
      }
      if (isHead) {
        r.x += (-0.18 - 0.08 * snarl) * share;
        r.y += 0.14 * sin(phi + 0.3) * share;
        r.z += 0.06 * cos(2 * phi) * share;
      }
      if (ear) {
        r.x += 0.32 + 0.08 * snarl;
        r.z += s * (-0.18 - 0.06 * sin(4 * phi));
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, (front ? 0.28 : 0.24) * step + (front ? -0.12 : 0.10), 0.34 + 0.18 * Math.max(0, -step));
      } else if (foot) {
        r.x += -0.16 * step;
      }
      if (arm) applyArmSafe(b, -0.35 + 0.20 * step, 0, s * 0.12, 0.45);
      if (tail) {
        r.x += 0.14 + 0.05 * snarl;
        r.y += 0.24 * sin(phi - seg * 0.55);
      }
      break;
    }

    case 'bear_rear_roar': {
      // Sustained dramatic upright rear-up peak (~ -0.98 rad combined pelvis+torso), wide roaring jaw,
      // chest-heave shudder, high wide threatening forelegs, then heavy grounded all-fours drop.
      const rise = u < 0.24 ? smooth(u / 0.24) : u < 0.74 ? 1 : 1 - smooth((u - 0.74) / 0.26);
      const rear = 0.16 + 0.84 * rise;
      const heave = sin(4 * PI * u) * rise;
      const sway = sin(2 * PI * u) * rise;
      const settleDrop = bellWindow(u, 0.72, 1.0);
      if (body) {
        p.y += (arch === 'biped' ? 0 : (0.08 * H * rise - Math.min(0.035, 0.03 * H) * settleDrop));
        p.z -= 0.07 * L * rear;
        r.x += (arch === 'biped' ? -0.22 : -0.62) * rear + 0.06 * settleDrop;
        r.y += 0.12 * sway;
        r.z += 0.05 * heave;
      }
      if (torso) {
        r.x += -0.36 * rear + 0.05 * heave;
        r.y += 0.16 * sway;
      }
      if (neck) {
        // Counter-pitch head forward to glare at target while roaring
        r.x += (arch === 'biped' ? -0.26 : 0.36) * rear * share - 0.08 * heave * share;
        r.y += 0.16 * sway * share;
      }
      if (ear) {
        r.x += 0.26 * rear;
        r.z += s * 0.18 * rear;
      }
      if (leg && !foot) {
        if (front && arch !== 'biped') {
          if (!b.lower) {
            r.x = clampVal(r.x - 1.06 * rear + s * 0.14 * sway, -1.35, 0.6);
            r.z += s * (0.44 * rear + 0.08 * heave);
            r.y += s * 0.18 * rear;
          } else {
            applyLegPitchSafe(b, d, true, 0, 0.56 * rear);
          }
        } else {
          // Hind legs stand like grounded pillars carrying the reared bear's weight
          applyLegPitchSafe(b, d, false, (arch === 'biped' ? -0.18 : 0.60) * rear, 0.24 * rear + 0.16 * settleDrop, [-0.56, 0.72]);
        }
      } else if (foot) {
        r.x += (front ? 0.30 : -0.18) * rear;
      }
      if (arm) {
        applyArmSafe(b, -1.10 * rear + s * 0.18 * sway, s * 0.24 * rear, s * 0.48 * rear, 0.58 * rear);
      }
      if (tail) {
        r.x += 0.24 * rear;
        r.y += 0.14 * sway;
      }
      break;
    }

    case 'boar_mud_wallow': {
      const roll = sin(phi);
      const shake = sin(3 * phi);
      const rootBob = sin(2 * phi);
      if (body) {
        p.y -= Math.min(0.08, 0.10 * H) * (0.68 + 0.32 * (0.5 + 0.5 * rootBob));
        r.x += 0.16 + 0.08 * rootBob;
        r.z += 0.24 * roll;
        r.y += 0.14 * cos(phi);
      }
      if (torso) {
        r.x += 0.12;
        r.z += 0.18 * sin(phi + 0.4);
        r.y += 0.16 * cos(phi);
      }
      if (neck) {
        r.x += (0.34 + 0.14 * rootBob) * share;
        r.y += 0.30 * shake * share;
        r.z += 0.18 * cos(3 * phi) * share;
      }
      if (ear) {
        r.z += s * (0.22 + 0.24 * sin(3 * phi + 0.5));
        r.x += 0.12 * shake;
      }
      if (leg && !foot) {
        const kick = sin(2 * phi + (front ? 0 : PI) + (s < 0 ? 0 : 1.2));
        applyLegPitchSafe(b, d, front, (front ? -0.34 : 0.26) + 0.22 * kick, 0.44 + 0.18 * Math.abs(kick));
        if (!b.lower) r.z += s * 0.16 * (0.5 + 0.5 * roll);
      } else if (foot) {
        r.x += 0.24 * Math.abs(roll);
      }
      if (tail) {
        r.y += 0.42 * sin(4 * phi);
        r.x += 0.18;
      }
      break;
    }

    case 'slime_split_pulse':
    case 'slime_absorb': {
      const gel = sampleSpeciesGelDeform(clip, elapsed, H);
      if (body) {
        p.x += gel.offsetM[0];
        p.y += gel.offsetM[1];
        p.z += gel.offsetM[2];
        r.x += gel.rot[0];
        r.y += gel.rot[1];
        r.z += gel.rot[2];
        setJointScale(joint, gel.scale[0], gel.scale[1], gel.scale[2]);
      } else if (role === 'core') {
        r.x += gel.coreRot[0];
        r.y += gel.coreRot[1];
        r.z += gel.coreRot[2];
      } else if (role === 'crest' || neck || torso) {
        r.x += gel.crestRot[0];
        r.y += gel.crestRot[1];
        r.z += gel.crestRot[2];
      }
      break;
    }

    case 'spider_web_drop': {
      const dropBob = 0.5 + 0.5 * cos(phi);
      const twist = sin(phi);
      const strike = sin(2 * phi);
      if (body) {
        p.y += (0.12 + 0.14 * dropBob) * H;
        r.x += 0.26 + 0.10 * sin(phi);
        r.y += 0.24 * twist;
        r.z += 0.08 * cos(phi);
      }
      if (torso) {
        r.x += 0.12 * sin(phi);
        r.y += -0.10 * twist;
      }
      if (neck) {
        r.x += (0.14 + 0.08 * strike) * share;
        r.y += 0.12 * twist * share;
      }
      if (arm) {
        applyArmSafe(b, -0.48 - 0.22 * strike, s * 0.20, s * (0.38 + 0.16 * strike), 0.32);
      }
      if (leg && !foot) {
        const isFrontPair = seg <= 2 || front;
        if (b.lower) {
          applyLegPitchSafe(b, d, isFrontPair, 0, isFrontPair ? 0.30 + 0.14 * Math.abs(strike) : 0.22);
        } else {
          r.z += s * (isFrontPair ? 0.24 + 0.16 * Math.max(0, strike) : 0.36 + 0.12 * dropBob);
          r.y += s * (isFrontPair ? 0.26 + 0.18 * strike : -0.22 - 0.10 * cos(phi + seg * 0.6));
          r.x += isFrontPair ? -0.18 * strike : 0.16;
        }
      }
      if (tail) {
        r.x += -0.28 - 0.10 * sin(phi);
        r.y += -0.14 * twist;
      }
      break;
    }

    case 'spider_threat_rear': {
      const rear = 0.35 + 0.65 * (0.5 + 0.5 * sin(phi - 0.4));
      const waveL = sin(2 * phi);
      const waveR = sin(2 * phi + 1.15);
      const wave = s < 0 ? waveL : waveR;
      if (body) {
        p.y += Math.min(0.08, 0.11 * H) * rear;
        r.x += -0.44 * rear;
        r.y += 0.12 * sin(phi);
      }
      if (torso) {
        r.x += -0.15 * rear;
      }
      if (neck) {
        r.x += -0.18 * rear * share;
        r.y += 0.14 * sin(2 * phi) * share;
      }
      if (arm) {
        applyArmSafe(b, -0.68 * rear - 0.22 * wave, s * 0.16, s * (0.46 * rear + 0.12 * wave), 0.30);
      }
      if (leg && !foot) {
        const isThreatPair = seg === 1 || seg === 2 || (seg === 0 && front);
        if (b.lower) {
          applyLegPitchSafe(b, d, isThreatPair, 0, isThreatPair ? 0.35 * rear : 0.18 * rear);
        } else if (isThreatPair) {
          const boost = seg === 1 ? 1.0 : 0.72;
          r.z += s * (0.72 * rear + 0.26 * wave) * boost;
          r.y += s * (0.38 * rear + 0.18 * cos(2 * phi + (s < 0 ? 0 : 1.1))) * boost;
          r.x += (-0.34 * rear - 0.18 * wave) * boost;
        } else {
          // Slight upward coxa compensation so rear anchor tarsi stay flush at y=0
          r.z += s * (0.24 * rear);
          r.y += s * (-0.16 * rear);
        }
      }
      if (tail) {
        r.x += 0.24 * rear;
      }
      break;
    }

    case 'bat_echo_screech': {
      const flare = 0.35 + 0.65 * (0.5 + 0.5 * sin(phi));
      const sonar = sin(3 * phi);
      if (body) {
        p.y += (0.10 + 0.05 * sin(2 * phi)) * H;
        r.x += -0.14 - 0.08 * flare;
        r.z += 0.08 * sin(phi);
      }
      if (torso) {
        r.x += -0.10 * flare;
        r.y += 0.10 * cos(phi);
      }
      if (wing) {
        const fold = b.fold ?? 0;
        const lag = fold * 0.32;
        const flap = sin(phi - lag);
        r.z = s * ((fold === 0 ? 0.42 : fold === 1 ? 0.22 : -0.14) + (fold === 0 ? 0.40 : 0.26) * flap);
        r.y = s * ((fold === 0 ? 0.14 : 0.06) - 0.20 * flare);
        r.x = fold === 0 ? 0.14 * cos(phi) : 0.05 * flap;
      }
      if (neck) {
        r.x += (-0.18 * flare + 0.06 * sonar) * share;
        r.y += 0.26 * cos(phi) * share;
        r.z += 0.20 * sin(phi) * share;
      }
      if (ear) {
        r.x += -0.22 + 0.24 * sin(4 * phi + s * 1.2);
        r.z += s * (0.26 + 0.20 * cos(4 * phi));
        r.y += s * 0.24 * sin(3 * phi);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, false, 0.22 + 0.10 * flare, 0.42);
      }
      if (tail) {
        r.x += 0.18 * flare;
      }
      break;
    }

    case 'bat_swoop_dive': {
      const plunge = bellWindow(u, 0.08, 0.64);
      const flare = bellWindow(u, 0.54, 1.0);
      const alt = 0.28 * (1 - 0.72 * plunge) + 0.10 * flare;
      if (body) {
        p.y += Math.max(0.06, alt) * H;
        p.z += 0.24 * L * sin(PI * u);
        r.x += 0.52 * plunge - 0.44 * flare;
        r.z += 0.22 * sin(2 * PI * u);
      }
      if (torso) {
        r.x += 0.16 * plunge - 0.18 * flare;
      }
      if (wing) {
        const fold = b.fold ?? 0;
        if (fold === 0) {
          r.y = s * (0.64 * plunge - 0.16 * flare);
          r.z = s * (-0.22 * plunge + 0.78 * flare + 0.12 * sin(2 * phi));
          r.x = 0.24 * plunge - 0.28 * flare;
        } else {
          r.y = s * (0.48 * plunge - 0.12 * flare);
          r.z = s * (-0.42 * plunge + 0.34 * flare);
          r.x = 0.08 * plunge - 0.10 * flare;
        }
      }
      if (neck) {
        r.x += (-0.24 * plunge + 0.18 * flare) * share;
      }
      if (ear) {
        r.x += 0.36 * plunge - 0.18 * flare;
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, false, 0.34 * plunge - 0.54 * flare, 0.22 * plunge + 0.48 * flare);
      } else if (foot) {
        r.x += -0.20 * plunge + 0.34 * flare;
      }
      if (tail) {
        r.x += -0.26 * plunge + 0.34 * flare;
      }
      break;
    }

    case 'lizard_swim_ambush': {
      const lunge = bellWindow(u, 0.52, 0.88);
      const glide = 1 - 0.65 * lunge;
      const sWave = sin(2 * phi);
      if (body) {
        p.y -= Math.min(0.08, 0.08 * H) * glide;
        p.z += 0.26 * lungeL * lunge;
        r.x += (arch === 'biped' ? 0.24 : 0.10) * glide + 0.14 * lunge;
        r.y += 0.24 * sWave * glide;
        r.z += 0.08 * cos(2 * phi) * glide;
      }
      if (torso) {
        r.x += 0.18 * glide - 0.08 * lunge;
        r.y += 0.26 * sin(2 * phi - 0.75) * glide - 0.18 * lunge;
      }
      if (neck) {
        r.x += (-0.12 * glide + 0.26 * lunge) * share;
        r.y += -0.20 * sWave * glide * share;
      }
      if (arm) {
        applyArmSafe(b, 0.44 * glide - 1.15 * lunge, s * (-0.15 * glide + 0.22 * lunge), s * (0.14 * glide + 0.34 * lunge), 0.45 * glide + 0.24 * lunge);
      }
      if (leg && !foot) {
        const kick = sin(2 * phi + (s < 0 ? 0 : PI));
        applyLegPitchSafe(b, d, front, -0.32 * glide + 0.26 * kick * glide + (front ? -0.36 : 0.28) * lunge, 0.48 * glide + 0.32 * lunge);
      }
      if (tail) {
        r.y += (0.40 + 0.20 * lunge) * sin(2 * phi - (seg + 1) * 0.85);
        r.x += -0.08 * glide;
      }
      break;
    }

    case 'shamble_lunge': {
      const lunge = bellWindow(u, 0.48, 0.88);
      const limp = 1 - lunge;
      const stagger = sin(phi);
      if (body) {
        p.y -= Math.min(0.022, 0.015 * H) * (0.4 + 0.6 * Math.abs(stagger));
        p.z += 0.24 * lungeL * lunge;
        r.x += 0.12 * limp + 0.18 * lunge;
        r.z += 0.14 * limp * (0.5 + 0.5 * stagger) - 0.05 * lunge;
        r.y += 0.14 * stagger * limp;
      }
      if (torso) {
        r.x += 0.18 * limp + 0.18 * lunge;
        r.z += 0.18 * limp;
        r.y += 0.20 * stagger * limp;
      }
      if (neck) {
        r.x += (0.16 * limp - 0.18 * lunge) * share;
        r.z += -0.22 * (1 - 0.5 * lunge) * share;
        r.y += -0.14 * stagger * share;
      }
      if (arm) {
        const asym = s < 0 ? -0.24 * limp : 0.14 * limp;
        applyArmSafe(
          b,
          -0.46 * limp + asym - 1.24 * lunge,
          s * (0.12 * limp - 0.18 * lunge),
          s * (0.18 * limp + 0.24 * lunge),
          0.62 * limp + 0.24 * lunge
        );
      }
      if (leg && !foot) {
        const drag = s < 0 ? 0.20 * limp : -0.28 * Math.max(0, stagger) * limp;
        applyLegPitchSafe(b, d, front, drag + (s < 0 ? -0.38 : 0.20) * lunge, 0.26 + 0.44 * lunge + (s > 0 ? 0.18 * limp : 0.08 * limp));
      }
      break;
    }

    case 'corpse_feast': {
      const check = bellWindow(u, 0.62, 0.88);
      const gnaw = sin(4 * phi) * (1 - check);
      const tear = cos(4 * phi) * (1 - check);
      if (body) {
        p.y -= Math.min(0.075, 0.065 * H) * (1 - 0.25 * check);
        r.x += (arch === 'biped' ? 0.24 : 0.16) * (1 - 0.35 * check);
        r.y += 0.10 * tear;
      }
      if (torso) {
        r.x += 0.26 * (1 - 0.45 * check);
        r.y += 0.14 * tear + 0.18 * check;
      }
      if (neck) {
        r.x += (0.34 + 0.16 * gnaw - 0.48 * check) * share;
        r.y += (0.18 * tear + 0.44 * check) * share;
        r.z += (0.10 * tear + 0.16 * check) * share;
      }
      if (ear) {
        r.x += 0.22 * (1 - check) - 0.24 * check;
        r.z += s * 0.20 * check;
      }
      if (arm) {
        applyArmSafe(
          b,
          -0.74 * (1 - 0.35 * check) + 0.24 * s * gnaw,
          s * -0.18,
          s * (0.12 - 0.16 * Math.abs(gnaw)),
          0.62 + 0.22 * Math.abs(gnaw)
        );
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, arch === 'biped' ? -0.44 : (front ? -0.22 : 0.20), arch === 'biped' ? 0.74 : 0.38);
      }
      if (tail) {
        r.y += 0.22 * tear;
      }
      break;
    }

    case 'boulder_heave': {
      const pickup = u < 0.34 ? 1 - smooth((u - 0.22) / 0.12) : 0;
      const lift = bellWindow(u, 0.24, 0.70);
      const throwW = bellWindow(u, 0.58, 1.0);
      if (body) {
        // Keep feet planted on y=0 through deep squat pickup, overhead lift, and heavy throw
        p.y += (-Math.min(0.045, 0.022 * H) * pickup - Math.min(0.025, 0.015 * H) * throwW);
        p.z += -0.06 * lungeL * lift + 0.22 * lungeL * throwW;
        r.x += 0.18 * pickup - 0.14 * lift + 0.20 * throwW;
        r.y += 0.18 * lift - 0.32 * throwW;
      }
      if (torso) {
        r.x += 0.20 * pickup - 0.22 * lift + 0.20 * throwW;
        r.y += 0.20 * lift - 0.34 * throwW;
      }
      if (neck) {
        r.x += (0.24 * pickup - 0.28 * lift + 0.14 * throwW) * share;
        r.y += (-0.12 * lift + 0.20 * throwW) * share;
      }
      if (arm) {
        const armRx = -0.58 * pickup - 1.50 * lift + (-0.28 + 0.36 * smooth((u - 0.65) / 0.30)) * throwW;
        const armRz = s * (-0.12 * pickup + 0.18 * lift + 0.28 * throwW);
        const armRy = s * (-0.22 * pickup - 0.12 * lift + 0.18 * throwW);
        const elbow = 0.44 * pickup + 0.82 * lift + 0.26 * throwW;
        applyArmSafe(b, armRx, armRy, armRz, elbow);
      }
      if (leg && !foot) {
        const upRx = -0.46 * pickup - 0.08 * lift + (s < 0 ? -0.34 : 0.22) * throwW;
        const knee = 0.78 * pickup + 0.16 * lift + (s < 0 ? 0.56 : 0.34) * throwW;
        applyLegPitchSafe(b, d, front, upRx, knee);
      }
      break;
    }

    case 'troll_regen_crouch': {
      const breath = sin(phi);
      const pulse = 0.5 + 0.5 * breath;
      const shudder = sin(12 * PI * u) * Math.exp(-(((u - 0.5) * 3.8) ** 2));
      if (body) {
        p.y -= Math.min(0.065, 0.045 * H) * (0.90 + 0.10 * (1 - pulse));
        r.x += 0.20 - 0.05 * pulse;
        r.z += 0.07 * shudder;
      }
      if (torso) {
        r.x += 0.26 - 0.10 * breath;
        r.z += 0.10 * shudder;
        r.y += 0.06 * shudder;
      }
      if (neck) {
        r.x += (0.28 - 0.10 * breath) * share;
        r.y += 0.12 * shudder * share;
        r.z += 0.08 * shudder * share;
      }
      if (ear) {
        r.z += s * (-0.18 + 0.16 * shudder);
      }
      if (arm) {
        applyArmSafe(
          b,
          -0.72 - 0.12 * breath,
          s * (-0.30 + 0.08 * shudder),
          s * (-0.26 + 0.08 * breath + 0.14 * shudder),
          1.10 + 0.14 * pulse
        );
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.42 - 0.05 * (1 - pulse), 0.74 + 0.08 * (1 - pulse));
      }
      break;
    }

    case 'goatman_ram_butt': {
      const windup = u < 0.38 ? 1 - smooth((u - 0.28) / 0.10) : 0;
      const charge = bellWindow(u, 0.32, 0.78);
      const recoil = bellWindow(u, 0.70, 1.0);
      const scrape = sin(6 * PI * clampVal(u / 0.38, 0, 1)) * windup;
      if (body) {
        // Keep hooves grounded on y=0 and route dramatic forward horn-butt lean onto torso/neck/head
        p.y -= Math.min(0.02, 0.015 * H) * (0.6 * windup + 0.8 * charge);
        p.z += -0.10 * lungeL * windup + 0.32 * lungeL * charge - 0.08 * lungeL * recoil;
        r.x += 0.12 * windup + 0.14 * charge - 0.14 * recoil;
      }
      if (torso) {
        r.x += 0.24 * windup + 0.34 * charge - 0.18 * recoil;
      }
      if (neck) {
        r.x += (0.34 * windup + 0.44 * charge - 0.28 * recoil) * share;
        r.y += 0.20 * sin(8 * PI * u) * recoil * share;
      }
      if (ear) {
        r.x += 0.28 * charge;
      }
      if (arm) {
        applyArmSafe(b, 0.42 * windup + 0.56 * charge - 0.32 * recoil, 0, s * (0.20 * charge + 0.28 * recoil), 0.72 * windup + 0.48 * charge + 0.34 * recoil);
      }
      if (leg && !foot) {
        const pawScrape = s > 0 && (front || arch === 'biped') ? (-0.34 + 0.34 * scrape) * windup : 0;
        const chargeStep = (s < 0 ? -0.44 : 0.24) * charge;
        applyLegPitchSafe(b, d, front, pawScrape + chargeStep - 0.16 * recoil, 0.32 * windup + (s < 0 ? 0.56 : 0.44) * charge + 0.28 * recoil);
      }
      if (tail) {
        r.x += -0.24 * charge + 0.22 * recoil;
      }
      break;
    }

    case 'rat_burrow_scurry': {
      const lookW = bellWindow(u, 0.64, 1.0);
      const digW = 1 - lookW;
      const digCycle = sin(6 * phi + (s < 0 ? 0 : PI));
      if (body) {
        p.y -= Math.min(0.04, 0.07 * H) * digW;
        p.z += 0.04 * L * sin(2 * phi) * digW;
        r.x += 0.16 * digW - 0.18 * lookW;
        r.y += 0.10 * sin(3 * phi) * digW;
      }
      if (torso) {
        r.x += 0.20 * digW - 0.16 * lookW;
        r.y += 0.14 * cos(3 * phi) * digW + 0.18 * sin(4 * phi) * lookW;
      }
      if (neck) {
        r.x += (0.30 * digW - 0.32 * lookW) * share;
        r.y += (0.14 * sin(6 * phi) * digW + 0.42 * sin(6 * phi) * lookW) * share;
      }
      if (ear) {
        r.x += 0.18 * digW - 0.30 * lookW;
        r.z += s * (0.12 * digW + 0.24 * sin(8 * phi) * lookW);
      }
      if (leg && !foot) {
        if (front) {
          applyLegPitchSafe(b, d, true, (-0.34 + 0.42 * digCycle) * digW - 0.46 * lookW, 0.36 * digW + 0.48 * lookW);
        } else {
          applyLegPitchSafe(b, d, false, 0.22 * digW + 0.14 * lookW, 0.28 * digW + 0.24 * lookW);
        }
      } else if (foot) {
        r.x += (front ? 0.28 * digCycle * digW : 0.10);
      }
      if (tail) {
        r.y += (0.42 * sin(4 * phi - seg * 0.7)) * digW + 0.16 * sin(2 * phi) * lookW;
        r.x += 0.14 * digW - 0.10 * lookW;
      }
      break;
    }

    case 'bandit_whistle_signal': {
      const whistle = u < 0.48 ? 1 - smooth((u - 0.36) / 0.12) : 0;
      const rally = bellWindow(u, 0.42, 1.0);
      const rallyWave = sin(3 * PI * clampVal((u - 0.42) / 0.58, 0, 1));
      if (body) {
        r.y += -0.10 * whistle + 0.22 * (1 - 2 * clampVal((u - 0.42) / 0.58, 0, 1)) * rally;
      }
      if (torso) {
        r.x += -0.08 * whistle + 0.08 * rally;
        r.y += -0.14 * whistle + 0.26 * rallyWave * rally;
      }
      if (neck) {
        r.x += (-0.16 * whistle - 0.06 * rally) * share;
        r.y += (-0.22 * sin(2 * PI * u) * whistle + 0.34 * rallyWave * rally) * share;
      }
      if (arm) {
        if (s > 0) {
          // Right arm: fingers to mouth for whistle, then sweeping overhead rally wave
          applyArmSafe(
            b,
            -1.08 * whistle + (-1.12 + 0.38 * rallyWave) * rally,
            -0.36 * whistle + 0.24 * rallyWave * rally,
            -0.22 * whistle + (0.48 + 0.14 * rallyWave) * rally,
            1.18 * whistle + 0.28 * rally
          );
        } else {
          // Left arm: poised at side during whistle, then counter-beckon during rally
          applyArmSafe(
            b,
            -0.22 * whistle - 0.82 * rally,
            0.14 * rally,
            -0.16 * whistle - 0.40 * rally,
            0.46 * whistle + 0.38 * rally
          );
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, false, (s < 0 ? -0.18 : 0.12) * rally, (s < 0 ? 0.30 : 0.16) * rally + 0.08 * whistle);
      }
      if (cloak) {
        r.y += 0.24 * sin(phi);
        r.x += 0.12 * rally;
      }
      break;
    }

    // =========================================================================
    // 10 BotW Camp-Life Expressiveness Clips (promoted into core engine)
    // =========================================================================
    case 'roast_food': {
      const turn = sin(phi);
      const turnC = cos(phi);
      const sniffBob = sin(2 * phi);
      if (body) {
        p.y -= Math.min(0.065, 0.06 * H) * (0.9 + 0.1 * sniffBob);
        p.z += 0.025 * lungeL;
        r.x += 0.08 + 0.02 * turn;
      }
      if (torso) {
        r.x += 0.18 + 0.04 * turn;
        r.y += 0.09 * turnC;
        r.z += 0.03 * turn;
      }
      if (neck) {
        r.x += (0.16 + 0.05 * sniffBob) * share;
        r.y += 0.12 * turnC * share;
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -0.78 + 0.14 * turn, 0.08, 0.14, 0.94 - 0.16 * turnC);
        } else {
          applyArmSafe(b, -0.50 - 0.08 * turn, -0.06, -0.14, 0.80);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.26, 0.44);
      } else if (foot) {
        r.x += -0.24;
      }
      if (tail) r.y += 0.22 * turn;
      break;
    }

    case 'warm_fire': {
      const sway = sin(phi);
      const rub = sin(2 * phi);
      const rubC = cos(2 * phi);
      if (body) {
        p.y -= Math.min(0.075, 0.07 * H) * (0.86 + 0.14 * cos(phi));
        r.x += 0.06 + 0.03 * cos(phi);
      }
      if (torso) {
        r.x += 0.16 + 0.05 * cos(phi);
        r.y += 0.11 * sway;
        r.z += 0.06 * sin(2 * phi);
      }
      if (neck) {
        r.x += (0.12 + 0.05 * cos(phi)) * share;
        r.y += 0.14 * sway * share;
      }
      if (ear) r.z += s * (0.14 * sway);
      if (arm) {
        applyArmSafe(b, -0.84 + s * 0.16 * rub, -s * (0.10 + 0.08 * rubC), s * (0.12 + 0.06 * rub), 0.72 + s * 0.14 * rubC);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.28, 0.50);
      } else if (foot) {
        r.x += -0.26;
      }
      break;
    }

    case 'doze_nod': {
      const snap = bellWindow(u, 0.56, 0.88);
      const droop = (1 - snap) * (0.35 + 0.65 * Math.min(1, u / 0.56));
      const sway = sin(2 * phi);
      if (body) {
        p.y -= Math.min(0.05, 0.045 * H) * droop;
        r.x += 0.06 * droop - 0.06 * snap;
      }
      if (torso) {
        r.x += 0.24 * droop - 0.18 * snap;
        r.z += 0.10 * sway * droop;
      }
      if (neck) {
        r.x += (0.40 * droop - 0.34 * snap) * share;
        r.z += (0.16 * droop + 0.08 * sway) * share;
      }
      if (ear) {
        r.z += s * (0.24 * droop - 0.30 * snap);
      }
      if (arm) {
        applyArmSafe(b, 0.16 * droop - 0.52 * snap, 0, s * (0.12 + 0.10 * snap), 0.36 + 0.34 * snap);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.16 * droop, 0.30 * droop + 0.14 * snap);
      } else if (foot) {
        r.x += -0.14 * droop;
      }
      break;
    }

    case 'blow_alarm_horn': {
      const blast = smooth(0.5 + 0.5 * sin(phi - 0.4));
      if (body) {
        p.z -= 0.04 * lungeL * blast;
        r.x += -0.06 * blast;
      }
      if (torso) {
        r.x += -0.20 * blast;
        r.y += 0.12 * blast;
      }
      if (neck) {
        r.x += -0.24 * blast * share;
      }
      if (ear) {
        r.z += s * (-0.18 * blast);
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -1.16 - 0.14 * blast, 0.16, 0.18, 1.14);
        } else {
          applyArmSafe(b, -0.46 + 0.14 * blast, 0, -0.24, 0.70);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.16, 0.30);
      }
      break;
    }

    case 'point_taunt': {
      const jab = Math.max(0, sin(2 * phi));
      const sway = sin(phi);
      if (body) {
        p.z += 0.04 * lungeL * jab;
        r.x += 0.06;
      }
      if (torso) {
        r.x += 0.12;
        r.y += -0.22 + 0.34 * jab;
        r.z += 0.05 * sway;
      }
      if (neck) {
        r.x += -0.14 * share;
        r.y += 0.18 * sway * share;
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -1.22 - 0.14 * jab, -0.08, 0.12, 0.18);
        } else {
          applyArmSafe(b, 0.24 - 0.16 * sway, 0, -0.24, 0.84);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.14, 0.26);
      }
      if (tail) r.y += 0.34 * sin(2 * phi);
      break;
    }

    case 'rock_toss': {
      const scoop = smooth(u / 0.28) * (1 - smooth((u - 0.28) / 0.14));
      const wind = smooth((u - 0.25) / 0.22) * (1 - smooth((u - 0.50) / 0.14));
      const throwF = smooth((u - 0.50) / 0.14) * (1 - smooth((u - 0.72) / 0.28));
      if (body) {
        p.y -= Math.min(0.055, 0.045 * H) * scoop;
        p.z += -0.05 * lungeL * wind + 0.14 * lungeL * throwF;
        r.x += 0.14 * scoop - 0.06 * wind + 0.12 * throwF;
      }
      if (torso) {
        r.x += 0.18 * scoop - 0.20 * wind + 0.20 * throwF;
        r.y += 0.32 * wind - 0.36 * throwF;
      }
      if (neck) {
        r.x += (0.12 * scoop - 0.16 * wind + 0.16 * throwF) * share;
        r.y += (-0.16 * wind + 0.18 * throwF) * share;
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -0.45 * scoop - 1.32 * wind - 0.38 * throwF, 0.18 * wind - 0.18 * throwF, 0.22 * wind, 0.40 * scoop + 1.02 * wind + 0.16 * throwF);
        } else {
          applyArmSafe(b, -0.32 * wind + 0.26 * throwF, 0, -0.20, 0.52);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.34 * scoop - 0.18 * wind - 0.22 * throwF, 0.62 * scoop + 0.32 * wind + 0.38 * throwF);
      }
      break;
    }

    case 'cower_rain': {
      const chill = sin(4 * phi);
      const sway = sin(phi);
      const hunch = 0.5 + 0.5 * cos(phi);
      if (body) {
        p.y -= Math.min(0.08, 0.08 * H) * (0.82 + 0.18 * hunch);
        r.x += 0.08 + 0.04 * hunch;
      }
      if (torso) {
        r.x += 0.20 + 0.08 * hunch;
        r.y += 0.12 * sway;
        r.z += 0.10 * chill;
      }
      if (neck) {
        r.x += (0.24 + 0.08 * hunch) * share;
        r.y += 0.18 * sway * share;
        r.z += 0.12 * sway * share;
      }
      if (ear) {
        r.z += s * (0.24 + 0.12 * hunch);
      }
      if (arm) {
        applyArmSafe(b, -1.10 - 0.16 * hunch, -s * (0.24 + 0.08 * hunch), s * (0.16 + 0.08 * chill), 1.12 + 0.18 * hunch);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.34 - 0.06 * hunch, 0.62 + 0.10 * hunch);
      }
      break;
    }

    case 'campfire_banter': {
      const talk = sin(2 * phi);
      const nod = sin(3 * phi);
      const c = cos(phi);
      if (body) {
        p.y -= Math.min(0.025, 0.02 * H);
        r.x += 0.04;
      }
      if (torso) {
        r.x += 0.06 + 0.05 * c;
        r.y += 0.20 * talk;
        r.z += 0.05 * sin(phi);
      }
      if (neck) {
        r.x += 0.10 * nod * share;
        r.y += 0.24 * c * share;
      }
      if (arm) {
        applyArmSafe(b, -0.62 - s * 0.30 * talk, 0, s * 0.14, 0.86 + s * 0.18 * c);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.12, 0.22);
      }
      if (tail) r.y += 0.30 * talk;
      break;
    }

    case 'celebrate_beat': {
      const beatWave = sin(2 * phi);
      const hop = 0.5 + 0.5 * sin(4 * phi);
      if (body) {
        p.y += Math.min(0.08, 0.07 * H) * hop;
        r.x += -0.04;
      }
      if (torso) {
        r.x += -0.15;
        r.y += 0.15 * beatWave;
        r.z += 0.05 * sin(phi);
      }
      if (neck) {
        r.x += -0.20 * share;
      }
      if (ear) r.z += s * (-0.18 * hop);
      if (arm) {
        applyArmSafe(b, -0.92 - s * 0.34 * beatWave, -s * 0.14, s * 0.20, 1.06);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.16 - 0.16 * (1 - hop), 0.30 + 0.28 * (1 - hop));
      }
      break;
    }

    case 'grab_weapon': {
      const stoop = smooth(u / 0.38) * (1 - smooth((u - 0.38) / 0.24));
      const rise = smooth((u - 0.44) / 0.26);
      if (body) {
        p.y -= Math.min(0.08, 0.07 * H) * stoop;
        p.z += 0.06 * lungeL * stoop;
        r.x += 0.14 * stoop - 0.04 * rise;
      }
      if (torso) {
        r.x += 0.22 * stoop - 0.06 * rise;
        r.y += -0.16 * stoop + 0.18 * rise;
      }
      if (neck) {
        r.x += (0.24 * stoop - 0.12 * rise) * share;
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -0.62 * stoop - 0.90 * rise, 0, 0.12, 0.34 * stoop + 0.94 * rise);
        } else {
          applyArmSafe(b, -0.36 * stoop - 0.24 * rise, 0, -0.14, 0.50);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.44 * stoop - 0.14 * rise, 0.78 * stoop + 0.24 * rise);
      }
      break;
    }

    // =========================================================================
    // 12 Wave 11 Expansion Monster & Fauna Signature Clips
    // =========================================================================
    case 'dragonkin_flame_roar': {
      const inhale = u < 0.38 ? 1 - smooth((u - 0.26) / 0.12) : 0;
      const blast = bellWindow(u, 0.28, 0.84);
      const tremor = sin(10 * PI * u) * blast;
      if (body) {
        p.y -= Math.min(0.04, 0.025 * H) * inhale;
        p.z += -0.07 * lungeL * inhale + 0.16 * lungeL * blast;
        r.x += -0.16 * inhale + 0.14 * blast;
        r.y += 0.10 * sin(2 * PI * u) * blast;
      }
      if (torso) {
        r.x += -0.26 * inhale + 0.20 * blast;
        r.y += 0.16 * sin(2 * PI * u) * blast;
      }
      if (neck) {
        r.x += (-0.28 * inhale + 0.18 * blast + 0.06 * tremor) * share;
        r.y += 0.22 * sin(2 * PI * u) * blast * share;
      }
      if (wing) {
        const fold = b.fold ?? 0;
        r.z = s * ((fold === 0 ? 0.52 : 0.26) * inhale + (fold === 0 ? 0.88 : 0.42) * blast);
        r.y = s * (-0.18 * inhale + 0.28 * blast);
      }
      if (arm) {
        applyArmSafe(b, -0.54 * inhale - 0.72 * blast, s * (-0.16 * inhale + 0.24 * blast), s * (0.46 * inhale + 0.62 * blast), 0.74 * inhale + 0.48 * blast);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, (s < 0 ? -0.34 : 0.18) * blast - 0.16 * inhale, 0.36 * inhale + (s < 0 ? 0.52 : 0.32) * blast);
      }
      if (tail) {
        r.x += -0.20 * inhale + 0.26 * blast;
        r.y += (0.36 * blast + 0.18 * inhale) * sin(2 * phi - seg * 0.7);
      }
      break;
    }

    case 'griffin_sky_pounce': {
      const crouch = u < 0.30 ? 1 - smooth((u - 0.20) / 0.10) : 0;
      const leap = bellWindow(u, 0.22, 0.72);
      const land = bellWindow(u, 0.64, 1.0);
      if (body) {
        p.y += -Math.min(0.055, 0.05 * H) * crouch + 0.22 * H * leap - Math.min(0.06, 0.05 * H) * land;
        p.z += -0.06 * L * crouch + 0.26 * L * leap + 0.10 * L * land;
        r.x += 0.18 * crouch - 0.26 * leap + 0.16 * land;
      }
      if (torso) {
        r.x += 0.16 * crouch - 0.20 * leap + 0.14 * land;
      }
      if (neck) {
        r.x += (0.24 * crouch + 0.18 * leap - 0.12 * land) * share;
      }
      if (wing) {
        const fold = b.fold ?? 0;
        const beatW = sin(2 * phi - fold * 0.4);
        r.z = s * ((fold === 0 ? 0.74 : 0.36) * crouch + ((fold === 0 ? 0.65 : 0.30) + 0.42 * beatW) * leap + 0.38 * land);
        r.y = s * (0.24 * crouch - 0.22 * leap + 0.16 * land);
      }
      if (leg && !foot) {
        if (front) {
          applyLegPitchSafe(b, d, true, -0.22 * crouch - 0.76 * leap + 0.18 * land, 0.44 * crouch + 0.28 * leap + 0.48 * land);
        } else {
          applyLegPitchSafe(b, d, false, 0.28 * crouch + 0.42 * leap - 0.18 * land, 0.48 * crouch + 0.22 * leap + 0.42 * land);
        }
      } else if (foot) {
        r.x += (front ? -0.34 * leap : 0.28 * leap);
      }
      if (tail) {
        r.x += -0.18 * crouch + 0.42 * leap - 0.16 * land;
        r.y += 0.30 * sin(2 * phi - seg * 0.6);
      }
      break;
    }

    case 'harpy_shriek_gust': {
      const drawBack = u < 0.36 ? 1 - smooth((u - 0.24) / 0.12) : 0;
      const gust = bellWindow(u, 0.26, 0.84);
      const wingClap = sin(4 * PI * u) * gust;
      if (body) {
        p.y += (0.06 + 0.10 * gust + 0.04 * drawBack) * H;
        r.x += -0.18 * drawBack + 0.14 * gust;
        r.z += 0.08 * sin(2 * phi);
      }
      if (torso) {
        r.x += -0.22 * drawBack + 0.20 * gust;
      }
      if (neck) {
        r.x += (-0.30 * drawBack + 0.24 * gust) * share;
        r.y += 0.22 * sin(3 * phi) * gust * share;
      }
      if (ear) {
        r.z += s * (-0.24 * drawBack + 0.28 * gust);
      }
      if (wing) {
        const fold = b.fold ?? 0;
        r.z = s * ((fold === 0 ? 0.82 : 0.40) * drawBack + ((fold === 0 ? 0.35 : 0.18) + 0.68 * wingClap) * gust);
        r.y = s * (-0.38 * drawBack + (0.48 * Math.max(0, wingClap)) * gust);
        r.x = 0.24 * wingClap;
      }
      if (arm) {
        applyArmSafe(b, -0.92 * drawBack - 0.68 * gust + 0.32 * wingClap, 0, s * (0.58 * drawBack + 0.42 * gust), 0.46 * drawBack + 0.34 * gust);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, false, 0.22 * drawBack - 0.36 * gust, 0.44 * drawBack + 0.62 * gust);
      } else if (foot) {
        r.x += 0.34 * gust;
      }
      if (tail) {
        r.x += -0.24 * drawBack + 0.36 * gust;
      }
      break;
    }

    case 'dryad_vine_bloom': {
      const gather = 0.5 - 0.5 * cos(phi);
      const bloom = 0.5 + 0.5 * sin(phi - 0.6);
      const sway = sin(phi);
      if (body) {
        p.y -= Math.min(0.04, 0.03 * H) * (1 - bloom);
        r.x += 0.06 * (1 - bloom) - 0.06 * bloom;
        r.y += 0.14 * sway;
      }
      if (torso) {
        r.x += 0.14 * (1 - bloom) - 0.18 * bloom;
        r.y += 0.18 * sway;
        r.z += 0.08 * cos(phi);
      }
      if (neck) {
        r.x += (0.12 * (1 - bloom) - 0.24 * bloom) * share;
        r.y += -0.14 * sway * share;
        r.z += 0.10 * sin(phi) * share;
      }
      if (ear) r.z += s * (0.14 * bloom);
      if (hair) {
        r.x += -0.18 * bloom + 0.14 * sin(phi - seg * 0.6);
        r.z += 0.22 * cos(phi - seg * 0.5);
      }
      if (arm) {
        applyArmSafe(
          b,
          -0.68 * gather - 1.38 * bloom + s * 0.14 * sway,
          s * (-0.34 * (1 - bloom) + 0.36 * bloom),
          s * (-0.18 * (1 - bloom) + 0.72 * bloom),
          0.96 * (1 - bloom) + 0.34 * bloom
        );
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.24 * (1 - bloom) - 0.08 * bloom, 0.44 * (1 - bloom) + 0.14 * bloom);
      }
      if (tail) r.y += 0.26 * sin(phi);
      break;
    }

    case 'treant_root_slam': {
      const heave = u < 0.44 ? 1 - smooth((u - 0.32) / 0.12) : 0;
      const slam = bellWindow(u, 0.36, 0.76);
      const quake = bellWindow(u, 0.68, 1.0) * sin(12 * PI * u);
      if (body) {
        p.y += Math.min(0.04, 0.02 * H) * heave - Math.min(0.085, 0.045 * H) * slam;
        p.z += -0.05 * lungeL * heave + 0.14 * lungeL * slam;
        r.x += -0.14 * heave + 0.22 * slam;
        r.z += 0.05 * quake;
      }
      if (torso) {
        r.x += -0.28 * heave + 0.36 * slam;
        r.z += 0.08 * quake;
      }
      if (neck) {
        r.x += (-0.26 * heave + 0.32 * slam) * share;
      }
      if (bough) {
        r.z += s * (0.36 * heave - 0.18 * slam + 0.14 * quake);
        r.x += -0.22 * heave + 0.28 * slam;
      }
      if (arm) {
        applyArmSafe(
          b,
          -1.46 * heave + 0.22 * slam,
          s * (0.14 * heave - 0.12 * slam),
          s * (0.28 * heave + 0.18 * slam),
          0.62 * heave + 0.26 * slam + 0.20 * Math.abs(quake)
        );
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, (s < 0 ? -0.36 : 0.12) * heave - 0.38 * slam, (s < 0 ? 0.56 : 0.20) * heave + 0.68 * slam);
      }
      break;
    }

    case 'vampire_cape_stalk': {
      const stride = sin(phi);
      const glide = cos(phi);
      if (body) {
        p.y -= Math.min(0.05, 0.035 * H) * (0.85 + 0.15 * cos(2 * phi));
        p.z += 0.05 * lungeL * stride;
        r.x += 0.10;
        r.y += -0.18 + 0.14 * stride;
      }
      if (torso) {
        r.x += 0.14;
        r.y += -0.22 + 0.18 * stride;
        r.z += 0.06 * glide;
      }
      if (neck) {
        r.x += -0.12 * share;
        r.y += (0.28 - 0.12 * stride) * share;
        r.z += -0.08 * share;
      }
      if (ear) r.z += s * (-0.12);
      if (cloak || tail) {
        r.x += 0.24 + 0.16 * sin(2 * phi - seg * 0.6);
        r.y += 0.28 * cos(phi - seg * 0.5);
      }
      if (arm) {
        if (s < 0) {
          // Left shroud arm swept dramatically across lower face/chin
          applyArmSafe(b, -1.08 + 0.10 * glide, 0.52 + 0.12 * stride, -0.26, 1.24);
        } else {
          // Right clawed arm poised low and wide for lunge
          applyArmSafe(b, -0.34 - 0.22 * stride, -0.14, 0.44 + 0.12 * glide, 0.58 + 0.14 * Math.abs(stride));
        }
      }
      if (leg && !foot) {
        const legStep = s < 0 ? stride : -stride;
        applyLegPitchSafe(b, d, front, -0.18 + 0.34 * legStep, 0.34 + 0.26 * Math.max(0, -legStep));
      }
      break;
    }

    case 'werewolf_moon_howl': {
      const crouch = u < 0.26 ? 1 - smooth((u - 0.16) / 0.10) : 0;
      const howl = bellWindow(u, 0.18, 0.88);
      const vibrato = sin(10 * PI * u) * howl;
      if (body) {
        p.y -= Math.min(0.055, 0.04 * H) * crouch;
        r.x += 0.18 * crouch - 0.18 * howl;
      }
      if (torso) {
        r.x += 0.24 * crouch - 0.34 * howl;
        r.z += 0.05 * vibrato;
      }
      if (neck) {
        r.x += (0.28 * crouch - 0.54 * howl + 0.05 * vibrato) * share;
        r.y += 0.10 * sin(2 * PI * u) * howl * share;
      }
      if (ear) {
        r.x += 0.26 * howl;
        r.z += s * (0.22 * howl);
      }
      if (arm) {
        applyArmSafe(
          b,
          -0.64 * crouch - 0.86 * howl,
          s * (-0.34 * crouch + 0.30 * howl),
          s * (-0.20 * crouch + 0.68 * howl),
          0.96 * crouch + 0.44 * howl
        );
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, -0.36 * crouch - 0.14 * howl, 0.68 * crouch + 0.24 * howl);
      }
      if (tail) {
        r.x += -0.16 * crouch + 0.30 * howl;
        r.y += 0.24 * sin(2 * phi - seg * 0.5);
      }
      break;
    }

    case 'ghost_phase_wail': {
      const wail = 0.5 + 0.5 * sin(phi - 0.3);
      const sway = sin(phi);
      const shimmer = sin(3 * phi);
      if (body) {
        const gel = sampleSpeciesGelDeform(clip, elapsed, H);
        p.x += gel.offsetM[0];
        p.y += gel.offsetM[1];
        p.z += gel.offsetM[2];
        r.x += gel.rot[0];
        r.y += gel.rot[1];
        r.z += gel.rot[2];
        setJointScale(joint, gel.scale[0], gel.scale[1], gel.scale[2]);
      }
      if (torso) {
        r.x += -0.20 * wail + 0.08 * cos(phi);
        r.y += 0.18 * sway;
        r.z += 0.12 * cos(phi);
      }
      if (neck) {
        r.x += (-0.34 * wail + 0.08 * shimmer) * share;
        r.y += 0.20 * sway * share;
        r.z += 0.14 * cos(phi) * share;
      }
      if (arm) {
        applyArmSafe(b, -0.96 - 0.34 * wail + s * 0.18 * sway, s * 0.20 * wail, s * (0.36 + 0.26 * wail), 0.42 + 0.28 * (1 - wail));
      }
      if (orb) {
        r.x += 0.38 * sin(2 * phi + s);
        r.y += s * (0.48 * wail + 0.24 * shimmer);
        r.z += s * (0.34 * cos(2 * phi));
      }
      if (cloak || tail) {
        r.x += 0.22 * wail + 0.18 * sin(2 * phi - seg * 0.7);
        r.y += 0.34 * sway;
      }
      break;
    }

    case 'elemental_core_surge': {
      const charge = u < 0.38 ? 1 - smooth((u - 0.28) / 0.10) : 0;
      const burst = bellWindow(u, 0.30, 0.78);
      const pulse = sin(3 * phi);
      if (body) {
        const gel = sampleSpeciesGelDeform(clip, elapsed, H);
        p.x += gel.offsetM[0];
        p.y += gel.offsetM[1];
        p.z += gel.offsetM[2];
        r.x += gel.rot[0];
        r.y += gel.rot[1];
        r.z += gel.rot[2];
        setJointScale(joint, gel.scale[0], gel.scale[1], gel.scale[2]);
      }
      if (torso) {
        r.x += 0.22 * charge - 0.28 * burst;
        r.y += 0.22 * sin(phi);
      }
      if (neck) {
        r.x += (0.20 * charge - 0.34 * burst) * share;
        r.y += -0.16 * sin(phi) * share;
      }
      if (arm) {
        applyArmSafe(
          b,
          -0.66 * charge - 1.24 * burst,
          s * (-0.36 * charge + 0.26 * burst),
          s * (-0.28 * charge + 0.78 * burst),
          1.08 * charge + 0.28 * burst
        );
      }
      if (orb) {
        r.x += -0.24 * charge + 0.44 * burst + 0.20 * pulse;
        r.y += s * (0.58 * sin(2 * phi));
        r.z += s * (-0.28 * charge + 0.64 * burst);
      }
      if (tail) {
        r.x += -0.18 * charge + 0.32 * burst;
        r.y += 0.36 * sin(3 * phi - seg * 0.7);
      }
      break;
    }

    case 'plant_tendril_snap': {
      const coil = u < 0.42 ? 1 - smooth((u - 0.30) / 0.12) : 0;
      const snap = bellWindow(u, 0.34, 0.74);
      const sway = sin(2 * phi);
      if (body) {
        r.x += -0.22 * coil + 0.24 * snap;
        r.y += 0.16 * sin(phi);
      }
      if (torso) {
        r.x += -0.32 * coil + 0.42 * snap;
        r.y += 0.14 * sway * (1 - snap);
      }
      if (neck) {
        r.x += (-0.30 * coil + 0.44 * snap) * share;
        r.y += -0.18 * sin(phi) * share;
      }
      if (vine) {
        const lowerVine = b.lower || /_(?:lower|1)$/.test(name);
        r.x += (lowerVine ? -0.34 : -0.58) * coil + (lowerVine ? 0.26 : 0.48) * snap;
        r.z += s * ((lowerVine ? 0.42 : 0.68) * coil - (lowerVine ? 0.22 : 0.36) * snap + 0.22 * sway);
        r.y += s * (0.28 * coil - 0.38 * snap);
      }
      if (tail) {
        r.x += -0.18 * coil + 0.22 * snap;
        r.y += 0.30 * sin(2 * phi - seg * 0.6);
      }
      break;
    }

    case 'antfolk_mandible_rally': {
      const clack = sin(4 * phi);
      const rally = 0.5 + 0.5 * sin(phi);
      const sway = sin(2 * phi);
      if (body) {
        p.y -= Math.min(0.03, 0.025 * H) * (1 - rally);
        r.x += 0.06 - 0.10 * rally;
        r.y += 0.12 * sin(phi);
      }
      if (torso) {
        r.x += -0.12 * rally;
        r.y += 0.18 * sin(phi);
      }
      if (neck) {
        r.x += (-0.16 * rally + 0.06 * clack) * share;
        r.y += 0.22 * cos(phi) * share;
      }
      if (mandible) {
        r.y += s * (0.28 + 0.26 * Math.abs(clack));
        r.x += 0.10 * clack;
      }
      if (antenna || ear) {
        r.x += -0.22 + 0.26 * sin(3 * phi + s);
        r.z += s * (0.24 + 0.22 * cos(3 * phi));
      }
      if (arm) {
        if (s > 0) {
          applyArmSafe(b, -1.18 - 0.24 * rally + 0.16 * sway, 0.16 * rally, 0.42 + 0.18 * rally, 0.34 + 0.20 * (1 - rally));
        } else {
          applyArmSafe(b, -0.56 - 0.16 * sway, -0.14, -0.28, 0.78);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, (s < 0 ? -0.22 : 0.16) * rally, 0.24 + 0.16 * (1 - rally));
      }
      if (tail) {
        r.x += 0.20 + 0.16 * Math.abs(clack);
        r.y += 0.20 * sway;
      }
      break;
    }

    case 'leopard_stalk_pounce': {
      const stalk = u < 0.38 ? 1 - smooth((u - 0.28) / 0.10) : 0;
      const leap = bellWindow(u, 0.30, 0.74);
      const land = bellWindow(u, 0.68, 1.0);
      const wiggle = sin(6 * PI * clampVal(u / 0.38, 0, 1)) * stalk;
      if (body) {
        p.y += -Math.min(0.08, 0.095 * H) * stalk + 0.22 * H * leap - Math.min(0.055, 0.065 * H) * land;
        p.z += -0.05 * L * stalk + 0.32 * L * leap + 0.10 * L * land;
        r.x += 0.14 * stalk - 0.28 * leap + 0.16 * land;
        r.y += 0.14 * wiggle;
      }
      if (torso) {
        r.x += 0.16 * stalk - 0.22 * leap + 0.14 * land;
        r.y += -0.12 * wiggle;
      }
      if (neck) {
        r.x += (-0.14 * stalk + 0.18 * leap) * share;
      }
      if (leg && !foot) {
        if (front) {
          applyLegPitchSafe(b, d, true, -0.26 * stalk - 0.72 * leap + 0.20 * land, 0.48 * stalk + 0.24 * leap + 0.44 * land);
        } else {
          applyLegPitchSafe(b, d, false, 0.26 * stalk + 0.44 * leap - 0.20 * land, 0.54 * stalk + 0.20 * leap + 0.40 * land);
        }
      } else if (foot) {
        r.x += (front ? -0.30 * leap : 0.26 * leap);
      }
      if (tail) {
        r.x += -0.12 * stalk + 0.34 * leap - 0.10 * land;
        r.y += (0.44 * sin(3 * phi - seg * 0.65)) * stalk + 0.24 * sin(2 * phi - seg * 0.5) * leap;
      }
      break;
    }

    default:
      return false;
  }

  // Hard ground & lunge safety bounds on main body for all species clips.
  if (body) {
    if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
    const dz = p.z - pivotZ;
    if (Math.abs(dz) > 0.55 * lungeL) p.z = pivotZ + Math.sign(dz) * 0.55 * lungeL;
    if (d?.archetype === 'serpentine' && d.rooted === true && joint.pivotLocal) {
      p.x = joint.pivotLocal.x;
      p.y = joint.pivotLocal.y;
      p.z = joint.pivotLocal.z;
    }
  }
  return true;
}

/**
 * Dedicated, smooth, anti-glitch 10-clade flee evaluator (`flee`, `flee_panic`, `cower_scurry_flee`,
 * `stotting_flee`, `stotting_flee_leap`, `rout`, `retreat`).
 * Strictly enforces:
 *   - Bounded cycle frequency <= 2.4 Hz (zero 2.5x harmonic stacking)
 *   - Smooth C2 waveforms (pow(sin(pi*u), 1.6) flight arcs, zero sharp abs(sin) cusps)
 *   - Bounded torso roll <= 0.14 rad amp (<= 0.28 rad p2p), yaw <= 0.16 rad amp
 *   - Calm 0.35 Hz over-the-shoulder glance (max +/-0.26 rad head yaw)
 *   - Zero non-slime torso/pelvis/root scale distortion; zero elbow/knee inversion.
 */
export function applySmoothFleePose(clip, b, d, elapsed, dims) {
  if (!b?.joint || b.joint.name === 'root') return false;
  const { joint, role, segment: seg } = b;
  const name = joint.name || '';
  const r = joint.rotation;
  const p = joint.position;
  const body = Boolean(b.main);
  const torso = Boolean(b.body) && !body;
  const neck = role === 'neck' || role === 'head';
  const isHead = role === 'head' || name === 'head';
  const tail = role === 'tail' || role === 'segment' || role === 'abdomen';
  const arm = role === 'arm';
  const leg = isLegLikeBone(b);
  const foot = isFootLikeBone(b);
  const wing = role === 'wing' || /^wing_/.test(name);
  const ear = role === 'ear';
  const fin = role === 'fin' || /^fin_/.test(name);
  const s = resolveBoneSide(b);
  const hind = isHindLimbBone(b, d);
  const front = !hind;
  const share = b.share ?? 1;
  const H = dims.heightM;
  const L = dims.lengthM;
  const pivotY = joint.pivotLocal?.y ?? 0;
  const t = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;

  const fleeClade = resolveFleeClade(d, d?.archetype, d?.presetHint);
  const isStotting = clip === 'stotting_flee' || clip === 'stotting_flee_leap';
  const isCower = clip === 'cower_scurry_flee';
  const isRout = clip === 'rout';
  const isRetreat = clip === 'retreat';

  // Calm low-frequency over-the-shoulder glance (0.35 Hz, strictly <= 0.26 rad)
  const glanceYaw = (isRetreat ? 0.25 : isRout ? 0.12 : 0.22) * sin(TAU * 0.35 * t);

  const baseFreqByClade = {
    quadruped: isStotting ? 1.65 : isRetreat ? 1.85 : 2.05,
    biped: isRetreat ? 1.85 : isRout ? 2.15 : 2.00,
    avian: isRetreat ? 2.05 : 2.25,
    hopper: isStotting ? 1.55 : 1.65,
    arachnid: isRetreat ? 2.00 : 2.20,
    serpent: isRetreat ? 1.60 : 1.80,
    aquatic: isRetreat ? 1.70 : 1.90,
    slime: 1.65,
    multi_limb: 2.00,
    treant_golem: 1.18,
  };
  const freq = Math.min(2.38, baseFreqByClade[fleeClade] ?? 2.00);
  const phi = TAU * freq * t;
  const u = phase01(t, 1 / freq);
  // C2 smooth flight/bound arc: zero derivative at u=0 and u=1 (no abs(sin) cusps)
  const c2Arc = Math.pow(Math.max(0, sin(PI * u)), 1.6);
  const c2Bounce = 0.5 - 0.5 * cos(phi);
  const wave = sin(phi);
  const cosWave = cos(phi);

  switch (fleeClade) {
    case 'quadruped': {
      const leanPitch = isCower ? 0.16 : isRout ? 0.15 : 0.10;
      const liftAmp = isStotting ? 0.18 : 0.06;
      const strideAmp = isStotting ? 0.48 : 0.62;
      if (body) {
        p.y += liftAmp * H * c2Arc - 0.025 * H * (1 - c2Arc);
        p.z += 0.04 * L * sin(phi - 0.3);
        r.x += leanPitch + (isStotting ? 0.10 : 0.08) * cosWave;
        r.y += 0.06 * wave;
        r.z += 0.05 * wave;
      }
      if (torso) {
        r.x += 0.07 + 0.07 * cosWave;
        r.y += -0.06 * wave;
        r.z += -0.04 * wave;
      }
      if (neck) {
        r.x += (isCower ? 0.18 : -0.10) * share - 0.05 * cosWave * share;
        r.y += (isHead ? glanceYaw : glanceYaw * 0.45) * share;
      }
      if (ear) {
        r.x += 0.28;
        r.z += s * -0.14;
      }
      if (leg && !foot) {
        // Coordinated rotary gallop/bound: paired forelegs offset from paired hindlegs
        const legPhase = phi + (front ? 0 : PI) + (s > 0 ? 0.38 : 0);
        const legSwing = sin(legPhase);
        const legFlex = 0.5 + 0.5 * sin(legPhase + 0.6);
        const stotTuck = isStotting ? (front ? -0.35 : 0.32) * c2Arc : 0;
        applyLegPitchSafe(b, d, front, strideAmp * legSwing + stotTuck, (0.28 + 0.34 * legFlex));
      } else if (foot) {
        r.x += -0.18 * wave;
      }
      if (tail) {
        r.x += isRout ? -0.24 : 0.12 + 0.08 * cosWave;
        r.y += 0.18 * sin(phi - seg * 0.55);
      }
      break;
    }

    case 'biped': {
      const leanPitch = isCower ? 0.22 : isRout ? 0.18 : 0.14;
      if (body) {
        p.y += 0.045 * H * c2Bounce - 0.02 * H;
        r.x += leanPitch + 0.04 * cosWave;
        r.y += 0.09 * wave;
        r.z += 0.04 * wave;
      }
      if (torso) {
        r.x += (isCower ? 0.14 : 0.08) + 0.04 * cosWave;
        r.y += -0.10 * wave;
        r.z += -0.03 * wave;
      }
      if (neck) {
        r.x += (isCower ? 0.16 : -0.06) * share;
        r.y += (isHead ? glanceYaw : glanceYaw * 0.4) * share;
      }
      if (leg && !foot) {
        const legPhase = phi + (s < 0 ? 0 : PI);
        const swing = sin(legPhase);
        const lift = Math.max(0, -swing);
        applyLegPitchSafe(b, d, false, 0.58 * swing, 0.22 + 0.62 * lift);
      } else if (foot) {
        const legPhase = phi + (s < 0 ? 0 : PI);
        r.x += -0.16 * sin(legPhase);
      }
      if (arm) {
        // Opposite-phase rhythmic running arm pump, forearm strictly <= 0
        const armPhase = phi + (s < 0 ? PI : 0);
        const pump = sin(armPhase);
        const baseRaise = isCower ? -0.52 : -0.28;
        applyArmSafe(b, baseRaise + 0.56 * pump, s * 0.08 * pump, s * (isCower ? 0.18 : 0.10), 0.72 + 0.22 * (0.5 + 0.5 * pump));
      }
      if (tail) {
        r.x += 0.10;
        r.y += 0.16 * sin(phi - seg * 0.5);
      }
      break;
    }

    case 'avian': {
      const bank = 0.07 * sin(phi * 0.5);
      if (body) {
        p.y += 0.07 * H * c2Arc + 0.04 * H;
        r.x += 0.14 + 0.05 * cosWave;
        r.y += 0.04 * sin(phi * 0.5);
        r.z += bank;
      }
      if (torso) {
        r.x += 0.06;
      }
      if (neck) {
        r.x += -0.14 * share;
        r.y += (isHead ? glanceYaw * 0.85 : glanceYaw * 0.35) * share;
      }
      if (wing) {
        const j = b.fold ?? 0;
        const flap = sin(phi - j * 0.42);
        const stroke = [0.68, 0.32, 0.26, 0.16][j] ?? 0.35;
        r.y = s * (j === 0 ? 0.06 : 0);
        r.z = s * ((j === 0 ? 0.24 : -0.05) + stroke * flap);
        r.x = j === 0 ? 0.08 * cos(phi) : 0;
      }
      if (leg && !foot) {
        const legPhase = phi + (s < 0 ? 0 : PI);
        const swing = sin(legPhase);
        // Avian knee polarity is -X; tuck slightly back during wing-assisted flutter dash
        applyLegPitchSafe(b, d, false, 0.24 + 0.34 * swing, 0.42 + 0.24 * Math.max(0, swing));
      }
      if (tail) {
        r.x += -0.10 + 0.06 * cosWave;
        r.y += 0.08 * sin(phi * 0.5);
      }
      break;
    }

    case 'hopper': {
      // C2 smooth periodic bounding hop bursts (frogs, toads, rabbits, hares, kangaroos), ZERO torso scale bloat!
      const cosHalf = cos(PI * u);
      const crouch = cosHalf * cosHalf;
      const launch = c2Arc;
      if (body) {
        p.y += 0.18 * H * launch - Math.min(0.03, 0.04 * H) * crouch;
        p.z += 0.08 * L * sin(phi - 0.4);
        r.x += -0.18 * launch + 0.12 * crouch;
        r.y += 0.03 * sin(phi * 0.5);
        r.z += 0.03 * sin(phi * 0.5);
      }
      if (torso) {
        r.x += -0.10 * launch + 0.08 * crouch;
      }
      if (neck) {
        r.x += (0.10 * launch - 0.08 * crouch) * share;
        r.y += (isHead ? glanceYaw * 0.65 : 0) * share;
      }
      if (leg && !foot) {
        if (front) {
          // Forelegs reach forward to catch landing, tuck cleanly in mid-flight
          applyLegPitchSafe(b, d, true, -0.36 * launch + 0.18 * crouch, 0.22 + 0.36 * crouch);
        } else {
          // Hind legs extend strongly on spring launch, coil smoothly on landing absorption
          applyLegPitchSafe(b, d, false, 0.42 * launch - 0.32 * crouch, 0.18 + 0.52 * crouch);
        }
      } else if (foot) {
        r.x += front ? -0.18 * launch : 0.24 * launch;
      }
      if (tail) {
        r.x += 0.16 * launch;
      }
      break;
    }

    case 'arachnid': {
      // Ultra-stable low carapace + smooth tripod alternating scurry (roll <= 0.06, yaw <= 0.08)
      if (body) {
        p.y += 0.015 * H * c2Bounce;
        r.x += 0.05;
        r.y += 0.05 * wave;
        r.z += 0.04 * wave;
      }
      if (torso) {
        r.y += -0.04 * wave;
        r.z += -0.02 * wave;
      }
      if (neck) {
        r.y += 0.10 * sin(TAU * 0.35 * t) * share;
      }
      if (leg && !foot) {
        const tripod = ((seg + (s < 0 ? 0 : 1)) % 2 === 0) ? 0 : PI;
        const scurry = sin(phi + tripod);
        const lift = 0.5 + 0.5 * sin(phi + tripod);
        if (b.lower) {
          r.x = Math.max(0, r.x + 0.24 * lift);
        } else {
          r.y += s * 0.26 * scurry;
          r.z += s * (0.14 + 0.20 * lift);
        }
      }
      if (arm) {
        applyArmSafe(b, -0.22, s * 0.14 * wave, s * 0.16, 0.38);
      }
      if (tail) {
        r.x += -0.08;
        r.y += 0.10 * sin(phi - seg * 0.45);
      }
      break;
    }

    case 'serpent': {
      // Smooth traveling lateral S-wave slither propagating monotonically down spine/tail
      if (body) {
        r.y += 0.10 * sin(phi);
        r.z += 0.03 * cosWave;
      }
      if (torso) {
        r.y += 0.14 * sin(phi - 0.5);
      }
      if (neck) {
        r.x += -0.08 * share;
        r.y += -0.10 * sin(phi + 0.3) * share;
      }
      if (role === 'spine' || tail) {
        const lag = (seg + 1) * 0.65;
        r.y += 0.38 * sin(phi - lag);
        r.z += 0.04 * cos(phi - lag);
      }
      break;
    }

    case 'aquatic': {
      // Smooth rhythmic caudal tail-beat escape dart with pectoral stabilization
      if (body) {
        p.y += 0.02 * H * sin(phi * 0.5);
        r.x += 0.04 * cosWave;
        r.y += 0.08 * wave;
        r.z += 0.05 * wave;
      }
      if (torso) {
        r.y += 0.12 * sin(phi - 0.45);
      }
      if (tail || role === 'spine') {
        const lag = (seg + 1) * 0.72;
        r.y += 0.36 * sin(phi - lag);
        r.z += 0.06 * sin(phi - lag);
      }
      if (fin) {
        r.z += s * (0.18 + 0.14 * cosWave);
      }
      break;
    }

    case 'slime': {
      // Q-elastic rapid escape hops (ONLY clade allowed elastic body scale!)
      const sy = 1 - 0.16 * (1 - c2Arc) + 0.22 * c2Arc;
      const spread = 1 / Math.sqrt(Math.max(0.5, sy));
      if (body) {
        p.y += 0.18 * H * c2Arc;
        r.x += 0.12 * c2Arc - 0.04 * (1 - c2Arc);
        r.z += 0.04 * sin(phi * 0.5);
        setJointScale(joint, spread, sy, spread);
      }
      break;
    }

    case 'multi_limb': {
      // Smooth metachronal traveling wave along limbs with level body
      if (body) {
        p.y += 0.015 * H * c2Bounce;
        r.y += 0.05 * wave;
        r.z += 0.03 * wave;
      }
      if (leg && !foot) {
        const metaPhase = phi - seg * 0.55 + (s < 0 ? 0 : PI * 0.5);
        const lift = 0.5 + 0.5 * sin(metaPhase);
        if (b.lower) r.x = Math.max(0, r.x + 0.22 * lift);
        else {
          r.y += s * 0.24 * cos(metaPhase);
          r.z += s * (0.12 + 0.18 * lift);
        }
      }
      if (tail || role === 'spine') {
        r.y += 0.18 * sin(phi - (seg + 1) * 0.5);
      }
      break;
    }

    case 'treant_golem': {
      // Weighty lumbering retreat (~1.18 Hz), heavy arm counter-swing, zero light jitter
      if (body) {
        p.y += 0.025 * H * c2Bounce - 0.018 * H;
        r.x += 0.10 + 0.04 * cosWave;
        r.y += 0.08 * wave;
        r.z += 0.05 * wave;
      }
      if (torso) {
        r.x += 0.08 + 0.04 * cosWave;
        r.y += -0.09 * wave;
        r.z += -0.04 * wave;
      }
      if (neck) {
        r.y += (isHead ? glanceYaw * 0.75 : glanceYaw * 0.3) * share;
      }
      if (leg && !foot) {
        const legPhase = phi + (s < 0 ? 0 : PI);
        const swing = sin(legPhase);
        applyLegPitchSafe(b, d, false, 0.42 * swing, 0.20 + 0.38 * Math.max(0, -swing));
      }
      if (arm) {
        const armPhase = phi + (s < 0 ? PI : 0);
        const swing = sin(armPhase);
        applyArmSafe(b, -0.18 + 0.42 * swing, 0, s * 0.12, 0.48 + 0.18 * (0.5 + 0.5 * swing));
      }
      break;
    }

    default:
      break;
  }

  if (body) {
    if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
    if (d?.archetype === 'serpentine' && d.rooted === true && joint.pivotLocal) {
      p.x = joint.pivotLocal.x;
      p.y = joint.pivotLocal.y;
      p.z = joint.pivotLocal.z;
    }
  }
  return true;
}

/**
 * Amphibian vocal-sac inflation & jaw-open extending tongue-lash anatomical pose evaluator.
 * - NEVER scales torso/pelvis/root on any amphibian (strictly scale = 1,1,1).
 * - Always hides `tongue` (`scale = 0.001`) on every non-tongue clip and outside `u in [0.18, 0.78]`.
 * - Gracefully skips missing `vocal_sac` / `tongue` bones on mounts (still drives clean jaw/head/torso).
 */
export function applyAmphibianAnatomyPose(clip, b, d, elapsed, dims, isAmphibian = true, cycleDur = null) {
  if (!b?.joint || b.joint.name === 'root') return false;
  const { joint, role } = b;
  const name = joint.name || '';
  const r = joint.rotation;
  const p = joint.position;
  const H = dims?.heightM ?? 0.35;
  const L = dims?.lengthM ?? 0.40;
  const share = b.share ?? 1;
  const isVocalBone = role === 'vocal_sac' || VOCAL_SAC_BONE_RE.test(name);
  const isTongueBone = role === 'tongue' || TONGUE_BONE_RE.test(name);
  const isJawBone = role === 'jaw' || name === 'jaw';
  const isHeadBone = role === 'head' || name === 'head';
  const isTorsoBone = (role === 'torso' || role === 'chest' || name === 'torso' || name === 'chest');
  const isBodyMain = Boolean(b.main);

  const isTongueAction =
    isTongueLashClip(clip) ||
    (clip === 'attack' && (d?.attackStyle === 'tongue_snap' || isAmphibian));
  const dur = cycleDur ?? (isTongueLashClip(clip) ? 1.0 : Math.max(0.28, (d?.windup ?? 0.22) + (d?.strike ?? 0.11) + (d?.recovery ?? 0.26)));

  // 1. Tongue bone invariant (retracted 0.001 unless actively shooting/holding/retracting in [0.18, 0.78])
  if (isTongueBone) {
    if (isTongueAction) {
      const tl = sampleTongueLashPhase(elapsed, dur);
      setJointScale(joint, tl.tongueScale.x, tl.tongueScale.y, tl.tongueScale.z);
      r.x = 0;
      r.y = 0;
      r.z = 0;
    } else {
      setJointScale(joint, 0.001, 0.001, 0.001);
      r.x = 0;
      r.y = 0;
      r.z = 0;
    }
    return true;
  }

  // 2. Vocal-sac inflation (croak/bellow/intimidate/amphibian roar & special, calm idle breathing, or post-lash swallow)
  const vocal = sampleAmphibianVocalEnvelope(clip, elapsed, isAmphibian);
  let puff = vocal.puff;
  let tonguePhase = null;
  if (isTongueAction) {
    tonguePhase = sampleTongueLashPhase(elapsed, dur);
    puff = Math.max(puff, tonguePhase.vocalSwallow);
  }

  if (isVocalBone) {
    const pv = joint.pivotLocal;
    if (puff > 1e-4) {
      setJointScale(joint, 1 + 0.58 * puff, 1 + 0.52 * puff, 1 + 0.52 * puff);
      if (pv) {
        p.x = pv.x;
        p.y = pv.y - 0.08 * H * puff;
        p.z = pv.z + 0.04 * H * puff;
      }
    } else {
      setJointScale(joint, 1, 1, 1);
      if (pv) {
        p.x = pv.x;
        p.y = pv.y;
        p.z = pv.z;
      }
    }
    return true;
  }

  // 3. Complementary croak / bellow / intimidate body/head/jaw pose (even on mounts lacking vocal_sac bones!)
  if (vocal.active && isAmphibian) {
    if (isTorsoBone && !isBodyMain) {
      r.x -= 0.14 * puff;
    } else if (isBodyMain) {
      r.x -= 0.10 * puff;
    }
    if (isHeadBone) {
      r.x -= 0.18 * puff * share;
    }
    if (isJawBone && vocal.mouthClosed) {
      r.x = 0;
    }
    return true;
  }

  // 4. Complementary tongue-lash jaw opening (ensuring wide open jaw on both fitted and unfitted frogs/toads)
  if (isTongueAction && isAmphibian && tonguePhase) {
    if (isJawBone) {
      const limMax = joint.limits?.rx?.[1] ?? 0.72;
      const openTarget = Math.min(limMax, 0.74) * tonguePhase.jawOpen;
      r.x = clampVal(openTarget, joint.limits?.rx?.[0] ?? 0, limMax);
      return true;
    }
    if (isTongueLashClip(clip)) {
      const { coil, shoot, hold, retract } = tonguePhase;
      const lunge = Math.max(shoot, hold * (1 + 0.12 * sin(PI * (tonguePhase.u - 0.36) / 0.20)), (1 - retract) * (retract > 0 ? 0.65 : 0));
      if (isBodyMain) {
        const pvY = joint.pivotLocal?.y ?? 0;
        p.y = Math.max(pvY - 0.12 * H, p.y - 0.07 * H * coil - 0.03 * H * lunge);
        p.z += -0.04 * L * coil + 0.18 * L * lunge;
        r.x += 0.12 * coil - 0.08 * lunge;
      }
      if (isTorsoBone && !isBodyMain) {
        r.x += 0.14 * coil + 0.06 * lunge;
      }
      if (isHeadBone || role === 'neck') {
        r.x += (-0.12 * coil + 0.10 * lunge) * share;
      }
      if (isLegLikeBone(b) && !isFootLikeBone(b)) {
        const front = isFrontLimb(b, d);
        applyLegPitchSafe(b, d, front, front ? (-0.18 * coil + 0.14 * lunge) : (0.28 * coil - 0.20 * lunge), 0.26 * (coil + lunge));
      }
      return true;
    }
  }
  return false;
}

/**
 * Evaluate the 14 Track #8 Wave 2 species-authentic special skills & living-ecology behaviors.
 * Strict invariants:
 *   - ZERO non-slime torso/pelvis/root scale distortion (vocal/throat sac puff strictly on vocal_sac bones).
 *   - ZERO elbow backward bend (<= 0) and ZERO knee/intertarsal inversion (always via applyLegPitchSafe).
 *   - Smooth C2/C^infinity waveforms on rhythmic clips (circle_play, flock_dart, web_weave) with <= 2.0 Hz cadence.
 *   - Ground-safe pelvis vertical offsets (no underground sink).
 */
export function applySpeciesSkillPose(clip, b, d, elapsed, dims) {
  const spec = SPECIES_SKILL_CLIPS[clip];
  if (!spec || !b?.joint || b.joint.name === 'root') return false;
  const { joint, role, segment: seg } = b;
  const name = joint.name || '';
  const r = joint.rotation;
  const p = joint.position;
  const body = Boolean(b.main);
  const torso = Boolean(b.body) && !body;
  const neck = role === 'neck' || role === 'head';
  const isHead = role === 'head' || name === 'head';
  const isNeck = role === 'neck' || /^neck/.test(name);
  const tail = role === 'tail' || role === 'segment' || role === 'abdomen' || /(?:abdomen|stinger|tail)/.test(name);
  const arm = role === 'arm' || role === 'pincer' || role === 'claw';
  const leg = isLegLikeBone(b);
  const foot = isFootLikeBone(b);
  const wing = role === 'wing' || /^wing_/.test(name);
  const ear = role === 'ear';
  const fin = role === 'fin' || /^fin_/.test(name);
  const jaw = role === 'jaw' || name === 'jaw' || name === 'beak_lower';
  const vocalSac = role === 'vocal_sac' || VOCAL_SAC_BONE_RE.test(name);
  const tongue = role === 'tongue' || TONGUE_BONE_RE.test(name);
  const s = resolveBoneSide(b);
  const hind = isHindLimbBone(b, d);
  const front = !hind;
  const share = b.share ?? 1;
  const H = dims.heightM;
  const L = dims.lengthM;
  const lungeL = dims.lungeRefM ?? L;
  const pivotY = joint.pivotLocal?.y ?? 0;
  const t = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const u = phase01(t, spec.duration);
  const phi = u * TAU;
  const arch = normalizeArchetypeKey(d?.archetype);

  // Retract tongue unconditionally across all 14 skill clips
  if (tongue) {
    setJointScale(joint, 0.001, 0.001, 0.001);
    r.x = 0;
    r.y = 0;
    r.z = 0;
    return true;
  }

  // Handle vocal/throat/venom sac swell strictly on dedicated sac bones (never torso!)
  if (vocalSac) {
    const pv = joint.pivotLocal;
    let puff = 0;
    if (clip === 'venom_spit') {
      puff = u < 0.34 ? 0.42 * smooth(u / 0.34) : u < 0.58 ? 0.42 * (1 - smooth((u - 0.34) / 0.24)) : 0;
    } else if (clip === 'poison_spray') {
      const up = u < 0.28 ? smooth(u / 0.28) : 1;
      const dn = u > 0.72 ? 1 - smooth((u - 0.72) / 0.28) : 1;
      puff = 0.58 * up * dn * (0.90 + 0.10 * sin(2 * phi));
    } else if (clip === 'spore_burst') {
      puff = u < 0.38
        ? 0.62 * smooth(u / 0.38)
        : u < 0.68
          ? 0.62 * (1 - 0.65 * smooth((u - 0.38) / 0.30))
          : 0.22 * (1 - smooth((u - 0.68) / 0.32));
    }
    if (puff > 1e-4) {
      setJointScale(joint, 1 + 0.56 * puff, 1 + 0.50 * puff, 1 + 0.50 * puff);
      if (pv) {
        p.x = pv.x;
        p.y = pv.y - 0.07 * H * puff;
        p.z = pv.z + 0.04 * H * puff;
      }
    } else {
      setJointScale(joint, 1, 1, 1);
      if (pv) {
        p.x = pv.x;
        p.y = pv.y;
        p.z = pv.z;
      }
    }
    return true;
  }

  switch (clip) {
    case 'venom_sting': {
      // Wind-up [0..0.38]: tail/abdomen curls high & poised, wings buzz/flare or pincers brace
      // Strike [0.38..0.58]: explosive overhead piercing jab forward
      // Recovery [0.58..1.00]: smooth recoil & reset
      const wind = u < 0.38 ? smooth(u / 0.38) : u < 0.52 ? 1 - smooth((u - 0.38) / 0.14) : 0;
      const strike = bellWindow(u, 0.36, 0.62);
      const buzz = sin(TAU * 4 * u) * (0.4 + 0.6 * (wind + strike));
      if (body) {
        p.y += (0.04 * wind - 0.02 * strike) * H;
        p.z += (-0.06 * wind + 0.16 * strike) * lungeL;
        r.x += -0.14 * wind + 0.18 * strike;
      }
      if (torso) {
        r.x += (-0.16 * wind + 0.20 * strike) * share;
      }
      if (tail) {
        const gain = 0.65 + 0.18 * seg;
        r.x += (-0.64 * wind + 0.82 * strike) * gain;
        r.y += 0.08 * sin(phi) * (1 - strike);
      }
      if (wing) {
        r.z += s * (0.42 * (wind + strike) + 0.26 * buzz);
        r.x += 0.08 * strike;
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.46 * (wind + strike));
        else {
          r.x += -0.28 * wind + 0.22 * strike;
          r.z += s * (0.34 * wind + 0.18 * strike);
        }
      }
      if (leg && !foot) {
        if (arch === 'crustacean_arachnid') {
          if (b.lower) r.x += 0.18 * (wind + strike);
          else r.z += s * (0.14 * wind + 0.10 * strike);
        } else {
          applyLegPitchSafe(b, d, front, front ? (-0.22 * wind + 0.18 * strike) : (0.18 * wind - 0.14 * strike), 0.24 * (wind + strike));
        }
      }
      if (neck) {
        r.x += (0.10 * wind - 0.12 * strike) * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.24 * strike * limMax, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      break;
    }

    case 'venom_spit': {
      // Wind-up [0..0.34]: head & neck draw back high; Spit [0.34..0.58]: snapping forward + wide open jaw (+0.68..0.78)
      const wind = u < 0.34 ? smooth(u / 0.34) : u < 0.44 ? 1 - smooth((u - 0.34) / 0.10) : 0;
      const spit = bellWindow(u, 0.32, 0.62);
      if (body) {
        p.y += (0.04 * wind - 0.02 * spit) * H;
        p.z += (-0.07 * wind + 0.14 * spit) * lungeL;
        r.x += -0.14 * wind + 0.12 * spit;
      }
      if (torso) {
        r.x += (-0.18 * wind + 0.16 * spit) * share;
      }
      if (neck) {
        r.x += (-0.38 * wind + 0.28 * spit) * share;
      }
      if (jaw) {
        const limMax = Math.max(0.74, joint.limits?.rx?.[1] ?? 0.74);
        r.x = clampVal(0.74 * spit, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (leg && !foot) {
        if (arch === 'crustacean_arachnid') {
          if (b.lower) r.x += 0.16 * (wind + spit);
          else r.z += s * 0.14 * wind;
        } else {
          applyLegPitchSafe(b, d, front, front ? (-0.20 * wind + 0.14 * spit) : (0.16 * wind), 0.22 * (wind + spit));
        }
      }
      if (tail) {
        r.y += (0.24 * wind - 0.18 * spit) * (0.55 + 0.15 * seg);
      }
      break;
    }

    case 'poison_spray': {
      // Wide low braced stance + rhythmic sweeping torso/head spray arc (ry +-0.42 rad)
      const activeEnv = (u < 0.24 ? smooth(u / 0.24) : 1) * (u > 0.74 ? 1 - smooth((u - 0.74) / 0.26) : 1);
      const sprayWindow = bellWindow(u, 0.28, 0.74);
      const sweep = 0.42 * sin(TAU * 1.5 * clampVal((u - 0.24) / 0.52, 0, 1)) * sprayWindow;
      if (body) {
        p.y -= Math.min(0.06, 0.055 * H) * activeEnv;
        r.x += 0.10 * activeEnv;
        r.y += sweep * 0.45;
      }
      if (torso) {
        r.x += 0.08 * activeEnv * share;
        r.y += sweep * 0.55 * share;
      }
      if (neck) {
        r.x += -0.14 * activeEnv * share;
        r.y += sweep * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.46 * sprayWindow, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (leg && !foot) {
        if (arch === 'crustacean_arachnid') {
          if (b.lower) r.x += 0.22 * activeEnv;
          else r.z += s * 0.24 * activeEnv;
        } else {
          applyLegPitchSafe(b, d, front, front ? -0.14 * activeEnv : 0.14 * activeEnv, 0.30 * activeEnv);
          if (!b.lower) r.z += s * 0.20 * activeEnv;
        }
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.35 * activeEnv);
        else r.z += s * 0.26 * activeEnv;
      }
      break;
    }

    case 'silk_shoot': {
      // Wind-up [0..0.34]: prosoma dips low, rear abdomen lifts & aims, pedipalps flare wide
      // Fire [0.34..0.58]: snappy abdominal recoil pulse
      const aim = u < 0.34 ? smooth(u / 0.34) : u < 0.46 ? 1 - smooth((u - 0.34) / 0.12) : 0;
      const fire = bellWindow(u, 0.34, 0.58);
      if (body) {
        p.y -= Math.min(0.05, 0.045 * H) * (aim + 0.5 * fire);
        p.z += (0.04 * aim - 0.09 * fire) * lungeL;
        r.x += 0.20 * aim - 0.14 * fire;
      }
      if (torso) {
        r.x += (0.22 * aim - 0.12 * fire) * share;
      }
      if (tail) {
        const gain = 0.7 + 0.16 * seg;
        r.x += (-0.48 * aim + 0.38 * fire) * gain;
        r.y += 0.14 * sin(2 * phi) * aim;
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.44 * (aim + fire));
        else {
          r.x += -0.26 * aim + 0.18 * fire;
          r.z += s * (0.42 * aim + 0.24 * fire);
        }
      }
      if (leg && !foot) {
        if (arch === 'crustacean_arachnid') {
          if (b.lower) r.x += 0.22 * (aim + fire);
          else {
            r.z += s * (0.18 * aim + 0.26 * fire);
            r.y += s * (front ? 0.22 * aim : -0.16 * fire);
          }
        } else {
          applyLegPitchSafe(b, d, front, front ? (-0.24 * aim + 0.16 * fire) : (0.22 * aim - 0.14 * fire), 0.28 * (aim + fire));
        }
      }
      if (neck) {
        r.x += (-0.16 * aim + 0.12 * fire) * share;
      }
      break;
    }

    case 'web_weave': {
      // Low rear-leg crouch + smooth figure-8 abdomen/spinneret sweep (<= 2.0 Hz) + alternating foreleg/mid-leg taps
      const figYaw = sin(phi); // 0.625 Hz at dur=1.60s
      const figPitch = sin(2 * phi); // 1.25 Hz at dur=1.60s
      const tapWave = sin(2 * phi + (s < 0 ? 0 : PI));
      if (body) {
        p.y -= Math.min(0.05, 0.045 * H);
        p.x += 0.03 * L * figYaw;
        p.z += 0.025 * L * cos(phi);
        r.x += 0.14 + 0.08 * figPitch;
        r.y += 0.20 * figYaw;
        r.z += 0.07 * cos(phi);
      }
      if (torso) {
        r.x += (0.12 + 0.06 * figPitch) * share;
        r.y += 0.18 * figYaw * share;
      }
      if (tail) {
        const gain = 0.72 + 0.14 * seg;
        r.y += 0.36 * figYaw * gain;
        r.x += (-0.18 + 0.24 * figPitch) * gain;
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.36 - 0.18 * (0.5 + 0.5 * tapWave));
        else {
          r.x += -0.28 + 0.24 * tapWave;
          r.z += s * (0.24 + 0.14 * cos(phi));
        }
      }
      if (leg && !foot) {
        const isFrontPair = front || seg <= 1;
        const tap = isFrontPair ? (0.5 + 0.5 * sin(2 * phi + (s < 0 ? 0 : PI) + seg * 0.7)) : 0;
        if (arch === 'crustacean_arachnid') {
          if (b.lower) r.x += 0.18 + 0.20 * tap;
          else {
            r.z += s * (0.16 + 0.22 * tap);
            r.y += s * (isFrontPair ? 0.24 * sin(2 * phi + seg * 0.7) : -0.06 * figYaw);
          }
        } else {
          applyLegPitchSafe(b, d, front, isFrontPair ? (-0.28 * tap) : 0.18, 0.26 + 0.18 * tap);
        }
      }
      if (neck) {
        r.x += 0.22 * share;
        r.y += -0.18 * figYaw * share;
      }
      break;
    }

    case 'sniff_treasure': {
      // 0..0.46: nose-to-ground sweeping sniff; 0.46..0.72: front-paw dig/point tap; 0.72..1.00: proud head lift + bark + fast tail wag
      const sniffEnv = u < 0.46 ? smooth(Math.min(1, u / 0.10)) * (u > 0.38 ? 1 - smooth((u - 0.38) / 0.08) : 1) : 0;
      const digEnv = bellWindow(u, 0.44, 0.74);
      const barkEnv = u >= 0.70 ? smooth(Math.min(1, (u - 0.70) / 0.08)) * (u > 0.92 ? 1 - smooth((u - 0.92) / 0.08) : 1) : 0;
      const sniffSweep = 0.32 * sin(TAU * 2.5 * clampVal(u / 0.46, 0, 1)) * sniffEnv;
      const sniffBob = 0.06 * sin(TAU * 5.0 * clampVal(u / 0.46, 0, 1)) * sniffEnv;
      const digCycle = sin(TAU * 3.0 * clampVal((u - 0.46) / 0.26, 0, 1));
      const wagSpeed = barkEnv > 0.1 ? 5.0 : 3.0;
      const wagWave = sin(TAU * wagSpeed * u);

      if (body) {
        p.y -= Math.min(0.06, (0.03 * sniffEnv + 0.05 * digEnv) * H);
        p.y += 0.02 * H * barkEnv;
        r.x += 0.14 * sniffEnv + 0.18 * digEnv - 0.12 * barkEnv;
      }
      if (torso) {
        r.x += (0.16 * sniffEnv + 0.24 * digEnv - 0.14 * barkEnv) * share;
      }
      if (neck) {
        const noseDown = (0.96 + sniffBob) * sniffEnv + 0.56 * digEnv - 0.44 * barkEnv;
        r.x += noseDown * share;
        r.y += (isHead ? sniffSweep : sniffSweep * 0.55) * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        const barkPulse = bellWindow(u, 0.74, 0.94);
        r.x = clampVal(0.58 * barkPulse, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (ear) {
        r.x += -0.22 * barkEnv + 0.14 * sniffEnv;
        r.z += s * (0.16 * barkEnv);
      }
      if (leg && !foot) {
        if (front && s < 0 && digEnv > 0.01) {
          // Left front paw eager dig/point tap
          applyLegPitchSafe(b, d, true, (-0.56 + 0.34 * digCycle) * digEnv, (0.42 + 0.22 * (0.5 - 0.5 * digCycle)) * digEnv);
        } else if (front && s > 0 && digEnv > 0.01) {
          applyLegPitchSafe(b, d, true, (-0.28 - 0.18 * digCycle) * digEnv, 0.26 * digEnv);
        } else if (front) {
          applyLegPitchSafe(b, d, true, -0.10 * sniffEnv - 0.12 * barkEnv, 0.14 * (sniffEnv + digEnv));
        } else {
          applyLegPitchSafe(b, d, false, 0.12 * digEnv, 0.18 * (sniffEnv + digEnv));
        }
      }
      if (tail) {
        r.x += (-0.26 * sniffEnv - 0.36 * digEnv - 0.44 * barkEnv) * (0.65 + 0.12 * seg);
        r.y += (0.38 * sniffEnv + 0.46 * digEnv + 0.54 * barkEnv) * wagWave * (0.6 + 0.15 * seg);
      }
      break;
    }

    case 'circle_play': {
      // Smooth joyful zoomies circling gallop (<= 2.0 Hz, zero cusps, inward banking rz ~ 0.14, ry ~ 0.24, open panting jaw ~ 0.20)
      const stridePhi = TAU * 2.0 * u; // 2 cycles per 1.50s = 1.333 Hz (strictly smooth <= 2.0 Hz!)
      const c2Bounce = 0.5 - 0.5 * cos(stridePhi);
      const sWave = sin(stridePhi);
      const cWave = cos(stridePhi);
      if (body) {
        p.y += 0.07 * H * c2Bounce - 0.025 * H;
        p.z += 0.04 * L * sWave;
        r.x += 0.12 + 0.08 * cWave;
        r.y += 0.12 + 0.04 * sWave;
        r.z += 0.06 + 0.02 * cWave;
      }
      if (torso) {
        r.x += (0.10 - 0.06 * sWave) * share;
        r.y += (0.24 + 0.04 * sWave) * share;
        r.z += (0.14 + 0.03 * cWave) * share;
      }
      if (neck) {
        r.x += (-0.16 + 0.05 * cWave) * share;
        r.y += (0.20 + 0.05 * sWave) * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.20 + 0.04 * c2Bounce, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (ear) {
        r.x += -0.14 + 0.16 * c2Bounce;
        r.z += s * (0.14 * cWave);
      }
      if (leg && !foot) {
        const legPhase = stridePhi + (front ? 0 : PI) + (s > 0 ? 0.36 : 0);
        const legSwing = sin(legPhase);
        const legFlex = 0.5 + 0.5 * sin(legPhase + 0.55);
        applyLegPitchSafe(b, d, front, 0.56 * legSwing, 0.26 + 0.30 * legFlex);
      }
      if (tail) {
        r.x += (-0.42 + 0.08 * cWave) * (0.65 + 0.12 * seg);
        r.y += 0.44 * sin(stridePhi * 1.5 - seg * 0.45) * (0.65 + 0.14 * seg);
      }
      break;
    }

    case 'stalk_chase': {
      // 0..0.42: ultra-low belly stalk + haunch wiggle; 0.42..0.76: playful pounce + batting forepaws; 0.76..1.00: nimble landing & alert look
      const stalkEnv = u < 0.42 ? smooth(Math.min(1, u / 0.10)) * (u > 0.34 ? 1 - smooth((u - 0.34) / 0.08) : 1) : 0;
      const pounceEnv = bellWindow(u, 0.40, 0.78);
      const landEnv = u >= 0.74 ? smooth(Math.min(1, (u - 0.74) / 0.08)) * (u > 0.94 ? 1 - smooth((u - 0.94) / 0.06) : 1) : 0;
      const wiggle = sin(TAU * 3.0 * clampVal(u / 0.42, 0, 1)) * stalkEnv;
      const batCycle = sin(TAU * 2.5 * clampVal((u - 0.42) / 0.34, 0, 1));
      const lookYaw = 0.36 * sin(TAU * 1.5 * clampVal((u - 0.76) / 0.24, 0, 1)) * landEnv;

      if (body) {
        p.y += (-0.085 * stalkEnv + 0.16 * pounceEnv - 0.02 * landEnv) * H;
        p.z += (-0.04 * stalkEnv + 0.24 * pounceEnv + 0.06 * landEnv) * lungeL;
        r.x += 0.14 * stalkEnv - 0.18 * pounceEnv + 0.04 * landEnv;
        r.y += 0.14 * wiggle;
        r.z += 0.08 * wiggle;
      }
      if (torso) {
        r.x += (0.12 * stalkEnv - 0.14 * pounceEnv) * share;
        r.y += (-0.10 * wiggle + 0.12 * batCycle * pounceEnv) * share;
      }
      if (neck) {
        r.x += (-0.18 * stalkEnv + 0.12 * pounceEnv - 0.08 * landEnv) * share;
        r.y += (isHead ? lookYaw : lookYaw * 0.5) * share;
      }
      if (ear) {
        r.x += 0.18 * stalkEnv - 0.20 * landEnv;
        r.z += s * (-0.12 * stalkEnv + 0.14 * landEnv);
      }
      if (leg && !foot) {
        if (front) {
          const batOffset = (s < 0 ? 1 : -1) * 0.26 * batCycle * pounceEnv;
          applyLegPitchSafe(b, d, true, -0.34 * stalkEnv + (-0.78 + batOffset) * pounceEnv - 0.14 * landEnv, 0.52 * stalkEnv + 0.28 * pounceEnv + 0.22 * landEnv);
        } else {
          applyLegPitchSafe(b, d, false, 0.44 * stalkEnv + 0.56 * pounceEnv + 0.12 * landEnv, 0.62 * stalkEnv + 0.32 * pounceEnv + 0.24 * landEnv);
        }
      }
      if (tail) {
        const gain = 0.65 + 0.16 * seg;
        r.x += (0.10 * stalkEnv - 0.28 * pounceEnv - 0.16 * landEnv) * gain;
        r.y += (0.32 * wiggle + 0.30 * batCycle * pounceEnv) * gain;
      }
      break;
    }

    case 'groom_stretch': {
      // 0..0.52: classic feline/canine morning stretch (chest drops +0.34, pelvis arches -0.32, forepaws far forward, tail curls up)
      // 0.52..1.00: smooth sit-back settle + seated head-dip paw-lick groom
      const stretchEnv = bellWindow(u, 0.02, 0.54);
      const groomEnv = bellWindow(u, 0.50, 0.98);
      const lickNod = 0.14 * sin(TAU * 3.0 * clampVal((u - 0.52) / 0.44, 0, 1)) * groomEnv;

      if (body) {
        p.y -= Math.min(0.08, (0.04 * stretchEnv + 0.06 * groomEnv) * H);
        p.z += (-0.06 * stretchEnv - 0.04 * groomEnv) * lungeL;
        r.x += -0.32 * stretchEnv + 0.18 * groomEnv;
      }
      if (torso) {
        r.x += (0.34 * stretchEnv + 0.10 * groomEnv) * share;
      }
      if (neck) {
        r.x += (-0.22 * stretchEnv + (0.42 + lickNod) * groomEnv) * share;
        r.y += -0.18 * groomEnv * share;
      }
      if (leg && !foot) {
        if (front) {
          if (s < 0 && groomEnv > 0.05) {
            // Raised forepaw toward muzzle for paw-lick groom
            applyLegPitchSafe(b, d, true, -0.78 * stretchEnv - 0.68 * groomEnv, 0.12 * stretchEnv + 0.56 * groomEnv);
          } else {
            applyLegPitchSafe(b, d, true, -0.78 * stretchEnv - 0.16 * groomEnv, 0.12 * stretchEnv + 0.22 * groomEnv);
          }
        } else {
          applyLegPitchSafe(b, d, false, 0.28 * stretchEnv - 0.54 * groomEnv, 0.18 * stretchEnv + 0.64 * groomEnv);
        }
      }
      if (tail) {
        const gain = 0.68 + 0.14 * seg;
        r.x += (-0.46 * stretchEnv + 0.12 * groomEnv) * gain;
        r.y += 0.20 * sin(phi) * groomEnv * gain;
      }
      break;
    }

    case 'flock_dart': {
      // Sleek coordinated banking turn + crisp speed-burst dart (strictly smooth <= 2.0 Hz)
      const dartPhi = TAU * 2.0 * u; // 2 cycles per 1.20s = 1.667 Hz (<= 2.0 Hz!)
      const bankWave = sin(phi); // 0.833 Hz smooth banking turn
      const burstWave = sin(dartPhi);
      const isAquatic = arch === 'aquatic' || d?.subClade === 'aquatic' || d?.clade === 'aquatic';
      if (isAquatic) {
        if (body) {
          p.z += 0.06 * L * burstWave;
          p.y += 0.025 * H * cos(phi);
          r.y += 0.12 * burstWave;
          r.z += 0.10 * bankWave;
        }
        if (torso) {
          r.y += -0.14 * burstWave * share;
          r.z += 0.07 * bankWave * share;
        }
        if (role === 'spine' || tail) {
          const lag = seg * 0.52;
          r.y += (role === 'spine' ? 0.36 : 0.52) * sin(dartPhi - lag);
          r.z += 0.06 * bankWave;
        }
        if (fin) {
          r.z += s * (0.20 * bankWave + 0.14 * burstWave);
        }
        if (neck) {
          r.y += -0.08 * burstWave * share;
        }
      } else {
        // Avian tuck-and-snap double wingbeat acceleration + smooth banking roll <= 0.22 rad
        const c2Lift = 0.5 - 0.5 * cos(dartPhi);
        if (body) {
          p.y += (0.08 + 0.06 * c2Lift) * H;
          p.z += 0.07 * L * burstWave;
          r.x += 0.14 - 0.06 * cos(dartPhi);
          r.z += 0.12 * bankWave;
        }
        if (torso) {
          r.x += 0.08 * share;
          r.z += 0.08 * bankWave * share;
        }
        if (wing) {
          const jFold = b.fold ?? 0;
          const flap = sin(dartPhi - jFold * 0.45);
          r.z += s * (0.34 + 0.62 * flap * (1 - 0.15 * jFold));
          r.y += s * 0.14;
        }
        if (leg && !foot) {
          applyLegPitchSafe(b, d, front, 0.38, 0.58);
        }
        if (tail) {
          r.x += -0.12 + 0.08 * cos(dartPhi);
          r.z += 0.14 * bankWave;
        }
        if (neck) {
          r.x += -0.10 * share;
          r.y += 0.10 * bankWave * share;
        }
      }
      break;
    }

    case 'perch_peck': {
      // 0..0.18: perched hop-settle; 0.18..0.60: crisp double beak peck (+0.62 rad, jaw +0.26); 0.60..1.00: alert head-cock look (ry +-0.42, rz +-0.16)
      const hopEnv = bellWindow(u, 0.00, 0.18);
      const peck1 = bellWindow(u, 0.18, 0.38);
      const peck2 = bellWindow(u, 0.40, 0.60);
      const peckTotal = Math.min(1, peck1 + peck2);
      const lookEnv = bellWindow(u, 0.60, 0.98);
      const lookDir = sin(TAU * clampVal((u - 0.60) / 0.38, 0, 1));

      if (body) {
        p.y += (0.05 * hopEnv - 0.025 * peckTotal) * H;
        r.x += -0.06 * hopEnv + 0.22 * peckTotal - 0.06 * lookEnv;
      }
      if (torso) {
        r.x += (0.20 * peckTotal - 0.08 * lookEnv) * share;
      }
      if (neck) {
        r.x += (0.62 * peckTotal - 0.12 * lookEnv) * share;
        r.y += (isHead ? 0.42 : 0.24) * lookDir * lookEnv * share;
        r.z += (isHead ? 0.16 : 0.06) * lookDir * lookEnv * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.26 * peckTotal, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (wing) {
        r.z += s * (0.22 * hopEnv + 0.06 * peckTotal);
      }
      if (tail) {
        r.x += (-0.28 * peckTotal + 0.14 * hopEnv) * (0.7 + 0.12 * seg);
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, false, -0.18 * hopEnv + 0.10 * peckTotal, 0.24 * hopEnv + 0.18 * peckTotal);
      }
      break;
    }

    case 'breath_channel': {
      // 0..0.34: deep inhale windup (neck rears high, wings flare, chest lifts)
      // 0.34..0.82: sustained open-jaw (+0.72) sweeping cone (head.ry +-0.28) + rhythmic chest heave
      const inhale = u < 0.34 ? smooth(u / 0.34) : u < 0.44 ? 1 - smooth((u - 0.34) / 0.10) : 0;
      const channel = (u >= 0.32 && u <= 0.86)
        ? smooth(Math.min(1, (u - 0.32) / 0.08)) * (u > 0.76 ? 1 - smooth((u - 0.76) / 0.10) : 1)
        : 0;
      const sweep = 0.28 * sin(TAU * 1.5 * clampVal((u - 0.34) / 0.48, 0, 1)) * channel;
      const heave = 0.06 * sin(TAU * 3.0 * u) * channel;

      if (body) {
        p.y += (0.05 * inhale - 0.02 * channel) * H;
        p.z += (-0.06 * inhale + 0.10 * channel) * lungeL;
        r.x += -0.16 * inhale + 0.08 * channel + 0.04 * heave;
      }
      if (torso) {
        r.x += (-0.22 * inhale + 0.10 * channel + heave) * share;
        r.y += sweep * 0.40 * share;
      }
      if (neck) {
        r.x += (-0.44 * inhale + 0.12 * channel) * share;
        r.y += (isHead ? sweep : sweep * 0.65) * share;
      }
      if (jaw) {
        const limMax = Math.max(0.74, joint.limits?.rx?.[1] ?? 0.74);
        r.x = clampVal(0.72 * channel, joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (wing) {
        const jFold = b.fold ?? 0;
        r.z += s * (0.72 * inhale + (0.54 + 0.12 * sin(TAU * 2 * u)) * channel) * (1 - 0.18 * jFold);
        r.y += s * 0.22 * (inhale + channel);
      }
      if (tail) {
        r.y += -sweep * 0.55 * (0.65 + 0.14 * seg);
        r.x += -0.12 * channel;
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, front ? (-0.20 * inhale + 0.12 * channel) : (0.16 * inhale + 0.10 * channel), 0.24 * (inhale + channel));
      }
      break;
    }

    case 'pack_howl': {
      // Alpha chest lift + planted forepaws + snout raised high skyward (rx = -0.68) + sustained open jaw (+0.56) + resonant chest heave
      const rise = u < 0.22 ? smooth(u / 0.22) : u > 0.80 ? 1 - smooth((u - 0.80) / 0.20) : 1;
      const heave = 0.045 * sin(TAU * 3.0 * u) * rise;
      if (body) {
        p.y += 0.025 * H * rise;
        r.x += (-0.12 + 0.5 * heave) * rise;
        r.z += 0.08 * sin(phi) * rise;
      }
      if (torso) {
        r.x += (-0.24 + heave) * rise * share;
        r.y += 0.14 * cos(phi) * rise * share;
        r.z += 0.18 * sin(phi) * rise * share;
      }
      if (neck) {
        // Skyward snout lift (-0.68 rad total across neck+head) with alpha pack chorus sweep
        r.x += (-0.68 - 0.04 * sin(TAU * 2.0 * u)) * rise * share;
        r.y += 0.36 * cos(phi) * rise * share;
      }
      if (jaw) {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        const howlEnv = bellWindow(u, 0.16, 0.86);
        r.x = clampVal(0.56 * howlEnv * (0.94 + 0.06 * sin(TAU * 3.0 * u)), joint.limits?.rx?.[0] ?? 0, limMax);
      }
      if (ear) {
        r.x += 0.24 * rise;
        r.z += s * 0.14 * rise;
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, front ? -0.10 * rise : 0.12 * rise, 0.10 * rise);
      }
      if (tail) {
        r.x += 0.46 * rise * (0.65 + 0.12 * seg);
        r.y += 0.44 * sin(phi) * rise * (0.6 + 0.12 * seg);
      }
      break;
    }

    case 'spore_burst': {
      // 0..0.36: deep crouch compression; 0.36..0.68: upward shudder/puff releasing radial spore cloud; 0.68..1.00: settle
      const crouch = u < 0.36 ? smooth(u / 0.36) : u < 0.44 ? 1 - smooth((u - 0.36) / 0.08) : 0;
      const burst = bellWindow(u, 0.36, 0.70);
      const shudder = 0.08 * sin(TAU * 4.5 * clampVal((u - 0.36) / 0.34, 0, 1)) * burst;
      if (body) {
        p.y += (-0.07 * crouch + 0.06 * burst) * H;
        r.x += 0.18 * crouch - 0.18 * burst;
        r.z += shudder * 0.5;
      }
      if (torso) {
        r.x += (0.20 * crouch - 0.22 * burst) * share;
        r.y += shudder * share;
        r.z += shudder * 0.6 * share;
      }
      if (neck) {
        r.x += (0.18 * crouch - 0.26 * burst) * share;
        r.y += -shudder * share;
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.52 * crouch - 0.24 * burst);
        else {
          r.x += 0.24 * crouch - 0.48 * burst;
          r.z += s * (-0.18 * crouch + 0.44 * burst);
        }
      }
      if (leg && !foot) {
        applyLegPitchSafe(b, d, front, front ? (-0.20 * crouch + 0.12 * burst) : (0.26 * crouch - 0.12 * burst), 0.46 * crouch + 0.16 * burst);
        if (!b.lower) r.z += s * (0.14 * crouch + 0.10 * burst);
      }
      break;
    }

    default:
      return false;
  }

  // Ground safety clamp on body main bone
  if (body && p.y - pivotY < -0.14 * H) {
    p.y = pivotY - 0.14 * H;
  }
  // Enforce zero non-slime torso/pelvis scale distortion unconditionally
  if ((body || torso) && joint.scale) {
    setJointScale(joint, 1, 1, 1);
  }
  return true;
}

function applyAttackStyle(style, b, d, load, f, dims, elapsed = 0, cycleDur = null) {
  const { joint, role, side: s, segment: seg } = b;
  const r = joint.rotation, p = joint.position;
  const body = b.main;
  const neck = role === 'neck' || role === 'head';
  const isHead = role === 'head' || joint.name === 'head';
  const tail = role === 'tail' || role === 'segment' || role === 'abdomen';
  const arm = role === 'arm' || role === 'pincer' || role === 'claw';
  const leg = role === 'leg';
  const wing = role === 'wing';
  const ear = role === 'ear';
  const front = isFrontLimb(b, d);
  const share = b.share ?? 1;
  const H = dims.heightM;
  const L = dims.lengthM;
  const lungeL = dims.lungeRefM ?? L;
  const kin = ATTACK_STYLES[style] ?? ATTACK_STYLES.nimble_stab;
  const sub = d?.subClade ?? '';

  switch (style) {
    case 'antler_gore':
      // Antlered deer/elk/stag: lower head then sweep wide laterally in an antler-hook arc + forehoof stomp
      if (body) { p.z += kin.lungeFrac * L * f - 0.09 * L * load; p.y -= 0.06 * H * load; r.x += 0.20 * load + 0.12 * f; r.y += -0.26 * load + 0.40 * f; }
      if (b.body && !body) { r.x += 0.16 * load; r.y += -0.22 * load + 0.34 * f; }
      if (neck) { r.x += (0.60 * load - 0.68 * f) * share; r.y += (-0.52 * load + 0.78 * f) * share; r.z += -0.28 * f * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.34 * load + 0.24 * f : 0.20 * load - 0.24 * f, front ? 0.32 * load : 0.18 * f); }
      if (tail) { r.y += 0.42 * f; r.x += 0.24 * f; }
      break;
    case 'horn_butt':
      // Horned/armored chargers: drop head so horns aim straight forward + hard hind-leg ram impact
      if (body) { p.z += kin.lungeFrac * L * f - 0.11 * L * load; p.y -= kin.dropFrac * H * load; r.x += 0.28 * load + 0.24 * f; }
      if (b.body && !body) { r.x += 0.24 * load + 0.18 * f; }
      if (neck) { r.x += (0.72 * load + 0.24 * f) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.28 * load + 0.22 * f : 0.26 * load - 0.18 * f, 0.22 * (load + f)); }
      if (tail) { r.x -= 0.26 * load; }
      break;
    case 'hoof_kick':
      // Equids: crisp weight shift forward onto planted forelegs + neck dip -> powerful twin hind-leg buck kick
      if (body) { p.z += -0.12 * L * load + kin.lungeFrac * L * f; p.y += 0.06 * H * f - 0.05 * H * load; r.x += 0.42 * load + 0.30 * f; }
      if (b.body && !body) { r.x += 0.16 * load + 0.12 * f; }
      if (neck) { r.x += (0.30 * load + 0.14 * f) * share; r.y += -0.26 * f * share; }
      if (leg) {
        applyLegPitchSafe(
          b,
          d,
          front,
          front ? (-0.20 * load) : (-0.30 * load + 0.58 * f),
          front ? 0.10 * load : 0.42 * f,
          front ? null : [-0.56, 0.72],
        );
      }
      if (tail) { r.x += 0.48 * f; r.y += 0.34 * f; }
      break;
    case 'bear_maul':
      // Bears / owlbears / strigibears: dramatic upright rear-up (~ -0.98 rad combined) with high flared forepaws
      // -> explosive forward lunge & wide sweeping diagonal forepaw claw swipe -> grounded heavy settle
      if (body) {
        p.y += 0.13 * H * load - 0.03 * H * f;
        p.z += -0.12 * L * load + kin.lungeFrac * L * f;
        r.x += -0.62 * load + 0.18 * f;
        r.y += -0.20 * load + 0.34 * f;
        r.z += -0.08 * load + 0.12 * f;
      }
      if (b.body && !body) {
        r.x += -0.36 * load + 0.22 * f;
        r.y += -0.32 * load + 0.48 * f;
      }
      if (neck) {
        // Counter-pitch head forward to glare at target while roaring
        r.x += (0.44 * load - 0.16 * f) * share;
        r.y += (0.20 * load - 0.24 * f) * share;
      }
      if (leg) {
        if (front) {
          if (!b.lower) {
            applyLegPitchSafe(b, d, true, s > 0 ? (-1.08 * load + 0.62 * f) : (-0.94 * load + 0.16 * f), null, [-1.25, 0.72]);
            r.y += s > 0 ? (-0.30 * load + 0.54 * f) : (0.12 * load);
            r.z += s > 0 ? (0.44 * load - 0.30 * f) : (-0.40 * load + 0.10 * f);
          } else {
            applyLegPitchSafe(b, d, true, 0, 0.60 * load + 0.22 * f);
          }
        } else {
          // Hind pillars counter-pitch upright so hind paws stay planted at y=0
          applyLegPitchSafe(b, d, false, 0.60 * load - 0.14 * f, 0.20 * load + 0.14 * f, [-0.56, 0.72]);
        }
      }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.52 * load - 0.20 * f);
        else {
          r.x += s > 0 ? (-1.12 * load + 0.78 * f) : (-0.88 * load + 0.24 * f);
          r.y += s > 0 ? (-0.28 * load + 0.56 * f) : (0.14 * load);
          r.z += s * (0.44 * load - 0.22 * f);
        }
      }
      if (tail) { r.y -= 0.26 * f; r.x += 0.20 * load; }
      break;
    case 'canid_lunge_bite':
      // Canines: low shoulder stalk crouch, pinned ears -> rapid forward lunge with snapping bite + side-to-side tug
      if (body) { p.y -= kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.11 * L * load; r.x += 0.16 * load - 0.18 * f; }
      if (b.body && !body) { r.x += 0.18 * load - 0.14 * f; }
      if (neck) {
        const tug = isHead ? 0.24 * sin(PI * 2 * f) * f : 0;
        r.x += (-0.30 * load + 0.42 * f) * share;
        r.y += tug * share;
      }
      if (ear) { r.x += 0.38 * load + 0.22 * f; r.z += s * -0.18 * load; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? 0.26 * load - 0.40 * f : -0.26 * load + 0.30 * f, 0.26 * (load + f)); }
      if (tail) { r.y += -0.38 * load + 0.52 * f; }
      break;
    case 'feline_pounce_rake':
      // Felines: deep low crouch coil + arched spine + twitching tail -> explosive spring pounce + twin forepaw rake
      if (body) { p.y += 0.24 * H * f - kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.12 * L * load; r.x += 0.24 * load - 0.30 * f; }
      if (b.body && !body) { r.x += 0.22 * load - 0.24 * f; }
      if (neck) { r.x += (-0.24 * load + 0.14 * f) * share; }
      if (leg) {
        applyLegPitchSafe(b, d, front, front ? -0.58 * load + 0.46 * f : 0.34 * load - 0.48 * f, 0.34 * (load + f));
        if (front && !b.lower) r.z += s * (0.20 * load - 0.24 * f);
      }
      if (tail) { r.y += 0.68 * load - 0.82 * f; r.x += 0.34 * f; }
      break;
    case 'tusk_gore':
      // Boars: low snout dig -> explosive upward-diagonal tusk slash
      if (body) { p.y -= kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f - 0.09 * L * load; r.x += 0.30 * load - 0.24 * f; r.y += 0.32 * load - 0.56 * f; r.z += 0.22 * f; }
      if (b.body && !body) { r.x += 0.22 * load - 0.20 * f; }
      if (neck) { r.x += (0.62 * load - 0.72 * f) * share; r.y += (0.38 * load - 0.70 * f) * share; r.z += 0.32 * f * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? 0.26 * load - 0.36 * f : -0.22 * load + 0.30 * f); }
      if (tail) { r.y -= 0.50 * f; }
      break;
    case 'beak_peck_spur':
      if (body) { p.z += kin.lungeFrac * L * f - 0.06 * L * load; p.y -= kin.dropFrac * H * load; r.x += -0.16 * load + 0.34 * f; }
      if (neck) { r.x += (-0.26 * load + 0.88 * f) * share; }
      if (wing) { r.z += s * (0.50 * f + 0.22 * load); }
      if (leg) { applyLegPitchSafe(b, d, front, -0.28 * load + 0.32 * f, 0.24 * (load + f)); }
      if (tail) { r.x -= 0.42 * f; }
      break;
    case 'raptor_talon_dive': {
      // Drakes/dragons: neck rears high + wings flare wide -> forward breath/roar thrust
      // Raptors/gryphons/bats: high symmetrical wing flare -> diving swoop with talons thrusting forward + downstroke buffet
      const isDrake = sub === 'drake';
      const isHeavyBoss = H > 1.8;
      if (isDrake) {
        if (body) {
          p.y += Math.min(0.14, 0.06 * H) * load;
          p.z += Math.min(0.36, 0.24 * L) * f - 0.08 * L * load;
          r.x += -0.26 * load + 0.22 * f;
        }
        if (b.body && !body) { r.x += -0.28 * load + 0.30 * f; }
        if (neck) { r.x += (-0.48 * load + 0.40 * f) * share; }
        if (wing) { r.z += s * (0.92 * load + 0.35 * f); }
        if (leg) { applyLegPitchSafe(b, d, front, front ? -0.32 * load + 0.22 * f : 0.16 * load - 0.12 * f, 0.22 * (load + f)); }
        if (tail) { r.x += 0.36 * f; r.y += 0.28 * f; }
        break;
      }
      const liftY = isHeavyBoss ? Math.min(0.14, 0.045 * H) * load - Math.min(0.06, 0.02 * H) * f : (0.24 * H * load + 0.14 * H * f);
      if (body) { p.y += liftY; p.z += Math.min(0.45, kin.lungeFrac * L) * f; r.x += isHeavyBoss ? (-0.16 * load + 0.18 * f) : (0.22 * load - 0.44 * f); }
      if (b.body && !body) { r.x += -0.24 * load + 0.30 * f; }
      if (neck) { r.x += (0.28 * load + 0.26 * f) * share; }
      if (wing) { r.z += s * (0.92 * load - 0.95 * f); }
      if (leg) {
        if (isHeavyBoss) {
          applyLegPitchSafe(b, d, front, front ? -0.34 * load + 0.24 * f : 0.14 * load - 0.12 * f, 0.20 * (load + f));
        } else {
          applyLegPitchSafe(b, d, front, 0.22 * load - 0.68 * f, 0.44 * (load + f));
        }
      }
      if (tail) { r.x += 0.54 * f; }
      break;
    }
    case 'spider_fang_stab': {
      // Sub-clade differentiation: Spider threat-rear strike, Scorpion overhead stinger whip,
      // Crab armored sideways pincer clamp, Beetle low 6-leg brace & upward horn scoop/toss!
      if (sub === 'scorpion') {
        if (body) { p.z += -0.06 * L * load + Math.min(0.24, 0.22 * L) * f; r.x += -0.14 * load + 0.18 * f; }
        if (b.body && !body) { r.x += -0.18 * load + 0.24 * f; }
        if (arm) {
          if (b.lower) r.x = Math.min(r.x, -0.42 * load - 0.22 * f);
          else { r.x += -0.40 * load + 0.30 * f; r.y += s * (0.48 * load - 0.62 * f); }
        }
        if (tail) {
          // Segmented tail stays arched upright during coil, then whips stinger fiercely OVERHEAD forward over prosoma
          r.x += (-0.18 * load + 0.98 * f) * (0.58 + 0.24 * seg);
        }
        if (leg) {
          if (b.lower) r.x = Math.max(0, r.x + 0.20 * load);
          else r.z += s * (0.14 * load);
        }
        break;
      }
      if (sub === 'crab') {
        if (body) { p.z += Math.min(0.22, 0.20 * L) * f; r.y += -0.24 * load + 0.38 * f; r.z += 0.10 * load - 0.08 * f; }
        if (arm) {
          if (b.lower) r.x = Math.min(r.x, -0.48 * load - 0.20 * f);
          else { r.x += (s > 0 ? -0.64 * load + 0.46 * f : -0.32 * load); r.y += s * (0.42 * load - 0.64 * f); }
        }
        if (leg) {
          if (b.lower) r.x = Math.max(0, r.x + 0.18 * load);
          else r.z += s * (0.18 * load + 0.10 * f);
        }
        break;
      }
      if (sub === 'beetle') {
        if (body) { p.y -= Math.min(0.05, 0.06 * H) * load; p.z += Math.min(0.26, 0.24 * L) * f - 0.06 * L * load; r.x += 0.24 * load - 0.26 * f; }
        if (b.body && !body) { r.x += 0.28 * load - 0.42 * f; }
        if (neck) { r.x += (0.46 * load - 0.68 * f) * share; }
        if (leg) {
          if (b.lower) r.x = Math.max(0, r.x + 0.26 * load);
          else r.z += s * (0.16 * load);
        }
        break;
      }
      // Spider: rear legs stay grounded while front 2 legs rear dramatically high & wide -> downward fang/foreleg strike
      if (body) { p.y += Math.min(0.05, 0.06 * H) * load - Math.min(0.03, 0.04 * H) * f; p.z += -0.08 * L * load + Math.min(0.28, kin.lungeFrac * L) * f; r.x += -0.20 * load + 0.22 * f; r.y += 0.24 * load - 0.30 * f; }
      if (b.body && !body) { r.x += -0.30 * load + 0.36 * f; r.y += 0.28 * load - 0.36 * f; }
      if (neck) { r.x += (-0.30 * load + 0.60 * f) * share; r.y += (0.30 * load - 0.38 * f) * share; }
      if (leg) {
        if (b.lower) {
          r.x = Math.max(0, r.x + (front ? 0.42 * load + 0.20 * f : 0.14 * load));
        } else {
          r.y += s * (front ? (0.32 * load - 0.38 * f) : (-0.10 * load + 0.12 * f));
          r.z += s * (front ? (0.56 * load + 0.18 * f) : (0.08 * load));
        }
      }
      if (tail) { r.x += -0.24 * load + 0.18 * f; r.y -= 0.32 * f; }
      break;
    }
    case 'tongue_snap': {
      // Authentic 5-phase frog/toad aim coil -> wide jaw + explosive tongue shoot -> sticky hold -> snap-back -> swallow
      const dur = cycleDur ?? Math.max(0.28, (d?.windup ?? 0.22) + (d?.strike ?? 0.11) + (d?.recovery ?? 0.26));
      const tl = sampleTongueLashPhase(elapsed, dur);
      const lunge = Math.max(tl.shoot, tl.hold, (1 - tl.retract) * (tl.retract > 0 ? 0.65 : 0));
      if (body) {
        p.y -= kin.dropFrac * H * (0.85 * tl.coil + 0.35 * lunge);
        p.z += -0.04 * L * tl.coil + 0.18 * L * lunge;
        r.x += 0.14 * tl.coil - 0.08 * lunge;
      }
      if (b.body && !body) { r.x += 0.12 * tl.coil + 0.05 * lunge; }
      if (neck) { r.x += (-0.14 * tl.coil + 0.10 * lunge) * share; }
      if (leg) { applyLegPitchSafe(b, d, front, front ? -0.18 * tl.coil + 0.14 * lunge : 0.30 * tl.coil - 0.22 * lunge, 0.24 * (tl.coil + lunge)); }
      break;
    }
    case 'slime_body_slam':
      if (body) { p.y += 0.26 * H * f - kin.dropFrac * H * load; p.z += kin.lungeFrac * L * f; r.x += -0.40 * load + 0.62 * f; }
      break;
    case 'tail_whip':
      if (sub === 'serpent' || d?.archetype === 'serpentine') {
        // Serpents/wyrms: tight S-coil lateral pullback with raised hood -> lightning-fast straight fang strike (+Z)
        if (body) { p.z += -0.08 * L * load + 0.34 * L * f; r.x += -0.18 * load + 0.14 * f; r.y += 0.42 * load - 0.36 * f; }
        if (b.body && !body) { r.x += -0.22 * load + 0.18 * f; r.y += -0.46 * load + 0.38 * f; }
        if (neck) { r.x += (-0.36 * load + 0.34 * f) * share; r.y += (-0.28 * load + 0.24 * f) * share; }
        if (tail || role === 'spine') {
          const coilWave = sin((seg + 1) * 1.15);
          r.y += coilWave * 0.72 * load - coilWave * 0.56 * f;
        }
        break;
      }
      if (body) { p.z += kin.lungeFrac * L * f; r.y += 0.58 * load - 0.82 * f; r.z += -0.18 * f; }
      if (neck) { r.y += (-0.35 * load + 0.45 * f) * share; }
      if (tail) { r.y += (0.95 * load - 1.35 * f) * (b.sweepShare ?? 1); }
      break;
    case 'club_overhead':
      // Treants / golems / giants / ogres / trolls: massive telegraphed overhead raise -> seismic slam
      if (body) { p.y += Math.min(0.045, 0.02 * H) * load - Math.min(0.09, 0.04 * H) * f; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.05 * lungeL * load; r.x += -0.14 * load + 0.18 * f; }
      if (b.body && !body) { r.x += -0.40 * load + 0.52 * f; }
      if (neck) { r.x += (-0.30 * load + 0.38 * f) * share; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.46 * load - 0.16 * f);
        else r.x += -1.50 * load + 1.02 * f;
      }
      if (leg) { applyLegPitchSafe(b, d, front, -0.18 * load + 0.22 * f, 0.32 * (load + f)); }
      break;
    case 'shield_bash':
      if (body) { p.y -= Math.min(0.08, kin.dropFrac * H) * load; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.05 * lungeL * load; r.y += -0.22 * load + 0.28 * f; r.z -= 0.06 * f; }
      if (b.body && !body) { r.y += -0.42 * load + 0.56 * f; r.z -= 0.16 * f; }
      if (neck) { r.x += (0.24 * load + 0.16 * f) * share; r.y += 0.25 * load - 0.30 * f; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.55 * (load + f));
        else r.x += s < 0 ? (-0.72 * load - 0.45 * f) : (0.25 * load - 0.35 * f);
      }
      if (leg) { applyLegPitchSafe(b, d, front, s < 0 ? -0.28 * f : 0.20 * f, 0.26 * (load + f)); }
      break;
    case 'nimble_stab':
    default:
      if (body) { p.y -= Math.min(0.08, kin.dropFrac * H) * load; p.z += Math.min(0.28, kin.lungeFrac * lungeL) * f - 0.06 * lungeL * load; r.y += 0.24 * load - 0.32 * f; r.x += 0.12 * f; }
      if (b.body && !body) { r.y += 0.46 * load - 0.62 * f; r.x += 0.12 * f; }
      if (neck) { r.y += (-0.25 * load + 0.30 * f) * share; }
      if (arm) {
        if (b.lower) r.x = Math.min(r.x, -0.42 * load - 0.12 * f);
        else r.x += s > 0 ? (-0.40 * load - 0.85 * f) : (0.30 * load + 0.22 * f);
      }
      if (leg) { applyLegPitchSafe(b, d, front, s > 0 ? -0.34 * f : 0.24 * f, 0.26 * (load + f)); }
      break;
  }
}

/** One mutable sampler per driver. Poses never move the world entity or adjudicate hits. */
export class ActionPose {
  sample(key,elapsed,beat,dna,dims=null,cycleDur=null) {
    this.key=key;
    this.elapsed=elapsed;
    this.beat=beat;
    this.dna=dna;
    this.dims=dims;
    this.cycleDur=cycleDur;
    const isBearClip=isBearMaulClip(key);
    const isTongueClip=isTongueLashClip(key);
    const isFleeClip=isFleeActionClip(key);
    const isVocalClip=isAmphibianVocalClip(key);
    const isSkillClip=isSpeciesSkillClip(key);
    const hit=key==='attack'||key.startsWith('attack_')||isBearClip||isTongueClip;
    const t=elapsed-dna.windup;
    const strike=hit?smooth(t/dna.strike):0;
    this.load=hit?smooth(elapsed/dna.windup)*(1-strike):0;
    this.force=strike*(1-smooth((t-dna.strike)/dna.recovery));
    this.travel=key==='prowl'||key==='backstep';
    this.chargeTravel=key==='attack_charge';
    const rise=smooth(elapsed/.85);
    this.air=key==='takeoff'?rise:key==='land'?1-rise:
      key==='fly_flap'||key==='fly_glide'||key==='fly'?1:key==='attack_wing_gust'?this.load+this.force:0;
    this.isSpeciesClip = isExtendedCreatureClip(key);
    this.isSpeciesSkillClip = isSkillClip;
    this.isFleeClip = isFleeClip;
    this.isVocalClip = isVocalClip;
    this.isTongueClip = isTongueClip;
    this.isBearClip = isBearClip;
    this.isRevampClip = isFleeClip || isVocalClip || isTongueClip || isBearClip || isSkillClip;
    this.extended=hit||extended.has(key)||this.isSpeciesClip||this.isRevampClip;
    this.gape=jawAngle(key,elapsed,1,0,dna);
    // S6: attack_charge uses 'run' base so running legs swing >= 35 deg instead of freezing in 'idle'.
    return (this.isSpeciesClip||this.isSpeciesSkillClip||this.isFleeClip||this.isVocalClip||this.isTongueClip||this.isBearClip)
      ?'idle':this.chargeTravel?'run':this.travel?'walk':this.extended?'idle':key;
  }

  apply(b, dims=null) {
    const {key:k,elapsed:t,beat,dna:d,load,force:f,air}=this;
    const {joint,role,segment:i,side:s}=b,r=joint.rotation,p=joint.position;
    const body=b.main,neck=role==='neck'||role==='head';
    const resolvedDims = resolveDims(b, d, dims ?? this.dims);
    const H = resolvedDims.heightM;
    const L = resolvedDims.lengthM;
    const lungeL = resolvedDims.lungeRefM ?? L;
    const front = isFrontLimb(b, d);

    if (this.isSpeciesClip) {
      applySpeciesAuthenticPose(k, b, d, t, beat, resolvedDims);
      if (role === 'jaw') {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        const limMin = joint.limits?.rx?.[0] ?? 0;
        r.x = clampVal(0.018 + (limMax - 0.018) * this.gape, limMin, limMax);
      }
      return;
    }

    // Track #8 Wave 2: 14 species-authentic special skills & living-ecology behaviors
    if (this.isSpeciesSkillClip) {
      applySpeciesSkillPose(k, b, d, t, resolvedDims);
      return;
    }

    // Smooth anti-glitch 10-clade flee evaluator
    if (this.isFleeClip) {
      applySmoothFleePose(k, b, d, t, resolvedDims);
      if (role === 'tongue' || TONGUE_BONE_RE.test(joint.name || '')) {
        setJointScale(joint, 0.001, 0.001, 0.001);
      }
      return;
    }

    // Dedicated amphibian vocal-sac & tongue-lash clip handling
    if (this.isVocalClip) {
      const isAmph = isAmphibianDna(d);
      applyAmphibianAnatomyPose(k, b, d, t, resolvedDims, isAmph, this.cycleDur);
      if (!isAmph && role === 'jaw') {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.018 + (limMax - 0.018) * this.gape, 0, limMax);
      } else if (!isAmph && neck) {
        r.x -= 0.28 * b.share * sin(phase01(t, 1.45) * PI) ** 2;
      }
      return;
    }

    if (this.isTongueClip) {
      applyAmphibianAnatomyPose(k, b, d, t, resolvedDims, true, this.cycleDur ?? 1.0);
      return;
    }

    if (this.isBearClip) {
      applyAttackStyle('bear_maul', b, d, load, f, resolvedDims, t, this.cycleDur);
      if (role === 'jaw') {
        const limMax = joint.limits?.rx?.[1] ?? 0.72;
        r.x = clampVal(0.018 + (limMax - 0.018) * this.gape, 0, limMax);
      }
      return;
    }

    // S4 & S5: Do not overwrite preen wing articulation; honor wingBind folded/spread limits.
    if(role==='wing' && k!=='preen') {
      const j=b.fold,phase=beat-j*d.wingLag+s*d.wingAsymmetry;
      const power=k==='fly_glide'?.045:k==='fly'?1-d.glideRatio:k==='attack_wing_gust'?1.28:1;
      const flap=sin(phase)*power;
      const isFolded = d.wingBind === 'folded';
      const restZ = isFolded
        ? (FOLDED_WING_REST[j] ?? 0)
        : (j === 2 ? Math.max(-0.72, Math.min(0.72, b.rest)) : b.rest);
      const tuckY = isFolded ? (j === 0 ? 0.12 : 0) : b.tuck;
      const openLift = isFolded && air > 0 ? (j === 0 ? 0.42 : j === 2 ? 0.55 : 0.20) : 0;
      r.y=s*((1-air)*tuckY+(j===0?.055*air:0));
      r.z=s*((1-air)*restZ+air*((j===0?.18:-.07)+openLift+b.stroke*flap)-f*.28);
      r.x=j===0?air*.08*Math.cos(phase):0;
    }

    if(role==='spine'||role==='segment'||role==='tail') {
      const wave=sin(beat-i*d.tailLag);
      const aquatic=d.archetype==='aquatic';
      if(aquatic) {
        r.x+=(k==='swim'||k==='dive'||k==='run'||this.chargeTravel?.42:.15)*wave*b.share;
        r.y=.022*wave;
        if(k==='dive') r.x+=body?.48:.035*b.share;
      } else if(role==='spine') r.y+=d.sway*wave;
      if(d.archetype==='serpentine' && k==='attack' && !b.body) r.x+=(-0.28*load+0.34*f)*(0.4+0.15*i);
      if(k==='attack_tail_sweep' && !body) r.y+=(load*.45-f*.86)*b.sweepShare;
      if(k==='attack_breach_slam') r.x+=.35*(load-f)*b.share;
    }
    if(d.archetype==='floating_ethereal' && k==='attack' && !b.body && joint.name!=='root') {
      r.x+=body?(-0.16*load+0.22*f):(0.14*load-0.20*f);
    }
    if(neck) r.x+=.024*sin(beat-i*d.crestLag);

    // S2 & S6: Separate arm (strictly <= 0 elbow flexion) vs leg (bendSign), and use isFrontLimb.
    if(b.limb || role==='paw' || role==='hoof') {
      const step=sin(beat+joint.phase);
      const legSign=canonicalLegBendSign(b, d, front);
      if(k==='walk'||k==='run'||this.travel||this.chargeTravel) {
        if(b.lower) {
          if(role==='arm') {
            r.x = Math.min(r.x, -0.23 * Math.max(0, step));
          } else {
            r.x += legSign * 0.23 * Math.max(0, -step);
          }
        }
        if(b.end) r.x-=.16*step;
      }
      if(air && role!=='arm') {
        if (b.lower) r.x += air * legSign * 0.65;
        else r.x += air * -0.42;
      }
      if(k==='attack_stomp') applyLegPitchSafe(b, d, front, front ? -.64*load+.36*f : .14*load, 0.22*(load+f));
      if(k==='attack_pounce') applyLegPitchSafe(b, d, front, (front?1:-1)*(.28*load-.52*f), 0.30*(load+f));
      if((k==='attack_claw_l' && s<0 || k==='attack_claw_r' && s>0) && front) {
        if (role === 'arm' && b.lower) {
          r.x = Math.min(r.x, -0.45 * load - 0.15 * f);
        } else if (role === 'leg') {
          applyLegPitchSafe(b, d, front, -.68*load+.48*f, 0.28*(load+f));
          r.y+=s*(.45*load-.66*f);
        } else {
          r.x+=-.88*load+.62*f;
          r.y+=s*(.55*load-.86*f);
        }
      }
    }

    // S7: Clade-differentiated 16-AttackStyle dispatch for primary attack.
    if (k === 'attack' && d.attackStyle) {
      applyAttackStyle(d.attackStyle, b, d, load, f, resolvedDims, t, this.cycleDur);
    }
    if (role === 'vocal_sac' || role === 'tongue' || VOCAL_SAC_BONE_RE.test(joint.name || '') || TONGUE_BONE_RE.test(joint.name || '')) {
      applyAmphibianAnatomyPose(k, b, d, t, resolvedDims, isAmphibianDna(d), this.cycleDur);
    }

    // Articulated rest/sleep, death collapse, hit_flinch, stagger, and surface
    // across ALL clades so zero creatures have rigid 0-deg straight-leg sleep or fake whole-body tilt.
    if (k === 'sleep') {
      const settle = smooth(Math.min(1, t / 0.85));
      const arch = d?.archetype || '';
      const isAvianOrDrake = arch === 'avian' || arch === 'avian_winged' || arch === 'winged_drake';
      const isQuad = arch === 'quadruped';
      const isArachnid = arch === 'crustacean_arachnid' || arch === 'arachnid';
      const isEquine = d?.attackStyle === 'hoof_kick';
      if (role === 'leg' || role === 'paw' || role === 'hoof') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (isQuad && isEquine) {
          // Authentic equine standing doze: 3 weight-bearing legs, 1 hind leg gently cocked
          if (!front && s < 0) {
            if (b.lower) r.x = -0.30 * settle;
            else if (b.end) r.x = 0.28 * settle;
            else r.x = 0.15 * settle;
          } else if (b.lower) {
            r.x = legSign * 0.04 * settle;
          }
        } else if (isQuad) {
          // Ground-safe sphinx/curled rest: forelegs flat forward along y=0, hind thighs folded flat alongside flanks.
          if (front) {
            if (b.lower) r.x = 0.10 * settle;
            else if (b.end) r.x = 1.28 * settle;
            else { r.x = -1.42 * settle; r.z += s * 0.12 * settle; }
          } else {
            if (b.lower) r.x = -0.24 * settle;
            else if (b.end) r.x = 1.18 * settle;
            else { r.x = -1.26 * settle; r.z += s * 0.20 * settle; }
          }
        } else if (isAvianOrDrake) {
          // Avian / drake tucked rest: thighs pull back (+rx), intertarsals fold forward (-rx) under keel
          if (b.lower) r.x = -1.24 * settle;
          else if (b.end) r.x = 0.48 * settle;
          else r.x = 0.72 * settle;
        } else if (isArachnid) {
          // Upward-safe arachnid curl: raise coxae slightly (s * rz > 0) + positive arch flex so tarsi stay >= y=0.
          if (b.lower) r.x = 0.46 * settle;
          else { r.x = 0.06 * settle; r.z += s * 0.26 * settle; }
        } else {
          // Biped / humanoid curled resting crouch
          if (b.lower) r.x = 0.72 * settle;
          else if (b.end) r.x = -0.24 * settle;
          else r.x = -0.46 * settle;
        }
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.62 * settle);
        else { r.x += -0.26 * settle; r.z += s * -0.14 * settle; }
      } else if (role === 'wing') {
        r.z += s * -0.12 * settle;
      } else if (neck) {
        r.x += (isEquine ? 0.34 : 0.26) * settle * b.share;
        r.y += (isQuad && !isEquine ? 0.22 : 0.12) * settle * b.share;
      } else if (role === 'tail' || role === 'segment') {
        r.y += 0.32 * settle * (b.sweepShare ?? 1);
      }
    } else if (k === 'death') {
      const fall = smooth(Math.min(1, t / 0.85));
      if (role === 'leg' || role === 'paw' || role === 'hoof') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x = legSign * 0.68 * fall;
        else if (b.end) r.x = -legSign * 0.24 * fall;
        else { r.x += (front ? -0.34 : 0.26) * fall; r.z += s * 0.28 * fall; }
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.48 * fall);
        else { r.x += -0.32 * fall; r.z += s * 0.48 * fall; }
      } else if (role === 'wing') {
        r.z += s * 0.42 * fall;
      } else if (neck) {
        r.x += 0.30 * fall * b.share;
        r.y += -0.22 * fall * b.share;
      }
    } else if (k === 'hit_flinch' || k === 'stagger') {
      const env = k === 'hit_flinch' ? sin(Math.min(1, t / 0.36) * PI) : Math.abs(sin(9 * t)) * Math.exp(-1.5 * t);
      if (role === 'leg') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x += legSign * 0.36 * env;
        else r.x += (front ? -0.24 : 0.22) * env * (s || 1);
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.52 * env);
        else { r.x += -0.44 * env; r.z += s * 0.34 * env; }
      } else if (role === 'wing') {
        r.z += s * 0.46 * env;
      } else if (neck) {
        r.x -= 0.28 * env * b.share;
      }
    } else if (k === 'surface') {
      const surge = smooth(Math.min(1, t / 0.7));
      const padWave = sin(beat * 1.4 + joint.phase);
      if (role === 'leg') {
        const legSign = canonicalLegBendSign(b, d, front);
        if (b.lower) r.x = legSign * (0.42 + 0.24 * Math.abs(padWave)) * surge;
        else r.x += (0.28 + 0.24 * padWave) * surge;
      } else if (role === 'wing') {
        r.z += s * (0.48 * surge + 0.26 * sin(beat * 1.6));
      } else if (role === 'arm') {
        if (b.lower) r.x = Math.min(r.x, -0.38 * surge);
        else r.x += -0.42 * surge;
      } else if (neck) {
        r.x -= 0.30 * surge * b.share;
      }
    }

    if(role==='jaw' && this.extended) r.x=.018+((joint.limits?.rx[1]??.72)-.018)*this.gape;
    if(neck && (k==='roar'||k==='attack_breath')) r.x-=.32*b.share*(k==='roar'?sin(t*PI)**2:load+f);
    if(neck && (k==='attack_bite'||(k==='attack' && !d.attackStyle))) r.x+=(-.19*load+.24*f)*b.share;
    if(!body) return;

    // S6: All body p.y / p.z offsets are dimensionless heightM / lengthM ratios.
    const pivotY = joint.pivotLocal?.y ?? 0;
    const pivotZ = joint.pivotLocal?.z ?? 0;
    if(k==='surface') {p.y+=.48*H*smooth(t);r.x-=.31*smooth(t);}
    if(k==='bank') r.z+=.78*sin(beat*.5);
    if(k==='takeoff'||k==='land'||k==='fly_flap'||k==='fly_glide') {
      p.y+=.45*H*air;
      r.x-=.24*air*(1-air)*4;
    }
    if(k==='prowl') {
      if (d.archetype === 'crustacean_arachnid') {
        p.y -= Math.min(0.012, 0.02 * H);
      } else {
        p.y -= Math.min(.055, .06 * H);
        r.x += .12;
      }
    }
    if(k==='backstep') p.z-=.09*lungeL*(1-Math.cos(beat));
    if(k==='attack_bite') p.z+=.24*lungeL*f-.08*lungeL*load;
    if(k==='attack_charge') {p.z+=.42*lungeL*f-.12*lungeL*load;r.x+=.22*load+.14*f;}
    if(k==='attack_pounce') {p.y+=.36*H*f-.10*H*load;p.z+=.32*lungeL*f;}
    if(k==='attack_breach_slam') {p.y+=.90*H*load+.42*H*f;r.x+=-.83*load+.7*f;}
    if(k==='attack_stomp') p.y+=.16*H*load-.04*H*f;
    if(k==='attack_tail_sweep') r.y+=.38*load-.65*f;
    if(k==='attack_claw_l'||k==='attack_claw_r') r.z+=(k==='attack_claw_l'?-1:1)*(.32*load-.42*f);
    if(k==='attack_wing_gust'||k==='attack_breath') r.x+=-.21*load+.16*f;
    if(k==='hit_flinch') r.x-=.38*sin(Math.min(1,t/.36)*PI);
    if(k==='stagger') {r.z+=.36*sin(9*t)*Math.exp(-2*t);p.z-=.16*lungeL*sin(Math.min(1,t)*PI);}
    if(k==='roar') r.x-=.14*sin(t*3)**2;
    if(k==='sleep') {
      const settle = smooth(Math.min(1, t / 0.85));
      const isEquine = d?.attackStyle === 'hoof_kick';
      if (isEquine) {
        r.x += 0.02 * settle;
        p.y -= 0.008 * H * settle;
      } else {
        r.x += 0.06 * settle;
        p.y -= Math.min(0.16 * H, (0.12 + 0.008 * sin(2 * t)) * H) * settle;
      }
    }
    if(k==='death') {r.z+=1.42*smooth(t/.9);p.y-=.18*H*smooth(t/.9);}

    // S6 hard clamp: prevent ground clipping, excessive grounded attack lift/collapse, and lunge overflow.
    const isAttack = k === 'attack' || k.startsWith('attack_');
    if (isAttack) {
      if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
      const isGroundedMelee = k === 'attack' && (
        d.attackStyle === 'club_overhead' ||
        d.attackStyle === 'shield_bash' ||
        d.attackStyle === 'nimble_stab' ||
        d.attackStyle === 'spider_fang_stab'
      );
      if (isGroundedMelee) {
        const maxLiftY = Math.min(0.08 * H, 0.10);
        const maxSinkY = Math.min(0.10 * H, 0.14);
        if (p.y - pivotY > maxLiftY) p.y = pivotY + maxLiftY;
        if (p.y - pivotY < -maxSinkY) p.y = pivotY - maxSinkY;
        if (r.x > 0.34) r.x = 0.34;
        else if (r.x < -0.34) r.x = -0.34;
        if (r.z > 0.16) r.z = 0.16;
        else if (r.z < -0.16) r.z = -0.16;
      }
      const dz = p.z - pivotZ;
      if (Math.abs(dz) > 0.55 * lungeL) p.z = pivotZ + Math.sign(dz) * 0.55 * lungeL;
    } else if (k === 'sleep' || k === 'death') {
      if (p.y - pivotY < -0.20 * H) p.y = pivotY - 0.20 * H;
    }

    if(d.archetype==='serpentine' && d.rooted===true && joint.pivotLocal) {
      p.x=joint.pivotLocal.x;p.y=joint.pivotLocal.y;p.z=joint.pivotLocal.z;
    }
  }
}

/**
 * W500A: Physically grounded cross-clade attack differentiation layer.
 * Runs only on primary 'attack' clip so fitted presets (heavy/gel/avian/ungulate)
 * and shared AttackStyle fallbacks never collapse distinct biological clades onto
 * identical kinematic trajectories. Never mutates jaw, elbow, knee lower-leg, or
 * non-attack clips, and strictly clamps main-body vertical sink and forward lunge.
 */
export function applyCladeAttackDifferentiation(bones, clade, dna, elapsed, dims, commitFn = null) {
  if (!bones || !bones.length || !clade || !dna) return;
  const w = dna.windup || 0.4;
  const s = dna.strike || 0.19;
  const rec = dna.recovery || 0.48;
  const t = elapsed - w;
  const strike = smooth(t / s);
  const load = smooth(elapsed / w) * (1 - strike);
  const f = strike * (1 - smooth((t - s) / rec));
  if (load <= 1e-6 && f <= 1e-6) return;

  const H = Math.max(0.05, dims?.heightM ?? dna.heightM ?? 1.0);
  const rawL = dims?.lengthM ?? dna.lengthM;
  const L = Math.max(0.05, rawL ?? H);
  const isUprightBiped = dna?.archetype === 'biped' && (H / L > 1.8 || rawL == null);
  const lungeL = isUprightBiped ? Math.max(rawL != null ? L : 0, 0.45 * H) : L;
  // Route upper-body lunge/slam pitch onto torso/chest/spine whenever a non-main upper torso exists,
  // so pelvis carrying the legs never collapses horizontally or lifts off y=0!
  const hasUpperTorso = bones.some(
    (x) => x && !x.isDuplicate && !x.main && (Boolean(x.body) || /^(?:torso|chest|spine)/.test(x.joint?.name || ''))
  );

  for (let i = 0; i < bones.length; i += 1) {
    const b = bones[i];
    if (!b || b.isDuplicate) continue;
    const { joint, role } = b;
    if (!joint || joint.name === 'root') continue;
    const r = joint.rotation;
    const p = joint.position;
    const body = Boolean(b.main);
    const torso = (!body || !hasUpperTorso) && (Boolean(b.body) || /^(?:torso|chest|pelvis|body)$/.test(joint.name));
    const neck = role === 'neck' || role === 'head';
    const tail = role === 'tail' || /^tail_/.test(joint.name);
    const upperLeg = (role === 'leg' || /^leg_/.test(joint.name)) && !b.lower && !joint.name.endsWith('_lower');
    const share = b.share ?? 1;
    const pivotY = joint.pivotLocal?.y ?? 0;
    const pivotZ = joint.pivotLocal?.z ?? 0;
    let touched = false;

    switch (clade) {
      case 'bovid_caprine':
        if (torso) { r.x += (0.26 * load + 0.22 * f) * share; touched = true; }
        if (neck) { r.x += (0.52 * load + 0.20 * f) * share; r.y += (-0.06 * load + 0.06 * f) * share; touched = true; }
        if (tail) { r.y += -0.25 * f; touched = true; }
        if (body) { p.y -= 0.04 * H * load; touched = true; }
        break;
      case 'quadruped':
        if (torso) { r.x += (-0.28 * load + 0.16 * f) * share; r.y += (-0.46 * load + 0.64 * f) * share; touched = true; }
        if (neck) { r.x += (0.18 * load - 0.52 * f) * share; r.y += (0.48 * load - 0.68 * f) * share; touched = true; }
        if (tail) { r.y += 0.50 * load - 0.70 * f; touched = true; }
        if (body) { p.y += 0.05 * H * f - 0.04 * H * load; touched = true; }
        break;
      case 'canid':
        if (torso) { r.x += (0.24 * load - 0.36 * f) * share; r.y += (0.40 * load - 0.54 * f) * share; touched = true; }
        if (neck) { r.x += (-0.36 * load + 0.48 * f) * share; r.y += (-0.44 * load + 0.60 * f) * share; touched = true; }
        if (tail) { r.y += -0.54 * load + 0.72 * f; touched = true; }
        break;
      case 'equine':
        if (torso) { r.x += (-0.42 * load + 0.48 * f) * share; r.y += (0.48 * load - 0.66 * f) * share; touched = true; }
        if (neck) { r.x += (-0.44 * load - 0.20 * f) * share; r.y += (-0.54 * load + 0.42 * f) * share; touched = true; }
        if (tail) { r.y += 0.68 * f; touched = true; }
        if (body) { p.y += 0.09 * H * load - 0.03 * H * f; touched = true; }
        break;
      case 'avian':
        if (torso) { r.x += (-0.20 * load + 0.34 * f) * share; touched = true; }
        if (neck) { r.x += (-0.24 * load + 0.46 * f) * share; touched = true; }
        if (body) { p.y += 0.12 * H * load + 0.06 * H * f; touched = true; }
        break;
      case 'winged_drake':
        if (torso) { r.x += (0.32 * load - 0.44 * f) * share; r.y += (-0.64 * load + 0.86 * f) * share; touched = true; }
        if (neck) { r.x += (-0.42 * load + 0.36 * f) * share; r.y += (0.72 * load - 0.94 * f) * share; touched = true; }
        if (tail) { r.y += -0.82 * load + 1.05 * f; touched = true; }
        if (upperLeg) { r.x = -0.35 * load + 0.45 * f; touched = true; }
        break;
      case 'arachnid':
        if (torso) { r.x += (-0.34 * load + 0.42 * f) * share; r.y += (0.48 * load - 0.62 * f) * share; touched = true; }
        if (neck) { r.x += (-0.34 * load + 0.58 * f) * share; r.y += (-0.48 * load + 0.64 * f) * share; touched = true; }
        if (tail) { r.y += 0.44 * load - 0.56 * f; touched = true; }
        if (body) { p.y += Math.min(0.04, 0.04 * H) * load - Math.min(0.03, 0.03 * H) * f; touched = true; }
        break;
      case 'serpentine_aquatic':
        if (body) {
          p.y = pivotY - 0.06 * H * load + 0.02 * H * f;
          p.z += 0.16 * L * f;
          r.y += 0.64 * load - 0.88 * f;
          touched = true;
        } else if (torso) {
          r.y += (0.56 * load - 0.78 * f) * share;
          touched = true;
        }
        if (neck) { r.y += (-0.56 * load + 0.74 * f) * share; touched = true; }
        if (tail) { r.y += 0.86 * load - 1.16 * f; touched = true; }
        break;
      case 'aquatic':
        if (body) {
          p.y += 0.14 * H * f - 0.05 * H * load;
          r.x += -0.48 * load + 0.64 * f;
          r.y *= 0.2;
          touched = true;
        } else if (torso) {
          r.x += (-0.42 * load + 0.56 * f) * share;
          touched = true;
        }
        if (neck) { r.x += (0.46 * load - 0.60 * f) * share; r.y *= 0.2; touched = true; }
        break;
      case 'brute_colossus':
        if (torso) { r.x += (-0.38 * load + 0.48 * f) * share; r.y += (-0.36 * load + 0.52 * f) * share; touched = true; }
        if (neck) { r.x += (-0.42 * load + 0.52 * f) * share; r.y += (0.30 * load - 0.42 * f) * share; touched = true; }
        if (body) {
          p.y += Math.min(0.03, 0.02 * H) * load - Math.min(0.05, 0.03 * H) * f;
          if (r.x > 0.34) r.x = 0.34;
          else if (r.x < -0.34) r.x = -0.34;
          touched = true;
        }
        break;
      default:
        break;
    }

    if (touched) {
      if (body) {
        if (p.y - pivotY < -0.14 * H) p.y = pivotY - 0.14 * H;
        if (clade === 'brute_colossus' || clade === 'arachnid') {
          const maxLift = Math.min(0.08 * H, 0.09);
          if (p.y - pivotY > maxLift) p.y = pivotY + maxLift;
        }
        const dz = p.z - pivotZ;
        if (Math.abs(dz) > 0.50 * lungeL) p.z = pivotZ + Math.sign(dz) * 0.50 * lungeL;
      }
      if (commitFn) commitFn(joint);
    }
  }
}

/**
 * Resolve any canonical base action, alias, or species-authentic wild monster clip
 * against a creature's body archetype with explicit compatibility and fallback metadata.
 */
export function resolveActionPose(clip, options = {}) {
  const raw = typeof clip === 'string' && clip.trim().length > 0 ? clip.trim() : 'idle';
  const normalized = actionKey(raw, options.special);
  const canonArch = normalizeArchetypeKey(options.archetype ?? 'quadruped');

  if (Object.hasOwn(EXTENDED_CREATURE_CLIPS, normalized)) {
    const spec = EXTENDED_CREATURE_CLIPS[normalized];
    const compatible = spec.archetypes.includes(canonArch);
    const useFallback = options.strictArchetype === true && !compatible;
    const resolvedClip = useFallback ? spec.fallback : normalized;
    const category = isSpeciesAuthenticClip(normalized)
      ? 'species_authentic'
      : isBotwCampClip(normalized)
        ? 'botw_camp'
        : 'expansion_species';
    return Object.freeze({
      ok: true,
      key: normalized,
      resolvedClip,
      category,
      group: spec.group ?? 'wild_species',
      archetype: canonArch,
      compatible,
      fallback: spec.fallback,
      usedFallback: useFallback,
      isSpeciesClip: !useFallback,
      duration: spec.duration,
      loop: spec.loop,
      label: spec.label,
      spec,
    });
  }

  if (Object.hasOwn(REVAMP_ACTION_CLIPS, normalized)) {
    const spec = REVAMP_ACTION_CLIPS[normalized];
    const compatible = spec.archetypes.includes(canonArch);
    const useFallback = options.strictArchetype === true && !compatible;
    const resolvedClip = useFallback ? spec.fallback : normalized;
    return Object.freeze({
      ok: true,
      key: normalized,
      resolvedClip,
      category: spec.category,
      group: spec.group,
      archetype: canonArch,
      compatible,
      fallback: spec.fallback,
      usedFallback: useFallback,
      isSpeciesClip: false,
      isRevampClip: !useFallback,
      duration: spec.duration,
      loop: spec.loop,
      label: spec.label,
      spec,
    });
  }

  if (Object.hasOwn(SPECIES_SKILL_CLIPS, normalized)) {
    const spec = SPECIES_SKILL_CLIPS[normalized];
    const compatible = spec.archetypes.includes(canonArch);
    const useFallback = options.strictArchetype === true && !compatible;
    const resolvedClip = useFallback ? spec.fallback : normalized;
    return Object.freeze({
      ok: true,
      key: normalized,
      resolvedClip,
      category: spec.category,
      group: spec.group,
      archetype: canonArch,
      compatible,
      fallback: spec.fallback,
      usedFallback: useFallback,
      isSpeciesClip: false,
      isSpeciesSkillClip: !useFallback,
      isRevampClip: !useFallback,
      duration: spec.duration,
      loop: spec.loop,
      label: spec.label,
      spec,
    });
  }

  if (Object.hasOwn(actionNames, normalized)) {
    return Object.freeze({
      ok: true,
      key: normalized,
      resolvedClip: normalized,
      category: 'base',
      archetype: canonArch,
      compatible: true,
      fallback: 'idle',
      usedFallback: false,
      isSpeciesClip: false,
      duration: 1.0,
      loop: normalized === 'idle' || normalized === 'walk' || normalized === 'run' || normalized === 'prowl' || normalized === 'swim' || normalized === 'fly_flap' || normalized === 'fly_glide' || normalized === 'graze' || normalized === 'sleep',
      label: actionNames[normalized],
      spec: null,
    });
  }

  return Object.freeze({
    ok: false,
    key: normalized,
    resolvedClip: 'idle',
    category: 'unknown',
    archetype: canonArch,
    compatible: false,
    fallback: 'idle',
    usedFallback: true,
    isSpeciesClip: false,
    duration: 1.0,
    loop: true,
    label: actionNames.idle,
    spec: null,
  });
}

function classifyRawJointForSample(joint, idx, allJoints) {
  const key = joint.name || `joint_${idx}`;
  const rawRole = key.split('_')[0];
  const role = VOCAL_SAC_BONE_RE.test(key) ? 'vocal_sac' : TONGUE_BONE_RE.test(key) ? 'tongue' : rawRole;
  const segment = Number(key.match(/\d+/)?.[0] ?? 0);
  const fold = ({ shoulder: 0, inner: 1, wrist: 2, tip: 3, outer: 2 })[key.split('_').at(-1)] ?? 0;
  const side = joint.side ?? (/_(?:L|FL|BL|RL)(?:_|$)/i.test(key) ? -1 : 1);
  const isBody = /^(body|pelvis|torso|chest|spine)$/.test(role);
  const main = Boolean(joint.main) || (joint.parentId === 'root' && isBody);
  joint.limits ??= jointLimits(key, main);
  return {
    joint,
    index: idx,
    role,
    segment,
    side,
    fold,
    main,
    body: isBody,
    rear: role === 'pelvis',
    front: !/_(?:BL|BR|RL|RR)(?:_|$)/i.test(key) && !/^hind_/i.test(key),
    lower: key.endsWith('lower'),
    end: /^(paw|hoof|foot)(?:_|$)/.test(role) || /_(?:paw|hoof|foot)$/.test(key),
    limb: /^(leg|arm|claw|front|hind)$/.test(role),
    share: joint.neckShare ?? (isBody ? 1 / Math.max(1, allJoints.filter((j) => /^(body|pelvis|torso|chest|spine)$/.test((j.name || '').split('_')[0])).length) : 1),
    sweepShare: 1,
    tuck: fold === 0 ? 0.48 : 0,
    rest: [0.62, -0.15, -0.68, 0.16][fold] ?? 0,
    stroke: [0.58, 0.24, 0.24, 0.18][fold] ?? 0.2,
  };
}

function measurePoseSnapshot(jointList) {
  let finite = true;
  let deltaSq = 0;
  let mainScale = [1, 1, 1];
  const jointsOut = {};
  for (let i = 0; i < jointList.length; i += 1) {
    const j = jointList[i];
    if (!j || !j.name) continue;
    const rx = j.rotation?.x ?? 0;
    const ry = j.rotation?.y ?? 0;
    const rz = j.rotation?.z ?? 0;
    const px = j.position?.x ?? 0;
    const py = j.position?.y ?? 0;
    const pz = j.position?.z ?? 0;
    const sx = j.scale?.x ?? 1;
    const sy = j.scale?.y ?? 1;
    const sz = j.scale?.z ?? 1;
    if (![rx, ry, rz, px, py, pz, sx, sy, sz].every(Number.isFinite)) {
      finite = false;
    }
    if (j.name !== 'root') {
      deltaSq += rx * rx + ry * ry + rz * rz;
      if (j.main && j.pivotLocal) {
        const dx = px - j.pivotLocal.x;
        const dy = py - j.pivotLocal.y;
        const dz = pz - j.pivotLocal.z;
        deltaSq += dx * dx + dy * dy + dz * dz;
      }
      if (j.scale) {
        deltaSq += (sx - 1) ** 2 + (sy - 1) ** 2 + (sz - 1) ** 2;
        if (j.main) mainScale = [sx, sy, sz];
      }
    }
    jointsOut[j.name] = Object.freeze({
      rx,
      ry,
      rz,
      px,
      py,
      pz,
      sx,
      sy,
      sz,
    });
  }
  return { finite, deltaMag: Math.sqrt(deltaSq), jointsOut, mainScale };
}

/**
 * Sample any base or species-authentic creature pose at time `t` on either a live
 * built creature handle, a raw classified bone array, or a `{ joints, archetype }` rig.
 */
export function sampleCreaturePose(clip, t, rigOrBones, options = {}) {
  const safeT = Number.isFinite(t) ? t : 0;
  const archetype =
    options.archetype ??
    rigOrBones?.archetype ??
    rigOrBones?.motionProfile?.archetype ??
    rigOrBones?.dna?.archetype ??
    'quadruped';
  const resolution = resolveActionPose(clip, {
    archetype,
    special: options.special ?? rigOrBones?.special,
    strictArchetype: options.strictArchetype,
  });

  // Live built creature handle with driver (`handle.animate`).
  if (rigOrBones && typeof rigOrBones.animate === 'function' && rigOrBones.joints) {
    const animateParams = {
      distance: 5,
      actionElapsed: safeT,
      ...(options.params || {}),
    };
    const ok = rigOrBones.animate(safeT, resolution.resolvedClip, animateParams) !== false;
    const jointList = Array.isArray(rigOrBones.joints)
      ? rigOrBones.joints
      : Object.values(rigOrBones.joints);
    const snap = measurePoseSnapshot(jointList);
    return Object.freeze({
      ok: ok && snap.finite,
      clip: resolution.key,
      resolvedClip: resolution.resolvedClip,
      archetype: resolution.archetype,
      compatible: resolution.compatible,
      fallbackUsed: resolution.usedFallback,
      t: safeT,
      finite: snap.finite,
      deltaMag: snap.deltaMag,
      scale: Object.freeze(snap.mainScale),
      joints: Object.freeze(snap.jointsOut),
    });
  }

  // Raw bone descriptor array or plain `{ joints }` rig.
  let bones;
  let jointList;
  if (Array.isArray(rigOrBones)) {
    bones = rigOrBones;
    jointList = bones.map((b) => b.joint).filter(Boolean);
  } else if (rigOrBones?.joints) {
    jointList = Array.isArray(rigOrBones.joints)
      ? rigOrBones.joints
      : Object.values(rigOrBones.joints);
    bones = jointList.map((j, idx) => classifyRawJointForSample(j, idx, jointList));
  } else {
    return Object.freeze({
      ok: false,
      clip: resolution.key,
      resolvedClip: resolution.resolvedClip,
      archetype: resolution.archetype,
      compatible: resolution.compatible,
      fallbackUsed: resolution.usedFallback,
      t: safeT,
      finite: true,
      deltaMag: 0,
      scale: Object.freeze([1, 1, 1]),
      joints: Object.freeze({}),
    });
  }

  const bounds = rigOrBones?.bounds;
  const dims = options.dims ?? (bounds?.min && bounds?.max
    ? {
        heightM: Math.max(0.05, (bounds.max.y - bounds.min.y) || 1.0),
        lengthM: Math.max(0.05, (bounds.max.z - bounds.min.z) || 1.0),
      }
    : { heightM: 1.0, lengthM: 1.0 });
  const dna = options.dna ?? rigOrBones?.dna ?? motionDNA(rigOrBones?.motionProfile ?? {}, archetype, dims);
  const sampler = new ActionPose();

  for (let i = 0; i < bones.length; i += 1) {
    const j = bones[i]?.joint;
    if (!j) continue;
    if (j.pivotLocal) {
      j.position.x = j.pivotLocal.x;
      j.position.y = j.pivotLocal.y;
      j.position.z = j.pivotLocal.z;
    }
    j.rotation.x = 0;
    j.rotation.y = 0;
    j.rotation.z = 0;
    if (j.scale) {
      j.scale.x = 1;
      j.scale.y = 1;
      j.scale.z = 1;
    }
  }

  const beat = safeT * TAU * (dna.strideHz ?? 1.2);
  sampler.sample(resolution.resolvedClip, safeT, beat, dna, dims);
  for (let i = 0; i < bones.length; i += 1) {
    const b = bones[i];
    if (!b?.joint || b.joint.name === 'root') continue;
    sampler.apply(b, dims);
    commitJoint(b.joint);
  }

  const snap = measurePoseSnapshot(jointList);
  return Object.freeze({
    ok: snap.finite,
    clip: resolution.key,
    resolvedClip: resolution.resolvedClip,
    archetype: resolution.archetype,
    compatible: resolution.compatible,
    fallbackUsed: resolution.usedFallback,
    t: safeT,
    finite: snap.finite,
    deltaMag: snap.deltaMag,
    scale: Object.freeze(snap.mainScale),
    joints: Object.freeze(snap.jointsOut),
  });
}
