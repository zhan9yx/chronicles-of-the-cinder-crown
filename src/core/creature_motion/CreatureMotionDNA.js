/** Frequencies in cycles/s, translations in metres, angles and segment lags in radians. */
const defaults = {
  strideHz:1, sway:0.045, lateral:0.012, counter:0.04, wingAsymmetry:0.05, glideRatio:0.25,
  tailLag:0.65, crestLag:0.3, breathHz:0.35, breath:0.006, curiosity:0.14, idle:'guard', windup:0.4,
  strike:0.19, recovery:0.48, wingLag:0.54,
};

export const locomotors = Object.freeze({
  biped:{strideHz:1.2,counter:0.09},
  quadruped:{strideHz:1.42,idle:'graze',counter:0.07},
  avian_winged:{strideHz:2.4,wingAsymmetry:0.09,glideRatio:0.43,idle:'preen'},
  serpentine:{strideHz:0.8,sway:0.24,tailLag:0.57,idle:'coil'},
  crustacean_arachnid:{strideHz:1.65,lateral:0.035,idle:'forage'},
  aquatic:{strideHz:0.96,sway:0.18,tailLag:0.85,idle:'prowl'},
  floating_ethereal:{strideHz:0.38,lateral:0.05,breath:0.04,idle:'perch'},
  colossal_boss:{strideHz:0.54,lateral:0.065,breath:0.032,windup:1.15},
});
for (const preset of Object.values(locomotors)) Object.freeze(preset);

/** 16 canonical AttackStyle variants aligned 1:1 with rust/seed_core/src/action_vocab.rs. */
export const ATTACK_STYLES = Object.freeze({
  antler_gore: Object.freeze({ windup:0.42, strike:0.22, recovery:0.44, lungeFrac:0.34, dropFrac:0.08 }),
  horn_butt: Object.freeze({ windup:0.46, strike:0.20, recovery:0.48, lungeFrac:0.30, dropFrac:0.09 }),
  hoof_kick: Object.freeze({ windup:0.34, strike:0.16, recovery:0.40, lungeFrac:0.16, dropFrac:0.06 }),
  bear_maul: Object.freeze({ windup:0.52, strike:0.24, recovery:0.56, lungeFrac:0.28, dropFrac:0.05 }),
  canid_lunge_bite: Object.freeze({ windup:0.30, strike:0.16, recovery:0.36, lungeFrac:0.42, dropFrac:0.10 }),
  feline_pounce_rake: Object.freeze({ windup:0.32, strike:0.18, recovery:0.34, lungeFrac:0.48, dropFrac:0.12 }),
  tusk_gore: Object.freeze({ windup:0.36, strike:0.18, recovery:0.40, lungeFrac:0.36, dropFrac:0.10 }),
  beak_peck_spur: Object.freeze({ windup:0.24, strike:0.12, recovery:0.28, lungeFrac:0.26, dropFrac:0.06 }),
  raptor_talon_dive: Object.freeze({ windup:0.34, strike:0.18, recovery:0.38, lungeFrac:0.46, dropFrac:0.05 }),
  spider_fang_stab: Object.freeze({ windup:0.26, strike:0.14, recovery:0.30, lungeFrac:0.28, dropFrac:0.08 }),
  tongue_snap: Object.freeze({ windup:0.22, strike:0.11, recovery:0.26, lungeFrac:0.22, dropFrac:0.08 }),
  slime_body_slam: Object.freeze({ windup:0.44, strike:0.22, recovery:0.46, lungeFrac:0.30, dropFrac:0.10 }),
  tail_whip: Object.freeze({ windup:0.38, strike:0.20, recovery:0.42, lungeFrac:0.18, dropFrac:0.06 }),
  club_overhead: Object.freeze({ windup:0.56, strike:0.24, recovery:0.58, lungeFrac:0.24, dropFrac:0.08 }),
  nimble_stab: Object.freeze({ windup:0.26, strike:0.13, recovery:0.28, lungeFrac:0.32, dropFrac:0.07 }),
  shield_bash: Object.freeze({ windup:0.36, strike:0.18, recovery:0.38, lungeFrac:0.26, dropFrac:0.06 }),
});

const aliases = Object.freeze({winged_drake:'avian_winged',avian:'avian_winged',serpentine_aquatic:'aquatic',
  arachnid:'crustacean_arachnid',slime_elemental:'floating_ethereal'});
const idles = ['graze','preen','prowl','perch','coil','guard','forage'];
const wingBinds = ['spread','folded'];

const round3 = v => Math.round(v * 1000) / 1000;

/** Normalized mass scale: clamp((H * L)^0.28, 0.5, 2.2), matching Rust action_vocab.rs. */
export function computeMassScale(heightM, lengthM) {
  const h = Number.isFinite(heightM) && heightM > 0 ? Math.max(0.05, heightM) : 1.0;
  const l = Number.isFinite(lengthM) && lengthM > 0 ? Math.max(0.05, lengthM) : 1.0;
  return round3(Math.max(0.5, Math.min(2.2, (h * l) ** 0.28)));
}

/** Deterministic biological clade taxonomy for attack kinematic differentiation. */
export function inferClade(id = '', rigType = '', archetype = '') {
  const s = String(id || '').toLowerCase();
  const rawArch = String(rigType || archetype || '');
  if (/(?:wolf|fox|hound|dog|warg|coyote|jackal|hyena|fenrir)/.test(s)) return 'canid';
  if (/(?:lion|tiger|leopard|panther|lynx|cougar|cheetah|sabertooth|caracal|serval|jaguar|ocelot|puma|feline)/.test(s) || /(?:^|_)cat(?:_|$)/.test(s)) return 'feline';
  if (/(?:bear|strigibear|owlbear)/.test(s)) return 'ursine';
  if (/(?:deer|stag|elk|moose|reindeer)/.test(s)) return 'cervid';
  if (/(?:boar|piglet|warthog)/.test(s) || /(?:^|_)pig(?:_|$)/.test(s)) return 'suine';
  if (/(?:cattle|buffalo|bison|sheep|goat|rhino|ibex|yak|oryx|aurochs|mammoth)/.test(s) || /(?:^|_)(?:cow|ox|bull|ram)(?:_|$)/.test(s)) return 'bovid_caprine';
  if (/(?:horse|donkey|pony|mule|zebra)/.test(s)) return 'equine';
  if (!/mandrake|albatross|strigid|phoenix|owl|roc|bat|hawk|eagle|falcon|bird|gryphon|griffin/.test(s) && /(?:wyvern|drake|dragon|basilisk|hydra)/.test(s)) return 'drake_reptile';
  if (/(?:duck|crane|sparrow|chicken|goose|owl|eagle|hawk|falcon|bird|albatross|strigid|phoenix|harpy|griffin|gryphon)/.test(s) ||
      /(?:^|_)(?:hen|roc|bat)(?:_|$)/.test(s) || rawArch === 'avian' || rawArch === 'avian_winged') return 'avian';
  if (/(?:frog|toad|bullfrog|salamander|newt|axolotl|amphibian)/.test(s) || /(?:^|_)olm(?:_|$)/.test(s)) return 'amphibian';
  if (/(?:spider|crab|scorpion|mantis|beetle|scarab|lobster|crayfish|centipede|millipede)/.test(s) || rawArch === 'arachnid' || rawArch === 'crustacean_arachnid') return 'arachnid';
  if (/(?:ogre|troll|cyclops|colossus|giant|treant|golem|automaton|juggernaut)/.test(s)) return 'brute_colossus';
  if (/(?:goblin|kobold|orc|boarfolk|bandit|human|elf|dwarf|skeleton)/.test(s) || rawArch === 'biped') return 'humanoid';
  if (/(?:slime|ghost|elemental|ooze)/.test(s) || rawArch === 'floating_ethereal' || rawArch === 'slime_elemental') return 'slime_ethereal';
  return rawArch || 'other';
}

/** Fine-grained biological sub-clade for signature attack and flee nuances. */
export function inferSubClade(id = '', rigType = '', archetype = '', preset = '') {
  const s = String(id || '').toLowerCase();
  const rawArch = String(rigType || archetype || '');
  if (/(?:frog|toad|bullfrog|amphibian)/.test(s) || preset === 'amphibian') return 'amphibian';
  if (/(?:rabbit|hare|bunny|kangaroo|jerboa)/.test(s)) return 'hopper_mammal';
  if (/(?:scorpion|scorpkings?)/.test(s)) return 'scorpion';
  if (/(?:crab|lobster|crayfish|prawn|shrimp|crustacean)/.test(s)) return 'crab';
  if (/(?:beetle|scarab|stagbeetle)/.test(s)) return 'beetle';
  if (/(?:centipede|millipede|octopus|squid)/.test(s)) return 'multi_limb';
  if (/(?:spider|tarantula|weaver|arachnid)/.test(s)) return 'spider';
  if (!/mandrake|albatross|strigid|phoenix|owl|roc|bat|hawk|eagle|falcon|bird|gryphon|griffin/.test(s) && /(?:dragon|drake|wyvern)/.test(s)) return 'drake';
  if (/(?:snake|serpent|viper|cobra|python|boa|wyrm|worm|basilisk|hydra)/.test(s) || rawArch === 'serpentine') return 'serpent';
  if (/(?:treant|golem|giant|ogre|troll|cyclops|colossus|yeti)/.test(s) || rawArch === 'colossal_boss') return 'treant_golem';
  if (/(?:bear|strigibear|owlbear)/.test(s)) return 'bear';
  if (/(?:lion|tiger|leopard|panther|lynx|cougar|cheetah|sabertooth|caracal|serval|jaguar|ocelot|puma|feline)/.test(s) || /(?:^|_)cat(?:_|$)/.test(s)) return 'feline';
  if (/(?:wolf|fox|hound|husky|coyote|jackal|hyena|warg|fenrir|werewolf)/.test(s) || /(?:^|_)dog(?:_|$)/.test(s)) return 'canine';
  if (/(?:slime|ooze|jelly)/.test(s) || preset === 'gel') return 'slime';
  if (/(?:fish|shark|whale|ray|dolphin|eel|koi|trout|carp|salmon|turtle)/.test(s) || rawArch === 'aquatic' || rawArch === 'serpentine_aquatic') return 'aquatic';
  if (/(?:bat)(?:_|$)/.test(s) || /(?:^|_)bat_/.test(s)) return 'bat';
  return inferClade(id, rigType, archetype);
}

/** Deterministic clade-to-AttackStyle inference when an entry does not explicitly set attackStyle. */
export function inferAttackStyle(id = '', archetype = '', preset = '', idle = '', massScale = 1.0) {
  const s = String(id || '').toLowerCase();
  if (/(?:deer|stag|elk|moose|reindeer)/.test(s)) return 'antler_gore';
  if (/(?:cattle|buffalo|bison|goat|sheep|rhino|antelope|minotaur|satyr|goatman|ibex|yak|oryx)/.test(s) ||
      /(?:^|_)(?:cow|ox|bull|ram)(?:_|$)/.test(s)) return 'horn_butt';
  if (/(?:horse|stallion|mare|pony|donkey|mule|zebra|centaur)/.test(s)) return 'hoof_kick';
  if (/(?:bear|strigibear|owlbear)/.test(s)) return 'bear_maul';
  if (/(?:wolf|warg|fox|hound|husky|coyote|jackal|hyena|gnoll|werewolf|fenrir)/.test(s) ||
      /(?:^|_)dog(?:_|$)/.test(s)) return 'canid_lunge_bite';
  if (/(?:lion|tiger|leopard|panther|lynx|cougar|cheetah|sabertooth|caracal|serval|jaguar|ocelot|puma|catfolk|ferret|weasel|otter|badger)/.test(s) ||
      /(?:^|_)cat(?:_|$)/.test(s)) return 'feline_pounce_rake';
  if (/(?:boar|piglet|warthog|boarfolk)/.test(s) || /(?:^|_)(?:pig|hog)(?:_|$)/.test(s)) return 'tusk_gore';
  if (/(?:eagle|hawk|falcon|griffin|gryphon|harpy|wyvern|drake|dragon|cockatrice)/.test(s) ||
      /(?:^|_)(?:owl|roc|bat)(?:_|$)/.test(s)) return 'raptor_talon_dive';
  if (/(?:duck|crane|sparrow|chicken|rooster|goose|swan|bird|crow|raven|pigeon|dove|parakeet|songbird|pheasant|turkey)/.test(s) ||
      /(?:^|_)hen(?:_|$)/.test(s)) return 'beak_peck_spur';
  if (/(?:spider|scorpion|crab|beetle|scarab|lobster|crayfish|mantis|wasp|arachnid|insect|moth|dragonfly|centipede|millipede)/.test(s) ||
      /(?:^|_)(?:ant|bee)(?:_|$)/.test(s)) return 'spider_fang_stab';
  if (/(?:frog|toad|bullfrog|salamander|newt|amphibian)/.test(s) || preset === 'amphibian') return 'tongue_snap';
  if (/(?:slime|ooze|jelly|elemental|wisp|ghost|wraith|specter)/.test(s) ||
      /(?:^|_)gel(?:_|$)/.test(s)) return 'slime_body_slam';
  if (/(?:snake|serpent|viper|cobra|python|boa|wyrm|worm|basilisk|hydra|lizard|croc|alligator|turtle|fish|shark|whale|koi|trout|carp|salmon|squid|octopus)/.test(s) ||
      /(?:^|_)eel(?:_|$)/.test(s)) return 'tail_whip';
  if (/(?:ogre|troll|cyclops|giant|colossus|golem|treant|brute|yeti)/.test(s)) return 'club_overhead';
  if (/(?:knight|paladin|warden|guardian|sentinel|plate_armor|living_plate|skeleton|dwarf|crusader|shield)/.test(s)) return 'shield_bash';
  if (/(?:goblin|kobold|orc|bandit|rogue|assassin|thief|human|elf|halfling|gnome|squirrel|rabbit|hare|mouse)/.test(s) ||
      /(?:^|_)rat(?:_|$)/.test(s)) return 'nimble_stab';
  if (preset === 'gel' || archetype === 'floating_ethereal' || archetype === 'slime_elemental') return 'slime_body_slam';
  if (preset === 'heavy') return 'bear_maul';
  if (preset === 'ungulate') return 'horn_butt';
  if (archetype === 'crustacean_arachnid' || archetype === 'arachnid') return 'spider_fang_stab';
  if (archetype === 'avian' || archetype === 'avian_winged') return 'beak_peck_spur';
  if (archetype === 'winged_drake') return 'raptor_talon_dive';
  if (archetype === 'serpentine' || archetype === 'aquatic' || archetype === 'serpentine_aquatic') return 'tail_whip';
  if (archetype === 'colossal_boss') return 'club_overhead';
  if (archetype === 'quadruped') return idle === 'graze' ? 'horn_butt' : 'canid_lunge_bite';
  if (archetype === 'biped' && massScale >= 1.15) return 'club_overhead';
  return 'nimble_stab';
}

export function motionDNA(profile = {}, rigType, meta = null) {
  const mapped = Object.hasOwn(aliases, rigType) ? aliases[rigType] : rigType;
  const type = profile.archetype ?? mapped;
  if (!Object.hasOwn(locomotors, type)) throw RangeError('Unknown locomotor ' + type);
  if (profile.rooted !== undefined && typeof profile.rooted !== 'boolean') {
    throw TypeError('Invalid motion parameter rooted');
  }
  if (profile.wingBind !== undefined && !wingBinds.includes(profile.wingBind)) {
    throw RangeError('Invalid motion parameter wingBind');
  }
  if (profile.attackStyle !== undefined && !Object.hasOwn(ATTACK_STYLES, profile.attackStyle)) {
    throw RangeError('Invalid motion parameter attackStyle');
  }

  const bounds = meta?.bounds ?? profile.bounds ?? null;
  const heightM = Number.isFinite(meta?.heightM) ? meta.heightM
    : Number.isFinite(profile.heightM) ? profile.heightM
    : bounds?.max && bounds?.min ? Math.max(0.05, bounds.max.y - bounds.min.y) : null;
  const lengthM = Number.isFinite(meta?.lengthM) ? meta.lengthM
    : Number.isFinite(profile.lengthM) ? profile.lengthM
    : bounds?.max && bounds?.min ? Math.max(0.05, bounds.max.z - bounds.min.z) : null;

  const baseLoc = locomotors[type];
  const hasDims = heightM !== null || lengthM !== null;
  const explicitMass = profile.massScale ?? meta?.massScale;
  if (explicitMass !== undefined && (!Number.isFinite(explicitMass) || explicitMass <= 0)) {
    throw RangeError('Invalid motion parameter massScale');
  }
  // When bounds are omitted (e.g. legacy 2-arg motionDNA), infer massScale from strideHz tempo ratio.
  const hasStrideTempo = Number.isFinite(profile.strideHz) && profile.strideHz > 0;
  const inferredStrideMass = hasStrideTempo
    ? round3(Math.max(0.5, Math.min(2.2, (baseLoc.strideHz ?? defaults.strideHz) / profile.strideHz)))
    : 1.0;
  const massScale = explicitMass !== undefined
    ? round3(Math.max(0.5, Math.min(2.2, explicitMass)))
    : hasDims ? computeMassScale(heightM ?? 1.0, lengthM ?? heightM ?? 1.0) : inferredStrideMass;

  const idHint = meta?.id ?? meta?.assetId ?? profile.assetId ?? profile.id ?? '';
  const presetHint = meta?.preset ?? profile.preset ?? profile.anatomicalPreset ?? '';
  const isPredatorQuad = type === 'quadruped' && (
    presetHint === 'canid' ||
    profile.attackStyle === 'canid_lunge_bite' ||
    profile.attackStyle === 'feline_pounce_rake' ||
    profile.attackStyle === 'bear_maul' ||
    /(?:wolf|dog|hound|fox|husky|coyote|jackal|hyena|warg|feline|tabby|kitten|lion|tiger|leopard|panther|lynx|cougar|cheetah|bobcat|wildcat|bear|strigibear|owlbear)|(?:^|_)cat(?:_|$)/i.test(idHint)
  );
  const overrideGraze = isPredatorQuad && (profile.idle === undefined || profile.idle === 'graze');
  const idleHint = overrideGraze ? 'prowl' : (profile.idle ?? baseLoc.idle ?? defaults.idle);
  const inferArch = rigType === 'winged_drake' ? 'winged_drake' : type;
  const rawAttackStyle = profile.attackStyle ?? inferAttackStyle(idHint, inferArch, presetHint, idleHint, massScale);
  const isNonAmphibianAquatic = (type === 'aquatic' || rigType === 'serpentine_aquatic') &&
    !/(?:frog|toad|bullfrog|salamander|newt|axolotl|amphibian)/i.test(idHint);
  const attackStyle = (rawAttackStyle === 'tongue_snap' && isNonAmphibianAquatic) ? 'tail_whip' : rawAttackStyle;

  const styleKin = attackStyle ? ATTACK_STYLES[attackStyle] : null;
  const dna = { ...defaults, ...baseLoc, ...profile, ...(overrideGraze ? { idle: 'prowl' } : null), archetype: type, massScale };

  if (heightM !== null) dna.heightM = heightM;
  if (lengthM !== null) dna.lengthM = lengthM;
  if (attackStyle) dna.attackStyle = attackStyle;
  dna.clade = inferClade(idHint, rigType, type);
  dna.subClade = inferSubClade(idHint, rigType, type, presetHint);
  if (presetHint) dna.presetHint = presetHint;
  if (meta?.speciesTaxonomy?.clade === 'amphibian_frog') {
    dna.clade = 'amphibian';
    dna.subClade = 'amphibian';
    if (!profile.attackStyle) dna.attackStyle = 'tongue_snap';
  }

  // Apply bounded massScale timing modulation across both default and explicit pack timings.
  const clampTime = v => round3(Math.max(0.12, Math.min(1.25, v)));
  if (hasDims || explicitMass !== undefined) {
    const baseWindup = styleKin && baseLoc.windup === undefined ? styleKin.windup : (baseLoc.windup ?? defaults.windup);
    const baseStrike = styleKin ? styleKin.strike : (baseLoc.strike ?? defaults.strike);
    const baseRecovery = styleKin ? styleKin.recovery : (baseLoc.recovery ?? defaults.recovery);
    const baseBreathHz = baseLoc.breathHz ?? defaults.breathHz;
    const tempo = massScale ** 0.55;
    dna.windup = profile.windup !== undefined ? clampTime(profile.windup * tempo) : round3(baseWindup * massScale);
    dna.strike = profile.strike !== undefined ? clampTime(profile.strike * tempo) : round3(baseStrike * massScale);
    dna.recovery = profile.recovery !== undefined ? clampTime(profile.recovery * tempo) : round3(baseRecovery * massScale);
    if (profile.breathHz === undefined) {
      dna.breathHz = round3(baseBreathHz / Math.max(0.6, massScale ** 0.5));
    }
  } else if (hasStrideTempo && Math.abs(massScale - 1.0) > 1e-3) {
    const tempo = massScale ** 0.55;
    dna.windup = clampTime(dna.windup * tempo);
    dna.strike = clampTime(dna.strike * tempo);
    dna.recovery = clampTime(dna.recovery * tempo);
  }

  for (const k of Object.keys(defaults)) {
    if (k === 'idle') continue;
    if (!Number.isFinite(dna[k]) || dna[k] < 0) throw RangeError('Invalid motion parameter ' + k);
  }
  if (dna.rooted) dna.lateral = 0;
  if (!idles.includes(dna.idle) || !dna.strideHz || !dna.breathHz || !dna.windup || !dna.strike || !dna.recovery ||
      dna.glideRatio > 1 || dna.wingAsymmetry > 1) throw RangeError('Invalid gait or idle');
  return Object.freeze(dna);
}

/** Stable individual phase without consuming a world RNG stream. */
export function phaseFor(id) {
  let value=2166136261;
  for (const char of String(id)) value=Math.imul(value^char.charCodeAt(0),16777619);
  return (value>>>0)/4294967296 * Math.PI*2;
}
