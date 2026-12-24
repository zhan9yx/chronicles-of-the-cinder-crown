/**
 * @file scripts/engineering/lib/creature-clade.mjs
 * Deterministic creature clade / body-plan classifier shared by the deep-polish
 * wave generator and the all-action motion filmstrip (species-action mismatch).
 *
 * Classification runs on whole tokens only: the entry id and every tag are split
 * on `_`, and each rule is an anchored regex tested against single tokens, so
 * `ambient` can never match `ent` and `stallion` never matches `lion`.
 * Rules are tried in PRECEDENCE order (hybrid humanoids before animal roots,
 * animal roots before generic humanoid words such as `giant`); the resulting
 * priority group then decides the wave order independently.
 */

/** Wave priority order (index = rank). */
export const PRIORITY_GROUPS = Object.freeze([
  'ungulate_core',
  'ungulate_livestock',
  'pachyderm_heavy',
  'humanoid_fey',
  'humanoid_other',
  'canine',
  'feline',
  'avian',
  'draconic_reptile',
  'arthropod',
  'aquatic_amphibian',
  'amorphous_spirit',
  'remaining',
]);

export const PRIORITY_GROUP_LABELS = Object.freeze({
  ungulate_core: 'Ungulates part 1: horses, deer, donkeys, mules, unicorn-kin',
  ungulate_livestock: 'Ungulates part 2: sheep, goats, oxen, boars, camels, yaks',
  pachyderm_heavy: 'Pachyderms and heavy-footed beasts: mammoths, rhinos, bears, behemoths',
  humanoid_fey: 'Humanoid-like and fey/folkloric part 1: elves, dryads, treants, sprites, folk races',
  humanoid_other: 'Humanoid part 2: goblins, orcs, giants, undead, beastfolk, constructs, apes',
  canine: 'Canines: wolves, hounds, dogs, foxes',
  feline: 'Felines: cats, lions, leopards, panthers',
  avian: 'Birds, raptors, poultry, griffins',
  draconic_reptile: 'Dragons, drakes, wyverns, lizards, serpents, turtles',
  arthropod: 'Spiders, scorpions, mantises, beetles, insects',
  aquatic_amphibian: 'Fish, sharks, whales, rays, crabs, shrimp, frogs, toads',
  amorphous_spirit: 'Slimes, elementals, ghosts, mimics, carnivorous plants',
  remaining: 'Remaining small mammals, mounts, companions and ambient beasts',
});

export const PRIORITY_GROUP_FOCUS = Object.freeze({
  ungulate_core: 'head-neck junction seam, sculpted hooves, fine-frame gait/graze/rest',
  ungulate_livestock: 'head-neck junction, cloven hooves, weight-bearing gait and graze',
  pachyderm_heavy: 'columnar feet with pads/toes, weight-bearing stance and gait',
  humanoid_fey: 'head/face/eyes, limb craft and hands; benchmark against goblin and giant quality floor',
  humanoid_other: 'keep goblin/giant quality floor; anatomy, face, limb flexion, no rigid tilt',
  canine: 'digitigrade paws, knee direction, trot/run gait, species-correct actions (no graze)',
  feline: 'paw pads, spine flex, prowl/pounce, species-correct actions (no graze)',
  avian: 'intertarsal joint direction, wing fold, perch/preen, beak and eyes',
  draconic_reptile: 'wing membranes, sprawled limbs, tail flow, jaw',
  arthropod: 'leg count and joint chains, no mammal actions',
  aquatic_amphibian: 'fins and swim cycle, no land gaits for fish, amphibian hop',
  amorphous_spirit: 'volume and silhouette, settle/rest, no limb actions',
  remaining: 'anatomy proportions, feet contact, species-correct actions',
});

// Each rule: [priorityGroup, anatomicalClade, anchored token regex]. Order = precedence.
const RULES = [
  // 1. Hybrid humanoids whose tokens embed animal roots.
  ['humanoid_other', 'humanoid', /^(?:werewolf|lizardfolk|boarfolk|goatman|antfolk|catfolk|dragonborn|dragonkin|kobold|minotaur|centaur|wendigo)$/],
  ['humanoid_fey', 'humanoid', /^(?:harpy|medusa|siren|mandrake|myconid)$/],
  // 2. Ungulates (horses/deer/donkeys first).
  ['ungulate_core', 'ungulate', /^(?:horse|warhorse|steed|mustang|stallion|mare|pony|foal|deer|stag|[a-z]+stag|fawn|elk|moose|reindeer|caribou|donkey|burro|mule|unicorn|pegasus|kirin|qilin|[a-z]+hoof)$/],
  ['ungulate_livestock', 'ungulate', /^(?:sheep|ram|lamb|goat|ibex|bighorn|ox|oxen|bull|cow|cattle|calf|aurochs|yak|bison|buffalo|boar|pig|piglet|hog|swine|camel|llama|alpaca|antelope|gazelle)$/],
  // 3. Pachyderms and heavy-footed beasts.
  ['pachyderm_heavy', 'pachyderm', /^(?:elephant|[a-z]*mammoth|hippo|hippopotamus|[a-z]*rhino|behemoth|tapir|bear|[a-z]+bear)$/],
  // 4. Animal clades (before generic humanoid words such as `giant`).
  ['aquatic_amphibian', 'aquatic', /^(?:landshark|[a-z]*shark|[a-z]*whale|ray|[a-z]*fish|koi|carp|trout|bass|bream|minnow|loach|catfish|snakehead|flounder|taimen|mackerel|eel|squid|jelly|jellyfish|mussel|scallop|seal)$/],
  ['aquatic_amphibian', 'crustacean', /^(?:crab|[a-z]+crab|crabs|shrimp|prawn|lobster)$/],
  ['aquatic_amphibian', 'amphibian', /^(?:frog|frogs|toad|olm|axolotl)$/],
  ['canine', 'canine', /^(?:wolf|[a-z]+wolf|hound|dog|sheepdog|fox|husky|mastiff|retriever|shepherd|fennec|jackal|coyote)$/],
  ['feline', 'feline', /^(?:cat|wildcat|lion|flamelion|tiger|leopard|panther|lynx|sabertooth|mouser|tabby|cougar|jaguar|puma)$/],
  ['avian', 'avian', /^(?:bird|[a-z]+bird|songbird|owl|nightstrigid|hawk|galehawk|eagle|falcon|vulture|crow|raven|dove|doves|pigeon|sparrow|sparrows|swallow|swallows|finch|chickadee|parakeet|macaw|cockatoo|goose|duck|mallard|hen|chicken|rooster|crane|egret|heron|seagull|pheasant|ptarmigan|woodpecker|roc|griffin|hippogriff|cockatrice|phoenix|featherbeast|strider)$/],
  ['draconic_reptile', 'draconic', /^(?:dragon|[a-z]*drake|[a-z]*wyvern|[a-z]*wyrm|hydra|chimera|tyrant)$/],
  ['draconic_reptile', 'reptile', /^(?:[a-z]*serpent|polyboa|boa|python|snake|viper|lizard|gecko|salamander|twinsalamander|newt|turtle|seaturtle|tortoise|terrapin|gator|crocodile|basilisk|iguana)$/],
  ['arthropod', 'arthropod', /^(?:spider|scorpion|scorpking|[a-z]*mantis|beetle|bee|honeybee|butterfly|butterflies|firefly|fireflies|scythebug|centipede|moth|wasp)$/],
  ['amorphous_spirit', 'amorphous', /^(?:slime|gel|ooze|elemental|ghost|wraith|spirit|wisp|mimic|plant)$/],
  ['remaining', 'small_mammal', /^(?:rat|bat|giantbat|rabbit|hare|squirrel|chipmunk|otter|ferret|weasel|ermine|hedgehog|badger|raccoon|marmot|beaver|jerboa|pangolin|pangolord|armadillo|mole)$/],
  // 5. Humanoids by generic words.
  ['humanoid_fey', 'humanoid', /^(?:witch|hag|elf|drow|dryad|treant|nymph|sprite|druid|cultist|mage|shaman|sorcerer|warlock|necromancer|fairy|fey|pixie|vampire|aasimar|tiefling|bladekin|lampborn)$/],
  ['humanoid_other', 'humanoid', /^(?:goblin|orc|ogre|troll|giant|goliath|dwarf|duergar|halfling|gnome|human|folk|ridgeborn|bandit|skeleton|zombie|ghoul|lich|golem|automaton|colossus|gargoyle|armor|ape|magmaape)$/],
];

// Within-group ordering hints: earlier roots first (e.g. horses before deer before donkeys).
const GROUP_ORDER_HINTS = {
  ungulate_core: ['horse', 'warhorse', 'steed', 'mustang', 'hoof', 'deer', 'stag', 'fawn', 'elk', 'donkey', 'burro', 'mule'],
  ungulate_livestock: ['sheep', 'ram', 'goat', 'ox', 'cattle', 'cow', 'aurochs', 'bull', 'yak', 'boar', 'pig', 'piglet', 'camel', 'alpaca'],
  pachyderm_heavy: ['mammoth', 'rhino', 'behemoth', 'bear'],
  humanoid_fey: ['witch', 'hag', 'elf', 'drow', 'dryad', 'treant', 'sprite', 'harpy', 'medusa', 'siren', 'vampire', 'tiefling', 'aasimar', 'bladekin', 'myconid', 'mandrake', 'lampborn'],
  humanoid_other: ['goblin', 'giant', 'goliath', 'orc', 'ogre', 'troll', 'kobold', 'dwarf', 'duergar', 'gnome', 'halfling', 'human'],
};

export function tokenizeCreature(meta = {}) {
  const idTokens = String(meta.id || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const tagTokens = [];
  for (const raw of [...(meta.tags || []), ...(meta.worldTags || [])]) {
    const tag = String(raw || '').toLowerCase();
    tagTokens.push(...tag.split(/[^a-z0-9]+/).filter(Boolean));
  }
  return { idTokens, tagTokens };
}

function matchRules(tokens) {
  for (let r = 0; r < RULES.length; r += 1) {
    const [group, clade, re] = RULES[r];
    for (const token of tokens) {
      if (re.test(token)) return { group, clade, token, rule: r };
    }
  }
  return null;
}

/**
 * Classifies a creature by id tokens first (most specific), then tags.
 * @returns {{ group: string, clade: string, token: string|null, source: string, rank: number, hintRank: number }}
 */
export function classifyCreatureClade(meta = {}) {
  const { idTokens, tagTokens } = tokenizeCreature(meta);
  const hit = matchRules(idTokens) || matchRules(tagTokens);
  const extra = String(meta.archetype || meta.topology || '').toLowerCase();
  let result;
  if (hit) {
    result = { ...hit, source: matchRules(idTokens) ? 'id' : 'tags' };
  } else if (/humanoid|biped/.test(extra)) {
    result = { group: 'humanoid_other', clade: 'humanoid', token: extra, rule: RULES.length, source: 'archetype' };
  } else if (/avian/.test(extra)) {
    result = { group: 'avian', clade: 'avian', token: extra, rule: RULES.length, source: 'archetype' };
  } else {
    result = { group: 'remaining', clade: 'other', token: null, rule: RULES.length, source: 'fallback' };
  }
  const hints = GROUP_ORDER_HINTS[result.group] || [];
  let hintRank = hints.length;
  for (let i = 0; i < hints.length; i += 1) {
    const h = hints[i];
    if (result.token && (result.token === h || result.token.endsWith(h))) { hintRank = i; break; }
  }
  return { ...result, rank: PRIORITY_GROUPS.indexOf(result.group), hintRank };
}

const CARNIVORE_CLADES = new Set(['canine', 'feline']);
const FLYING_CLADES = new Set(['avian', 'draconic']);

/**
 * Species / anatomy vs declared action mismatch rules.
 * @param {string[]} actionKeys declared action keys
 * @param {{ clade: string, group: string }} cladeInfo from classifyCreatureClade
 * @param {{ hasWings?: boolean, legChainCount?: number, isQuadruped?: boolean, idTokens?: string[] }} rig
 * @returns {Array<{ action: string|null, rule: string, severity: 'P0'|'P1', detail: string }>}
 */
export function detectSpeciesActionMismatches(actionKeys, cladeInfo, rig = {}) {
  const flags = [];
  const keys = [...new Set(actionKeys.map((k) => String(k).toLowerCase()))];
  const clade = cladeInfo?.clade || 'other';
  const idTokens = rig.idTokens || [];
  const isBatOrInsect = idTokens.some((t) => /^(?:bat|giantbat|butterfly|butterflies|firefly|fireflies|bee|honeybee|moth|wasp|griffin|hippogriff|gargoyle|harpy|sprite|ghost|glider)$/.test(t));
  const winged = Boolean(rig.hasWings) || FLYING_CLADES.has(clade) || isBatOrInsect;
  const has = (re) => keys.filter((k) => re.test(k));
  const push = (action, rule, severity, detail) => flags.push({ action, rule, severity, detail });

  if (clade === 'ungulate' || clade === 'pachyderm') {
    for (const k of has(/(?:^|_)(?:fly|flap|glide|soar|hover|web|weave|slither|sword|slash|cleave|bow|cast|spell|preen|perch|peck|wing)(?:_|$)/)) {
      push(k, `${clade}_forbidden_action`, 'P0', `${clade} body plan cannot perform "${k}"`);
    }
  }
  if (!winged) {
    for (const k of has(/(?:^|_)(?:fly|flap|glide|soar|hover|wing|wings|airborne|dive_bomb)(?:_|$)/)) {
      push(k, 'wingless_flight_action', 'P0', `wingless creature declares "${k}"`);
    }
  }
  if (clade === 'aquatic' && !(rig.legChainCount > 0)) {
    for (const k of has(/^(?:walk|run|trot|gallop|graze|prowl|attack_pounce|attack_stomp|hoof_paw_ground|sit|backstep)$/)) {
      const core = k === 'walk' || k === 'run';
      push(k, 'aquatic_land_gait', core ? 'P1' : 'P0', `legless aquatic creature declares land action "${k}"${core ? ' (core locomotion slot should read as swim)' : ''}`);
    }
  }
  if (clade === 'arthropod' || clade === 'crustacean') {
    for (const k of has(/^(?:hoof_paw_ground|graze|gallop|trot|ruminate|pack_howl|howl|play_bow|paw_lick_groom)$/)) {
      push(k, 'arthropod_mammal_action', 'P0', `${clade} declares mammal action "${k}"`);
    }
  }
  if (CARNIVORE_CLADES.has(clade)) {
    for (const k of has(/^(?:graze|ruminate|snout_root_soil)$/)) {
      push(k, 'carnivore_herbivore_action', 'P1', `${clade} declares herbivore action "${k}"`);
    }
  }
  if (clade === 'humanoid') {
    for (const k of has(/^(?:graze|hoof_paw_ground|snout_root_soil|play_bow|gallop)$/)) {
      push(k, 'humanoid_quadruped_action', 'P1', `humanoid declares quadruped action "${k}"`);
    }
  }
  if (clade === 'amorphous') {
    for (const k of has(/^(?:gallop|trot|hoof_paw_ground|attack_stomp|play_bow)$/)) {
      push(k, 'amorphous_limb_action', 'P1', `limbless amorphous body declares "${k}"`);
    }
  }
  if (rig.isQuadruped) {
    if (!keys.some((k) => /^(?:walk|run|trot|gallop)$/.test(k))) {
      push(null, 'quadruped_missing_locomotion', 'P0', 'quadruped declares no walk/run/trot/gallop clip');
    }
    if (!keys.some((k) => /^(?:sleep|rest|lie_down|curl_sleep)$/.test(k))) {
      push(null, 'quadruped_missing_rest', 'P1', 'quadruped declares no sleep/rest clip');
    }
  }
  return flags;
}
