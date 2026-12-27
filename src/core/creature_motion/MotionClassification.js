const speciesWords = [
  ['proboscidean', /^(mammoths?|archmammoths?|elephants?)$/],
  ['crustacean', /^(crabs?|crustaceans?|shrimps?|prawns?|lobsters?|crayfish|barnacles?)$/],
  ['arthropod', /^(spiders?|arachnids?|tarantulas?|weavers?|scorpions?|scorpkings?|mantises?|beetles?|scarabs?|centipedes?|millipedes?|wasps?|hornets?|scythebugs?|insects?|locusts?|crickets?|cicadas?|firefly|fireflies|butterfly|butterflies|moths?|dragonfly|dragonflies|ants?|bees?|bugs?)$/],
  ['amphibian', /^(frogs?|toads?|newts?|salamanders?|axolotls?|tadpoles?)$/],
  ['avian', /^(birds?|songbirds?|sparrows?|chickens?|roosters?|ducks?|goose|geese|cranes?|eagles?|hawks?|falcons?|crows?|ravens?|pigeons?|doves?|swans?|parakeets?|parrots?|finch(?:es)?|harpies|harpy|cockatrices?|strigids?|raptors?|fowl|pheasants?|turkeys?|peacocks?|storks?|herons?|ibis|seagulls?|pelicans?|puffins?|albatross|vultures?|condors?|osprey|ptarmigan|swallows?|woodpeckers?|egrets?|hens?|owls?|rocs?|gulls?)$/],
  ['aquatic', /^(rays?|stingrays?|skates?|trout|salmon|carps?|bass|pike|perch|catfish|whitefish|dunefish|kois?|eels?|sharks?|whales?|dolphins?|tuna|cod|herrings?|minnows?|goldfish|piranhas?|barracudas?|seahorses?|jellyfish|squids?|octopus|nautilus|mackerels?|loaches?|flounders?|taimen|bream|snakehead|scallops?|mussels?|fish)$/],
  ['drake', /^(dragons?|drakes?|wyverns?|wyrms?|icedrakes?|firedrakes?|stormdrakes?|taildrakes?)$/],
  ['equine', /^(horse|horses|warhorses?|stallions?|mares?|pony|ponies|colts?|foals?|donkeys?|burros?|mules?|zebras?|pegasus|unicorns?|equine)$/],
  ['rodent_lagomorph', /^(squirrels?|hares?|rabbits?|bunny|bunnies|mouse|mice|rats?|hamsters?|beavers?|chipmunks?|marmots?|rodents?|lagomorphs?|jerboas?|hedgehogs?)$/],
  ['small_mammal', /^(ferrets?|weasels?|otters?|minks?|stoats?|martens?)$/],
  ['canid_felid', /^(wolves|wolf|dogs?|hounds?|fox|foxes|huskies|husky|coyotes?|jackals?|hyenas?|wargs?|felines?|tabby|kittens?|lions?|tigers?|leopards?|panthers?|lynx|cougars?|cheetahs?|bobcats?|wildcats?|cats?|canid)$/],
  ['swine_bear', /^(bears?|strigibears?|owlbears?|boars?|pigs?|piglets?|hogs?|warthogs?|swine|hippos?|badgers?)$/],
  ['ruminant', /^(ruminants?|ungulates?|sheep|goats?|deer|stag|stags|elk|moose|reindeer|cattle|cows?|bulls?|ox|oxen|buffalo|bison|antelope|ibex|yaks?|camels?)$/],
];

const taxonomicKinds = new Map([
  ['megafauna_proboscidean', 'proboscidean'],
  ['crustacean_crab', 'crustacean'], ['arachnid_insect', 'arthropod'], ['arachnid_arthropod', 'arthropod'],
  ['rodent_lagomorph', 'rodent_lagomorph'], ['small_mammal', 'small_mammal'],
  ['amphibian_frog', 'amphibian'], ['aquatic_swimmer', 'aquatic'],
]);

/** Identifies anatomy from authored taxonomy or complete tokens in structural IDs. */
export function classifyMotionSpecies(ids, taxonomy) {
  const taxonomicKind = taxonomicKinds.get(taxonomy?.clade);
  if (taxonomicKind) return taxonomicKind;

  for (const id of typeof ids === 'string' ? [ids] : ids ?? []) {
    const words = String(id ?? '').toLowerCase().split(/[^a-z0-9]+/);
    for (const [kind, pattern] of speciesWords) {
      if ((kind === 'drake' || kind === 'canid_felid') && words.includes('folk')) continue;
      if (words.some(word => pattern.test(word))) return kind;
    }
  }
  return null;
}
