/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/guildAndHeartfeltClues.js
 * 18 Fine Micro-Voxel (0.022m - 0.032m) Living-World Story Props & Multi-Branch Clues:
 * - Group 3 (9): Workshop Secret Formulas, Guild Bidding & Master Artisan Heritage (`fam_c11_guild_secrets`)
 * - Group 4 (9): Human Warmth, Betrothal Keepsakes & Split Ancient Maps (`fam_c11_heartfelt_bonds`)
 *
 * Strict copy & IP hygiene:
 * - Zero `Mithril` (strictly uses `Veinsilver` / `青纹银`), zero smooth primitive tokens
 *   (`Betrothal Band` instead of forbidden smooth word).
 * - Every `labelZh` strictly < 12 chars; every `name` 2-6 pure CJK; every `lore` 25-60 chars.
 */

import {
  MAT_EMISSIVE,
  stampClueBaseMat,
  stampParchmentAndWaxSeal,
  stampBoundWoodenBox,
  createLivingStoryClueDescriptor,
} from './storyPropVoxelEngine.js';

/* ============================================================================
 * Group 3: 9 Workshop Secret Formulas, Guild Bidding & Artisan Heritage
 * ========================================================================== */

function sculptTornDualDyeFormula(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 301);
  // Torn two-piece dye recipe parchment + emerald & violet fabric swatches + ceramic mordant dish
  vol.box(3, 1, 4, 9, 2, 11, pal.parchmentCream);
  vol.box(11, 1, 5, 15, 2, 12, pal.vellumAged);
  vol.box(5, 3, 6, 7, 3, 9, pal.herbEmerald);
  vol.box(12, 3, 7, 14, 3, 10, pal.potionViolet);
  vol.box(8, 1, 12, 10, 2, 13, pal.chalkIvory);
  vol.set(9, 2, 12, pal.petalGold);
}

function sculptVeinsilverQuenchNotes(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 302);
  // Singed blacksmith leather notebook + glowing cyan Veinsilver test ingot & copper tongs
  vol.box(4, 1, 4, 13, 2, 11, pal.walnutDark);
  vol.box(5, 3, 5, 12, 3, 10, pal.vellumAged);
  vol.box(11, 1, 10, 15, 3, 13, pal.veinsilverCyan);
  vol.set(13, 3, 11, pal.arcaneGlint, MAT_EMISSIVE);
  vol.box(4, 1, 12, 10, 1, 13, pal.ironDark);
  vol.set(7, 3, 7, pal.waxCrimson);
}

function sculptLuthierTuningWoodFork(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 13, pal, 303);
  // Velvet rest cushion + U-shaped resonance hardwood & brass tuning fork + coiled gut string
  vol.box(4, 1, 4, 15, 1, 11, pal.waxCrimson);
  vol.box(5, 2, 7, 8, 3, 8, pal.walnutDark);
  vol.box(8, 2, 5, 14, 3, 6, pal.brassBright);
  vol.box(8, 2, 9, 14, 3, 10, pal.brassBright);
  vol.box(8, 2, 6, 8, 3, 9, pal.brassBright);
  vol.box(5, 2, 10, 7, 2, 11, pal.parchmentCream);
}

function sculptLostAleYeastCrock(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 304);
  // Wax-sealed stoneware yeast jar wrapped in hemp cord + golden barley ears
  vol.box(5, 1, 5, 11, 7, 11, (vx, vy) => (vy >= 5 ? pal.oakMid : pal.ironRusted));
  vol.box(6, 8, 6, 10, 9, 10, pal.waxCrimson);
  vol.box(5, 4, 5, 11, 4, 11, pal.vellumAged); // braided hemp cord
  vol.box(12, 1, 6, 13, 2, 11, pal.petalGold);
  vol.set(8, 9, 8, pal.brassBright);
}

function sculptHorologistGearDraft(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 15, pal, 305);
  // Blue-tinted cyanotype drafting sheet + brass gear escapement prototype & silver caliper
  vol.box(3, 1, 3, 16, 1, 13, pal.glassSea);
  vol.box(5, 1, 5, 14, 1, 11, (vx, _y, vz) => (((vx + vz) % 3 === 0) ? pal.chalkIvory : pal.glassSea));
  vol.box(7, 2, 6, 11, 3, 10, pal.brassBright);
  vol.set(9, 3, 8, pal.silverAntique);
  vol.box(13, 2, 5, 15, 2, 11, pal.silverAntique);
  vol.set(4, 2, 4, pal.waxCrimson);
}

function sculptRoyalBakerySecretFolio(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 306);
  // Flour-dusted recipe folio + tiny honey-glaze pot + wooden pastry stamp
  stampParchmentAndWaxSeal(vol, 4, 1, 4, 13, 11, pal);
  vol.box(5, 2, 5, 7, 2, 7, pal.chalkIvory); // flour dusting
  vol.box(13, 1, 9, 15, 4, 12, pal.petalGold);
  vol.box(13, 4, 9, 15, 4, 12, pal.pineLight);
  vol.set(6, 3, 10, pal.herbEmerald);
}

function sculptOrchardGraftingSlate(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 307);
  // Cedar-framed dark slate tablet with chalk grafting diagrams + tied scion twig & pruning knife
  vol.box(4, 1, 4, 14, 2, 12, pal.pineLight);
  vol.box(5, 2, 5, 13, 2, 11, pal.inkCharcoal);
  vol.box(7, 2, 6, 11, 2, 6, pal.chalkIvory);
  vol.box(9, 2, 6, 9, 2, 10, pal.chalkIvory);
  // Living grafted scion shoot wrapped in red bast fiber
  vol.box(5, 1, 12, 12, 2, 13, pal.herbEmerald);
  vol.set(8, 2, 13, pal.ribbonScarlet);
  vol.box(14, 1, 6, 15, 2, 10, pal.silverAntique);
}

function sculptShipwrightKeelScale(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 13, pal, 308);
  // Graduated brass-inlaid teak shipwright scale rule + miniature carved hull rib model
  vol.box(3, 1, 4, 17, 2, 6, pal.walnutDark);
  for (let vx = 4; vx <= 16; vx += 2) {
    vol.set(vx, 2, 5, pal.brassBright);
  }
  // Miniature stepped ship keel & rib frame model beside scale
  vol.box(5, 1, 8, 15, 2, 9, pal.oakMid);
  for (const rx of [7, 10, 13]) {
    vol.box(rx, 2, 7, rx, 5, 10, pal.pineLight);
  }
  vol.set(15, 3, 8, pal.glassSea);
}

function sculptAlchemyHazardPlaque(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 309);
  // Scorched iron-framed enamel warning plaque + cracked emerald reagent shard & sulfur powder
  vol.box(4, 1, 4, 15, 2, 12, pal.ironDark);
  vol.box(5, 2, 5, 14, 3, 11, pal.petalGold);
  vol.box(8, 3, 6, 11, 3, 10, pal.waxCrimson);
  vol.set(9, 3, 8, pal.inkCharcoal);
  vol.box(12, 1, 12, 14, 2, 13, pal.herbEmerald);
  vol.set(13, 2, 13, pal.arcaneGlint, MAT_EMISSIVE);
}

/* ============================================================================
 * Group 4: 9 Human Warmth, Betrothal Keepsakes & Split Ancient Maps
 * ========================================================================== */

function sculptTwinFishSplitMap(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 15, pal, 401);
  // Two jagged matching halves of an ancient vellum map joined along an interlocking jade twin-fish tally
  vol.box(3, 1, 4, 9, 2, 12, pal.parchmentCream);
  vol.box(10, 1, 4, 16, 2, 12, pal.vellumAged);
  vol.box(8, 2, 7, 11, 3, 9, pal.jadeCeladon);
  vol.set(9, 3, 8, pal.rubyGem);
  vol.box(5, 2, 6, 7, 2, 10, pal.glassSea); // charted river course
  vol.set(14, 2, 9, pal.waxCrimson);
}

function sculptCarvedBoxBetrothalBand(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 402);
  // Open floral-carved walnut jewelry box lined in crimson velvet cradling a gold & ruby betrothal band
  vol.box(4, 1, 5, 11, 4, 11, pal.walnutDark);
  vol.box(5, 3, 6, 10, 4, 10, pal.waxCrimson);
  vol.box(4, 4, 4, 11, 8, 5, pal.oakMid); // open carved lid
  vol.set(7, 6, 5, pal.petalGold);
  // Stepped square gold betrothal band crowned with bright ruby gem
  vol.box(7, 5, 7, 9, 6, 9, pal.brassBright);
  vol.set(8, 7, 8, pal.rubyGem);
  vol.set(8, 7, 7, pal.warmGlint, MAT_EMISSIVE);
}

function sculptOrphanageCharityCoffer(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 403);
  stampBoundWoodenBox(vol, 4, 1, 5, 15, 7, 11, pal);
  // Coin slot on lid + scattered gold/silver coins & hand-painted sun heart plaque
  vol.box(8, 7, 8, 11, 7, 8, pal.inkCharcoal);
  vol.set(10, 8, 8, pal.brassBright); // coin half-dropped into slot
  vol.box(7, 3, 11, 12, 5, 11, pal.ribbonScarlet);
  vol.set(9, 4, 11, pal.petalGold);
  vol.set(15, 1, 12, pal.silverAntique);
}

function sculptVeteranIronMedalCase(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 404);
  // Faded slate uniform cloth + flat oak display case holding a scarred iron cross-star medal & crimson ribbon
  vol.box(4, 1, 4, 15, 2, 12, pal.oakMid);
  vol.box(5, 2, 5, 14, 2, 11, pal.clothSlate);
  vol.box(8, 3, 5, 11, 3, 7, pal.ribbonScarlet);
  vol.box(8, 3, 8, 11, 4, 10, pal.ironDark);
  vol.set(9, 4, 9, pal.brassBright);
  vol.set(10, 4, 9, pal.silverAntique);
}

function sculptChildCrayonTreasureMap(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 405);
  // Rough kraft paper drawn in bright wax colors + shiny glass marble, acorn & colorful pebble weights
  vol.box(4, 1, 4, 15, 1, 12, pal.parchmentCream);
  vol.box(6, 1, 6, 11, 1, 6, pal.herbEmerald);
  vol.box(11, 1, 6, 11, 1, 10, pal.glassSea);
  vol.set(12, 1, 10, pal.ribbonScarlet); // hand-drawn red X mark
  vol.box(5, 2, 5, 6, 3, 6, pal.glassSea); // prized glass marble weight
  vol.box(13, 2, 5, 14, 3, 6, pal.petalGold);
  vol.set(5, 2, 11, pal.potionViolet);
}

function sculptSistersSplitJadePendant(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 406);
  // Silk pouch + half-crescent celadon jade pendant with braided scarlet tassel & silver filigree clasp
  vol.box(4, 1, 4, 9, 2, 11, pal.potionViolet);
  vol.box(8, 2, 6, 12, 3, 10, pal.jadeCeladon);
  vol.set(8, 3, 8, pal.silverAntique);
  vol.box(10, 1, 11, 11, 2, 13, pal.ribbonScarlet);
  vol.set(10, 3, 8, pal.arcaneGlint, MAT_EMISSIVE);
}

function sculptNeighborTruceWineFlagon(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 17, 15, pal, 407);
  // Celadon glazed twin-cup truce wine flagon tied with red ribbon + two filled porcelain toast cups
  vol.box(6, 1, 6, 10, 8, 10, pal.jadeCeladon);
  vol.box(7, 9, 7, 9, 10, 9, pal.chalkIvory);
  vol.box(6, 5, 6, 10, 5, 10, pal.ribbonScarlet);
  for (const cx of [4, 12]) {
    vol.box(cx, 1, 8, cx + 1, 3, 9, pal.chalkIvory);
    vol.set(cx, 3, 8, pal.petalGold);
  }
}

function sculptOceanSafeVoyagePlaque(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 15, 15, pal, 408);
  // Salt-bleached driftwood talisman carved with wave crest, sea-glass bead & braided hemp lanyard
  vol.box(5, 1, 4, 11, 2, 12, pal.pineLight);
  vol.box(6, 3, 6, 10, 3, 10, pal.glassSea);
  vol.set(8, 3, 8, pal.chalkIvory);
  vol.set(8, 4, 8, pal.arcaneGlint, MAT_EMISSIVE);
  vol.box(7, 2, 3, 9, 2, 4, pal.ribbonScarlet);
}

function sculptCenturyShopHeirloomSign(vol, pal) {
  stampClueBaseMat(vol, 2, 2, 19, 13, pal, 409);
  // Lacquered dark-walnut gilded shop signboard split down the middle with brass mending brackets
  vol.box(3, 1, 4, 17, 3, 10, pal.walnutDark);
  vol.box(4, 3, 5, 16, 3, 9, (vx) => (vx === 10 ? pal.inkCharcoal : ((vx & 1) === 0 ? pal.brassBright : pal.walnutDark)));
  vol.box(3, 4, 4, 17, 4, 4, pal.petalGold);
  vol.box(9, 3, 10, 11, 3, 10, pal.silverAntique);
  vol.set(16, 4, 9, pal.ribbonScarlet);
}

/* ============================================================================
 * Exported 18 Descriptors (Group 3 + Group 4)
 * ========================================================================== */

const GUILD_AND_HEARTFELT_SPECS = [
  // --- Group 3: 9 Workshop Secret Formulas, Guild Bidding & Artisan Heritage ---
  {
    id: 'c11_sty_torn_dual_dye_formula',
    name: '双染残配方',
    nameEn: 'Torn Dual-Mordant Dye Formula Sheet',
    lore: '裂作两半的草木染谱旁附着翠绿与紫罗兰布样，媒染剂分量恰在撕口处缺失，牵动两家染坊宿怨。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'torn_two_half_recipe_emerald_violet_silk_swatches',
    biomeTags: ['artisan_row', 'silver_birch_woodland'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '两半纸张纤维吻合，原是师兄弟分家时所撕。',
    branches: [
      { approachTag: 'reunite_dye_houses', labelZh: '撮合两坊合璧', summaryZh: '劝说师兄弟拼合残谱共创双染新锦，永久解锁工坊高阶双色染缸。' },
      { approachTag: 'experiment_mordant', labelZh: '自行试配补全', summaryZh: '用明矾与矿盐反复试染推算出缺失配比，独立掌握双染秘技。' },
      { approachTag: 'guild_patent_deposit', labelZh: '交织造会公证', summaryZh: '将残谱交裁缝行会公证存档，平息恶性竞价并获行会礼服犒赏。' },
    ],
    tags: ['living_story', 'guild_secret', 'dual_dye', 'tailor_craft'],
    sculptFn: sculptTornDualDyeFormula,
  },
  {
    id: 'c11_sty_veinsilver_quench_notes',
    name: '青纹银手札',
    nameEn: 'Veinsilver Quench Field Notes',
    lore: '焦边皮面锻造手札压着一块泛青光的青纹银试锻锭，页边详载雪泉急冷避免脆裂的火候口诀。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 18,
    rarityTier: 4,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'singed_smith_notebook_glowing_veinsilver_test_ingot',
    biomeTags: ['basalt_highlands', 'artisan_row'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '扉页签着十年前隐退山野的老大匠师名讳。',
    branches: [
      { approachTag: 'forge_trial_blade', labelZh: '依诀试锻验证', summaryZh: '引高山融雪水在赤砧炉复现淬火技法，成功锻出韧性极佳的青纹银坯。' },
      { approachTag: 'return_to_apprentice', labelZh: '传予关门弟子', summaryZh: '寻访守着冷炉的匠师爱徒送上师父手札，助其在百炼兵甲院重振师门。' },
      { approachTag: 'assay_vault_donate', labelZh: '献入验矿宝库', summaryZh: '将手札献予铁脉青纹银验矿库共享全城匠师，获授名誉铸造顾问头衔。' },
    ],
    tags: ['living_story', 'guild_secret', 'veinsilver_quench', 'master_smithy'],
    sculptFn: sculptVeinsilverQuenchNotes,
  },
  {
    id: 'c11_sty_luthier_tuning_wood_fork',
    name: '校音老木叉',
    nameEn: 'Master Luthier Brass-Inlaid Tuning Fork',
    lore: '紫檀柄嵌黄铜双股校音叉卧在红绒垫上，轻叩即发出清越悠长的林泉基准音，叉柄刻有剧院席号。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.023,
    sx: 20, sy: 6, sz: 16,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'rosewood_brass_tuning_fork_on_crimson_velvet_pad',
    biomeTags: ['lyric_amphitheater', 'artisan_row'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '基准音频恰能与林泉石渠某块空心回音石共振。',
    branches: [
      { approachTag: 'unlock_acoustic_stone', labelZh: '叩石开启暗龛', summaryZh: '在清泉吟唱台敲响音叉震开回音石暗格，取出老琴师珍藏的古琴曲谱。' },
      { approachTag: 'gift_blind_luthier', labelZh: '赠予盲眼制琴师', summaryZh: '将音叉交予苦寻标准音的制琴坊传人，获赠一把音色澄澈的旅途鲁特琴。' },
      { approachTag: 'bard_contest_judge', labelZh: '借予剧场校音', summaryZh: '在自由港吟游剧场盛会献出基准音叉校律，赢取全场乐师喝彩与打赏。' },
    ],
    tags: ['living_story', 'guild_secret', 'tuning_fork', 'luthier'],
    sculptFn: sculptLuthierTuningWoodFork,
  },
  {
    id: 'c11_sty_lost_ale_yeast_crock',
    name: '失传酵母罐',
    nameEn: 'Wax-Capped Heritage Ale Yeast Crock',
    lore: '麻绳紧扎的粗陶小罐以厚红蜡封口，罐底沉睡着旧灾前山谷老酒坊培育的琥珀麦酒活酵母母株。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 18, sy: 11, sz: 18,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'hemp_wrapped_stoneware_crock_crimson_wax_barley_ear',
    biomeTags: ['tavern_terrace', 'basalt_highlands'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '两家大酒馆皆宣称自家才是老酒坊正统传人。',
    branches: [
      { approachTag: 'split_yeast_culture', labelZh: '扩培平分两家', summaryZh: '先以麦芽温水扩培活化母株再平分两馆，促成双方合办丰收麦酒节。' },
      { approachTag: 'brew_own_vintage', labelZh: '自酿传世麦酒', summaryZh: '在自家领地酒坊启用古法母株酿出醇厚金麦酒，成为商队争购名产。' },
      { approachTag: 'blind_taste_arbitrate', labelZh: '盲品定夺归属', summaryZh: '请城中老酒客盲品两馆试酿手艺，将母株判予真正守住古法的小酒馆。' },
    ],
    tags: ['living_story', 'guild_secret', 'yeast_crock', 'mountain_brewery'],
    sculptFn: sculptLostAleYeastCrock,
  },
  {
    id: 'c11_sty_horologist_gear_draft',
    name: '钟表手绘图',
    nameEn: 'Horologist Escapement Blueprint Sheet',
    lore: '靛蓝晒图纸上铺着精雕黄铜擒纵轮样品与银卡尺，图角注有潮汐报时塔防海雾锈蚀的独门油封法。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.026,
    sx: 22, sy: 6, sz: 18,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'blue_draft_sheet_brass_escapement_gear_silver_caliper',
    biomeTags: ['harbor_quay', 'clockwork_arcade'],
    cultureTags: ['neutral_clockwork_relic_expedition'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '自由港灯塔潮汐钟近来正因海雾频频慢点。',
    branches: [
      { approachTag: 'repair_tide_clock', labelZh: '检修港湾潮钟', summaryZh: '按图纸油封法登塔修妥自由港潮汐钟，获船长公会颁发领航通行证。' },
      { approachTag: 'bid_guild_contract', labelZh: '助工坊竞标胜', summaryZh: '将图纸交予寒门年轻钟表匠参与行会竞标，助其拿下市政钟楼修缮约。' },
      { approachTag: 'exchange_clockwork_core', labelZh: '与考察团换件', summaryZh: '向发条遗迹考察团交换精密弹簧组件，用于升级领地自动化水车。' },
    ],
    tags: ['living_story', 'guild_secret', 'gear_blueprint', 'tide_clock'],
    sculptFn: sculptHorologistGearDraft,
  },
  {
    id: 'c11_sty_royal_bakery_secret_folio',
    name: '御厨烘焙谱',
    nameEn: 'Flour-Dusted Royal Bakery Secret Folio',
    lore: '沾着细白面粉的羊皮食谱旁搁着小罐金黄椴树蜜与木雕面印，记载着圣冠节庆千层酥起酥水温。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'flour_dusted_recipe_folio_honey_pot_pastry_stamp',
    biomeTags: ['market_arcade', 'town_street'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '木面印底部刻着退休御厨外孙女的小铺名。',
    branches: [
      { approachTag: 'bake_festival_pastry', labelZh: '按谱试烤酥点', summaryZh: '在炉火酒馆亲手烤出金黄松脆的节庆千层酥，习得持久恢复饱食料理。' },
      { approachTag: 'restore_granddaughter_shop', labelZh: '送还小铺传人', summaryZh: '将秘谱与面印归还濒临关张的街角烘焙铺，令小店重现排队长龙。' },
      { approachTag: 'publish_folk_cookbook', labelZh: '刊印便民食单', summaryZh: '征得同意后简化配方刊印成市井食单，让寻常百姓也能尝到御厨风味。' },
    ],
    tags: ['living_story', 'guild_secret', 'bakery_folio', 'culinary_craft'],
    sculptFn: sculptRoyalBakerySecretFolio,
  },
  {
    id: 'c11_sty_orchard_grafting_slate',
    name: '果园嫁接板',
    nameEn: 'Chalk-Marked Orchard Grafting Slate',
    lore: '雪松框黑石板上以白垩画满耐寒苹果嫁接切口图，板侧绑着一截鲜活翠绿接穗与磨亮的银嫁接刀。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.024,
    sx: 20, sy: 5, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'cedar_framed_chalk_slate_fresh_scion_shoot_silver_knife',
    biomeTags: ['orchard_terrace', 'subarctic_pass'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '接穗必须在三日内嫁接至高山野海棠砧木方能成活。',
    branches: [
      { approachTag: 'graft_frost_orchard', labelZh: '赴北境抢时嫁接', summaryZh: '携接穗赶赴霜关向阳坡嫁接成功，为边塞培育出首片耐寒甜苹果林。' },
      { approachTag: 'conservatory_preserve', labelZh: '送温室园保种', summaryZh: '交白桦草木温室园妥善育苗扩繁，换取四季果树种苗礼包。' },
      { approachTag: 'homeland_plot_plant', labelZh: '移栽自家领地', summaryZh: '按石板刀法将耐寒果木嫁接于自家领地果园，秋收稳定产出稀有鲜果。' },
    ],
    tags: ['living_story', 'guild_secret', 'grafting_slate', 'orchard_craft'],
    sculptFn: sculptOrchardGraftingSlate,
  },
  {
    id: 'c11_sty_shipwright_keel_scale',
    name: '船匠比例尺',
    nameEn: 'Brass-Graduated Shipwright Keel Scale',
    lore: '镶满精密黄铜刻度的柚木比例尺旁立着半尺长的快船肋骨木模，标出了破浪浅吃水龙骨弧度。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.026,
    sx: 22, sy: 7, sz: 16,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'brass_inlaid_teak_scale_miniature_ship_rib_frame',
    biomeTags: ['harbor_quay', 'shipyard_drydock'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '木模龙骨暗刻着灰湾老船坞失传的逆风快船比例。',
    branches: [
      { approachTag: 'upgrade_player_skiff', labelZh: '改装远洋轻舟', summaryZh: '请船坞老匠按比例尺调校船底龙骨，显著提升近海航速与抗浪性能。' },
      { approachTag: 'settle_shipyard_dispute', labelZh: '佐证老船匠功劳', summaryZh: '在造船公会听证会出示原尺木模，为被剽窃设计的老船匠夺回署名。' },
      { approachTag: 'freeport_blueprint_exhibit', labelZh: '陈列蓝图码头', summaryZh: '置于自由港领地蓝图码头供航海匠人观摩，获跨海渡船长期折扣。' },
    ],
    tags: ['living_story', 'guild_secret', 'keel_scale', 'shipwright'],
    sculptFn: sculptShipwrightKeelScale,
  },
  {
    id: 'c11_sty_alchemy_hazard_plaque',
    name: '炼金禁配牌',
    nameEn: 'Scorched Enamel Alchemy Hazard Plaque',
    lore: '熏黑铁框黄釉警示牌旁散着炸裂的翠绿试剂瓶碴，背面用炭笔急促记下了两种矿粉混炼爆燃的临界温度。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 5, sz: 18,
    rarityTier: 2,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_guild_secrets',
    appearanceSignature: 'scorched_yellow_enamel_warning_plaque_emerald_glass_shard',
    biomeTags: ['artisan_row', 'basalt_highlands'],
    cultureTags: ['neutral_mistfen_apothecary_coven'],
    clueTheme: 'artisan_guild_heritage',
    witnessHintZh: '炭笔数据反推即可制成安全可控的开山破岩火药。',
    branches: [
      { approachTag: 'post_guild_safety_rule', labelZh: '颁布工坊禁令', summaryZh: '将警示牌悬挂于各大炼金花房醒目处，杜绝学徒炸炉事故并获行会嘉奖。' },
      { approachTag: 'refine_mining_charge', labelZh: '改良开矿火药', summaryZh: '利用临界温度改良安全采石药包交予采石站，大幅提高矿石产出效率。' },
      { approachTag: 'aid_injured_alchemist', labelZh: '资助炸炉学徒', summaryZh: '寻访因实验受损负债的年轻炼金师代赔炉具，收获一位忠实药剂助手。' },
    ],
    tags: ['living_story', 'guild_secret', 'alchemy_plaque', 'workshop_safety'],
    sculptFn: sculptAlchemyHazardPlaque,
  },

  // --- Group 4: 9 Human Warmth, Betrothal Keepsakes & Split Ancient Maps ---
  {
    id: 'c11_sty_twin_fish_split_map',
    name: '双鱼拼合图',
    nameEn: 'Jade Twin-Fish Interlocking Split Map',
    lore: '两张锯齿吻合的古羊皮残图以青玉双鱼扣居中拼合，河道尽头标着先辈避乱时封存族谱的山谷石室。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.026,
    sx: 22, sy: 5, sz: 18,
    rarityTier: 4,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'split_vellum_map_halves_joined_by_celadon_twin_fish',
    biomeTags: ['river_valley', 'ancient_ruins'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '南北两支远亲各执半图多年，皆不知对方尚在人世。',
    branches: [
      { approachTag: 'reunite_two_clans', labelZh: '促成南北认亲', summaryZh: '邀南北两支后人同赴山谷开启石室重续族谱，获赠双鱼传世玉佩。' },
      { approachTag: 'solo_vault_expedition', labelZh: '先行探访石室', summaryZh: '独自按图索骥清理石室魔物取出古籍妥善保管，再择机归还族人。' },
      { approachTag: 'cartographer_verify', labelZh: '请舆图师校勘', summaryZh: '交行者舆图公会核对今昔改道水系，标出三处隐藏河谷采集秘境。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'split_map', 'jade_tally'],
    sculptFn: sculptTwinFishSplitMap,
  },
  {
    id: 'c11_sty_carved_box_betrothal_band',
    name: '木盒求婚戒',
    nameEn: 'Carved Walnut Box Betrothal Band',
    lore: '雕花胡桃木小盒红绒内衬托着一枚镶红宝金指环，盒盖内侧写着远航水手羞于启齿的求婚誓言。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.022,
    sx: 18, sy: 10, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'open_walnut_jewel_box_crimson_velvet_ruby_gold_band',
    biomeTags: ['harbor_quay', 'harbor_garden'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '水手登船前匆忙把木盒落在了海景花园石凳下。',
    branches: [
      { approachTag: 'catch_departing_ship', labelZh: '追船送回水手', summaryZh: '赶在商船起锚前奔至栈桥掷还木盒，助水手鼓起勇气当场向岸上恋人求婚。' },
      { approachTag: 'deliver_to_sweetheart', labelZh: '代送心上姑娘', summaryZh: '按盒内名字寻访织帆坊姑娘转交信物并说明原委，成就海港佳偶。' },
      { approachTag: 'safekeep_at_tavern', labelZh: '存临海酒馆待归', summaryZh: '交由声望素著的临海酒馆老板娘妥善封存，待船队返航完璧归赵。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'betrothal_band', 'harbor_romance'],
    sculptFn: sculptCarvedBoxBetrothalBand,
  },
  {
    id: 'c11_sty_orphanage_charity_coffer',
    name: '慈幼募捐箱',
    nameEn: 'Sun-Heart Orphanage Charity Coffer',
    lore: '绘着红心朝阳的橡木募捐箱投币口卡着一枚金币，箱底压着匿名老铁匠每月按时修补童鞋的便条。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.025,
    sx: 20, sy: 10, sz: 18,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'oak_charity_box_red_heart_plaque_slotted_gold_coin',
    biomeTags: ['town_square', 'residential_alley'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '募捐箱因雨天路滑被粗心义工遗落在钟楼台阶旁。',
    branches: [
      { approachTag: 'top_up_and_return', labelZh: '添金送回慈幼院', summaryZh: '悄悄添入数枚金币连箱送回院长手中，孩童们合唱歌谣相赠幸运布偶。' },
      { approachTag: 'organize_repair_day', labelZh: '号召工匠义修', summaryZh: '联动匿名老铁匠与木匠同赴慈幼院修缮漏雨屋檐，提升全镇民心。' },
      { approachTag: 'guard_festival_collection', labelZh: '护送集市募捐', summaryZh: '在早市替义工看护募捐摊位防范扒手，筹得过冬棉衣善款。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'charity_coffer', 'town_kindness'],
    sculptFn: sculptOrphanageCharityCoffer,
  },
  {
    id: 'c11_sty_veteran_iron_medal_case',
    name: '老兵铁勋章',
    nameEn: 'Scarred Frontier Iron Medal Display Case',
    lore: '褪色军呢衬底木盒内躺着一枚崩角黑铁十字星勋章，绶带虽已洗得发白，背面阵亡同袍刻名依旧清晰。',
    category: 'relic',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.024,
    sx: 20, sy: 6, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'oak_case_slate_wool_scarred_iron_medal_crimson_ribbon',
    biomeTags: ['subarctic_pass', 'frontier_tavern'],
    cultureTags: ['marches_ironthorn'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '勋章是老兵为给战友遗孤凑束脩不得已留在旅馆抵账的。',
    branches: [
      { approachTag: 'settle_tab_return_medal', labelZh: '结清酒账奉还', summaryZh: '替老兵付清暖炉旅馆欠账双手奉还铁勋章，获授北境防风战技心得。' },
      { approachTag: 'frostgate_honor_roll', labelZh: '申报霜关抚恤', summaryZh: '持勋章背刻名单赴霜关总署补办遗孤抚恤金，彻底解决生计之忧。' },
      { approachTag: 'memorial_plaque_engrave', labelZh: '铭刻猎兽碑廊', summaryZh: '协助老兵将同袍英名补刻于北境纪念碑侧廊，了却数十年夙愿。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'veteran_medal', 'frostgate_honor'],
    sculptFn: sculptVeteranIronMedalCase,
  },
  {
    id: 'c11_sty_child_crayon_treasure_map',
    name: '孩童藏宝图',
    nameEn: 'Marble-Weighted Child Wax-Drawn Map',
    lore: '歪歪扭扭的彩蜡画纸四角压着玻璃弹珠与金橡果，红叉标在老槐树第三块松动树根下，写着秘密宝藏。',
    category: 'prop',
    baseClass: 'QuestChainGraphBase',
    voxelSize: 0.024,
    sx: 20, sy: 5, sz: 18,
    rarityTier: 1,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'colorful_wax_drawn_paper_weighted_by_seaglass_marble',
    biomeTags: ['town_square', 'courtyard_lane'],
    cultureTags: ['kingdom_morningstar'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '老槐纳凉坪下棋的老爷爷正笑着看几个孩子到处找图。',
    branches: [
      { approachTag: 'add_sweet_treasure', labelZh: '悄悄添糖埋宝', summaryZh: '先去老槐树根铁盒里塞入麦芽糖与小木剑再归还地图，收获满巷欢笑。' },
      { approachTag: 'play_along_hunt', labelZh: '陪孩童寻宝去', summaryZh: '装作探险队长陪孩子们按图索骥挖出铁盒，意外发现盒底真有一枚古银币。' },
      { approachTag: 'return_to_kids', labelZh: '原物交还孩童', summaryZh: '把地图与玻璃弹珠还给急哭的小主人，获赠一枚亮晶晶的河滩奇石。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'child_treasure_map', 'locust_court'],
    sculptFn: sculptChildCrayonTreasureMap,
  },
  {
    id: 'c11_sty_sisters_split_jade_pendant',
    name: '姐妹半块玉',
    nameEn: 'Sisters Split Celadon Jade Pendant',
    lore: '紫绸小袋衬着温润青白半月玉佩，断口镶有银丝合页，红穗系结手法独属南湾渔家双生姐妹。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.022,
    sx: 18, sy: 5, sz: 18,
    rarityTier: 3,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'violet_silk_pouch_half_celadon_jade_silver_hinge_tassel',
    biomeTags: ['harbor_quay', 'market_arcade'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '自由港裁缝沙龙有位女匠人颈间正戴着另半块青玉。',
    branches: [
      { approachTag: 'reunite_twin_sisters', labelZh: '牵线姐妹重逢', summaryZh: '携玉佩引远嫁北城与留守港湾的双生姐妹相聚，获赠精工双绣披风扣。' },
      { approachTag: 'exchange_letters', labelZh: '代传平安家信', summaryZh: '尊重妹妹暂不惊动姐姐创业之心意，替两人建立定期书信往来。' },
      { approachTag: 'jeweler_silver_mend', labelZh: '请银匠修合页', summaryZh: '先请名匠加固松脱银丝合页再促成团圆，使合璧玉佩完美无瑕。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'split_jade', 'sister_reunion'],
    sculptFn: sculptSistersSplitJadePendant,
  },
  {
    id: 'c11_sty_neighbor_truce_wine_flagon',
    name: '和解敬酒壶',
    nameEn: 'Red-Ribboned Celadon Truce Wine Flagon',
    lore: '系着红绸的青瓷执壶旁摆着两只斟满桂花清酒的白瓷小盏，搁在两家院墙矮阶上却谁也没好意思先开口。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.024,
    sx: 20, sy: 12, sz: 18,
    rarityTier: 1,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'red_ribbon_celadon_wine_flagon_two_filled_porcelain_cups',
    biomeTags: ['residential_alley', 'courtyard_lane'],
    cultureTags: ['concord_emerald_bough'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '两家原本只因屋檐滴水溅湿花盆拌了两句嘴。',
    branches: [
      { approachTag: 'toast_moderator', labelZh: '借讨酒作和事佬', summaryZh: '主动上前讨一杯桂花酒引两家主人同时出门举杯一笑泯小怨。' },
      { approachTag: 'fix_eave_gutter', labelZh: '顺手修妥雨水槽', summaryZh: '帮两院墙头接好木桶导雨槽根除滴水争端，获两家轮流馈赠家常菜肴。' },
      { approachTag: 'add_roast_side_dish', labelZh: '添盘下酒菜助兴', summaryZh: '从早市买来热烤饼摆在酒壶旁，促成两家当晚围坐院中畅饮言欢。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'truce_wine', 'neighbor_peace'],
    sculptFn: sculptNeighborTruceWineFlagon,
  },
  {
    id: 'c11_sty_ocean_safe_voyage_plaque',
    name: '远洋祈福牌',
    nameEn: 'Driftwood Sea-Glass Safe-Voyage Talisman',
    lore: '海盐漂白的浮木牌镶着一枚透亮海蓝琉璃珠，刻满全家祈愿平安返航的小字，红绳因风浪磨损断裂。',
    category: 'relic',
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    voxelSize: 0.023,
    sx: 18, sy: 6, sz: 18,
    rarityTier: 2,
    rewardCategory: 'title',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'bleached_driftwood_plaque_inlaid_seaglass_orb_red_cord',
    biomeTags: ['coastal_beach', 'harbor_quay'],
    cultureTags: ['kingdom_greyharbor_south'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '木牌背面刻着远洋商船海燕号水手长的名字。',
    branches: [
      { approachTag: 'rebraid_and_hang_shrine', labelZh: '重编红绳挂海龛', summaryZh: '换上结实麻红绳挂回海岸祈航贝壳龛，恰逢海燕号平安入港相谢。' },
      { approachTag: 'return_to_bosun_family', labelZh: '送还水手长家眷', summaryZh: '将拾获木牌送至港湾水手家中报平安，获赠深海珍珠与海钓秘点。' },
      { approachTag: 'bless_at_lighthouse', labelZh: '请灯塔守夜祝祷', summaryZh: '携木牌登自由港灯塔请老守塔人点亮引航灯，解锁顺风航行增益。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'voyage_plaque', 'sea_blessing'],
    sculptFn: sculptOceanSafeVoyagePlaque,
  },
  {
    id: 'c11_sty_century_shop_heirloom_sign',
    name: '老店传世匾',
    nameEn: 'Mended Gilded Walnut Century-Shop Signboard',
    lore: '黑胡桃木鎏金老字号牌匾居中曾有一道裂痕，现以银铜燕尾榫细心拼合，见证兄弟分家后重归于好。',
    category: 'prop',
    baseClass: 'InterconnectedSagaThreadNodeBase',
    voxelSize: 0.028,
    sx: 22, sy: 6, sz: 16,
    rarityTier: 3,
    rewardCategory: 'life_masterwork',
    familyId: 'fam_c11_heartfelt_bonds',
    appearanceSignature: 'lacquered_walnut_gilded_signboard_silver_dovetail_clamp',
    biomeTags: ['market_arcade', 'town_square'],
    cultureTags: ['commonwealth_copperanvil'],
    clueTheme: 'human_bonds_and_heirlooms',
    witnessHintZh: '牌匾尚缺最后一道桐油金漆便可择吉日重挂门楣。',
    branches: [
      { approachTag: 'gild_and_raise_sign', labelZh: '补刷金漆助挂匾', summaryZh: '调配金粉桐油补齐牌匾光泽并主持重张仪式，永享老字号八折优待。' },
      { approachTag: 'witness_partnership_deed', labelZh: '担任合股见证人', summaryZh: '受邀在商会公证兄弟二人新立合股章程，获赠老店限量纪念徽章。' },
      { approachTag: 'exhibit_provenance_story', labelZh: '收录传世故事集', summaryZh: '将燕尾榫合匾佳话载入自由港市井编年志，鼓舞四方商旅重信守义。' },
    ],
    tags: ['living_story', 'heartfelt_bond', 'heirloom_signboard', 'century_shop'],
    sculptFn: sculptCenturyShopHeirloomSign,
  },
];

export const GUILD_AND_HEARTFELT_CLUE_ENTRIES = Object.freeze(
  GUILD_AND_HEARTFELT_SPECS.map((spec) => createLivingStoryClueDescriptor(spec))
);
