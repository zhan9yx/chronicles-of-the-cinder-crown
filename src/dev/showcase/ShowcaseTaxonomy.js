/**
 * @file src/dev/showcase/ShowcaseTaxonomy.js
 * Pure, DOM-free and Three.js-free taxonomy consolidation for the 3D Asset Showcase.
 * Consolidates all fragmented pack categories & domains into 6 intuitive
 * player-facing top categories while leaving underlying catalog `category` and
 * `domain` metadata untouched for engineering gates.
 */

export const SHOWCASE_TOP_CATEGORIES = Object.freeze([
  Object.freeze({ id: 'all', label: '全部', shortTag: '全部' }),
  Object.freeze({ id: 'buildings', label: '建筑与主城', shortTag: '建筑' }),
  Object.freeze({ id: 'characters', label: '角色与生物', shortTag: '角色' }),
  Object.freeze({ id: 'props', label: '家具与道具', shortTag: '道具' }),
  Object.freeze({ id: 'gear', label: '武器与装备', shortTag: '装备' }),
  Object.freeze({ id: 'nature', label: '自然与奇观', shortTag: '自然' }),
]);

export const SHOWCASE_TOP_CATEGORY_IDS = Object.freeze(
  SHOWCASE_TOP_CATEGORIES.map((c) => c.id)
);

export const TOP_CATEGORY_BY_ID = Object.freeze(
  Object.fromEntries(SHOWCASE_TOP_CATEGORIES.map((c) => [c.id, c]))
);

export const BOTTOM_LIGHT_PRESET_OPTIONS = Object.freeze([
  Object.freeze({ id: 'daylight_workshop', label: '日间', glassTone: 'light' }),
  Object.freeze({ id: 'golden_dusk', label: '黄昏', glassTone: 'dark' }),
  Object.freeze({ id: 'moonlight', label: '夜间', glassTone: 'dark' }),
]);

const CATEGORY_TO_TOP = Object.freeze({
  // 1. Buildings & Megacity
  building: 'buildings',
  structure: 'buildings',
  landmark: 'buildings',
  megacity: 'buildings',
  complex: 'buildings',
  settlement: 'buildings',
  ruin: 'buildings',
  architecture: 'buildings',
  district: 'buildings',
  estate: 'buildings',
  bridge: 'buildings',
  keep: 'buildings',
  dungeon_room: 'buildings',

  // 2. Characters & Creatures
  hero: 'characters',
  race: 'characters',
  npc: 'characters',
  creature: 'characters',
  fauna: 'characters',
  pet: 'characters',
  monster: 'characters',
  boss: 'characters',
  companion: 'characters',
  mount: 'characters',
  avatar: 'characters',
  humanoid: 'characters',

  // 3. Furnishings & Props
  furnishing: 'props',
  prop: 'props',
  culinary: 'props',
  dish_tableware: 'props',
  tableware: 'props',
  food: 'props',
  dish: 'props',
  portable: 'props',
  item: 'props',
  quest: 'props',
  container: 'props',
  narrative: 'props',
  clue: 'props',
  scroll: 'props',
  decor: 'props',

  // 4. Weapons, Tools & Gear
  weapon: 'gear',
  weapon_tool: 'gear',
  tool: 'gear',
  relic: 'gear',
  artifact: 'gear',
  armor: 'gear',
  garment: 'gear',
  wardrobe: 'gear',
  clothing: 'gear',
  cloak: 'gear',
  accessory: 'gear',
  instrument: 'gear',

  // 5. Nature, Wonders & Vessels
  flora: 'nature',
  tree: 'nature',
  plant: 'nature',
  crop: 'nature',
  biome_wonder: 'nature',
  biome: 'nature',
  landform: 'nature',
  weather_curtain: 'nature',
  weather: 'nature',
  water: 'nature',
  vessel: 'nature',
  vehicle: 'nature',
  ship: 'nature',
  airship: 'nature',
  carriage: 'nature',
});

const DOMAIN_FALLBACK_TO_TOP = Object.freeze({
  buildings_rural: 'buildings',
  buildings_civic: 'buildings',
  settlement_layouts: 'buildings',
  premises: 'buildings',
  labyrinth_structures: 'buildings',

  monsters: 'characters',
  fauna: 'characters',
  pets: 'characters',
  races_classes: 'characters',

  furnishings: 'props',
  culinary_tableware: 'props',
  quests_factions: 'props',
  cultures: 'props',

  weapons_tools: 'gear',
  wardrobe: 'gear',
  relics_artifacts: 'gear',

  flora: 'nature',
  biomes: 'nature',
  subterranean: 'nature',
  weather_curtains: 'nature',
  maritime: 'nature',
});

const CATEGORY_CLEAN_TAG_ZH = Object.freeze({
  building: '建筑',
  structure: '建筑',
  landmark: '地标',
  megacity: '主城',
  complex: '主城',
  settlement: '聚落',
  ruin: '遗迹',
  hero: '角色',
  race: '角色',
  npc: '角色',
  avatar: '角色',
  humanoid: '角色',
  creature: '生物',
  fauna: '动物',
  pet: '伙伴',
  monster: '魔物',
  boss: '首领',
  furnishing: '家具',
  dish_tableware: '料理',
  culinary: '料理',
  tableware: '餐具',
  prop: '道具',
  portable: '随身',
  narrative: '纪事',
  weapon_tool: '武器',
  weapon: '武器',
  tool: '器具',
  garment: '服饰',
  armor: '甲胄',
  relic: '遗物',
  artifact: '遗物',
  flora: '植被',
  tree: '林木',
  plant: '草木',
  biome_wonder: '奇观',
  weather_curtain: '气象',
  vessel: '舟车',
  vehicle: '载具',
});

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function isHeroAvatarItem(entry, packId) {
  if (!entry || typeof entry !== 'object') return false;
  const sub = String(entry.subCategory || '').toLowerCase();
  if (sub.includes('hero') || sub.includes('avatar') || sub.includes('humanoid')) return true;
  const id = String(entry.id || '').toLowerCase();
  if (id.startsWith('hero_') || id.startsWith('exemplar_wearable_avatar')) return true;
  if (packId === 'pack_hero_avatar_exemplars' || packId === 'pack_c7_race_facial_expressions') {
    return true;
  }
  const tags = Array.isArray(entry.tags) ? entry.tags : [];
  for (let i = 0; i < tags.length; i += 1) {
    const t = String(tags[i] || '').toLowerCase();
    if (t === 'hero' || t === 'avatar' || t === 'head_exemplar' || t === 'facial_rig') {
      return true;
    }
  }
  return false;
}

/**
 * Map any showcase catalog record or raw entry into one of the 5 concrete
 * player-facing top categories (`buildings`, `characters`, `props`, `gear`, `nature`).
 */
export function classifyTopCategory(itemOrEntry) {
  if (!itemOrEntry || typeof itemOrEntry !== 'object') return 'props';
  const entry = itemOrEntry.entry && typeof itemOrEntry.entry === 'object' ? itemOrEntry.entry : itemOrEntry;
  const packId = String(itemOrEntry.packId || entry.packId || '');
  const domain = String(itemOrEntry.domain || entry.domain || '').trim().toLowerCase();
  const rawCategory = String(entry.category || '').trim().toLowerCase();

  if (isHeroAvatarItem(entry, packId)) {
    return 'characters';
  }
  if (rawCategory && hasOwn(CATEGORY_TO_TOP, rawCategory)) {
    return CATEGORY_TO_TOP[rawCategory];
  }
  if (entry.buildingMeta) return 'buildings';
  if (entry.creatureMeta) return 'characters';
  if (entry.garmentMeta) return 'gear';
  if (entry.furnishingMeta) return 'props';
  if (domain && hasOwn(DOMAIN_FALLBACK_TO_TOP, domain)) {
    return DOMAIN_FALLBACK_TO_TOP[domain];
  }
  return 'props';
}

export function normalizeTopCategoryId(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return hasOwn(TOP_CATEGORY_BY_ID, key) ? key : 'all';
}

export function matchesTopCategory(itemOrEntry, topCategory = 'all') {
  const normalized = normalizeTopCategoryId(topCategory);
  if (normalized === 'all') return true;
  return classifyTopCategory(itemOrEntry) === normalized;
}

/**
 * Return a calm, subtle 1-word Chinese tag for drawer cards (zero pack IDs,
 * zero wave/version/tier badges).
 */
export function getCleanAssetTag(itemOrEntry) {
  if (!itemOrEntry || typeof itemOrEntry !== 'object') return '展品';
  const entry = itemOrEntry.entry && typeof itemOrEntry.entry === 'object' ? itemOrEntry.entry : itemOrEntry;
  const packId = String(itemOrEntry.packId || entry.packId || '');
  if (isHeroAvatarItem(entry, packId)) return '角色';
  const rawCategory = String(entry.category || '').trim().toLowerCase();
  if (rawCategory && hasOwn(CATEGORY_CLEAN_TAG_ZH, rawCategory)) {
    return CATEGORY_CLEAN_TAG_ZH[rawCategory];
  }
  const topId = classifyTopCategory(itemOrEntry);
  return TOP_CATEGORY_BY_ID[topId]?.shortTag || '展品';
}

/**
 * Match the Apple Liquid Glass adaptive light/dark tone to the active 3D studio sky preset.
 */
export function resolveGlassToneForPreset(presetId) {
  const key = String(presetId || '').trim().toLowerCase();
  if (key === 'moonlight' || key === 'golden_dusk') {
    return 'dark';
  }
  return 'light';
}
