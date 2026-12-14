/**
 * @file src/i18n/lexicon.js
 * Canonical overridable world lexicon (zh-CN / en-US) with legacy alias resolution.
 *
 * Design principles:
 * - Every polity, capital, region, race, material, boss, and key term lives here so
 *   future renames require editing ONE entry rather than sweeping 300+ files.
 * - Preserves D&D 5.1 SRD (CC-BY-4.0) & public folklore names (human, elf, dwarf,
 *   halfling, half-orc, tiefling, dragonborn, gnome, drow, duergar, etc.) while
 *   eliminating non-SRD Product Identity and third-party anime/game trademarked names.
 */

export const DEFAULT_LEXICON = Object.freeze({
  // Polities & Capitals
  'polity.kingdom_morningstar': Object.freeze({ 'zh-CN': '晨星王国', 'en-US': 'Kingdom of Morningstar' }),
  'polity.commonwealth_copperanvil': Object.freeze({ 'zh-CN': '铜砧山国', 'en-US': 'Copperanvil Commonwealth' }),
  'polity.concord_emerald_bough': Object.freeze({ 'zh-CN': '翡翠枝林盟', 'en-US': 'Emerald Bough Concord' }),
  'polity.marches_ironthorn': Object.freeze({ 'zh-CN': '铁棘边疆', 'en-US': 'Ironthorn Marches' }),
  'city.dawncrest': Object.freeze({ 'zh-CN': '晨辉城', 'en-US': 'Dawncrest' }),
  'city.whitebirch': Object.freeze({ 'zh-CN': '白桦城', 'en-US': 'Whitebirch' }),
  'city.ironvein': Object.freeze({ 'zh-CN': '铁脉城', 'en-US': 'Ironvein' }),
  'city.frostgate': Object.freeze({ 'zh-CN': '霜关城', 'en-US': 'Frostgate' }),
  'city.saltlamp': Object.freeze({ 'zh-CN': '盐灯城', 'en-US': 'Saltlamp' }),
  'city.clifferry': Object.freeze({ 'zh-CN': '悬渡城', 'en-US': 'Clifferry' }),

  // Regions & Major Structures
  'region.four_realms': Object.freeze({ 'zh-CN': '四国', 'en-US': 'The Four Realms' }),
  'region.longbay_coast': Object.freeze({ 'zh-CN': '长湾海岸', 'en-US': 'Longbay Coast' }),
  'region.underlands': Object.freeze({ 'zh-CN': '下界', 'en-US': 'The Underlands' }),
  'region.seven_river_vales': Object.freeze({ 'zh-CN': '七河谷', 'en-US': 'Seven River Vales' }),
  'region.southbay_ports': Object.freeze({ 'zh-CN': '南湾诸港', 'en-US': 'Southbay Ports' }),
  'region.ember_principalities': Object.freeze({ 'zh-CN': '火山下的诸国', 'en-US': 'The Ember Principalities' }),
  'landmark.deepwell': Object.freeze({ 'zh-CN': '深井', 'en-US': 'The Deepwell' }),
  'landmark.deepwell_hall': Object.freeze({ 'zh-CN': '深井公馆', 'en-US': 'Deepwell Hall' }),
  'landmark.mill_gorge': Object.freeze({ 'zh-CN': '水车峡谷', 'en-US': 'Mill Gorge' }),

  // Playable Races (CC-BY-4.0 SRD & folklore kept clean; WotC PI replaced cleanly; all overridable)
  'race.human': Object.freeze({ 'zh-CN': '人类', 'en-US': 'Human' }),
  'race.elf': Object.freeze({ 'zh-CN': '精灵', 'en-US': 'Elf' }),
  'race.drow': Object.freeze({ 'zh-CN': '卓尔', 'en-US': 'Drow' }),
  'race.dwarf': Object.freeze({ 'zh-CN': '矮人', 'en-US': 'Dwarf' }),
  'race.duergar': Object.freeze({ 'zh-CN': '灰矮人', 'en-US': 'Duergar' }),
  'race.halfling': Object.freeze({ 'zh-CN': '半身人', 'en-US': 'Halfling' }),
  'race.half_orc': Object.freeze({ 'zh-CN': '半兽人', 'en-US': 'Half-Orc' }),
  'race.half_elf': Object.freeze({ 'zh-CN': '半精灵', 'en-US': 'Half-Elf' }),
  'race.gnome': Object.freeze({ 'zh-CN': '侏儒', 'en-US': 'Gnome' }),
  'race.saltcave_gnome': Object.freeze({ 'zh-CN': '盐洞侏儒', 'en-US': 'Saltcave Gnome' }),
  'race.tiefling': Object.freeze({ 'zh-CN': '提夫林', 'en-US': 'Tiefling' }),
  'race.dragonborn': Object.freeze({ 'zh-CN': '龙裔', 'en-US': 'Dragonborn' }),
  'race.clifferry_folk': Object.freeze({ 'zh-CN': '崖渡人', 'en-US': 'Clifferry Folk' }),
  'race.lampborn': Object.freeze({ 'zh-CN': '灯裔', 'en-US': 'Lampborn' }),
  'race.ridgeborn': Object.freeze({ 'zh-CN': '山岭巨裔', 'en-US': 'Ridgeborn' }),
  'race.catfolk': Object.freeze({ 'zh-CN': '猫族', 'en-US': 'Catfolk' }),
  'race.woodland_giant': Object.freeze({ 'zh-CN': '林地巨人', 'en-US': 'Woodland Giant' }),

  // Classes (clean full names, no 4-char truncation)
  'class.fighter': Object.freeze({ 'zh-CN': '战士', 'en-US': 'Fighter' }),
  'class.wizard': Object.freeze({ 'zh-CN': '法师', 'en-US': 'Wizard' }),
  'class.rogue': Object.freeze({ 'zh-CN': '游荡者', 'en-US': 'Rogue' }),
  'class.cleric': Object.freeze({ 'zh-CN': '牧师', 'en-US': 'Cleric' }),
  'class.ranger': Object.freeze({ 'zh-CN': '游侠', 'en-US': 'Ranger' }),
  'class.paladin': Object.freeze({ 'zh-CN': '圣武士', 'en-US': 'Paladin' }),
  'class.barbarian': Object.freeze({ 'zh-CN': '野蛮人', 'en-US': 'Barbarian' }),
  'class.bard': Object.freeze({ 'zh-CN': '吟游诗人', 'en-US': 'Bard' }),
  'class.druid': Object.freeze({ 'zh-CN': '德鲁伊', 'en-US': 'Druid' }),
  'class.monk': Object.freeze({ 'zh-CN': '武僧', 'en-US': 'Monk' }),
  'class.sorcerer': Object.freeze({ 'zh-CN': '术士', 'en-US': 'Sorcerer' }),
  'class.warlock': Object.freeze({ 'zh-CN': '邪术师', 'en-US': 'Warlock' }),

  // Materials (avoiding Tolkien Mithril trademark in English & symbols)
  'material.veinsilver': Object.freeze({ 'zh-CN': '青纹银', 'en-US': 'Veinsilver' }),

  // Original Creatures, Bosses, Mounts & Independent Residents (replacing external IP clones)
  'creature.dreammoth': Object.freeze({ 'zh-CN': '寄梦蛾', 'en-US': 'Dreammoth' }),
  'creature.glassback': Object.freeze({ 'zh-CN': '镜壳兽', 'en-US': 'Glassback' }),
  'creature.capfolk': Object.freeze({ 'zh-CN': '菌乡民', 'en-US': 'Capfolk' }),
  'creature.mossback_bear': Object.freeze({ 'zh-CN': '苔背熊', 'en-US': 'Mossback Bear' }),
  'boss.bellback': Object.freeze({ 'zh-CN': '钟背猪', 'en-US': 'Bellback Boar' }),
  'boss.glassray': Object.freeze({ 'zh-CN': '玻璃鳐', 'en-US': 'Glassray' }),
  'boss.ridge_crab': Object.freeze({ 'zh-CN': '搬山蟹', 'en-US': 'Ridge Crab' }),
  'mount.reedhorn': Object.freeze({ 'zh-CN': '苇角鹿', 'en-US': 'Reedhorn Deer' }),
  'fauna.coinclam': Object.freeze({ 'zh-CN': '铜钱蚌', 'en-US': 'Coinclam' }),
  'npc.otto_renn': Object.freeze({ 'zh-CN': '奥托', 'en-US': 'Otto Renn' }),
  'npc.fran_maret': Object.freeze({ 'zh-CN': '芙兰', 'en-US': 'Fran Maret' }),
  'npc.ruda_pell': Object.freeze({ 'zh-CN': '露妲', 'en-US': 'Ruda Pell' }),
  'npc.penn_alder': Object.freeze({ 'zh-CN': '佩恩', 'en-US': 'Penn Alder' }),
  'npc.betta_elm': Object.freeze({ 'zh-CN': '贝妲', 'en-US': 'Betta of Elm Street' }),
  'npc.oren_hale': Object.freeze({ 'zh-CN': '奥伦', 'en-US': 'Oren Hale' }),
  'npc.kesso_vale': Object.freeze({ 'zh-CN': '凯索', 'en-US': 'Kesso Vale' }),
  'guild.south_quay': Object.freeze({ 'zh-CN': '南码头商会', 'en-US': 'South Quay Guild' }),
  'book.underland_pantry': Object.freeze({ 'zh-CN': '地下食材手册', 'en-US': 'Underland Pantry' }),
  'system.underland_cooking': Object.freeze({ 'zh-CN': '地下料理', 'en-US': 'Underland Cooking' }),
  'system.regional_affairs': Object.freeze({ 'zh-CN': '地方见闻', 'en-US': 'Regional Affairs' }),
  'system.deepwell_expeditions': Object.freeze({ 'zh-CN': '深井攻略', 'en-US': 'Deepwell Expeditions' }),
});

/**
 * Legacy persistent ID aliases -> canonical lexicon keys.
 * Guarantees old V1-V19 saves resolve seamlessly onto current display names.
 */
export const LEXICON_LEGACY_ALIASES = Object.freeze({
  sword_coast: 'region.four_realms',
  baldurs_gate: 'city.dawncrest',
  underdark: 'region.underlands',
  menzoberranzan: 'city.saltlamp',
  silverymoon: 'city.whitebirch',
  tunarath: 'city.clifferry',
  aincrad: 'landmark.deepwell',
  githyanki: 'race.clifferry_folk',
  mind_flayer: 'creature.dreammoth',
  beholder: 'creature.glassback',
  svirfneblin: 'race.saltcave_gnome',
  aasimar: 'race.lampborn',
  goliath: 'race.ridgeborn',
  tabaxi: 'race.catfolk',
  firbolg: 'race.woodland_giant',
  myconid: 'creature.capfolk',
  mithril: 'material.veinsilver',
  mithril_ore: 'material.veinsilver',
  chocobo: 'mount.reedhorn',
  mount_golden_chocobo_strider: 'mount.reedhorn',
  metal_king_slime: 'fauna.coinclam',
  ilfang: 'boss.bellback',
  gleam_eyes: 'boss.glassray',
  skull_reaper: 'boss.ridge_crab',
  laios: 'npc.otto_renn',
  senshi: 'npc.fran_maret',
  marcille: 'npc.ruda_pell',
  chilchuck: 'npc.penn_alder',
  nyanta: 'npc.betta_elm',
  van_richten: 'npc.oren_hale',
  dullahan_general: 'npc.kesso_vale',
});
