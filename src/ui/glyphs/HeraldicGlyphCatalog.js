/**
 * @file src/ui/glyphs/HeraldicGlyphCatalog.js
 * Track 1 Artisanal Heraldic & UI Semantic SVG Glyph Catalog (>= 96 unique glyphs; 122 total).
 *
 * Strict geometric & purity invariants (Audit 3.4.5 / WP-04-04):
 * - Standard UI glyphs: viewBox 24 ("0 0 24 24"), strokeWidth 1.5, 2px safe margin (drawn inside [3..21]).
 * - Class & Polity crests: viewBox 32 ("0 0 32 32"), strokeWidth 2, 3px safe margin (drawn inside [4..28]).
 * - Monochrome or duotone only: currentColor stroke/fill + optional single semantic opacity accent layer (0.22).
 * - Zero gradients, zero filters/blurs, zero embedded bitmaps, zero scripts/events, zero Unicode emoji,
 *   zero spaced middle-dots, and zero procedurally jittered duplicate silhouettes.
 */

export const HERALDIC_GLYPH_CATEGORIES = Object.freeze([
  'navigation',
  'ability',
  'class_crest',
  'polity_crest',
  'guild_rank',
  'combat',
  'condition',
  'weather_time',
  'inventory_tab',
  'crafting_station',
  'system_network',
  'input_prompt',
]);

export const HERALDIC_GLYPH_CATALOG = Object.freeze([
  /* ==========================================================================
   * 1. UI Navigation & Window Chrome (14 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'ui.map',
    semantic: 'Folded three-panel cartographer map',
    nameZh: '大陆折页舆图',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_map', 'map', 'hud_world_map_scroll', 'sys_overskill_scroll'],
    bodySvg:
      '<path d="M3.5 5.5L9 3.5L15 5.5L20.5 3.5V18.5L15 20.5L9 18.5L3.5 20.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M3.5 5.5L9 3.5L15 5.5L20.5 3.5V18.5L15 20.5L9 18.5L3.5 20.5Z"/>' +
      '<path d="M9 3.5V18.5M15 5.5V20.5"/>',
  },
  {
    id: 'ui.compass',
    semantic: 'Four-point directional mariner compass rose',
    nameZh: '四方罗盘方位针',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_compass', 'compass', 'tool_brass_compass', 'sys_world_compass', 'icon_expedition'],
    bodySvg:
      '<circle cx="12" cy="12" r="8.5"/>' +
      '<polygon points="12,5.5 14.2,12 12,18.5 9.8,12" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 5.5L14.2 12L12 18.5L9.8 12Z"/>' +
      '<path d="M5.5 12H7.5M16.5 12H18.5"/>',
  },
  {
    id: 'ui.journal',
    semantic: 'Bound chronicle codex tome with ribbon bookmark',
    nameZh: '编年史古籍法典',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_book', 'book', 'lore', 'journal', 'codex', 'hud_chronicle_codex', 'sys_chronicle_tome'],
    bodySvg:
      '<path d="M5.5 4H18.5V20H5.5A1.5 1.5 0 0 1 4 18.5V5.5A1.5 1.5 0 0 1 5.5 4Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 4H18.5V20H5.5A1.5 1.5 0 0 1 4 18.5V5.5A1.5 1.5 0 0 1 5.5 4Z"/>' +
      '<path d="M7.5 4V20M13 4V11L15 9.5L17 11V4"/>',
  },
  {
    id: 'ui.quest_scroll',
    semantic: 'Unrolled parchment decree scroll with wax seal',
    nameZh: '火漆悬赏契约卷轴',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_scroll', 'scroll', 'item_wax_sealed_scroll', 'sys_guild_scroll', 'icon_encounter_scroll', 'encounter'],
    bodySvg:
      '<path d="M6 4.5H17.5A2 2 0 0 1 19.5 6.5V8.5H17.5V17.5A2 2 0 0 1 15.5 19.5H5.5A2 2 0 0 1 3.5 17.5V15.5H6Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 4.5H17.5A2 2 0 0 1 19.5 6.5V8.5H17.5V17.5A2 2 0 0 1 15.5 19.5H5.5A2 2 0 0 1 3.5 17.5V15.5H15.5"/>' +
      '<path d="M6 4.5V15.5M9 8.5H14.5M9 12H13.5"/>',
  },
  {
    id: 'ui.inventory',
    semantic: 'Buckled adventurer leather knapsack',
    nameZh: '行囊背包',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_pack', 'pack', 'bag', 'inventory', 'hud_backpack_knapsack', 'item_dimensional_bag', 'icon_dimensional_storage_pouch'],
    bodySvg:
      '<path d="M9.5 7V5.8A2.5 2.5 0 0 1 14.5 5.8V7"/>' +
      '<rect x="4.5" y="7" width="15" height="12.8" rx="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="4.5" y="7" width="15" height="12.8" rx="2.4"/>' +
      '<path d="M4.5 11.8H19.5M9.5 10.4V14.2H14.5V10.4"/>',
  },
  {
    id: 'ui.save',
    semantic: 'Royal wax seal stamp and inscribed tablet',
    nameZh: '火漆铭刻存档印鉴',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_save', 'save', 'hud_save_wax_tablet', 'icon_wax_seal', 'icon_wax_seal_gold'],
    bodySvg:
      '<rect x="4.5" y="4" width="15" height="16" rx="2"/>' +
      '<circle cx="12" cy="13" r="3.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="13" r="3.8"/>' +
      '<path d="M8 7.5H16M10.8 13L11.8 14L13.5 12"/>',
  },
  {
    id: 'ui.settings',
    semantic: 'Eight-tooth precision brass clockwork cogwheel',
    nameZh: '枢机齿轮设置',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_gear', 'gear', 'settings', 'hud_gear_settings'],
    bodySvg:
      '<circle cx="12" cy="12" r="3.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="6.2"/>' +
      '<circle cx="12" cy="12" r="2.6"/>' +
      '<path d="M12 3.5V5.8M12 18.2V20.5M3.5 12H5.8M18.2 12H20.5M6 6L7.6 7.6M16.4 16.4L18 18M18 6L16.4 7.6M7.6 16.4L6 18"/>',
  },
  {
    id: 'ui.close',
    semantic: 'Heraldic saltire cross close emblem',
    nameZh: '关闭面板纹章',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_close', 'close', 'x', 'chrome_voxel_close'],
    bodySvg:
      '<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="4" y="4" width="16" height="16" rx="3"/>' +
      '<path d="M8.5 8.5L15.5 15.5M15.5 8.5L8.5 15.5"/>',
  },
  {
    id: 'ui.back',
    semantic: 'Leftward notched return spear-chevron',
    nameZh: '返回上一级',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_back', 'back', 'return'],
    bodySvg:
      '<path d="M10.5 5.5L4 12L10.5 18.5"/>' +
      '<path d="M4.5 12H20"/>' +
      '<path d="M16.5 8.5L20 12L16.5 15.5"/>',
  },
  {
    id: 'ui.chevron_down',
    semantic: 'Collapsible section double-bevel downward chevron',
    nameZh: '展开折叠箭头',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_chevron_down', 'chevron_down', 'chevron', 'chrome_voxel_chevron_down'],
    bodySvg:
      '<path d="M5.5 8.5L12 15L18.5 8.5"/>' +
      '<path d="M8.5 13.5L12 17L15.5 13.5"/>',
  },
  {
    id: 'ui.rotate_left',
    semantic: 'Counter-clockwise stage rotation arc arrow',
    nameZh: '向左旋转视角',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_rotate_l', 'rotate_l', 'cam_left', 'chrome_voxel_rotate_l'],
    bodySvg:
      '<path d="M8.5 5.5L4.5 8.5L8.5 11.5"/>' +
      '<path d="M5 8.5H13.5A5.5 5.5 0 1 1 8 17.5"/>',
  },
  {
    id: 'ui.rotate_right',
    semantic: 'Clockwise stage rotation arc arrow',
    nameZh: '向右旋转视角',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_rotate_r', 'rotate_r', 'cam_right', 'chrome_voxel_rotate_r'],
    bodySvg:
      '<path d="M15.5 5.5L19.5 8.5L15.5 11.5"/>' +
      '<path d="M19 8.5H10.5A5.5 5.5 0 1 0 16 17.5"/>',
  },
  {
    id: 'ui.recenter',
    semantic: 'Surveyor sighting reticle crosshair',
    nameZh: '视角归中准星',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_recenter', 'recenter', 'home', 'chrome_voxel_recenter', 'icon_target'],
    bodySvg:
      '<circle cx="12" cy="12" r="6.5"/>' +
      '<circle cx="12" cy="12" r="2" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 3.5V7M12 17V20.5M3.5 12H7M17 12H20.5"/>',
  },
  {
    id: 'ui.deduction',
    semantic: 'Interlocking celestial armillary astrolabe rings',
    nameZh: '星盘推演枢机',
    category: 'navigation',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_deduction', 'deduction', 'astrolabe', 'hud_astrolabe_deduction', 'icon_round_table', 'round_table'],
    bodySvg:
      '<circle cx="12" cy="11" r="7"/>' +
      '<path d="M5.5 11C7.5 8 16.5 8 18.5 11C16.5 14 7.5 14 5.5 11Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 11C7.5 8 16.5 8 18.5 11M8 5.2L16 16.8M9 20H15M12 18V20"/>',
  },

  /* ==========================================================================
   * 2. Six Core Ability Scores (6 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'ability.str',
    semantic: 'Plated iron war-gauntlet crest for Strength',
    nameZh: '力量属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_str', 'str', 'strength'],
    bodySvg:
      '<path d="M7 10.5V7.5A1.5 1.5 0 0 1 10 7.5V6.5A1.5 1.5 0 0 1 13 6.5V7.5A1.5 1.5 0 0 1 16 7.5V12.5L14.5 16H8.5L7 13Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M7 13V7.5A1.5 1.5 0 0 1 10 7.5V6.5A1.5 1.5 0 0 1 13 6.5V7.5A1.5 1.5 0 0 1 16 7.5V12.5L14.5 16H8.5Z"/>' +
      '<rect x="7.5" y="16" width="8" height="4" rx="1"/>',
  },
  {
    id: 'ability.dex',
    semantic: 'Fletched swiftness wind-arrow crest for Dexterity',
    nameZh: '敏捷属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_dex', 'dex', 'dexterity'],
    bodySvg:
      '<polygon points="19.5,4.5 13.5,6 18,10.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5 19L19.5 4.5M19.5 4.5L13.5 6M19.5 4.5L18 10.5"/>' +
      '<path d="M4.5 15.5L8.5 15.5L8.5 19.5M7 13L11 13L11 17"/>',
  },
  {
    id: 'ability.con',
    semantic: 'Oak-heart ironclad bastion shield for Constitution',
    nameZh: '体质属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_con', 'con', 'constitution'],
    bodySvg:
      '<path d="M12 3.8L19 6.5V12C19 16.2 15.8 19.2 12 20.5C8.2 19.2 5 16.2 5 12V6.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 3.8L19 6.5V12C19 16.2 15.8 19.2 12 20.5C8.2 19.2 5 16.2 5 12V6.5Z"/>' +
      '<path d="M12 8.5V15.5M9 11.8H15"/>',
  },
  {
    id: 'ability.int',
    semantic: 'Open arcane grimoire and astral spark for Intelligence',
    nameZh: '智力属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_int', 'int', 'intelligence'],
    bodySvg:
      '<path d="M3.8 8.5L12 10.5L20.2 8.5V18.5L12 20.2L3.8 18.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M3.8 8.5L12 10.5L20.2 8.5V18.5L12 20.2L3.8 18.5Z"/>' +
      '<path d="M12 10.5V20.2M12 3.8L13.2 6.3L15.8 7.2L13.2 8.1L12 10.5L10.8 8.1L8.2 7.2L10.8 6.3Z"/>',
  },
  {
    id: 'ability.wis',
    semantic: 'All-seeing inner lantern eye for Wisdom',
    nameZh: '感知属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_wis', 'wis', 'wisdom', 'icon_eye', 'hud_eye_perception', 'icon_true_eye_appraisal_orb', 'clue'],
    bodySvg:
      '<path d="M3.5 12C5.8 7.8 9 6 12 6C15 6 18.2 7.8 20.5 12C18.2 16.2 15 18 12 18C9 18 5.8 16.2 3.5 12Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M3.5 12C5.8 7.8 9 6 12 6C15 6 18.2 7.8 20.5 12C18.2 16.2 15 18 12 18C9 18 5.8 16.2 3.5 12Z"/>' +
      '<circle cx="12" cy="12" r="2.6"/>' +
      '<path d="M12 3.5V4.8M7.5 4.5L8.2 5.6M16.5 4.5L15.8 5.6"/>',
  },
  {
    id: 'ability.cha',
    semantic: 'Three-spire sovereign diadem crown for Charisma',
    nameZh: '魅力属性纹章',
    category: 'ability',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['attr_cha', 'cha', 'charisma', 'icon_crown', 'crown', 'hud_crown_sovereign', 'icon_crown_size', 'icon_sao_boss_crown', 'achievement', 'icon_leaderboard'],
    bodySvg:
      '<path d="M4.5 17.5L6 8.5L10 12L12 6L14 12L18 8.5L19.5 17.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4.5 17.5L6 8.5L10 12L12 6L14 12L18 8.5L19.5 17.5Z"/>' +
      '<path d="M4.5 20H19.5"/>',
  },

  /* ==========================================================================
   * 3. Character Class Heraldic Crests (13 crests, 32x32, strokeWidth 2)
   * ======================================================================== */
  {
    id: 'class.fighter',
    semantic: 'Heater war-shield crossed by knightly broadsword',
    nameZh: '战士职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_fighter', 'fighter'],
    bodySvg:
      '<path d="M16 5L25 8.5V16.5C25 21.8 21 25.5 16 27.5C11 25.5 7 21.8 7 16.5V8.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M16 5L25 8.5V16.5C25 21.8 21 25.5 16 27.5C11 25.5 7 21.8 7 16.5V8.5Z"/>' +
      '<path d="M16 7V25M11.5 12H20.5"/>',
  },
  {
    id: 'class.wizard',
    semantic: 'Crowned arcane orb cradled atop runic archmage staff',
    nameZh: '法师职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_wizard', 'wizard', 'wpn_archmage_staff'],
    bodySvg:
      '<circle cx="16" cy="11" r="4.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="16" cy="11" r="4.5"/>' +
      '<path d="M9.5 12C9.5 7 12.5 4.5 16 4.5C19.5 4.5 22.5 7 22.5 12L16 18.5Z"/>' +
      '<path d="M16 18.5V27.5M12 22.5H20"/>',
  },
  {
    id: 'class.ranger',
    semantic: 'Drawn recurve hunting bow with nocked twin arrows',
    nameZh: '游侠职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_ranger', 'ranger'],
    bodySvg:
      '<path d="M9 6C18 7.5 23 11.5 23 16C23 20.5 18 24.5 9 26" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M9 6C18 7.5 23 11.5 23 16C23 20.5 18 24.5 9 26"/>' +
      '<path d="M9 6V26M6 16H26M22.5 12.5L26 16L22.5 19.5"/>',
  },
  {
    id: 'class.cleric',
    semantic: 'Radiant sun-burst chalice cross and flanged censer',
    nameZh: '牧师职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_cleric', 'cleric', 'wpn_holy_censer_mace'],
    bodySvg:
      '<circle cx="16" cy="16" r="6" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="16" cy="16" r="6"/>' +
      '<path d="M16 4.5V27.5M4.5 16H27.5M8.5 8.5L23.5 23.5M23.5 8.5L8.5 23.5"/>',
  },
  {
    id: 'class.rogue',
    semantic: 'Crossed stiletto daggers framing a shadow lozenge',
    nameZh: '游荡者职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_rogue', 'rogue', 'twin_daggers', 'wpn_dagger_twin'],
    bodySvg:
      '<polygon points="16,5.5 22,16 16,26.5 10,16" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6.5 6.5L25.5 25.5M25.5 6.5L6.5 25.5"/>' +
      '<path d="M19.5 22.5L23.5 18.5M8.5 18.5L12.5 22.5M16 5.5L20 11.5L16 17.5L12 11.5Z"/>',
  },
  {
    id: 'class.warlock',
    semantic: 'Eldritch pact horns encircling an abyssal hex-eye',
    nameZh: '邪术师职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_warlock', 'warlock', 'wpn_grimoire_tome'],
    bodySvg:
      '<polygon points="16,6 25,22 7,22" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="16,6 25,22 7,22"/>' +
      '<polygon points="16,26 25,10 7,10"/>' +
      '<circle cx="16" cy="16" r="2.8"/>',
  },
  {
    id: 'class.paladin',
    semantic: 'Winged templar kite shield and vertical oath greatsword',
    nameZh: '圣武士职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_paladin', 'paladin'],
    bodySvg:
      '<path d="M10 9.5L16 7L22 9.5V17.5C22 21.5 19.3 24.5 16 26.5C12.7 24.5 10 21.5 10 17.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M10 9.5L16 7L22 9.5V17.5C22 21.5 19.3 24.5 16 26.5C12.7 24.5 10 21.5 10 17.5Z"/>' +
      '<path d="M16 4.5V27.5M5 11.5L10 13.5M27 11.5L22 13.5M12.5 9.5H19.5"/>',
  },
  {
    id: 'class.barbarian',
    semantic: 'Double-bitted crescent berserker greataxe',
    nameZh: '野蛮人职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_barbarian', 'barbarian', 'wpn_battleaxe'],
    bodySvg:
      '<path d="M16 9C11 6 6.5 7.5 5.5 13C6.5 18.5 11 20 16 17C21 20 25.5 18.5 26.5 13C25.5 7.5 21 6 16 9Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M16 9C11 6 6.5 7.5 5.5 13C6.5 18.5 11 20 16 17C21 20 25.5 18.5 26.5 13C25.5 7.5 21 6 16 9Z"/>' +
      '<path d="M16 5V27.5M13.5 27.5H18.5"/>',
  },
  {
    id: 'class.bard',
    semantic: 'Carved minstrel pear-body lute with rosette sound-hole',
    nameZh: '吟游诗人职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_bard', 'bard', 'wpn_lute_instrument'],
    bodySvg:
      '<path d="M14 14.5C9.5 15.5 7.5 19.2 8.5 23.2C9.5 26.5 12.8 27.5 16 26.8C19.2 27.5 22.5 26.5 23.5 23.2C24.5 19.2 22.5 15.5 18 14.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M14 14.5C9.5 15.5 7.5 19.2 8.5 23.2C9.5 26.5 12.8 27.5 16 26.8C19.2 27.5 22.5 26.5 23.5 23.2C24.5 19.2 22.5 15.5 18 14.5Z"/>' +
      '<path d="M14.5 5H17.5V14.5H14.5ZM12.5 7.5H19.5"/>' +
      '<circle cx="16" cy="20.5" r="2.2"/>',
  },
  {
    id: 'class.druid',
    semantic: 'Silver crescent moon embracing an antlered oak leaf',
    nameZh: '德鲁伊职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_druid', 'druid', 'wpn_druid_living_staff'],
    bodySvg:
      '<path d="M16 6.5C20 10.5 21 15.5 16 21C11 15.5 12 10.5 16 6.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M16 6.5C20 10.5 21 15.5 16 21C11 15.5 12 10.5 16 6.5Z"/>' +
      '<path d="M16 11V27M7.5 15C5.5 20.5 9.5 26.5 16 26.5C22.5 26.5 26.5 20.5 24.5 15"/>',
  },
  {
    id: 'class.monk',
    semantic: 'Serene open lotus palm encircled by inner-ki beads',
    nameZh: '武僧职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_monk', 'monk'],
    bodySvg:
      '<circle cx="16" cy="16" r="10.5"/>' +
      '<path d="M16 8.5C19 12 19.5 16.5 16 20.5C12.5 16.5 13 12 16 8.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M16 8.5C19 12 19.5 16.5 16 20.5C12.5 16.5 13 12 16 8.5Z"/>' +
      '<path d="M9.5 18.5C11 15 13 14.5 16 20.5C19 14.5 21 15 22.5 18.5"/>',
  },
  {
    id: 'class.sorcerer',
    semantic: 'Twin ascending dragon-flame spirals around a bloodline crystal',
    nameZh: '术士职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_sorcerer', 'sorcerer'],
    bodySvg:
      '<polygon points="16,9.5 20.5,16 16,22.5 11.5,16" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="16,9.5 20.5,16 16,22.5 11.5,16"/>' +
      '<path d="M16 4.5C9 7.5 6.5 14 9.5 21C11 24.5 13.5 26.5 16 27.5C18.5 26.5 21 24.5 22.5 21C25.5 14 23 7.5 16 4.5Z"/>',
  },
  {
    id: 'class.artificer',
    semantic: 'Precision brass calipers crossed over an alchemical gear ring',
    nameZh: '奇械师职业纹章',
    category: 'class_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['class_artificer', 'artificer'],
    bodySvg:
      '<circle cx="16" cy="17" r="7.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="16" cy="17" r="7.5"/>' +
      '<path d="M16 5.5L9.5 25.5M16 5.5L22.5 25.5M11 18H21"/>' +
      '<circle cx="16" cy="7" r="2"/>',
  },

  /* ==========================================================================
   * 4. Kingdom Polity & Grand Faction Crests (6 crests, 32x32, strokeWidth 2)
   * ======================================================================== */
  {
    id: 'polity.morningstar',
    semantic: 'Eight-rayed Morningstar sun-crown over royal escutcheon',
    nameZh: '晨星王国国徽',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['kingdom_morningstar', 'morningstar', 'icon_kingdom_banner', 'kingdom', 'race_human', 'race_aasimar'],
    bodySvg:
      '<path d="M7 9.5H25V17.5C25 22.5 21 25.8 16 27.5C11 25.8 7 22.5 7 17.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M7 9.5H25V17.5C25 22.5 21 25.8 16 27.5C11 25.8 7 22.5 7 17.5Z"/>' +
      '<path d="M9.5 9.5L11.5 5L16 8L20.5 5L22.5 9.5M16 12.5V22.5M11 17.5H21"/>',
  },
  {
    id: 'polity.copperanvil',
    semantic: 'Dwarven horned forge-anvil beneath crossed smithing hammers',
    nameZh: '铜砧矮人联邦国徽',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['kingdom_copperanvil', 'copperanvil', 'race_dwarf', 'race_gnome', 'race_goliath'],
    bodySvg:
      '<path d="M6 15.5H24.5L27 18H21L19.5 23.5H23V26.5H9V23.5H12.5L11 18H6Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 15.5H24.5L27 18H21L19.5 23.5H23V26.5H9V23.5H12.5L11 18H6Z"/>' +
      '<path d="M11 6.5L21 13M21 6.5L11 13M9 7.5L12 5.5M23 7.5L20 5.5"/>',
  },
  {
    id: 'polity.emerald_bough',
    semantic: 'Elven world-tree twin boughs cradling a starlight gem',
    nameZh: '翠枝精灵盟约国徽',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['kingdom_emerald_bough', 'emerald_bough', 'race_elf', 'race_half_elf', 'race_drow', 'race_halfling'],
    bodySvg:
      '<polygon points="16,5.5 19.5,11 16,16.5 12.5,11" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="16,5.5 19.5,11 16,16.5 12.5,11"/>' +
      '<path d="M16 16.5V27M16 23C10 22 6.5 17 7.5 10.5M16 23C22 22 25.5 17 24.5 10.5M10.5 15.5L7.5 14M21.5 15.5L24.5 14"/>',
  },
  {
    id: 'polity.ironthorn',
    semantic: 'Crenellated obsidian bastion flanked by iron thorn-pikes',
    nameZh: '铁棘边疆领国徽',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['kingdom_ironthorn', 'ironthorn', 'race_tiefling', 'race_dragonborn', 'race_half_orc', 'race_githyanki'],
    bodySvg:
      '<path d="M10.5 9H13.5V11.5H18.5V9H21.5V26.5H10.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M10.5 9H13.5V11.5H18.5V9H21.5V26.5H10.5Z"/>' +
      '<path d="M6.5 6V26.5M25.5 6V26.5M4.5 11L6.5 9L8.5 11M23.5 11L25.5 9L27.5 11M14.5 26.5V20.5H17.5V26.5"/>',
  },
  {
    id: 'polity.adventurer_guild',
    semantic: 'Adventurer Guild winged compass star and heraldic banner',
    nameZh: '冒险者公会徽记',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['icon_guild_crest', 'guild', 'guild_crest', 'hud_party_banner', 'sys_mercenary_banner', 'icon_mercenary', 'mercenary', 'faction'],
    bodySvg:
      '<path d="M8 5.5H24V22.5L16 27L8 22.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M8 5.5H24V22.5L16 27L8 22.5Z"/>' +
      '<path d="M16 8.5L18.2 13.8L23.5 16L18.2 18.2L16 23.5L13.8 18.2L8.5 16L13.8 13.8Z"/>',
  },
  {
    id: 'polity.free_harbor',
    semantic: 'Maritime trident rising through harbor wave-scroll',
    nameZh: '自由海港商会徽记',
    category: 'polity_crest',
    viewBox: 32,
    strokeWidth: 2,
    aliases: ['free_harbor', 'maritime_league', 'icon_lighthouse', 'ship_harbor_lighthouse'],
    bodySvg:
      '<path d="M6 23.5C9 21.5 12 21.5 16 23.5C20 25.5 23 25.5 26 23.5"/>' +
      '<path d="M16 5.5V26.5M10 8.5V13.5C10 16 12.5 17.5 16 17.5C19.5 17.5 22 16 22 13.5V8.5"/>' +
      '<polygon points="16,5.5 18.2,9 13.8,9" fill="currentColor" fill-opacity="0.22"/>',
  },

  /* ==========================================================================
   * 5. Adventurer Guild Rank Plaques F ~ SSS (9 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'rank.guild_f',
    semantic: 'Iron rookie guild tag engraved with single bar F',
    nameZh: 'F级冒险者铁牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_f', 'guild_rank_f', 'guild_plate_f', 'item_guild_plaque_f'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M10 9.5H14.5M10 9.5V16M10 12.8H13.5"/>',
  },
  {
    id: 'rank.guild_e',
    semantic: 'Copper guild plaque engraved with E rune',
    nameZh: 'E级冒险者铜牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_e', 'guild_rank_e', 'guild_plate_e', 'item_guild_plaque_e'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M14.5 9.5H9.8V16H14.5M9.8 12.8H13.5"/>',
  },
  {
    id: 'rank.guild_d',
    semantic: 'Bronze guild plaque engraved with D arch',
    nameZh: 'D级冒险者青铜牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_d', 'guild_rank_d', 'guild_plate_d', 'item_guild_plaque_d'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M9.8 9.5H12.5A3.2 3.2 0 0 1 12.5 16H9.8Z"/>',
  },
  {
    id: 'rank.guild_c',
    semantic: 'Tempered steel guild plaque with crescent C',
    nameZh: 'C级冒险者钢牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_c', 'guild_rank_c', 'guild_plate_c', 'item_guild_plaque_c'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M14.5 10.2A3.2 3.2 0 1 0 14.5 15.2"/>',
  },
  {
    id: 'rank.guild_b',
    semantic: 'Silvered guild plaque with twin-loop B',
    nameZh: 'B级冒险者银牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_b', 'guild_rank_b', 'guild_plate_b', 'item_guild_plaque_b'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M9.8 9.5H13A1.6 1.6 0 0 1 13 12.7H9.8M9.8 9.5V16H13.3A1.65 1.65 0 0 0 13.3 12.7"/>',
  },
  {
    id: 'rank.guild_a',
    semantic: 'Electrum guild plaque crowned with chevron A',
    nameZh: 'A级冒险者秘银牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_a', 'guild_rank_a', 'guild_plate_a', 'item_guild_plaque_a', 'icon_guild_metal_dogtag_set', 'guild_dogtag', 'icon_license_card'],
    bodySvg:
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 4.5H18L19.5 7V18.5L12 20.5L4.5 18.5V7Z"/>' +
      '<path d="M9.2 16L12 9.2L14.8 16M10.2 14H13.8"/>',
  },
  {
    id: 'rank.guild_s',
    semantic: 'Gilded S-rank shield plaque with upper star',
    nameZh: 'S级冒险者金徽牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_s', 'guild_rank_s', 'guild_plate_s', 'item_guild_plaque_s'],
    bodySvg:
      '<path d="M5.5 4.5H18.5L20 7.5V17.5L12 20.5L4 17.5V7.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 4.5H18.5L20 7.5V17.5L12 20.5L4 17.5V7.5Z"/>' +
      '<path d="M14.2 10C13.5 9.2 10.2 9.2 10.2 11C10.2 12.8 14.2 12.5 14.2 14.5C14.2 16.2 10.8 16.2 9.8 15.2M12 6.5V7.2"/>',
  },
  {
    id: 'rank.guild_ss',
    semantic: 'Winged mithril SS-rank crest plaque',
    nameZh: 'SS级冒险者双翼徽牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_ss', 'guild_rank_ss', 'guild_plate_ss', 'item_guild_plaque_ss'],
    bodySvg:
      '<path d="M6 5H18L19.5 8V17.5L12 20.5L4.5 17.5V8Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 5H18L19.5 8V17.5L12 20.5L4.5 17.5V8Z"/>' +
      '<path d="M3.5 9.5L4.5 10.5M20.5 9.5L19.5 10.5M10.5 10.2C9.2 10.2 9.2 12.2 10.5 12.6C11.8 13 11.8 15 10.2 15.2M14.5 10.2C13.2 10.2 13.2 12.2 14.5 12.6C15.8 13 15.8 15 14.2 15.2"/>',
  },
  {
    id: 'rank.guild_sss',
    semantic: 'Crowned adamantine SSS-rank sovereign guild medallion',
    nameZh: 'SSS级传说冠冕徽牌',
    category: 'guild_rank',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_guild_rank_sss', 'guild_rank_sss', 'guild_plate_sss', 'item_guild_plaque_sss'],
    bodySvg:
      '<path d="M6 6.5H18L20 9.5V17.5L12 20.5L4 17.5V9.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6 6.5H18L20 9.5V17.5L12 20.5L4 17.5V9.5Z"/>' +
      '<path d="M8.5 6.5L10 3.8L12 5.5L14 3.8L15.5 6.5M9 13H15M12 10V16"/>',
  },

  /* ==========================================================================
   * 6. Combat Actions & Tactical Resources (14 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'combat.move',
    semantic: 'Striding armored greave boot with motion wake',
    nameZh: '战术移动步履',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_boot', 'winged_jump', 'act_jump', 'jump', 'jump_maneuver', 'icon_jump'],
    bodySvg:
      '<path d="M8.5 4.5H13.5V12.5L19 15.5V18.5H6.5V15L8.5 12.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M8.5 4.5H13.5V12.5L19 15.5V18.5H6.5V15L8.5 12.5Z"/>' +
      '<path d="M3.5 10.5H6M3.5 14H5"/>',
  },
  {
    id: 'combat.main_attack',
    semantic: 'Diagonal striking knightly arming sword',
    nameZh: '主手近战斩击',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_sword', 'sword', 'melee_slash', 'basic_melee', 'melee_strike', 'flame_cleave', 'hud_attack_crossed_swords', 'combat'],
    bodySvg:
      '<polygon points="19.5,4.5 15.5,5.5 7.5,13.5 10.5,16.5 18.5,8.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M19.5 4.5L15.5 5.5L7.5 13.5L10.5 16.5L18.5 8.5Z"/>' +
      '<path d="M5.5 11.5L12.5 18.5M4.5 19.5L8.8 15.2"/>',
  },
  {
    id: 'combat.ranged_attack',
    semantic: 'Drawn warbow launching a bodkin arrow',
    nameZh: '远程弓弩射击',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_bow', 'bow', 'ranged_bow', 'basic_ranged', 'ranged_shot', 'wpn_longbow'],
    bodySvg:
      '<path d="M7 4.5C14 5.8 17.5 8.8 17.5 12C17.5 15.2 14 18.2 7 19.5"/>' +
      '<path d="M7 4.5V19.5M4.5 12H20M16.8 9L20 12L16.8 15"/>',
  },
  {
    id: 'combat.spell',
    semantic: 'Eight-point arcane weave star sigil',
    nameZh: '奥术施法动作',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['spell_magic_missile', 'magic_missile', 'hud_spell_arcane_burst', 'spell', 'icon_eldritch', 'eldritch_blast', 'item_hexagram_mana_core', 'icon_hexagram_summoning_array', 'summoning_hexagram', 'icon_runestone', 'runestone', 'rune'],
    bodySvg:
      '<polygon points="12,4 14.3,9.7 20,12 14.3,14.3 12,20 9.7,14.3 4,12 9.7,9.7" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,4 14.3,9.7 20,12 14.3,14.3 12,20 9.7,14.3 4,12 9.7,9.7"/>' +
      '<circle cx="12" cy="12" r="2"/>',
  },
  {
    id: 'combat.bonus_action',
    semantic: 'Twin ascending triangular quick-spark pips',
    nameZh: '附赠动作资源',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['bonus_action', 'cunning_action', 'act_dip', 'dip', 'icon_dip'],
    bodySvg:
      '<polygon points="9.5,5 14.5,13.5 4.5,13.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="9.5,5 14.5,13.5 4.5,13.5"/>' +
      '<polygon points="15.5,10.5 19.5,18.5 11.5,18.5"/>',
  },
  {
    id: 'combat.reaction',
    semantic: 'Counter-spark kite buckler with riposte bolt',
    nameZh: '反应拦截资源',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['reaction', 'shield_reaction', 'counterspell', 'shield_bash', 'icon_shield', 'shield', 'hud_defend_aegis_shield', 'icon_poise_shield', 'icon_silver_mirror_aegis_shield'],
    bodySvg:
      '<path d="M12 4L18.5 6.5V12C18.5 16 15.6 18.8 12 20C8.4 18.8 5.5 16 5.5 12V6.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4L18.5 6.5V12C18.5 16 15.6 18.8 12 20C8.4 18.8 5.5 16 5.5 12V6.5Z"/>' +
      '<path d="M13 7.8L10 12.2H13.8L11 16.5"/>',
  },
  {
    id: 'combat.dash',
    semantic: 'Triple forward gale-chevrons for Sprint/Dash',
    nameZh: '疾走冲刺动作',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['sprint_dash', 'act_dash', 'dash', 'dash_action', 'icon_dash', 'hud_boot_sprint_dash'],
    bodySvg:
      '<path d="M4.5 7L9.5 12L4.5 17"/>' +
      '<path d="M9.8 7L14.8 12L9.8 17"/>' +
      '<path d="M15 7L20 12L15 17"/>',
  },
  {
    id: 'combat.disengage',
    semantic: 'Curved backstep evasion arc away from blade point',
    nameZh: '撤离脱战动作',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['act_disengage', 'disengage', 'disengage_action', 'icon_disengage', 'icon_misty', 'misty_step', 'spell_misty_step'],
    bodySvg:
      '<path d="M8.5 10.5L4.5 14L8.5 17.5"/>' +
      '<path d="M5 14H13A5 5 0 0 0 13 6H10"/>' +
      '<path d="M16.5 14.5L19.8 18.8M19.8 14.5L16.5 18.8"/>',
  },
  {
    id: 'combat.shove',
    semantic: 'Forceful open gauntlet shockwave push',
    nameZh: '推撞击退动作',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gauntlet_shove', 'act_shove', 'shove', 'shove_maneuver', 'icon_shove', 'hud_gauntlet_shove', 'icon_poise_break'],
    bodySvg:
      '<rect x="4.5" y="8" width="7.5" height="8" rx="1.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="4.5" y="8" width="7.5" height="8" rx="1.8"/>' +
      '<path d="M12 12H19.5M16.5 9L19.5 12L16.5 15M15 6V7.2M15 16.8V18"/>',
  },
  {
    id: 'combat.hide',
    semantic: 'Shadowed ranger cowl hood and crescent veil',
    nameZh: '潜行隐匿动作',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['stealth_hood', 'act_hide', 'hide', 'hide_action', 'icon_hide', 'hud_stealth_cloak_shadow'],
    bodySvg:
      '<path d="M12 4.5C7.5 5 5 9 5 14.5L8.5 19H15.5L19 14.5C19 9 16.5 5 12 4.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4.5C7.5 5 5 9 5 14.5L8.5 19H15.5L19 14.5C19 9 16.5 5 12 4.5Z"/>' +
      '<path d="M9 13.5C10 11 14 11 15 13.5"/>',
  },
  {
    id: 'combat.short_rest',
    semantic: 'Crackling campfire flame over crossed hearth logs',
    nameZh: '短休篝火调息',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['campfire_rest', 'short_rest', 'rest', 'hud_campfire_rest', 'icon_safe_haven'],
    bodySvg:
      '<path d="M12 4.5C15.2 7.8 16 10.5 14.5 13C13.6 14.4 10.4 14.4 9.5 13C8 10.5 8.8 7.8 12 4.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4.5C15.2 7.8 16 10.5 14.5 13C13.6 14.4 10.4 14.4 9.5 13C8 10.5 8.8 7.8 12 4.5Z"/>' +
      '<path d="M5 16L19 19.5M19 16L5 19.5"/>',
  },
  {
    id: 'combat.long_rest',
    semantic: 'Pitched expedition ridge-tent beneath night star',
    nameZh: '长休扎营宿营',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['long_rest', 'icon_camp', 'camp', 'tool_camping_tent', 'sys_camp_tent'],
    bodySvg:
      '<polygon points="12,6.5 20,19 4,19" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 6.5L20 19H4Z"/>' +
      '<path d="M12 6.5V19M9.5 19L12 13.5L14.5 19M17.5 4.8V6.2M16.8 5.5H18.2"/>',
  },
  {
    id: 'combat.turn_hourglass',
    semantic: 'Framed brass sand-hourglass measuring turn initiative',
    nameZh: '回合行动沙漏',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_hourglass', 'hourglass', 'tool_hourglass_timer', 'sys_turn_hourglass', 'action_surge', 'act_action_surge', 'icon_hoshino_silver_pocketwatch'],
    bodySvg:
      '<path d="M7 4.5H17L12 12L17 19.5H7L12 12Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 4.5H18.5M5.5 19.5H18.5M7 4.5L12 12L17 4.5M7 19.5L12 12L17 19.5"/>',
  },
  {
    id: 'combat.healing_spell',
    semantic: 'Blooming three-petal sanctuary lotus and cross',
    nameZh: '圣光治愈祷言',
    category: 'combat',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_heal', 'spell_healing_lotus', 'hud_spell_healing_lotus', 'healing_word', 'cure_wounds', 'divine_smite', 'hud_spell_divine_smite'],
    bodySvg:
      '<path d="M12 8.5C14.5 11.5 14.5 15.5 12 18.5C9.5 15.5 9.5 11.5 12 8.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 8.5C14.5 11.5 14.5 15.5 12 18.5C9.5 15.5 9.5 11.5 12 8.5Z"/>' +
      '<path d="M12 18.5C7.5 18 5.2 15 5.5 11.5C8.2 12 10.2 14 12 18.5ZM12 18.5C16.5 18 18.8 15 18.5 11.5C15.8 12 13.8 14 12 18.5ZM12 4V7M10.5 5.5H13.5"/>',
  },

  /* ==========================================================================
   * 7. Status Conditions & Afflictions (12 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'status.poisoned',
    semantic: 'Venom droplet rising over bubbling toxin alembic',
    nameZh: '中毒状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['poisoned', 'poison_spray', 'acid_splash', 'icon_slime_emerald'],
    bodySvg:
      '<path d="M12 4.5C15.5 9.2 17.5 12 17.5 14.8A5.5 5.5 0 0 1 6.5 14.8C6.5 12 8.5 9.2 12 4.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4.5C15.5 9.2 17.5 12 17.5 14.8A5.5 5.5 0 0 1 6.5 14.8C6.5 12 8.5 9.2 12 4.5Z"/>' +
      '<circle cx="10.5" cy="14.5" r="1.2"/>' +
      '<circle cx="13.8" cy="16.2" r="0.9"/>',
  },
  {
    id: 'status.burning',
    semantic: 'Triple-tongue roaring cinder wildfire flame',
    nameZh: '灼烧状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['burning', 'icon_fireball', 'spell_fireball', 'fireball', 'hud_spell_fireball', 'icon_runestone_fire'],
    bodySvg:
      '<path d="M12 4C15 7.5 18.5 10.2 18.5 14.2A6.5 6.5 0 0 1 5.5 14.2C5.5 11.2 7.2 9 8.8 7.5L10.2 10.2C10.5 7.8 11 5.8 12 4Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4C15 7.5 18.5 10.2 18.5 14.2A6.5 6.5 0 0 1 5.5 14.2C5.5 11.2 7.2 9 8.8 7.5L10.2 10.2C10.5 7.8 11 5.8 12 4Z"/>' +
      '<path d="M12 13.2C13.5 14.8 13.8 16.5 12 18.2C10.2 16.5 10.5 14.8 12 13.2Z"/>',
  },
  {
    id: 'status.frozen',
    semantic: 'Six-axis faceted glacial frost crystal',
    nameZh: '冻结霜寒状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['frozen', 'icon_frost', 'spell_ice_cone', 'cone_of_cold', 'hud_spell_ice_crystal', 'sys_winter_frost'],
    bodySvg:
      '<polygon points="12,7.5 16,9.8 16,14.2 12,16.5 8,14.2 8,9.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 3.8V20.2M4.8 7.9L19.2 16.1M19.2 7.9L4.8 16.1"/>' +
      '<path d="M10 5.2L12 7.2L14 5.2M10 18.8L12 16.8L14 18.8"/>',
  },
  {
    id: 'status.shocked',
    semantic: 'Forked high-voltage thunderbolt slash',
    nameZh: '感电雷击状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['shocked', 'icon_lightning', 'spell_lightning', 'lightning_bolt', 'hud_spell_lightning'],
    bodySvg:
      '<polygon points="13.8,3.8 6.5,13 11.8,13 10.2,20.2 17.5,11 12.2,11" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="13.8,3.8 6.5,13 11.8,13 10.2,20.2 17.5,11 12.2,11"/>',
  },
  {
    id: 'status.bleeding',
    semantic: 'Diagonal laceration slash and twin crimson drops',
    nameZh: '流血撕裂状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['bleeding', 'lacerate'],
    bodySvg:
      '<path d="M5 5L18.5 11.5M6.5 9.5L16.5 14.5"/>' +
      '<path d="M9.5 14.5C11 16.5 11.2 17.8 9.5 19.5C7.8 17.8 8 16.5 9.5 14.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M9.5 14.5C11 16.5 11.2 17.8 9.5 19.5C7.8 17.8 8 16.5 9.5 14.5ZM15.5 15.8C16.6 17.2 16.8 18.2 15.5 19.5C14.2 18.2 14.4 17.2 15.5 15.8Z"/>',
  },
  {
    id: 'status.blessed',
    semantic: 'Haloed four-arm solar benediction cross',
    nameZh: '祝福圣佑状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['blessed', 'bless', 'guidance', 'icon_medal', 'medal', 'feat', 'arm_amulet_sun_medallion'],
    bodySvg:
      '<circle cx="12" cy="12" r="6.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="6.8"/>' +
      '<path d="M12 3.8V20.2M3.8 12H20.2"/>',
  },
  {
    id: 'status.cursed',
    semantic: 'Hollow cranium skull and hex brow mark',
    nameZh: '诅咒死灵状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['cursed', 'hex', 'bane', 'icon_skull', 'spell_necromancy', 'hud_spell_necromancy_skull'],
    bodySvg:
      '<path d="M12 4.5A6.5 6.5 0 0 1 18.5 11C18.5 13.5 17.2 15.2 15.5 16.2V19.5H8.5V16.2C6.8 15.2 5.5 13.5 5.5 11A6.5 6.5 0 0 1 12 4.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 4.5A6.5 6.5 0 0 1 18.5 11C18.5 13.5 17.2 15.2 15.5 16.2V19.5H8.5V16.2C6.8 15.2 5.5 13.5 5.5 11A6.5 6.5 0 0 1 12 4.5Z"/>' +
      '<path d="M9.5 11.2H10.2M13.8 11.2H14.5M11 16.5V19.5M13 16.5V19.5"/>',
  },
  {
    id: 'status.shielded',
    semantic: 'Hexagonal abjuration ward dome around inner core',
    nameZh: '护盾结界状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['shielded', 'spell_arcane_shield', 'arcane_ward', 'sanctuary'],
    bodySvg:
      '<polygon points="12,4 19,8 19,16 12,20 5,16 5,8" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,4 19,8 19,16 12,20 5,16 5,8"/>' +
      '<polygon points="12,8 15.5,10 15.5,14 12,16 8.5,14 8.5,10"/>',
  },
  {
    id: 'status.stunned',
    semantic: 'Tilted orbit ring with twin concussion stars',
    nameZh: '眩晕震慑状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['stunned', 'stunning_strike', 'sleep'],
    bodySvg:
      '<path d="M4 13.5C4 10.5 7.6 8.2 12 8.2C16.4 8.2 20 10.5 20 13.5C20 16.5 16.4 18.8 12 18.8C8.8 18.8 6 17.6 4.7 15.8"/>' +
      '<polygon points="8,5 9,7 11,7.5 9,8.2 8,10.2 7,8.2 5,7.5 7,7" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M8 5L9 7L11 7.5L9 8.2L8 10.2L7 8.2L5 7.5L7 7ZM16.5 4.5V7.5M15 6H18"/>',
  },
  {
    id: 'status.blinded',
    semantic: 'Closed eyelid struck by diagonal occlusion bar',
    nameZh: '目盲失明状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['blinded', 'blindness', 'darkness', 'icon_beeswax_earmuffs', 'silence'],
    bodySvg:
      '<path d="M4 12C6.5 8.2 9.2 7 12 7C14.8 7 17.5 8.2 20 12C17.5 15.8 14.8 17 12 17C9.2 17 6.5 15.8 4 12Z"/>' +
      '<path d="M5 19L19 5"/>',
  },
  {
    id: 'status.encumbered',
    semantic: 'Trapezoid iron kettlebell weight with shackle ring',
    nameZh: '超重迟缓状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['encumbered', 'slow', 'hold_person', 'spell_entangle', 'entangle', 'hud_spell_nature_vines'],
    bodySvg:
      '<circle cx="12" cy="6.5" r="2.2"/>' +
      '<polygon points="7.5,9.5 16.5,9.5 19,19.5 5,19.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="7.5,9.5 16.5,9.5 19,19.5 5,19.5"/>' +
      '<path d="M9.5 14.5H14.5"/>',
  },
  {
    id: 'status.concentrating',
    semantic: 'Focused mind-prism diamond within twin brackets',
    nameZh: '法术专注状态',
    category: 'condition',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['concentrating', 'concentration', 'hunters_mark', 'spell_hunters_mark'],
    bodySvg:
      '<polygon points="12,6.5 17.5,12 12,17.5 6.5,12" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,6.5 17.5,12 12,17.5 6.5,12"/>' +
      '<path d="M7 4.5H4.5V7M17 4.5H19.5V7M7 19.5H4.5V17M17 19.5H19.5V17"/>',
  },

  /* ==========================================================================
   * 8. Weather & Day/Night Phases (10 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'weather.clear_sun',
    semantic: 'Radiant solar disk with eight cardinal rays',
    nameZh: '晴朗烈日相位',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_weather', 'weather', 'time_weather', 'icon_sun', 'icon_weather_clear', 'icon_season_summer', 'hud_seasons_sun_wheel', 'sys_seasons_wheel', 'icon_sky_01_clear_radiant', 'sky_clear_radiant'],
    bodySvg:
      '<circle cx="12" cy="12" r="4.2" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="4.2"/>' +
      '<path d="M12 3.8V5.8M12 18.2V20.2M3.8 12H5.8M18.2 12H20.2M6.2 6.2L7.6 7.6M16.4 16.4L17.8 17.8M17.8 6.2L16.4 7.6M7.6 16.4L6.2 17.8"/>',
  },
  {
    id: 'weather.night_moon',
    semantic: 'Crescent night moon accompanied by twin stars',
    nameZh: '静谧星夜相位',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['night', 'moon', 'icon_sky_08_summer_fireflies', 'sky_summer_fireflies', 'icon_weather_fireflies', 'icon_sky_14_starfall_meteor_shower', 'sky_starfall_meteor_shower'],
    bodySvg:
      '<path d="M14.8 4.5A7.5 7.5 0 1 0 19.5 15.8A6.2 6.2 0 0 1 14.8 4.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M14.8 4.5A7.5 7.5 0 1 0 19.5 15.8A6.2 6.2 0 0 1 14.8 4.5Z"/>' +
      '<path d="M17.5 5.5V8.5M16 7H19"/>',
  },
  {
    id: 'weather.dawn_dusk',
    semantic: 'Rising half-sun cresting over horizon line',
    nameZh: '破晓黄昏相位',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['dawn', 'dusk', 'icon_season_spring', 'icon_weather_sakura', 'icon_sky_02_spring_sakura', 'sky_spring_sakura', 'icon_sky_03_sunshower_rainbow', 'sky_sunshower_rainbow'],
    bodySvg:
      '<path d="M7 15A5 5 0 0 1 17 15Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M7 15A5 5 0 0 1 17 15"/>' +
      '<path d="M3.8 15H20.2M6.5 18.5H17.5M12 5.5V8M6.5 8.5L8.2 10.2M17.5 8.5L15.8 10.2"/>',
  },
  {
    id: 'weather.rain',
    semantic: 'Billowing storm cloud shedding diagonal rain streaks',
    nameZh: '霖雨绵绵天气',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_weather_rain', 'rain', 'icon_sky_04_monsoon_downpour', 'sky_monsoon_downpour'],
    bodySvg:
      '<path d="M7.2 14.5H17.2A3.2 3.2 0 0 0 17.5 8.2A4.8 4.8 0 0 0 8.2 7.5A3.5 3.5 0 0 0 7.2 14.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M7.2 14.5H17.2A3.2 3.2 0 0 0 17.5 8.2A4.8 4.8 0 0 0 8.2 7.5A3.5 3.5 0 0 0 7.2 14.5Z"/>' +
      '<path d="M8.5 16.8L7.2 19.8M12.5 16.8L11.2 19.8M16.5 16.8L15.2 19.8"/>',
  },
  {
    id: 'weather.thunderstorm',
    semantic: 'Dark anvil cloud discharging a jagged lightning bolt',
    nameZh: '雷暴骤雨天气',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_weather_thunderstorm', 'thunderstorm', 'icon_sky_05_thunder_tempest', 'sky_thunder_tempest'],
    bodySvg:
      '<path d="M6.8 13.8H17.2A3 3 0 0 0 17.5 7.8A4.6 4.6 0 0 0 8.4 7.2A3.3 3.3 0 0 0 6.8 13.8Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M6.8 13.8H17.2A3 3 0 0 0 17.5 7.8A4.6 4.6 0 0 0 8.4 7.2A3.3 3.3 0 0 0 6.8 13.8Z"/>' +
      '<path d="M12.8 13.8L10.2 17.2H13.5L11.2 20.2"/>',
  },
  {
    id: 'weather.snow',
    semantic: 'Winter cloud releasing crystalline snow stars',
    nameZh: '飞雪暴雪天气',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_weather_snow', 'icon_weather_blizzard', 'icon_season_winter', 'winter', 'icon_sky_09_winter_snow_flurry', 'sky_winter_snow_flurry', 'icon_sky_10_alpine_blizzard', 'sky_alpine_blizzard'],
    bodySvg:
      '<path d="M7 13.8H17.2A3 3 0 0 0 17.5 7.8A4.6 4.6 0 0 0 8.4 7.2A3.3 3.3 0 0 0 7 13.8Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M7 13.8H17.2A3 3 0 0 0 17.5 7.8A4.6 4.6 0 0 0 8.4 7.2A3.3 3.3 0 0 0 7 13.8Z"/>' +
      '<path d="M8.5 16.5V19.5M7 18H10M15.5 16.5V19.5M14 18H17"/>',
  },
  {
    id: 'weather.fog',
    semantic: 'Three-tier drifting valley mist bands',
    nameZh: '幽谷浓雾天气',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['fog', 'icon_sky_07_spirit_valley_fog', 'sky_spirit_valley_fog', 'icon_sky_12_mana_aurora_spore', 'sky_mana_aurora_spore'],
    bodySvg:
      '<path d="M4.5 8.5H17.5M6.5 12H19.5M4.5 15.5H16.5M8.5 19H18.5"/>',
  },
  {
    id: 'weather.wind_gale',
    semantic: 'Curling autumn gale ribbons',
    nameZh: '疾风劲吹天气',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['wind', 'gale', 'icon_season_autumn', 'icon_weather_maple', 'icon_sky_06_autumn_maple_gale', 'sky_autumn_maple_gale'],
    bodySvg:
      '<path d="M4 9.5H15.5A2.2 2.2 0 1 0 13.5 7.2"/>' +
      '<path d="M4 13H18A2.2 2.2 0 1 1 16 15.5"/>' +
      '<path d="M4 16.5H11.5"/>',
  },
  {
    id: 'weather.cinder_ash',
    semantic: 'Smoking volcanic caldera spire and falling ash sparks',
    nameZh: '烬灰火山落尘',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_weather_cinder', 'icon_sky_11_volcanic_cinder_ash', 'sky_volcanic_cinder_ash'],
    bodySvg:
      '<polygon points="4.5,19.5 9.8,10.5 14.2,10.5 19.5,19.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4.5 19.5L9.8 10.5H14.2L19.5 19.5Z"/>' +
      '<path d="M12 10.5V5.5M9.5 7.2L8 5M14.5 7.2L16 5"/>',
  },
  {
    id: 'weather.solar_eclipse',
    semantic: 'Occluded solar eclipse disk with four coronal flares',
    nameZh: '绯红日蚀异象',
    category: 'weather_time',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['eclipse', 'icon_sky_13_crimson_solar_eclipse', 'sky_crimson_solar_eclipse'],
    bodySvg:
      '<circle cx="12" cy="12" r="5.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="5.5"/>' +
      '<path d="M14 7.2A4.8 4.8 0 0 0 14 16.8M12 3.8V5.2M12 18.8V20.2M3.8 12H5.2M18.8 12H20.2"/>',
  },

  /* ==========================================================================
   * 9. Inventory Category Tabs & Economy (11 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'tab.all_items',
    semantic: 'Four-lozenge category overview mosaic grid',
    nameZh: '全部物品页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['tab_all', 'all_items', 'item'],
    bodySvg:
      '<rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.2" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="4.5" y="4.5" width="6.2" height="6.2" rx="1.2"/>' +
      '<rect x="13.3" y="4.5" width="6.2" height="6.2" rx="1.2"/>' +
      '<rect x="4.5" y="13.3" width="6.2" height="6.2" rx="1.2"/>' +
      '<rect x="13.3" y="13.3" width="6.2" height="6.2" rx="1.2"/>',
  },
  {
    id: 'tab.weapons',
    semantic: 'Vertical knightly longsword with cruciform guard',
    nameZh: '武器兵刃页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['weapon', 'mainhand', 'offhand', 'wpn_longsword', 'wpn_greatsword', 'wpn_rapier', 'item_mace', 'item_staff', 'item_crossbow'],
    bodySvg:
      '<polygon points="12,3.8 14,7.5 14,15 10,15 10,7.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 3.8L14 7.5V15H10V7.5Z"/>' +
      '<path d="M7.5 15H16.5M12 15V20.2M10.2 20.2H13.8"/>',
  },
  {
    id: 'tab.armor',
    semantic: 'Sculpted steel breastplate cuirass with pauldrons',
    nameZh: '护甲防具页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['armor', 'helmet', 'boots', 'gloves', 'arm_plate_cuirass', 'item_armor_plate', 'item_armor_leather', 'icon_monster_living_armor', 'living_armor'],
    bodySvg:
      '<path d="M8.5 4.8L12 6.5L15.5 4.8L19.5 7.5L17.8 11.2H16.2V18.5L12 20L7.8 18.5V11.2H6.2L4.5 7.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M8.5 4.8L12 6.5L15.5 4.8L19.5 7.5L17.8 11.2H16.2V18.5L12 20L7.8 18.5V11.2H6.2L4.5 7.5Z"/>' +
      '<path d="M12 6.5V19.5"/>',
  },
  {
    id: 'tab.wardrobe',
    semantic: 'Tailored noble doublet coat with lapel collar',
    nameZh: '时装衣橱页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['fashion', 'wardrobe', 'headwear_hat', 'face_accessory', 'upper_outfit', 'lower_outfit', 'footwear_shoes', 'cloak_backpiece', 'waist_ornament', 'cloak', 'item_armor_robe', 'item_cloak', 'dye', 'garment_dye'],
    bodySvg:
      '<path d="M9 4.5L12 8.5L15 4.5L19.5 7L18 12.5L16 11.5V19.5H8V11.5L6 12.5L4.5 7Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M9 4.5L12 8.5L15 4.5L19.5 7L18 12.5L16 11.5V19.5H8V11.5L6 12.5L4.5 7Z"/>' +
      '<path d="M12 8.5V19.5"/>',
  },
  {
    id: 'tab.consumables',
    semantic: 'Stoppered round-belly healing potion vial',
    nameZh: '药剂消耗品页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_potion', 'potion', 'consumable', 'healing_potion', 'item_potion_ruby_red', 'item_potion_sapphire_blue', 'item_potion_emerald_green', 'alchemist_bomb', 'item_bomb'],
    bodySvg:
      '<path d="M10 4.5H14M10.5 4.5V8.5L6.5 13.5A5.5 5.5 0 0 0 11 20H13A5.5 5.5 0 0 0 17.5 13.5L13.5 8.5V4.5"/>' +
      '<path d="M6.8 14.5H17.2A5 5 0 0 1 13 19.8H11A5 5 0 0 1 6.8 14.5Z" fill="currentColor" fill-opacity="0.22"/>',
  },
  {
    id: 'tab.materials',
    semantic: 'Hexagonal cut crystal gem over forged metal ingot',
    nameZh: '矿材原料页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['ingredient', 'ore', 'mineral_vein', 'metallurgy', 'ingot', 'item_ingot', 'icon_monster_azure_core_slime', 'azure_core_slime', 'slime_core', 'monster_core'],
    bodySvg:
      '<polygon points="12,4 16.5,7.5 15,13.5 9,13.5 7.5,7.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,4 16.5,7.5 15,13.5 9,13.5 7.5,7.5"/>' +
      '<polygon points="6.5,15.5 17.5,15.5 19.5,19.5 4.5,19.5"/>',
  },
  {
    id: 'tab.culinary',
    semantic: 'Domed silver banquet cloche atop serving platter',
    nameZh: '珍馐料理页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['food', 'dish', 'culinary', 'icon_banquet_cloche', 'banquet', 'sys_banquet_platter', 'icon_meal_buff', 'icon_dish_stew', 'icon_dish_boiled_mimic_claw', 'icon_dish_roast_dragon_steak', 'tableware', 'drinkware', 'beverage', 'icon_chalice'],
    bodySvg:
      '<path d="M5.5 15.5A6.5 6.5 0 0 1 18.5 15.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 15.5A6.5 6.5 0 0 1 18.5 15.5"/>' +
      '<circle cx="12" cy="7.5" r="1.4"/>' +
      '<path d="M3.8 15.5H20.2M6 18.5H18"/>',
  },
  {
    id: 'tab.valuables',
    semantic: 'Stamped sovereign gold coin and treasury chest',
    nameZh: '金币珍宝页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_coin', 'coin', 'gold', 'item_gold_coin_pouch', 'icon_treasure_chest', 'sys_treasure_chest', 'furn_ironbound_treasure_chest'],
    bodySvg:
      '<circle cx="12" cy="12" r="7.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="7.5"/>' +
      '<polygon points="12,7.5 14.5,12 12,16.5 9.5,12"/>',
  },
  {
    id: 'tab.keys_relics',
    semantic: 'Ornate gothic skeleton ward-key with bow trefoil',
    nameZh: '秘钥遗物页签',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['relic', 'unidentified_relic', 'ring', 'amulet', 'item_amulet', 'item_ring', 'thieves_tools', 'lockpick', 'tool_lockpick_piton_kit', 'icon_chilchuck_piton_lockpicks'],
    bodySvg:
      '<circle cx="8.5" cy="12" r="3.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="8.5" cy="12" r="3.8"/>' +
      '<path d="M12.3 12H19.8M16.8 12V15.5M19.5 12V16.2"/>',
  },
  {
    id: 'economy.trade_scales',
    semantic: 'Balanced twin-pan merchant apothecary scales',
    nameZh: '商贸公平天平',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_trade_scale', 'trade', 'trade_scale', 'tool_merchant_balance_scales', 'sys_trade_scales', 'commodity', 'trade_commodity', 'auction', 'civic_building'],
    bodySvg:
      '<path d="M12 4.2V19.8M8.5 19.8H15.5M5.5 7.5H18.5"/>' +
      '<path d="M5.5 7.5L3.8 13.5H7.2Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5.5 7.5L3.8 13.5H7.2ZM18.5 7.5L16.8 13.5H20.2Z"/>',
  },
  {
    id: 'economy.arbitrage_trend',
    semantic: 'Ascending market price bars and profit arrow',
    nameZh: '行情涨跌走势',
    category: 'inventory_tab',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_arbitrage_up', 'arbitrage_up', 'trend_up', 'chrome_voxel_arbitrage_up', 'icon_arbitrage_low', 'arbitrage_low', 'trend_down', 'chrome_voxel_arbitrage_low'],
    bodySvg:
      '<rect x="5" y="14" width="3" height="5.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="10.5" y="11" width="3" height="8.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="16" y="7.5" width="3" height="12" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4.5 19.5H19.5M5.5 10.5L11.5 6.5L15 8.2L19 4.5M15.8 4.5H19V7.7"/>',
  },

  /* ==========================================================================
   * 10. Artisan Crafting Stations & Life Skills (10 glyphs, 24x24, strokeWidth 1.5)
   * ======================================================================== */
  {
    id: 'craft.smithing',
    semantic: 'Heavy horned blacksmith iron anvil',
    nameZh: '锻造铁砧工坊',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_anvil', 'anvil', 'smithy', 'forge', 'furn_blacksmith_iron_anvil', 'artisan_station', 'tool', 'practical_tool'],
    bodySvg:
      '<path d="M4 9.5H18L20 12H15.5L14.2 16.5H17.5V19H6.5V16.5H9.8L8.5 12H4Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4 9.5H18L20 12H15.5L14.2 16.5H17.5V19H6.5V16.5H9.8L8.5 12H4Z"/>' +
      '<path d="M10.5 5L14.5 7.5"/>',
  },
  {
    id: 'craft.alchemy',
    semantic: 'Curved swan-neck alembic retort and distillation drop',
    nameZh: '炼金蒸馏工坊',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_alchemy_flask', 'alchemy', 'sys_alchemy_flask', 'tool_alchemy_mortar_pestle', 'blade_oil', 'tactical_alchemy', 'icon_wormwood_incense_censer'],
    bodySvg:
      '<circle cx="9.5" cy="14" r="4.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="9.5" cy="14" r="4.8"/>' +
      '<path d="M9.5 9.2V6.5C9.5 4.8 12.5 4.5 14.8 6.8L18.8 11.5M18.8 14.8V17.2M6 19.5H13"/>',
  },
  {
    id: 'craft.cooking',
    semantic: 'Eared tripod cast-iron cauldron with rising aroma',
    nameZh: '烹饪汤釜灶台',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_cauldron', 'cauldron', 'cooking', 'cooking_cauldron', 'icon_tripod_iron_hotpot', 'tripod_hotpot', 'monster_hotpot', 'furn_cooking_iron_hearth', 'icon_adamantine_wok_shield'],
    bodySvg:
      '<path d="M5.5 10.5H18.5V13.5A6.5 6.5 0 0 1 5.5 13.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M4.2 10.5H19.8M5.5 10.5V13.5A6.5 6.5 0 0 0 18.5 13.5V10.5M7.8 18.8L6.5 20.2M16.2 18.8L17.5 20.2"/>' +
      '<path d="M9.5 5.2C9.5 6.8 10.5 6.8 10.5 8.2M14 5.2C14 6.8 15 6.8 15 8.2"/>',
  },
  {
    id: 'craft.fishing',
    semantic: 'Barbed angler J-hook suspended below float bobber',
    nameZh: '垂钓渔获水岸',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_fishing_rod', 'fishing', 'fishing_rod', 'icon_bobber', 'fish', 'bait', 'icon_fish_trout', 'icon_fish_king', 'sys_golden_fish'],
    bodySvg:
      '<circle cx="9" cy="6.2" r="2" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="9" cy="6.2" r="2"/>' +
      '<path d="M9 8.2V15.5A3.8 3.8 0 0 0 16.6 15.5V10.5L14.2 12.8"/>',
  },
  {
    id: 'craft.farming',
    semantic: 'Ripened golden wheat sheaf stalk with paired grains',
    nameZh: '农牧庄园田畴',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_homestead_barn', 'homestead', 'barn', 'farm', 'sys_homestead_barn', 'crop', 'livestock', 'florist', 'bouquet', 'icon_crop_wheat', 'icon_watering_can'],
    bodySvg:
      '<path d="M12 4.5V20M12 7.5C9.2 7.5 8 5.8 8 4.8C10.5 4.8 12 6 12 7.5ZM12 7.5C14.8 7.5 16 5.8 16 4.8C13.5 4.8 12 6 12 7.5Z"/>' +
      '<path d="M12 11.5C8.8 11.5 7.2 9.8 7.2 8.5C10 8.5 12 9.8 12 11.5ZM12 11.5C15.2 11.5 16.8 9.8 16.8 8.5C14 8.5 12 9.8 12 11.5Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M12 11.5C8.8 11.5 7.2 9.8 7.2 8.5C10 8.5 12 9.8 12 11.5ZM12 11.5C15.2 11.5 16.8 9.8 16.8 8.5C14 8.5 12 9.8 12 11.5ZM12 15.8C9 15.8 7.5 14 7.5 12.8M12 15.8C15 15.8 16.5 14 16.5 12.8"/>',
  },
  {
    id: 'craft.seafaring',
    semantic: 'Heavy iron mariner anchor with stock and twin flukes',
    nameZh: '远洋航海船锚',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_ship_anchor', 'ship_iron_anchor', 'maritime', 'ship', 'vessel', 'cargo', 'maritime_specialty_cargo'],
    bodySvg:
      '<circle cx="12" cy="6" r="1.8" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="6" r="1.8"/>' +
      '<path d="M12 7.8V19.8M8.2 10.5H15.8M5.5 14.5A6.5 6.5 0 0 0 18.5 14.5M5.5 14.5L7.5 15.2M18.5 14.5L16.5 15.2"/>',
  },
  {
    id: 'craft.ship_helm',
    semantic: 'Eight-spoked wooden quarterdeck steering helm wheel',
    nameZh: '舰船舵轮操帆',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_ship_helm', 'ship_wooden_helm_wheel'],
    bodySvg:
      '<circle cx="12" cy="12" r="5.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="12" r="5.5"/>' +
      '<circle cx="12" cy="12" r="1.8"/>' +
      '<path d="M12 3.8V6.5M12 17.5V20.2M3.8 12H6.5M17.5 12H20.2M6.2 6.2L8.1 8.1M15.9 15.9L17.8 17.8M17.8 6.2L15.9 8.1M8.1 15.9L6.2 17.8"/>',
  },
  {
    id: 'craft.music',
    semantic: 'Classical bardic U-frame lyre harp with three strings',
    nameZh: '琴师乐器工坊',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['instrument', 'musical_instrument', 'song', 'music_score', 'inst_oak_lute'],
    bodySvg:
      '<path d="M7 5.5C5.5 9.5 6.5 14.5 9 16.5H15C17.5 14.5 18.5 9.5 17 5.5"/>' +
      '<rect x="7.8" y="16.5" width="8.4" height="3" rx="1" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="7.8" y="16.5" width="8.4" height="3" rx="1"/>' +
      '<path d="M6.2 7.5H17.8M10.2 7.5V16.5M12 7.5V16.5M13.8 7.5V16.5"/>',
  },
  {
    id: 'craft.carpentry',
    semantic: 'Joiner hand-saw crossed with right-angle framing square',
    nameZh: '木作营造工坊',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['carpentry', 'furnishing', 'counter_bar', 'display_rack', 'bed_storage', 'table_seating', 'warm_lighting', 'carpet_decor'],
    bodySvg:
      '<polygon points="5,17.5 16.5,6 19.2,8.8 7.8,20.2" fill="currentColor" fill-opacity="0.22"/>' +
      '<path d="M5 17.5L16.5 6L19.2 8.8L7.8 20.2Z"/>' +
      '<path d="M5 5H13.5V7.8H7.8V13.5H5Z"/>',
  },
  {
    id: 'craft.shopkeeping',
    semantic: 'Wrought-iron hanging tavern & shop shingle signboard',
    nameZh: '租铺经营招牌',
    category: 'crafting_station',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['premises', 'lease', 'merchant', 'icon_shop_counter', 'icon_for_rent', 'furn_for_rent_wooden_sign', 'furn_oak_shop_counter', 'coaching_post'],
    bodySvg:
      '<path d="M4.5 6.5H19.5M6 4.5V19.5M10.5 6.5V9.5M16.5 6.5V9.5"/>' +
      '<rect x="8.8" y="9.5" width="9.5" height="7.5" rx="1.2" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="8.8" y="9.5" width="9.5" height="7.5" rx="1.2"/>',
  },

  /* ==========================================================================
   * 11. Audio, Telemetry & Multiplayer Network Status (7 glyphs, 24x24, 1.5)
   * ======================================================================== */
  {
    id: 'sys.sound_on',
    semantic: 'Heraldic brass horn speaker emitting twin sound arcs',
    nameZh: '音效开启状态',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_sound', 'sound', 'audio_on', 'chrome_voxel_sound'],
    bodySvg:
      '<polygon points="4.5,9.5 8.5,9.5 13.5,5.5 13.5,18.5 8.5,14.5 4.5,14.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="4.5,9.5 8.5,9.5 13.5,5.5 13.5,18.5 8.5,14.5 4.5,14.5"/>' +
      '<path d="M16.5 9.2A4 4 0 0 1 16.5 14.8M18.8 7A7.2 7.2 0 0 1 18.8 17"/>',
  },
  {
    id: 'sys.sound_mute',
    semantic: 'Brass horn speaker silenced by cross-mark',
    nameZh: '静音关闭状态',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_mute', 'mute', 'audio_off', 'chrome_voxel_mute'],
    bodySvg:
      '<polygon points="4.5,9.5 8.5,9.5 13.5,5.5 13.5,18.5 8.5,14.5 4.5,14.5"/>' +
      '<path d="M16 9.8L20 14.2M20 9.8L16 14.2"/>',
  },
  {
    id: 'sys.telemetry',
    semantic: 'Four stepped frame-timing diagnostic telemetry columns',
    nameZh: '性能遥测监控',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_telemetry', 'telemetry', 'fps', 'chrome_voxel_telemetry'],
    bodySvg:
      '<rect x="4.5" y="14" width="2.8" height="5.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="4.5" y="14" width="2.8" height="5.5"/>' +
      '<rect x="9.1" y="10.5" width="2.8" height="9"/>' +
      '<rect x="13.7" y="7" width="2.8" height="12.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="13.7" y="7" width="2.8" height="12.5"/>' +
      '<path d="M18.5 4.5V19.5"/>',
  },
  {
    id: 'sys.link_share',
    semantic: 'Two interlocked forged iron chain links',
    nameZh: '链接分享锚点',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_link', 'link', 'share', 'chrome_voxel_link'],
    bodySvg:
      '<rect x="4.5" y="11.5" width="7.5" height="4.8" rx="2.4"/>' +
      '<rect x="12" y="7.7" width="7.5" height="4.8" rx="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="12" y="7.7" width="7.5" height="4.8" rx="2.4"/>' +
      '<path d="M9.8 13.8L14.2 10.2"/>',
  },
  {
    id: 'net.online',
    semantic: 'Connected twin relay crystal beacon with active wave arcs',
    nameZh: '联机在线已连接',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['online', 'connected', 'multiplayer_online', 'icon_transfer_crystal'],
    bodySvg:
      '<polygon points="12,9.5 14.5,14 12,18.5 9.5,14" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,9.5 14.5,14 12,18.5 9.5,14"/>' +
      '<path d="M7.5 10.5A5.5 5.5 0 0 1 16.5 10.5M5 8A9 9 0 0 1 19 8"/>',
  },
  {
    id: 'net.reconnecting',
    semantic: 'Opposing synchronization cycle arrows around beacon node',
    nameZh: '联机同步重连中',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['reconnecting', 'syncing', 'handshaking'],
    bodySvg:
      '<path d="M6 10A6.5 6.5 0 0 1 17.5 8.5M18 14A6.5 6.5 0 0 1 6.5 15.5"/>' +
      '<path d="M15.2 5.5L18 8.8L14.5 9.5M8.8 18.5L6 15.2L9.5 14.5"/>' +
      '<circle cx="12" cy="12" r="1.6" fill="currentColor" fill-opacity="0.22"/>',
  },
  {
    id: 'net.offline',
    semantic: 'Disconnected relay node with diagonal break slash',
    nameZh: '离线单机模式',
    category: 'system_network',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['offline', 'disconnected', 'icon_anti_crystal'],
    bodySvg:
      '<path d="M6.2 8.2A8.5 8.5 0 0 1 18.5 8.5M8.8 11.2A5 5 0 0 1 15.5 11"/>' +
      '<circle cx="12" cy="16.5" r="1.8"/>' +
      '<path d="M4.8 4.8L19.2 19.2"/>',
  },

  /* ==========================================================================
   * 12. Gamepad, Keyboard/Mouse Prompts & D20 Die (10 glyphs, 24x24, 1.5)
   * ======================================================================== */
  {
    id: 'dice.d20',
    semantic: 'Faceted hexagonal icosahedron D20 fate die',
    nameZh: '二十面命运骰',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['icon_d20', 'd20', 'item_d20_icosahedron_die', 'sys_rune_stone', 'icon_labyrinth_gate', 'labyrinth', 'labyrinth_gate', 'hud_labyrinth_stone_gate', 'icon_boss_throne_door'],
    bodySvg:
      '<polygon points="12,3.8 19.2,8 19.2,16 12,20.2 4.8,16 4.8,8" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="12,3.8 19.2,8 19.2,16 12,20.2 4.8,16 4.8,8"/>' +
      '<polygon points="12,7.5 16.2,14.8 7.8,14.8"/>' +
      '<path d="M12 3.8V7.5M19.2 8L16.2 14.8M4.8 8L7.8 14.8M12 20.2L16.2 14.8M12 20.2L7.8 14.8"/>',
  },
  {
    id: 'input.mouse_lmb',
    semantic: 'Two-button mouse prompt with left button active',
    nameZh: '鼠标左键提示',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['mouse_left', 'lmb'],
    bodySvg:
      '<path d="M7 9.5A5 5 0 0 1 12 4.5V11H7Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="7" y="4.5" width="10" height="15" rx="5"/>' +
      '<path d="M12 4.5V11M7 11H17"/>',
  },
  {
    id: 'input.mouse_rmb',
    semantic: 'Two-button mouse prompt with right button active',
    nameZh: '鼠标右键提示',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['mouse_right', 'rmb'],
    bodySvg:
      '<path d="M12 4.5A5 5 0 0 1 17 9.5V11H12Z" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="7" y="4.5" width="10" height="15" rx="5"/>' +
      '<path d="M12 4.5V11M7 11H17"/>',
  },
  {
    id: 'input.mouse_wheel',
    semantic: 'Mouse silhouette with highlighted central scroll wheel',
    nameZh: '鼠标滚轮缩放提示',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['mouse_wheel', 'mmb', 'scroll_wheel'],
    bodySvg:
      '<rect x="7" y="4.5" width="10" height="15" rx="5"/>' +
      '<rect x="10.8" y="6.8" width="2.4" height="4.4" rx="1.1" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="10.8" y="6.8" width="2.4" height="4.4" rx="1.1"/>',
  },
  {
    id: 'input.key_prompt',
    semantic: 'Beveled mechanical keyboard keycap frame',
    nameZh: '键盘按键提示',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['keycap', 'keyboard_key', 'hotkey'],
    bodySvg:
      '<rect x="4.5" y="4.5" width="15" height="15" rx="2.8"/>' +
      '<rect x="7.2" y="6.8" width="9.6" height="9.2" rx="1.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<rect x="7.2" y="6.8" width="9.6" height="9.2" rx="1.4"/>',
  },
  {
    id: 'input.dpad',
    semantic: 'Four-way controller directional cross D-pad',
    nameZh: '十字方向键提示',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gamepad_dpad', 'dpad'],
    bodySvg:
      '<polygon points="9.5,4.5 14.5,4.5 14.5,9.5 19.5,9.5 19.5,14.5 14.5,14.5 14.5,19.5 9.5,19.5 9.5,14.5 4.5,14.5 4.5,9.5 9.5,9.5" fill="currentColor" fill-opacity="0.22"/>' +
      '<polygon points="9.5,4.5 14.5,4.5 14.5,9.5 19.5,9.5 19.5,14.5 14.5,14.5 14.5,19.5 9.5,19.5 9.5,14.5 4.5,14.5 4.5,9.5 9.5,9.5"/>',
  },
  {
    id: 'input.pad_south',
    semantic: 'Gamepad four-button diamond with South confirm active',
    nameZh: '手柄南键确认',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gamepad_a', 'pad_south', 'gamepad_confirm'],
    bodySvg:
      '<circle cx="12" cy="6.2" r="2"/>' +
      '<circle cx="17.8" cy="12" r="2"/>' +
      '<circle cx="6.2" cy="12" r="2"/>' +
      '<circle cx="12" cy="17.8" r="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="17.8" r="2.4"/>',
  },
  {
    id: 'input.pad_east',
    semantic: 'Gamepad four-button diamond with East cancel active',
    nameZh: '手柄东键取消',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gamepad_b', 'pad_east', 'gamepad_cancel'],
    bodySvg:
      '<circle cx="12" cy="6.2" r="2"/>' +
      '<circle cx="6.2" cy="12" r="2"/>' +
      '<circle cx="12" cy="17.8" r="2"/>' +
      '<circle cx="17.8" cy="12" r="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="17.8" cy="12" r="2.4"/>',
  },
  {
    id: 'input.pad_west',
    semantic: 'Gamepad four-button diamond with West action active',
    nameZh: '手柄西键交互',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gamepad_x', 'pad_west'],
    bodySvg:
      '<circle cx="12" cy="6.2" r="2"/>' +
      '<circle cx="17.8" cy="12" r="2"/>' +
      '<circle cx="12" cy="17.8" r="2"/>' +
      '<circle cx="6.2" cy="12" r="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="6.2" cy="12" r="2.4"/>',
  },
  {
    id: 'input.pad_north',
    semantic: 'Gamepad four-button diamond with North menu active',
    nameZh: '手柄北键菜单',
    category: 'input_prompt',
    viewBox: 24,
    strokeWidth: 1.5,
    aliases: ['gamepad_y', 'pad_north', 'pet', 'pet_companion', 'mount', 'icon_mount_griffon', 'griffon', 'icon_heart_bond'],
    bodySvg:
      '<circle cx="17.8" cy="12" r="2"/>' +
      '<circle cx="6.2" cy="12" r="2"/>' +
      '<circle cx="12" cy="17.8" r="2"/>' +
      '<circle cx="12" cy="6.2" r="2.4" fill="currentColor" fill-opacity="0.22"/>' +
      '<circle cx="12" cy="6.2" r="2.4"/>',
  },
]);

export default HERALDIC_GLYPH_CATALOG;
