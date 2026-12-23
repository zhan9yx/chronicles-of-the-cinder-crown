/**
 * @file src/content/packs/loot/universal_creature_loot_drops/index.js
 * Lazy zero-Three.js aggregation pack (`pack_universal_creature_loot_drops`, 35 universal tiered creature loot drops, Wave-28A).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './drop_meat_raw_cut.js';
import * as _m1 from './drop_meat_prime_marbled.js';
import * as _m2 from './drop_meat_gourmet_roastcut.js';
import * as _m3 from './drop_poultry_drumstick_raw.js';
import * as _m4 from './drop_poultry_whole_bird_raw.js';
import * as _m5 from './drop_fish_fillet_raw.js';
import * as _m6 from './drop_fish_prime_steak.js';
import * as _m7 from './drop_crustacean_claw_meat.js';
import * as _m8 from './drop_shellfish_pearl_meat.js';
import * as _m9 from './drop_egg_fresh_nest_cluster.js';
import * as _m10 from './drop_hide_rough_bundle.js';
import * as _m11 from './drop_pelt_thick_fur_roll.js';
import * as _m12 from './drop_pelt_apex_mane_mantle.js';
import * as _m13 from './drop_scale_single_plate.js';
import * as _m14 from './drop_carapace_chitin_shard.js';
import * as _m15 from './drop_wing_membrane_folded.js';
import * as _m16 from './drop_silk_spool_cocoon.js';
import * as _m17 from './drop_bone_femur_bundle.js';
import * as _m18 from './drop_skull_beast_trophy.js';
import * as _m19 from './drop_fang_curved_pair.js';
import * as _m20 from './drop_tusk_ivory_heavy.js';
import * as _m21 from './drop_claw_talon_curved.js';
import * as _m22 from './drop_horn_ridged_single.js';
import * as _m23 from './drop_feather_bundle_plume.js';
import * as _m24 from './drop_stinger_venom_barb.js';
import * as _m25 from './drop_gland_venom_vial.js';
import * as _m26 from './drop_slime_gel_glob.js';
import * as _m27 from './drop_sac_flame_frost_organ.js';
import * as _m28 from './drop_tallow_fat_jar.js';
import * as _m29 from './drop_spore_cluster_glow.js';
import * as _m30 from './drop_core_raw_shard.js';
import * as _m31 from './drop_core_faceted_gem.js';
import * as _m32 from './drop_core_arcane_orb.js';
import * as _m33 from './drop_core_apex_heartstone.js';
import * as _m34 from './drop_powder_elemental_pouch.js';

export const PACK_ID = 'pack_universal_creature_loot_drops';
export const packId = PACK_ID;
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'relics_artifacts';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(['IsekaiRelicAndGuildArtifactBase']);

const CATEGORY = 'relic';
const SUBCATEGORY = 'universal_creature_loot_drop';
const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
  _m4,
  _m5,
  _m6,
  _m7,
  _m8,
  _m9,
  _m10,
  _m11,
  _m12,
  _m13,
  _m14,
  _m15,
  _m16,
  _m17,
  _m18,
  _m19,
  _m20,
  _m21,
  _m22,
  _m23,
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
  _m29,
  _m30,
  _m31,
  _m32,
  _m33,
  _m34,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"drop_meat_raw_cut","name":"生带骨腩肉","nameEn":"Raw Flank Cut","vs":0.01,"bounds":{"min":{"x":-0.13,"y":0,"z":-0.1},"max":{"x":0.13,"y":0.13,"z":0.1}},"materialKeys":["fabric","endgrain","glaze"],"lootMetadata":{"taxonomyTags":["beast","mammal","fauna","edible"],"dropDimension":"raw_culinary","tierHint":"low","tierTintSupported":true,"cookingCategory":"raw_meat","forgingCategory":null,"baseStackMax":99,"elementTintChannels":[]}},
  {"idx":1,"id":"drop_meat_prime_marbled","name":"上等雪花肋眼","nameEn":"Prime Marbled Ribeye","vs":0.01,"bounds":{"min":{"x":-0.11,"y":0,"z":-0.105},"max":{"x":0.11,"y":0.18,"z":0.105}},"materialKeys":["fabric","endgrain","glaze"],"lootMetadata":{"taxonomyTags":["beast","mammal","predator","edible"],"dropDimension":"raw_culinary","tierHint":"mid","tierTintSupported":true,"cookingCategory":"prime_meat","forgingCategory":null,"baseStackMax":50,"elementTintChannels":[]}},
  {"idx":2,"id":"drop_meat_gourmet_roastcut","name":"珍馐皇冠肋排","nameEn":"Gourmet Crown Rib Roast","vs":0.01,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.115},"max":{"x":0.15,"y":0.23,"z":0.115}},"materialKeys":["fabric","endgrain","glaze","brass"],"lootMetadata":{"taxonomyTags":["apex","beast","mammal","edible"],"dropDimension":"raw_culinary","tierHint":"high_apex","tierTintSupported":true,"cookingCategory":"gourmet_meat","forgingCategory":null,"baseStackMax":20,"elementTintChannels":[]}},
  {"idx":3,"id":"drop_poultry_drumstick_raw","name":"生禽腿肉","nameEn":"Raw Poultry Drumstick","vs":0.008,"bounds":{"min":{"x":-0.12,"y":0,"z":-0.064},"max":{"x":0.12,"y":0.104,"z":0.064}},"materialKeys":["plaster","endgrain","glaze"],"lootMetadata":{"taxonomyTags":["avian","bird","poultry","edible"],"dropDimension":"raw_culinary","tierHint":"low","tierTintSupported":true,"cookingCategory":"raw_poultry","forgingCategory":null,"baseStackMax":99,"elementTintChannels":[]}},
  {"idx":4,"id":"drop_poultry_whole_bird_raw","name":"捆扎生全禽","nameEn":"Raw Trussed Fowl","vs":0.01,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.13},"max":{"x":0.15,"y":0.18,"z":0.13}},"materialKeys":["plaster","endgrain","fabric"],"lootMetadata":{"taxonomyTags":["avian","bird","poultry","edible"],"dropDimension":"raw_culinary","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":"prime_poultry","forgingCategory":null,"baseStackMax":50,"elementTintChannels":[]}},
  {"idx":5,"id":"drop_fish_fillet_raw","name":"生鱼柳片","nameEn":"Raw Fish Fillet","vs":0.008,"bounds":{"min":{"x":-0.14,"y":0,"z":-0.088},"max":{"x":0.14,"y":0.088,"z":0.088}},"materialKeys":["scale","glaze","plaster"],"lootMetadata":{"taxonomyTags":["fish","aquatic","edible"],"dropDimension":"raw_culinary","tierHint":"low","tierTintSupported":true,"cookingCategory":"raw_fish","forgingCategory":null,"baseStackMax":99,"elementTintChannels":["scale","glaze"]}},
  {"idx":6,"id":"drop_fish_prime_steak","name":"上等厚切鱼排","nameEn":"Prime Fish Steak","vs":0.01,"bounds":{"min":{"x":-0.14,"y":0,"z":-0.115},"max":{"x":0.14,"y":0.13,"z":0.115}},"materialKeys":["scale","glaze","endgrain"],"lootMetadata":{"taxonomyTags":["fish","aquatic","sea_beast","edible"],"dropDimension":"raw_culinary","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":"prime_fish","forgingCategory":null,"baseStackMax":50,"elementTintChannels":["scale","glaze"]}},
  {"idx":7,"id":"drop_crustacean_claw_meat","name":"鲜甲壳蟹螯肉","nameEn":"Crustacean Claw Meat","vs":0.008,"bounds":{"min":{"x":-0.16,"y":0,"z":-0.076},"max":{"x":0.16,"y":0.144,"z":0.076}},"materialKeys":["scale","glaze","plaster"],"lootMetadata":{"taxonomyTags":["crustacean","aquatic","crab","edible"],"dropDimension":"raw_culinary","tierHint":"mid","tierTintSupported":true,"cookingCategory":"raw_seafood","forgingCategory":"chitin_shell","baseStackMax":50,"elementTintChannels":["scale","glaze"]}},
  {"idx":8,"id":"drop_shellfish_pearl_meat","name":"珍珠贝鲜肉","nameEn":"Pearl Shellfish Meat","vs":0.008,"bounds":{"min":{"x":-0.144,"y":0,"z":-0.1},"max":{"x":0.144,"y":0.152,"z":0.1}},"materialKeys":["scale","glaze","tile"],"lootMetadata":{"taxonomyTags":["shellfish","mollusk","aquatic","edible"],"dropDimension":"raw_culinary","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":"raw_seafood","forgingCategory":"shell_inlay","baseStackMax":50,"elementTintChannels":["scale","glaze"]}},
  {"idx":9,"id":"drop_egg_fresh_nest_cluster","name":"鲜巢禽蛋簇","nameEn":"Fresh Nest Egg Cluster","vs":0.008,"bounds":{"min":{"x":-0.136,"y":0,"z":-0.132},"max":{"x":0.136,"y":0.128,"z":0.132}},"materialKeys":["thatch","tile","plaster"],"lootMetadata":{"taxonomyTags":["avian","reptile","bird","edible"],"dropDimension":"raw_culinary","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":"egg","forgingCategory":null,"baseStackMax":99,"elementTintChannels":[]}},
  {"idx":10,"id":"drop_hide_rough_bundle","name":"粗兽皮捆","nameEn":"Rough Hide Bundle","vs":0.01,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.11},"max":{"x":0.15,"y":0.18,"z":0.11}},"materialKeys":["fabric","thatch","endgrain"],"lootMetadata":{"taxonomyTags":["beast","mammal","leather"],"dropDimension":"hide_pelt_scale","tierHint":"low","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"hide_leather","baseStackMax":99,"elementTintChannels":["fabric"]}},
  {"idx":11,"id":"drop_pelt_thick_fur_roll","name":"厚毛皮卷","nameEn":"Thick Fur Pelt Roll","vs":0.01,"bounds":{"min":{"x":-0.18,"y":0,"z":-0.12},"max":{"x":0.18,"y":0.21,"z":0.12}},"materialKeys":["fur","fabric","timber"],"lootMetadata":{"taxonomyTags":["beast","mammal","wolf","bear","cold"],"dropDimension":"hide_pelt_scale","tierHint":"mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"thick_pelt","baseStackMax":50,"elementTintChannels":["fur","fabric"]}},
  {"idx":12,"id":"drop_pelt_apex_mane_mantle","name":"霸主鬃毛披肩皮","nameEn":"Apex Mane Mantle","vs":0.012,"bounds":{"min":{"x":-0.198,"y":0,"z":-0.156},"max":{"x":0.198,"y":0.24,"z":0.156}},"materialKeys":["fur","fabric","brass"],"lootMetadata":{"taxonomyTags":["apex","beast","predator","mammal"],"dropDimension":"hide_pelt_scale","tierHint":"high_apex","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"apex_pelt","baseStackMax":20,"elementTintChannels":["fur","fabric"]}},
  {"idx":13,"id":"drop_scale_single_plate","name":"完整单片鳞甲","nameEn":"Single Scale Plate","vs":0.008,"bounds":{"min":{"x":-0.112,"y":0,"z":-0.124},"max":{"x":0.112,"y":0.104,"z":0.124}},"materialKeys":["scale","glaze","metal"],"lootMetadata":{"taxonomyTags":["reptile","drake","dragon","fish","aquatic"],"dropDimension":"hide_pelt_scale","tierHint":"any_tintable","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"scale_plate","baseStackMax":99,"elementTintChannels":["scale","glaze"]}},
  {"idx":14,"id":"drop_carapace_chitin_shard","name":"甲壳几丁质残片","nameEn":"Carapace Chitin Shard","vs":0.008,"bounds":{"min":{"x":-0.128,"y":0,"z":-0.104},"max":{"x":0.128,"y":0.152,"z":0.104}},"materialKeys":["scale","glaze","stone"],"lootMetadata":{"taxonomyTags":["insect","arachnid","crustacean","armadillo"],"dropDimension":"hide_pelt_scale","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"carapace","baseStackMax":99,"elementTintChannels":["scale","glaze","stone"]}},
  {"idx":15,"id":"drop_wing_membrane_folded","name":"折叠翼膜","nameEn":"Folded Wing Membrane","vs":0.01,"bounds":{"min":{"x":-0.18,"y":0,"z":-0.12},"max":{"x":0.18,"y":0.15,"z":0.12}},"materialKeys":["silk","fabric","endgrain"],"lootMetadata":{"taxonomyTags":["wyvern","bat","moth","drake","flying"],"dropDimension":"hide_pelt_scale","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"wing_membrane","baseStackMax":50,"elementTintChannels":["silk","fabric"]}},
  {"idx":16,"id":"drop_silk_spool_cocoon","name":"缠丝魔茧轴","nameEn":"Wound Silk Cocoon","vs":0.008,"bounds":{"min":{"x":-0.116,"y":0,"z":-0.104},"max":{"x":0.116,"y":0.216,"z":0.104}},"materialKeys":["silk","fabric","thatch"],"lootMetadata":{"taxonomyTags":["spider","insect","arachnid","silkworm"],"dropDimension":"hide_pelt_scale","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"silk_fiber","baseStackMax":99,"elementTintChannels":["silk","fabric"]}},
  {"idx":17,"id":"drop_bone_femur_bundle","name":"束捆兽股骨","nameEn":"Bound Femur Bundle","vs":0.01,"bounds":{"min":{"x":-0.17,"y":0,"z":-0.1},"max":{"x":0.17,"y":0.14,"z":0.1}},"materialKeys":["plaster","endgrain","thatch"],"lootMetadata":{"taxonomyTags":["beast","undead","skeleton","mammal"],"dropDimension":"hard_trophy","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":"broth_base","forgingCategory":"bone_shaft","baseStackMax":99,"elementTintChannels":[]}},
  {"idx":18,"id":"drop_skull_beast_trophy","name":"猛兽战利品头骨","nameEn":"Beast Trophy Skull","vs":0.012,"bounds":{"min":{"x":-0.174,"y":0,"z":-0.192},"max":{"x":0.174,"y":0.288,"z":0.192}},"materialKeys":["plaster","stone","endgrain"],"lootMetadata":{"taxonomyTags":["apex","beast","undead","predator"],"dropDimension":"hard_trophy","tierHint":"high_apex","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"trophy_skull","baseStackMax":20,"elementTintChannels":["stone"]}},
  {"idx":19,"id":"drop_fang_curved_pair","name":"成对弯獠牙","nameEn":"Curved Fang Pair","vs":0.008,"bounds":{"min":{"x":-0.108,"y":0,"z":-0.072},"max":{"x":0.108,"y":0.176,"z":0.072}},"materialKeys":["plaster","glaze","endgrain"],"lootMetadata":{"taxonomyTags":["beast","wolf","snake","predator"],"dropDimension":"hard_trophy","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"fang_edge","baseStackMax":99,"elementTintChannels":["glaze"]}},
  {"idx":20,"id":"drop_tusk_ivory_heavy","name":"重型象牙巨齿","nameEn":"Heavy Ivory Tusk","vs":0.012,"bounds":{"min":{"x":-0.192,"y":0,"z":-0.078},"max":{"x":0.192,"y":0.228,"z":0.078}},"materialKeys":["plaster","endgrain","brass"],"lootMetadata":{"taxonomyTags":["apex","boar","mammoth","beast"],"dropDimension":"hard_trophy","tierHint":"high_apex","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"tusk_heavy","baseStackMax":20,"elementTintChannels":[]}},
  {"idx":21,"id":"drop_claw_talon_curved","name":"弯钩掠食利爪","nameEn":"Curved Predator Talon","vs":0.008,"bounds":{"min":{"x":-0.128,"y":0,"z":-0.044},"max":{"x":0.128,"y":0.184,"z":0.044}},"materialKeys":["stone","plaster","glaze"],"lootMetadata":{"taxonomyTags":["predator","avian","bear","drake"],"dropDimension":"hard_trophy","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"claw_blade","baseStackMax":99,"elementTintChannels":["stone","glaze"]}},
  {"idx":22,"id":"drop_horn_ridged_single","name":"螺旋脊纹兽角","nameEn":"Ridged Spiral Horn","vs":0.01,"bounds":{"min":{"x":-0.165,"y":0,"z":-0.085},"max":{"x":0.165,"y":0.25,"z":0.085}},"materialKeys":["stone","endgrain","plaster"],"lootMetadata":{"taxonomyTags":["stag","boar","drake","bull","demon"],"dropDimension":"hard_trophy","tierHint":"any_tintable","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"horn_handle","baseStackMax":99,"elementTintChannels":["stone"]}},
  {"idx":23,"id":"drop_feather_bundle_plume","name":"束捆羽翎簇","nameEn":"Tied Plume Feather Bundle","vs":0.008,"bounds":{"min":{"x":-0.14,"y":0,"z":-0.096},"max":{"x":0.14,"y":0.08,"z":0.096}},"materialKeys":["feather","endgrain","fabric"],"lootMetadata":{"taxonomyTags":["avian","bird","harpy","elemental_bird"],"dropDimension":"hard_trophy","tierHint":"any_tintable","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"fletching_plume","baseStackMax":99,"elementTintChannels":["feather","fabric"]}},
  {"idx":24,"id":"drop_stinger_venom_barb","name":"倒钩毒尾针","nameEn":"Venomous Stinger Barb","vs":0.008,"bounds":{"min":{"x":-0.136,"y":0,"z":-0.052},"max":{"x":0.136,"y":0.168,"z":0.052}},"materialKeys":["scale","glaze","emissive_rune"],"lootMetadata":{"taxonomyTags":["scorpion","wasp","wyvern","arachnid","poison"],"dropDimension":"hard_trophy","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"venom_barb","baseStackMax":50,"elementTintChannels":["scale","glaze","emissive_rune"]}},
  {"idx":25,"id":"drop_gland_venom_vial","name":"封存毒腺瓶","nameEn":"Venom Gland Vial","vs":0.008,"bounds":{"min":{"x":-0.076,"y":0,"z":-0.076},"max":{"x":0.076,"y":0.28,"z":0.076}},"materialKeys":["glass","timber","glaze","emissive_rune"],"lootMetadata":{"taxonomyTags":["snake","spider","scorpion","poison","alchemy"],"dropDimension":"alchemy_gland","tierHint":"mid","tierTintSupported":true,"cookingCategory":"elixir_catalyst","forgingCategory":"coating_agent","baseStackMax":50,"elementTintChannels":["glass","glaze","emissive_rune"]}},
  {"idx":26,"id":"drop_slime_gel_glob","name":"史莱姆凝露团","nameEn":"Slime Gel Glob","vs":0.008,"bounds":{"min":{"x":-0.116,"y":0,"z":-0.092},"max":{"x":0.116,"y":0.12,"z":0.092}},"materialKeys":["glaze","glass","emissive_rune","foliage"],"lootMetadata":{"taxonomyTags":["slime","ooze","amorphous","alchemy"],"dropDimension":"alchemy_gland","tierHint":"low_mid","tierTintSupported":true,"cookingCategory":"elixir_catalyst","forgingCategory":"adhesive_gel","baseStackMax":99,"elementTintChannels":["glaze","glass","emissive_rune"]}},
  {"idx":27,"id":"drop_sac_flame_frost_organ","name":"元素温控器官囊","nameEn":"Elemental Organ Sac","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.072},"max":{"x":0.1,"y":0.208,"z":0.072}},"materialKeys":["fabric","glaze","emissive_rune"],"lootMetadata":{"taxonomyTags":["elemental","drake","slime","beast","alchemy"],"dropDimension":"alchemy_gland","tierHint":"mid_high","tierTintSupported":true,"cookingCategory":"elixir_catalyst","forgingCategory":"elemental_organ","baseStackMax":50,"elementTintChannels":["fabric","glaze","emissive_rune"]}},
  {"idx":28,"id":"drop_tallow_fat_jar","name":"封口兽脂罐","nameEn":"Tallow Fat Jar","vs":0.008,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.092},"max":{"x":0.1,"y":0.24,"z":0.092}},"materialKeys":["tile","plaster","timber","fabric"],"lootMetadata":{"taxonomyTags":["beast","boar","pig","mammal","alchemy"],"dropDimension":"alchemy_gland","tierHint":"low","tierTintSupported":true,"cookingCategory":"cooking_fat","forgingCategory":"polish_wax","baseStackMax":99,"elementTintChannels":[]}},
  {"idx":29,"id":"drop_spore_cluster_glow","name":"荧光孢子簇","nameEn":"Glowing Spore Cluster","vs":0.008,"bounds":{"min":{"x":-0.096,"y":0,"z":-0.088},"max":{"x":0.096,"y":0.24,"z":0.088}},"materialKeys":["foliage","emissive_rune","soil"],"lootMetadata":{"taxonomyTags":["fungus","plant","underdark","miasma","alchemy"],"dropDimension":"alchemy_gland","tierHint":"mid","tierTintSupported":true,"cookingCategory":"elixir_catalyst","forgingCategory":"spore_resin","baseStackMax":50,"elementTintChannels":["emissive_rune"]}},
  {"idx":30,"id":"drop_core_raw_shard","name":"原初元素魔核碎片","nameEn":"Raw Elemental Core Shard","vs":0.008,"bounds":{"min":{"x":-0.084,"y":0,"z":-0.064},"max":{"x":0.084,"y":0.264,"z":0.064}},"materialKeys":["glass","stone","emissive_rune"],"lootMetadata":{"taxonomyTags":["elemental","golem","slime","crystal","arcane"],"dropDimension":"elemental_core","tierHint":"low","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"core_low","baseStackMax":99,"elementTintChannels":["glass","stone","emissive_rune"]}},
  {"idx":31,"id":"drop_core_faceted_gem","name":"切面元素魔核晶","nameEn":"Faceted Elemental Core Gem","vs":0.008,"bounds":{"min":{"x":-0.088,"y":0,"z":-0.088},"max":{"x":0.088,"y":0.224,"z":0.088}},"materialKeys":["glass","brass","emissive_rune"],"lootMetadata":{"taxonomyTags":["elemental","golem","arcane","crystal"],"dropDimension":"elemental_core","tierHint":"mid","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"core_mid","baseStackMax":50,"elementTintChannels":["glass","emissive_rune"]}},
  {"idx":32,"id":"drop_core_arcane_orb","name":"浑天奥术魔核球","nameEn":"Armillary Arcane Core Orb","vs":0.008,"bounds":{"min":{"x":-0.112,"y":0,"z":-0.104},"max":{"x":0.112,"y":0.272,"z":0.104}},"materialKeys":["brass","forged_metal","glass","emissive_rune"],"lootMetadata":{"taxonomyTags":["elemental","arcane","boss","construct"],"dropDimension":"elemental_core","tierHint":"high","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"core_high","baseStackMax":50,"elementTintChannels":["glass","emissive_rune"]}},
  {"idx":33,"id":"drop_core_apex_heartstone","name":"霸主心石圣匣","nameEn":"Apex Heartstone Reliquary","vs":0.01,"bounds":{"min":{"x":-0.13,"y":0,"z":-0.1},"max":{"x":0.13,"y":0.31,"z":0.1}},"materialKeys":["forged_metal","brass","glass","emissive_rune"],"lootMetadata":{"taxonomyTags":["apex","boss","dragon","elemental","arcane"],"dropDimension":"elemental_core","tierHint":"apex","tierTintSupported":true,"cookingCategory":null,"forgingCategory":"core_apex","baseStackMax":20,"elementTintChannels":["glass","emissive_rune"]}},
  {"idx":34,"id":"drop_powder_elemental_pouch","name":"元素微尘皮囊","nameEn":"Elemental Dust Pouch","vs":0.008,"bounds":{"min":{"x":-0.08,"y":0,"z":-0.072},"max":{"x":0.08,"y":0.208,"z":0.072}},"materialKeys":["fabric","thatch","sand","emissive_rune"],"lootMetadata":{"taxonomyTags":["elemental","arcane","undead","insect","alchemy"],"dropDimension":"elemental_core","tierHint":"any_tintable","tierTintSupported":true,"cookingCategory":"seasoning_catalyst","forgingCategory":"powder_flux","baseStackMax":99,"elementTintChannels":["fabric","sand","emissive_rune"]}},
]);

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function tierToRankAndRarity(tierHint) {
  switch (tierHint) {
    case 'apex':
    case 'high_apex':
      return { rank: 'A', rarity: 'epic', dc: 18 };
    case 'high':
      return { rank: 'B', rarity: 'rare', dc: 16 };
    case 'mid_high':
      return { rank: 'C', rarity: 'rare', dc: 14 };
    case 'mid':
      return { rank: 'D', rarity: 'uncommon', dc: 12 };
    default:
      return { rank: 'E', rarity: 'common', dc: 10 };
  }
}

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, lootMetadata } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const frozenLootMeta = Object.freeze({
    ...lootMetadata,
    taxonomyTags: Object.freeze([...(lootMetadata?.taxonomyTags || [])]),
    elementTintChannels: Object.freeze([...(lootMetadata?.elementTintChannels || [])]),
  });
  const lore = `${name}（${nameEn}），通用分层魔物生态战利品与采集掉落物，按 ${vs}m 微体素精雕制作，支持跨阶位染色与料理锻造回收。`;
  const tags = Object.freeze([
    'universal_creature_loot_drops',
    'wave28a',
    'creature_loot',
    'relic',
    frozenLootMeta.dropDimension || 'loot',
    frozenLootMeta.tierHint || 'common',
    ...(frozenLootMeta.taxonomyTags || []),
  ]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: true,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'loot_drop',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 48,
    maxVertices: cap.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });
  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  const tierInfo = tierToRankAndRarity(frozenLootMeta.tierHint);
  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory:
        frozenLootMeta.dropDimension === 'elemental_core' ? 'monster_magic_core' : 'unidentified_relic',
      requiredGuildPlateRank: tierInfo.rank,
      appraisalDifficultyDc: tierInfo.dc,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: lore,
        apparentRarity: tierInfo.rarity,
        disguisedStats: {
          baseStackMax: frozenLootMeta.baseStackMax ?? 99,
          dropDimension: frozenLootMeta.dropDimension,
        },
        suspiciousAuraHintZh: '散发着微弱生态魔素余温的魔物采集物',
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: lore,
        alignmentAspect: 'blessed',
        trueRarity: tierInfo.rarity,
        trueStats: {
          dropDimension: frozenLootMeta.dropDimension,
          tierHint: frozenLootMeta.tierHint,
          cookingCategory: frozenLootMeta.cookingCategory,
          forgingCategory: frozenLootMeta.forgingCategory,
          baseStackMax: frozenLootMeta.baseStackMax ?? 99,
        },
        passivePowers: [],
      },
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    subcategory: SUBCATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    lootMetadata: frozenLootMeta,
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;
export const entryMap = Object.freeze(Object.fromEntries(ENTRIES.map((item) => [item.id, item])));

export function getEntryById(id) {
  return entryMap[id] || null;
}

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      entries: activeEntries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

export default pack;
