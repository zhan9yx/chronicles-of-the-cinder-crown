/**
 * @file src/dev/showcase/turn24/turn24CladeCatalog.js
 * 22-clade taxonomy, curated action catalogs, intelligence/pupil/eye token sets,
 * clade dignity filtering, and showcase action list builders.
 */

import { resolveMotionPosturePreview } from '../../../core/creature_motion/MotionProgramRuntime.js';
import { getRegisteredMotionProgramV2 } from '../MotionStageV2.js';
import {
  CUE_SPEC_REGISTRY,
  EXTENDED_EMERGENT_ACTIONS,
  INTELLIGENCE_TIERS,
  MOTION_LIBRARY_TEMPLATE_LABELS,
  clamp,
  extractSubjectTokens,
  hasWordToken,
  normalizeToken,
} from './turn24CueSpecs.js';
import {
  ACTION_GROUP_ORDER,
  _motionLibraryRuntime,
  classifyActionGroup,
  getAnatomyClades,
  getMotionLibraryTemplate,
  mapTemplateCategoryToShowcaseCategory,
  passesAnatomicalTraitGate,
  readMotionSubject,
  resolveCanonicalTemplateId,
  resolveMatchingSubCladeRule,
  resolveMotionLibraryClade,
  resolveSemanticSlot,
} from './turn24MotionLibraryRules.js';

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

export const VERTICAL_SLIT_TOKENS = Object.freeze([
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

export const HORIZONTAL_RECT_TOKENS = Object.freeze([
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

export const GLOWING_CORE_TOKENS = Object.freeze([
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

export const COMPOUND_EYE_TOKENS = Object.freeze([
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

export const NOCTURNAL_TOKENS = Object.freeze([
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

export const EYELESS_TOKENS = Object.freeze([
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

export function isExtendedEmergentKey(key) {
  if (typeof key !== 'string') return false;
  if (Object.prototype.hasOwnProperty.call(CUE_SPEC_REGISTRY, key)) return true;
  if (_motionLibraryRuntime?.templateMap?.has(normalizeToken(key))) return true;
  return false;
}

const NON_PLANT_VINE_WORDS = new Set([
  'bovine',
  'cervine',
  'ovine',
  'caprine',
  'equine',
  'lupine',
  'canine',
  'feline',
  'ursine',
  'porcine',
  'suine',
  'divine',
  'ravine',
]);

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
        // Guard non-botanical words ending in `vine` (e.g. `bovine` on aurochs, `cervine` on stag).
        if (clade === 'plant') {
          const strongPlant = hasWordToken(tokenStr, words, [
            'mandrake',
            'treant',
            'dryad',
            'man_eating_plant',
            'myconid',
            'vine_lurker',
            'spore_walker',
            'thorn_stalker',
            'plant',
          ]);
          const hasTrueVine = words.some(
            (w) =>
              w === 'vine' ||
              (w.length > 4 &&
                (w.endsWith('vine') || w.startsWith('vine')) &&
                !NON_PLANT_VINE_WORDS.has(w))
          );
          if (!strongPlant && !hasTrueVine) {
            continue;
          }
        }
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
