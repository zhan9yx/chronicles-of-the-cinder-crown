/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/journeyAndUrbanClues.js
 * 18 Fine Micro-Voxel (0.022m - 0.032m) Living-World Story Props & Multi-Branch Clues:
 * - Group 1 (9): Journey Home Letters, Merchant Banners & Missing-Caravan Mysteries (`fam_c11_journey_letters`)
 * - Group 2 (9): Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents (`fam_c11_urban_cases`)
 *
 * Strict copy & IP hygiene:
 * - Zero smooth primitive words (`Key Shackle` instead of forbidden smooth word, zero `Mithril`).
 * - Every `labelZh` strictly < 12 chars; every `name` 2-6 pure CJK; every `lore` 25-60 chars.
 */

import {
  MAT_EMISSIVE,
  stampClueBaseMat,
  stampParchmentAndWaxSeal,
  stampToothedKey,
  stampBoundWoodenBox,
  createLivingStoryClueDescriptor,
} from './storyPropVoxelEngine.js';

/* ============================================================================
 * Group 1: 9 Journey Home Letters, Merchant Banners & Missing Mysteries
 * ========================================================================== */

function sculptUnbrokenWaxHomeLetter(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 13, pal, 101);
  // Bundled oilcloth mail pouch + folded cream envelope sealed with unbroken crimson wax crest
  vol.box(3, 1, 4, 8, 2, 11, pal.pineLight);
  stampParchmentAndWaxSeal(vol, 7, 1, 4, 15, 11, pal);
  vol.box(10, 3, 7, 12, 3, 8, pal.waxCrimson);
  vol.set(11, 3, 7, pal.brassBright);
  vol.set(5, 3, 6, pal.herbEmerald);
}

function sculptMudTornGreysailBanner(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 13, pal, 102);
  // Splintered oak lance shaft lying diagonally + torn slate-blue Greysail pennant caked in mud
  vol.box(3, 1, 4, 18, 2, 5, pal.oakMid);
  vol.set(18, 2, 5, pal.brassBright);
  vol.box(5, 1, 6, 16, 2, 11, (vx, _y, vz) => {
    if (vx >= 13 && vz >= 9) return 0; // jagged tear
    if ((vx + vz) % 4 === 0) return pal.mudStain;
    if (vz === 8) return pal.petalGold;
    return pal.clothSlate;
  });
  vol.set(9, 2, 8, pal.waxCrimson);
}

function sculptEngravedBrokenWatch(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 103);
  // Stepped octagonal antique silver pocket-watch case + cracked dial + exposed brass gears & chain
  vol.box(5, 1, 5, 11, 2, 11, pal.silverAntique);
  vol.box(6, 3, 6, 10, 3, 10, pal.chalkIvory);
  vol.box(8, 3, 6, 8, 3, 9, pal.inkCharcoal); // frozen watch hands
  vol.set(9, 3, 8, pal.brassBright);
  vol.box(5, 3, 4, 11, 5, 5, pal.silverAntique); // hinged engraved lid flipped open
  vol.box(12, 1, 8, 14, 1, 11, pal.brassTarnished);
  vol.set(7, 4, 5, pal.rubyGem);
}

function sculptLockedEmptyBankCasket(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 13, pal, 104);
  stampBoundWoodenBox(vol, 4, 1, 4, 15, 6, 11, pal);
  // Velvet lining peek at pried corner + dangling broken lead bank tag
  vol.set(14, 5, 11, pal.waxCrimson);
  vol.box(15, 1, 8, 16, 2, 9, pal.silverAntique);
  vol.set(4, 7, 5, pal.mossPatina);
}

function sculptHalfShipwreckLogbook(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 105);
  // Salt-warped leather cover + half-charred waterlogged pages & brass compass divider
  vol.box(4, 1, 4, 14, 2, 12, pal.walnutDark);
  vol.box(5, 3, 5, 13, 4, 11, (vx, _y, vz) =>
    vx >= 11 ? pal.inkCharcoal : (((vx + vz) & 1) === 0 ? pal.parchmentCream : pal.glassSea)
  );
  vol.box(14, 1, 7, 15, 2, 11, pal.brassBright);
  vol.set(7, 5, 8, pal.waxCrimson);
}

function sculptBelledStrayPigeonCage(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 106);
  // Wicker-and-pine carrier cage + brass leg-bell, water cup & tied message scroll
  vol.box(4, 1, 4, 13, 2, 13, pal.oakMid);
  for (const [px, pz] of [[4, 4], [13, 4], [4, 13], [13, 13], [8, 4], [8, 13], [4, 8], [13, 8]]) {
    vol.box(px, 3, pz, px, 9, pz, pal.pineLight);
  }
  vol.box(4, 10, 4, 13, 10, 13, pal.oakMid);
  vol.box(8, 11, 8, 9, 12, 9, pal.brassBright); // carry handle & tiny bell
  vol.box(6, 3, 6, 8, 3, 8, pal.glassSea);
  vol.box(9, 3, 9, 11, 4, 10, pal.parchmentCream);
  vol.set(10, 4, 10, pal.ribbonScarlet);
}

function sculptPressedFlowerOldDiary(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 107);
  // Open cloth-bound diary revealing pressed golden-and-violet mountain flower & ribbon bookmark
  vol.box(3, 1, 4, 16, 2, 12, pal.herbEmerald);
  vol.box(4, 3, 5, 9, 3, 11, pal.parchmentCream);
  vol.box(10, 3, 5, 15, 3, 11, pal.vellumAged);
  vol.box(9, 2, 4, 10, 3, 13, pal.ribbonScarlet);
  vol.set(12, 4, 8, pal.petalGold);
  vol.set(13, 4, 9, pal.potionViolet);
  vol.set(12, 4, 7, pal.herbEmerald);
}

function sculptFadedBountyPosterBoard(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 13, pal, 108);
  // Weathered pine notice plank + iron dagger pinning a rain-faded portrait sketch & red stamp
  vol.box(4, 1, 5, 15, 2, 11, pal.pineLight);
  vol.box(6, 3, 6, 13, 3, 10, pal.vellumAged);
  vol.box(8, 3, 7, 11, 3, 8, pal.inkCharcoal);
  vol.set(12, 3, 9, pal.waxCrimson);
  // Iron dagger driven vertically into top-left corner of poster
  vol.box(6, 3, 6, 6, 6, 6, pal.silverAntique);
  vol.box(5, 6, 6, 7, 6, 6, pal.brassBright);
  vol.box(6, 7, 6, 6, 8, 6, pal.walnutDark);
}

function sculptUnclaimedWaystationTrunk(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 15, pal, 109);
  stampBoundWoodenBox(vol, 4, 1, 4, 17, 8, 12, pal);
  // Leather travel straps, customs chalk mark & dangling oiled baggage tally
  vol.box(6, 1, 3, 7, 9, 12, pal.pineLight);
  vol.box(14, 1, 3, 15, 9, 12, pal.pineLight);
  vol.box(9, 9, 6, 12, 9, 9, pal.chalkIvory);
  vol.set(10, 9, 7, pal.waxCrimson);
}

/* ============================================================================
 * Group 2: 9 Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents
 * ========================================================================== */

function sculptMuddyTrapdoorKeyLoop(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 201);
  // Square forged iron shackle clasp holding 3 mismatched brass & rusted-iron cellar keys + dried sewer mud
  vol.box(4, 1, 5, 8, 2, 9, pal.ironDark);
  vol.box(5, 1, 6, 7, 2, 8, pal.mudStain);
  stampToothedKey(vol, 8, 1, 5, 6, pal, pal.brassBright);
  stampToothedKey(vol, 8, 1, 8, 7, pal, pal.ironRusted);
  stampToothedKey(vol, 7, 2, 10, 5, pal, pal.silverAntique);
  vol.set(5, 2, 10, pal.mossPatina);
}

function sculptWaxdripCipherParchment(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 202);
  stampParchmentAndWaxSeal(vol, 4, 1, 4, 13, 12, pal);
  // Half-burnt tallow candle stub dripping crimson & ivory wax beside cipher wheel tile
  vol.box(14, 1, 5, 15, 5, 6, pal.chalkIvory);
  vol.set(14, 6, 5, pal.warmGlint, MAT_EMISSIVE);
  vol.box(13, 1, 6, 13, 3, 6, pal.waxCrimson);
  vol.box(5, 3, 9, 7, 3, 11, pal.brassBright);
}

function sculptForgedTaxCopperSeal(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 203);
  // Inkpad dish with vermilion paste + carved copper counterfeit tax stamp & test receipt slip
  vol.box(4, 1, 5, 8, 2, 9, pal.chalkIvory);
  vol.box(5, 2, 6, 7, 2, 8, pal.waxCrimson);
  vol.box(10, 1, 5, 13, 3, 8, pal.ironRusted); // copper seal base
  vol.box(11, 4, 6, 12, 7, 7, pal.walnutDark);
  vol.set(11, 8, 6, pal.brassBright);
  vol.box(5, 1, 10, 12, 1, 13, pal.parchmentCream);
  vol.set(9, 1, 11, pal.ribbonScarlet);
}

function sculptCellarHiddenLedger(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 204);
  // Hollowed false brick casing + oilskin-wrapped secret smuggling ledger & brass abacus token
  vol.box(4, 1, 4, 15, 3, 12, pal.ironRusted);
  vol.box(6, 2, 6, 13, 4, 10, pal.clothSlate);
  vol.box(7, 4, 6, 12, 5, 10, pal.parchmentCream);
  vol.set(10, 5, 8, pal.inkCharcoal);
  vol.set(11, 5, 9, pal.waxCrimson);
  vol.box(13, 1, 11, 15, 2, 13, pal.brassBright);
}

function sculptSnappedBoltLockpickSet(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 13, pal, 205);
  // Unrolled leather tool wrap + snapped iron door-bolt fragment + 3 fine steel picks
  vol.box(3, 1, 4, 14, 1, 11, pal.oakMid);
  for (const [pz, col] of [[5, pal.silverAntique], [7, pal.brassBright], [9, pal.ironDark]]) {
    vol.box(5, 2, pz, 12, 2, pz, col);
    vol.set(12, 2, pz + 1, col);
  }
  // Snapped heavy door-bolt bar with fresh metallic fracture glint
  vol.box(9, 1, 10, 15, 3, 11, pal.ironRusted);
  vol.set(15, 2, 11, pal.arcaneGlint, MAT_EMISSIVE);
}

function sculptApothecaryMisdosedVial(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 206);
  // Tipped sea-glass medicine flask + spilled glowing violet residue + torn herbal prescription label
  vol.box(5, 1, 5, 10, 5, 9, pal.glassSea);
  vol.box(6, 2, 6, 9, 3, 8, pal.potionViolet);
  vol.box(7, 6, 6, 8, 7, 8, pal.pineLight); // cork stopper
  vol.box(9, 1, 10, 12, 1, 12, pal.potionViolet);
  vol.set(10, 1, 11, pal.arcaneGlint, MAT_EMISSIVE);
  vol.box(4, 1, 10, 8, 1, 13, pal.parchmentCream);
  vol.set(6, 1, 11, pal.waxCrimson);
}

function sculptPawnshopRedeemTally(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 207);
  // Notched walnut pawn tally plaque + red cord + stamped brass broker coin
  vol.box(5, 1, 4, 10, 2, 12, pal.walnutDark);
  for (const nz of [6, 8, 10]) {
    vol.set(5, 2, nz, pal.chalkIvory);
    vol.set(9, 2, nz, pal.brassBright);
  }
  vol.box(7, 2, 3, 8, 2, 5, pal.ribbonScarlet);
  vol.box(11, 1, 7, 13, 2, 9, pal.brassBright);
  vol.set(12, 2, 8, pal.waxCrimson);
}

function sculptAlteredRedLandDeed(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 208);
  // Vermilion-bordered official estate deed showing scraped ink alteration & magnifying glass lens
  vol.box(4, 1, 4, 15, 1, 12, pal.ribbonScarlet);
  vol.box(5, 1, 5, 14, 2, 11, pal.parchmentCream);
  vol.box(7, 2, 7, 10, 2, 8, pal.inkCharcoal);
  vol.set(9, 2, 8, pal.chalkIvory); // scraped ink erasure spot
  vol.box(11, 2, 9, 13, 2, 10, pal.waxCrimson);
  // Brass-framed square reading lens resting over altered boundary clause
  vol.box(7, 3, 7, 10, 3, 10, pal.brassBright);
  vol.box(8, 3, 8, 9, 3, 9, pal.glassSea);
  vol.box(10, 3, 11, 11, 3, 13, pal.walnutDark);
}

function sculptNightwatchLostWhistle(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 209);
  // Dented brass patrol whistle + linked silver chain + cracked horn lantern pane in puddle mud
  vol.box(5, 1, 6, 10, 3, 8, pal.brassBright);
  vol.set(8, 3, 7, pal.inkCharcoal); // whistle sound slot
  vol.box(10, 1, 7, 13, 1, 10, pal.silverAntique);
  vol.box(5, 1, 10, 8, 2, 12, pal.glassSea);
  vol.set(6, 2, 11, pal.waxCrimson);
}

/* ============================================================================
 * Exported 18 Descriptors (Group 1 + Group 2)
 * ========================================================================== */

const JOURNEY_AND_URBAN_SPECS = [
  // --- Group 1: 9 Journey Home Letters, Merchant Banners & Missing Mysteries ---
  {
    id: 'c11_sty_unbroken_wax_home_letter',
    name: '未拆火漆信',
    nameEn: 'Unbroken Wax-Sealed Homeward Letter',
    lore: '油布邮袋里躺着火漆完好的厚重家书，收信地址指向晨辉钟楼街，寄信护卫却已在驿道失联半月。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 16,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'oilcloth_pouch_cream_letter_unbroken_crimson_wax',
    biomeTags: ['post_road', 'temperate_plains'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '信封背面沾着河湾特有的灰白芦苇泥点。',
    branches: [
      { approachTag: 'deliver_unopened', labelZh: '原封送达家属', summaryZh: '守信不拆封亲手交予钟楼街老母，获赠家传护身徽记与街坊敬重。' },
      { approachTag: 'inspect_route_clue', labelZh: '拆阅追查驿道', summaryZh: '借信中押运路线顺藤摸瓜救出受困护卫，但需向家属坦诚拆信之责。' },
      { approachTag: 'waystation_archive', labelZh: '呈交驿署协查', summaryZh: '交由皇家驿站官署备案并派骑兵搜救，换取标准路引酬金。' },
    ],
    tags: ['living_story', 'journey_clue', 'wax_letter', 'missing_escort'],
    sculptFn: sculptUnbrokenWaxHomeLetter,
  },
  {
    id: 'c11_sty_mud_torn_greysail_banner',
    name: '染泥残商旗',
    nameEn: 'Mud-Stained Torn Greysail Caravan Pennant',
    lore: '折断橡木旗杆缠着半幅撕裂的灰帆商队三角旗，泥渍之下隐约可见刀劈缺口与求援炭笔暗记。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.028,
    sx: 22, sy: 5, sz: 16,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'splintered_oak_shaft_muddy_torn_slate_pennant',
    biomeTags: ['coastal_road', 'mud_ravine'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '旗角炭笔暗号指向三里外废弃采石坑。',
    branches: [
      { approachTag: 'combat_rescue', labelZh: '强攻采石劫匪', summaryZh: '循暗号突袭采石坑击溃拦路劫匪，夺回整批香料货车。' },
      { approachTag: 'ransom_negotiation', labelZh: '出面斡旋赎货', summaryZh: '凭商旗信物与山贼头目谈判压价赎人，兵不血刃带回账房先生。' },
      { approachTag: 'harbor_guild_claim', labelZh: '送自由港报险', summaryZh: '携残旗回灰帆自由港商会核销海陆联保，启动公会悬赏追缴。' },
    ],
    tags: ['living_story', 'journey_clue', 'caravan_banner', 'greysail'],
    sculptFn: sculptMudTornGreysailBanner,
  },
  {
    id: 'c11_sty_engraved_broken_watch',
    name: '刻名断怀表',
    nameEn: 'Engraved Cracked Silver Pocket Watch',
    lore: '停在子夜的八角银怀表内盖刻着新婚赠言，表链被蛮力扯断，齿轮缝里卡着一粒罕见红石榴砂。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.022,
    sx: 18, sy: 7, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'octagonal_silver_pocket_watch_frozen_hands_garnet_grit',
    biomeTags: ['highland_pass', 'town_street'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '红石榴砂仅产自西境机巧钟表巷磨石坊。',
    branches: [
      { approachTag: 'craft_horology_fix', labelZh: '修复怀表归还', summaryZh: '换上精密发条修妥怀表再送还表主遗孀，解锁钟表匠师秘传图纸。' },
      { approachTag: 'trace_garnet_grit', labelZh: '追查红砂来源', summaryZh: '按红砂查出销赃磨石铺老板，迫使其供出夜袭真凶藏身处。' },
      { approachTag: 'pawn_for_clue', labelZh: '挂牌悬赏寻主', summaryZh: '在公会酒馆张贴认领告示引出知情旅伴，拼合当夜失踪真相。' },
    ],
    tags: ['living_story', 'journey_clue', 'silver_watch', 'horology'],
    sculptFn: sculptEngravedBrokenWatch,
  },
  {
    id: 'c11_sty_locked_empty_bank_casket',
    name: '上锁空钱匣',
    nameEn: 'Pried Empty Escrow Strongbox',
    lore: '包铁胡桃木钱庄押运匣锁舌未损却从底板暗钉处被抽空银票，仅剩半截铅封与一缕松脂烟味。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.026,
    sx: 20, sy: 9, sz: 16,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'iron_bound_walnut_strongbox_false_bottom_lead_tag',
    biomeTags: ['post_road', 'forest_camp'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '底板暗钉手法熟练，显系钱庄内部木匠所为。',
    branches: [
      { approachTag: 'audit_insider', labelZh: '暗查制匣木匠', summaryZh: '比对木榫刨痕锁定监守自盗的钱庄押运头领，人赃并获。' },
      { approachTag: 'blackmail_broker', labelZh: '私下约谈分赃', summaryZh: '设局引出内鬼迫其吐出半数银票私了，但埋下日后报复隐患。' },
      { approachTag: 'escrow_clerk_report', labelZh: '交汇兑署公断', summaryZh: '原样移交自由港汇兑主事查验铅封，获颁诚信查账嘉奖令。' },
    ],
    tags: ['living_story', 'journey_clue', 'bank_strongbox', 'insider_theft'],
    sculptFn: sculptLockedEmptyBankCasket,
  },
  {
    id: 'c11_sty_half_shipwreck_logbook',
    name: '半本遇险志',
    nameEn: 'Salt-Stained Half Shipwreck Logbook',
    lore: '海水泡胀的牛皮航海志后半册被撕去，残页记录着暴风雨夜偏航暗礁坐标与船长匆忙留下的遗嘱。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.025,
    sx: 20, sy: 7, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'waterlogged_leather_logbook_brass_dividers_burnt_edge',
    biomeTags: ['coastal_beach', 'harbor_quay'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '撕页切口齐整，似有人刻意隐瞒沉船载货清单。',
    branches: [
      { approachTag: 'chart_reef_salvage', labelZh: '按坐标探暗礁', summaryZh: '驾舟前往残页经纬打捞沉船货舱，寻获船长封存的航海罗盘。' },
      { approachTag: 'confront_first_mate', labelZh: '质问幸存大副', summaryZh: '携航海志当面拆穿谎报海难骗保的大副，令其吐露私吞货物下落。' },
      { approachTag: 'deliver_last_will', labelZh: '送遗嘱抚船眷', summaryZh: '将遗嘱与铜分规转交港湾船长家人，化解船东与遗属多年诉讼。' },
    ],
    tags: ['living_story', 'journey_clue', 'shipwreck_log', 'maritime_mystery'],
    sculptFn: sculptHalfShipwreckLogbook,
  },
  {
    id: 'c11_sty_belled_stray_pigeon_cage',
    name: '迷途信鸽笼',
    nameEn: 'Brass-Belled Stray Carrier Pigeon Cage',
    lore: '藤编信鸽笼落在林边树杈下，笼门半开不见白鸽，食槽底却藏着一卷未发出的边塞求援密报。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.026,
    sx: 18, sy: 14, sz: 18,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'pine_wicker_pigeon_cage_brass_bell_hidden_scroll',
    biomeTags: ['silver_birch_woodland', 'subarctic_pass'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '铜铃内侧刻着铁荆霜关第三斥候哨编号。',
    branches: [
      { approachTag: 'relay_beacon_signal', labelZh: '代燃烽火驰援', summaryZh: '立即赶往邻近哨塔点燃求援狼烟，及时解救被雪狼围困的斥候队。' },
      { approachTag: 'track_stray_pigeon', labelZh: '吹哨寻回信鸽', summaryZh: '循谷粒与铜铃声在林间找回受伤信鸽救治，获斥候队长赠予驯禽哨。' },
      { approachTag: 'deliver_to_command', labelZh: '直送霜关总署', summaryZh: '快马将密报原件呈交霜关边防总署，领取军情传递赏银。' },
    ],
    tags: ['living_story', 'journey_clue', 'pigeon_cage', 'frontier_dispatch'],
    sculptFn: sculptBelledStrayPigeonCage,
  },
  {
    id: 'c11_sty_pressed_flower_old_diary',
    name: '夹花旧日记',
    nameEn: 'Pressed-Blossom Linen Travel Diary',
    lore: '翠布封皮手账里夹着干枯的金莲与紫石楠标本，字里行间记述着年轻药师深入雪山寻药的心愿。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'open_green_linen_diary_pressed_gold_violet_blossoms',
    biomeTags: ['alpine_snowline', 'botanical_garden'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '末页草图画着白桦温室园某位导师的批注印记。',
    branches: [
      { approachTag: 'complete_herb_quest', labelZh: '代采雪莲圆愿', summaryZh: '按手账记载采齐高山雪莲连同日记送回温室导师，习得珍稀草药配方。' },
      { approachTag: 'rescue_stranded_herbalist', labelZh: '搜救受困药师', summaryZh: '循采药路线在温泉石洞寻获扭伤脚踝的年轻药师，结为长期药材挚友。' },
      { approachTag: 'donate_flora_archive', labelZh: '捐入草木图鉴', summaryZh: '将手账标本归档林盟草木书库，使药师之名载入王都博物志。' },
    ],
    tags: ['living_story', 'journey_clue', 'pressed_flower', 'herbalist_diary'],
    sculptFn: sculptPressedFlowerOldDiary,
  },
  {
    id: 'c11_sty_faded_bounty_poster_board',
    name: '褪色通缉令',
    nameEn: 'Dagger-Pinned Faded Bounty Notice',
    lore: '短匕将雨水晕开的旧通缉令钉在歪斜木牌上，画像眉眼被人添了几笔胡须，似与镇上铁匠颇为神似。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.026,
    sx: 20, sy: 10, sz: 16,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'pine_board_faded_vellum_poster_pinned_by_iron_dagger',
    biomeTags: ['crossroad_shrine', 'town_gate'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '通缉罪名原为十年前抗税护粮，赏期早已届满。',
    branches: [
      { approachTag: 'quiet_warning', labelZh: '私下提醒铁匠', summaryZh: '持旧令暗中告知老铁匠有人翻旧账，获其倾力锻造一件趁手兵刃。' },
      { approachTag: 'petition_amnesty', labelZh: '替其申办赦免', summaryZh: '赴王室政务署核销过期通缉档卷，彻底解开老铁匠半生心结。' },
      { approachTag: 'turn_in_bounty', labelZh: '按令举报领赏', summaryZh: '铁面无私向巡卫举报旧案，虽领到微薄陈年赏金却令铁匠铺歇业。' },
    ],
    tags: ['living_story', 'journey_clue', 'bounty_poster', 'old_amnesty'],
    sculptFn: sculptFadedBountyPosterBoard,
  },
  {
    id: 'c11_sty_unclaimed_waystation_trunk',
    name: '驿站无主箱',
    nameEn: 'Strapped Unclaimed Waystation Trunk',
    lore: '缠满双道皮带的樟木行旅箱在换乘驿搁置经年，粉笔关印犹在，晃动时箱内传出乐器琴弦轻响。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.028,
    sx: 22, sy: 11, sz: 18,
    rarityTier: 1,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_journey_letters',
    appearanceSignature: 'leather_strapped_camphor_trunk_chalk_customs_mark',
    biomeTags: ['post_road', 'town_square'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'journey_missing_mystery',
    witnessHintZh: '行李木牌烙着林泉剧场巡演乐师的徽记。',
    branches: [
      { approachTag: 'pay_storage_return', labelZh: '垫付存费送还', summaryZh: '替落魄乐师结清驿站保管费送回古琴，获邀在露天戏台共奏新曲。' },
      { approachTag: 'lockpick_inspect', labelZh: '撬锁查验夹层', summaryZh: '暗中开箱发现琴盒夹层藏有走私乐谱孤本，可自行研习或转售。' },
      { approachTag: 'public_auction_bid', labelZh: '参与驿站拍买', summaryZh: '按驿规公开竞拍无主行囊光明正大收入囊中，偶得精工备弦。' },
    ],
    tags: ['living_story', 'journey_clue', 'unclaimed_trunk', 'waystation'],
    sculptFn: sculptUnclaimedWaystationTrunk,
  },

  // --- Group 2: 9 Urban Cold Cases, Secret-Passage Keys & Subterranean Undercurrents ---
  {
    id: 'c11_sty_muddy_trapdoor_key_loop',
    name: '带泥暗门钥',
    nameEn: 'Mud-Caked Trapdoor Key Shackle',
    lore: '方形熟铁扣串着三把齿纹迥异的黄铜与旧铁钥匙，扣眼沾满护城河暗渠特有的青黑腥泥。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.023,
    sx: 20, sy: 5, sz: 18,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'square_iron_shackle_three_toothed_keys_canal_mud',
    biomeTags: ['town_alley', 'sewer_sluice'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '铜钥匙柄刻着河门水闸第三检修井字样。',
    branches: [
      { approachTag: 'stealth_sluice_explore', labelZh: '潜入水闸暗道', summaryZh: '趁夜打开检修井暗门潜入地下走私水道，截获匿藏赃物宝箱。' },
      { approachTag: 'set_watch_ambush', labelZh: '守株待兔擒贼', summaryZh: '将钥匙放回原处埋伏捉拿回头寻钥的暗渠惯偷，立下治安大功。' },
      { approachTag: 'hand_to_sluice_warden', labelZh: '交水闸官换锁', summaryZh: '提醒市政水闸守备立即更换暗门锁芯，杜绝城防渗漏隐患。' },
    ],
    tags: ['living_story', 'urban_case', 'trapdoor_keys', 'secret_passage'],
    sculptFn: sculptMuddyTrapdoorKeyLoop,
  },
  {
    id: 'c11_sty_waxdrip_cipher_parchment',
    name: '滴蜡密信卷',
    nameEn: 'Tallow-Dripped Cipher Parchment Scroll',
    lore: '半截残烛旁摊着滴满红白蜡泪的羊皮密卷，字句皆以粮市行话暗码写成，压着一枚黄铜译码方片。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.024,
    sx: 20, sy: 8, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'wax_dripped_parchment_tallow_candle_brass_cipher_tile',
    biomeTags: ['town_alley', 'tavern_backlane'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '暗码对应丰饶粮市下周恶意囤麦抬价的时辰。',
    branches: [
      { approachTag: 'decode_foil_hoarding', labelZh: '破译平抑粮价', summaryZh: '解开行话暗码提前联合农商开仓平价放粮，令囤积奸商血本无归。' },
      { approachTag: 'counter_invest_market', labelZh: '顺势抢先收购', summaryZh: '利用密信情报抢先吃进远郊麦货大赚差价，但引来商会侧目。' },
      { approachTag: 'expose_to_chancery', labelZh: '呈报政务官署', summaryZh: '将密卷连同铜译片呈交王室政务署查封涉案粮行，获颁义商勋表。' },
    ],
    tags: ['living_story', 'urban_case', 'cipher_scroll', 'grain_intrigue'],
    sculptFn: sculptWaxdripCipherParchment,
  },
  {
    id: 'c11_sty_forged_tax_copper_seal',
    name: '伪造铜税印',
    nameEn: 'Counterfeit Customs Copper Tax Stamp',
    lore: '木柄紫铜私刻税印旁摆着朱砂印泥匣与试盖税单，印文边角比真品官印多了一道细微刻痕。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 18, sy: 10, sz: 18,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'wooden_handle_copper_seal_vermilion_inkpad_test_slip',
    biomeTags: ['harbor_quay', 'market_arcade'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '试盖税单背面印着港湾某家旧书铺的水印。',
    branches: [
      { approachTag: 'trace_engraver', labelZh: '追查刻字匠人', summaryZh: '借刀工刻痕寻获被迫刻假印的老印匠，助其脱身并捣毁假票窝点。' },
      { approachTag: 'customs_sting', labelZh: '配合关署钓鱼', summaryZh: '携假印与港口登岸官署设局引诱逃税船东现身，获分罚没赏金。' },
      { approachTag: 'destroy_forged_die', labelZh: '熔毁假印止损', summaryZh: '将紫铜印模直接投炉熔毁并警告涉事书铺掌柜改过自新。' },
    ],
    tags: ['living_story', 'urban_case', 'forged_seal', 'harbor_customs'],
    sculptFn: sculptForgedTaxCopperSeal,
  },
  {
    id: 'c11_sty_cellar_hidden_ledger',
    name: '暗格旧账册',
    nameEn: 'Hollow-Brick Cellar Secret Ledger',
    lore: '掏空红砖暗格内裹着油布小账册，详列酒窖夜半私运免税烈酒的进出暗账与几位管事花名。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.025,
    sx: 20, sy: 7, sz: 18,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'hollow_terracotta_brick_oilskin_ledger_brass_token',
    biomeTags: ['tavern_backlane', 'cellar_vault'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '账册夹着一枚石穹麦酒厅后厨专用铜筹。',
    branches: [
      { approachTag: 'audit_with_innkeeper', labelZh: '交大掌柜整顿', summaryZh: '私下交予蒙在鼓里的酒馆东家清理内鬼，终身获享酒馆贵宾佳酿。' },
      { approachTag: 'leverage_smugglers', labelZh: '收编地下商路', summaryZh: '凭暗账拿捏私酒管事为你打探地下黑市稀有矿材消息。' },
      { approachTag: 'guild_tax_arbitration', labelZh: '交酿酒行会审', summaryZh: '移交山国酿酒行会公开补税罚处，提升行会声望与工坊配额。' },
    ],
    tags: ['living_story', 'urban_case', 'hidden_ledger', 'cellar_brick'],
    sculptFn: sculptCellarHiddenLedger,
  },
  {
    id: 'c11_sty_snapped_bolt_lockpick_set',
    name: '断栓撬锁钩',
    nameEn: 'Snapped Door-Bolt and Leather Pick Roll',
    lore: '摊开的软皮工具卷内插着三根精钢探针，旁落半截新鲜崩断的铁门栓，显然窃贼仓皇间失手弃物。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 5, sz: 16,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'leather_tool_wrap_three_steel_picks_snapped_iron_bolt',
    biomeTags: ['town_alley', 'artisan_row'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '精钢探针尾部打着机巧锁匠学徒的试作钢印。',
    branches: [
      { approachTag: 'confront_apprentice', labelZh: '寻学徒问隐情', summaryZh: '查出锁匠学徒实为偷回被恶霸强夺的师父遗稿，助其讨回公道。' },
      { approachTag: 'upgrade_shop_locks', labelZh: '改良街坊门锁', summaryZh: '研究断栓弱点为整条工匠街加固防撬铜锁，赢取商户联名谢礼。' },
      { approachTag: 'nightwatch_evidence', labelZh: '送巡夜亭立案', summaryZh: '将撬锁工具卷交予巡夜更夫比对惯犯档案，换取治安悬赏。' },
    ],
    tags: ['living_story', 'urban_case', 'lockpick_roll', 'snapped_bolt'],
    sculptFn: sculptSnappedBoltLockpickSet,
  },
  {
    id: 'c11_sty_apothecary_misdosed_vial',
    name: '误配残药瓶',
    nameEn: 'Spilled Violet-Residue Apothecary Vial',
    lore: '倾倒的青透药瓶流出微泛紫光的苦艾残液，破损药签上的剂量被人用墨迹悄悄改大了一倍。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.023,
    sx: 18, sy: 9, sz: 18,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'tipped_seaglass_vial_glowing_violet_spill_altered_label',
    biomeTags: ['botanical_garden', 'town_alley'],
    cultureTags: ['neutral_mistfen_apothecary_coven'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '改字墨水混有樟木香，与药铺账房所用一致。',
    branches: [
      { approachTag: 'alchemy_antidote_brew', labelZh: '化验配制解药', summaryZh: '当场分析残液成分抢先炼出清毒汤剂救治病患，名扬药师行会。' },
      { approachTag: 'clear_framed_healer', labelZh: '揪出改方黑手', summaryZh: '查明系同行收买账房栽赃老药师，当众洗刷冤屈保住百年药铺。' },
      { approachTag: 'seal_toxic_batch', labelZh: '封存同批药剂', summaryZh: '联合医官紧急召回同批次汤药销毁，避免城中再起误服风波。' },
    ],
    tags: ['living_story', 'urban_case', 'apothecary_vial', 'alchemy_clue'],
    sculptFn: sculptApothecaryMisdosedVial,
  },
  {
    id: 'c11_sty_pawnshop_redeem_tally',
    name: '当铺赎票牌',
    nameEn: 'Notched Walnut Pawnshop Redeem Tally',
    lore: '刻着三道契齿的胡桃木赎当牌系着红绳，离死当期限仅剩一日，所当之物竟是守城老卒的祖传佩剑。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.023,
    sx: 18, sy: 5, sz: 18,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'notched_walnut_tally_red_cord_brass_broker_coin',
    biomeTags: ['market_arcade', 'town_street'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '当铺掌柜正盘算明日一过便高价转卖佩剑。',
    branches: [
      { approachTag: 'redeem_before_expiry', labelZh: '赶期垫资赎剑', summaryZh: '赶在日落前替筹药救孙的老卒赎回佩剑，老卒倾囊传授守城剑诀。' },
      { approachTag: 'negotiate_grace_days', labelZh: '说服掌柜宽限', summaryZh: '凭行会声望说动当铺掌柜免息展期半月，促成邻里一段佳话。' },
      { approachTag: 'expose_usury_clause', labelZh: '查核违规高息', summaryZh: '抓出赎票暗藏的重利违规算法迫使当铺平价退还典当物。' },
    ],
    tags: ['living_story', 'urban_case', 'pawn_tally', 'heirloom_sword'],
    sculptFn: sculptPawnshopRedeemTally,
  },
  {
    id: 'c11_sty_altered_red_land_deed',
    name: '涂改红地契',
    nameEn: 'Scraped-Ink Vermilion Estate Deed',
    lore: '朱红边框官印地契上压着黄铜方框放大镜，界桩丈量数字有刀尖轻刮重描的痕迹，涉及巷尾水井归属。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.025,
    sx: 20, sy: 5, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'vermilion_bordered_deed_scraped_ink_brass_reading_lens',
    biomeTags: ['town_square', 'residential_alley'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '刮痕底下隐约透出公用汲水井原属全巷共有。',
    branches: [
      { approachTag: 'chancery_archive_match', labelZh: '调阅官署底档', summaryZh: '赴地契登记署核对存根揭穿豪绅侵占公井企图，令水井重归街坊。' },
      { approachTag: 'alchemy_ink_restore', labelZh: '显影还原旧字', summaryZh: '用草木显影液令原字复现，豪绅理亏之下出资为全巷重修石井栏。' },
      { approachTag: 'mediate_shared_easement', labelZh: '拟定共用水约', summaryZh: '召集两院住户重立共汲维护契约，平息旷日持久的邻里争端。' },
    ],
    tags: ['living_story', 'urban_case', 'land_deed', 'well_dispute'],
    sculptFn: sculptAlteredRedLandDeed,
  },
  {
    id: 'c11_sty_nightwatch_lost_whistle',
    name: '遗落巡夜哨',
    nameEn: 'Dented Brass Nightwatch Patrol Whistle',
    lore: '压瘪半边的黄铜巡夜哨拖着断银链落在暗巷水洼旁，一侧散落摔碎的牛角风灯片与陌生皮靴印。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.023,
    sx: 18, sy: 5, sz: 18,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_urban_cases',
    appearanceSignature: 'dented_brass_whistle_broken_silver_chain_lantern_shard',
    biomeTags: ['town_alley', 'nightwatch_post'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'urban_intrigue_undercurrent',
    witnessHintZh: '靴印步幅沉重且沾有铁匠铺煤渣，往北巷去了。',
    branches: [
      { approachTag: 'track_bootprints', labelZh: '循靴印追北巷', summaryZh: '连夜追踪煤渣足迹至废弃货仓，救出因撞破盗案被绑的老更夫。' },
      { approachTag: 'sound_whistle_rally', labelZh: '吹哨召集巡卫', summaryZh: '吹响急促铜哨引来附近巡逻队封锁街区，合围潜逃歹徒。' },
      { approachTag: 'inquire_coal_merchant', labelZh: '走访煤渣货栈', summaryZh: '白日暗访北巷煤栈查清外来搬运工底细，顺藤摸瓜智破团伙。' },
    ],
    tags: ['living_story', 'urban_case', 'patrol_whistle', 'nightwatch'],
    sculptFn: sculptNightwatchLostWhistle,
  },
];

export const JOURNEY_AND_URBAN_CLUE_ENTRIES = Object.freeze(
  JOURNEY_AND_URBAN_SPECS.map((spec) => createLivingStoryClueDescriptor(spec))
);
