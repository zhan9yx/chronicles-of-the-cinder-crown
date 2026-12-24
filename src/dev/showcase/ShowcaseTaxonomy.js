import { isWorldCategory, WORLD_CATEGORIES, worldRolesFor } from './ShowcaseWorldTags.js';

// The top buttons are display shortcuts over the controlled catalog categories.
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

const CATEGORY_PRESENTATION = Object.freeze({
  biome_wonder: { top: 'nature', label: '自然景观' },
  building: { top: 'buildings', label: '建筑' },
  complex: { top: 'buildings', label: '建筑群' },
  creature: { top: 'characters', label: '生物' },
  dish_tableware: { top: 'props', label: '料理餐具' },
  fauna: { top: 'characters', label: '动物' },
  flora: { top: 'nature', label: '植被' },
  furnishing: { top: 'props', label: '家具' },
  garment: { top: 'gear', label: '服饰' },
  narrative: { top: 'props', label: '叙事' },
  pet: { top: 'characters', label: '伙伴' },
  prop: { top: 'props', label: '道具' },
  relic: { top: 'gear', label: '遗物' },
  vessel: { top: 'nature', label: '舟车' },
  weapon_tool: { top: 'gear', label: '武器工具' },
  weather_curtain: { top: 'nature', label: '气象' },
});

const ROLE_LABELS = Object.freeze({
  landform: '地貌沙盘', roadside_landmark: '路旁地标', road_surface: '路面',
  natural_landmark: '自然地标', vegetation_cluster: '植被群落', field_boundary: '田界',
  dwelling: '住宅', workshop: '工坊', market_stall: '摊位', harbor_warehouse: '港口仓库',
  civic_building: '公共建筑', fortification: '防御工事', shrine: '神龛',
  infrastructure: '基础设施', farm: '农场', shop: '商铺', inn: '旅店',
  precinct: '建筑片区', settlement: '聚落', ruin: '遗迹', dungeon: '地城', monument: '纪念建筑',
  monster: '魔物', humanoid: '人形', npc: '城镇居民', wildlife: '野生动物', mount: '坐骑', boss: '首领',
  food: '食物', drink: '饮品', tableware: '餐具', cookware: '厨具', livestock: '家畜',
  tree: '乔木', shrub: '灌木', grass: '草本', flower: '花卉', crop: '作物', fungus: '菌类', aquatic_plant: '水生植物',
  seat: '座椅', bed: '床', table: '桌台', storage: '收纳', lighting: '照明',
  decoration: '装饰', workstation: '工作台', display: '陈列',
  clothing: '衣物', armor: '护甲', hair: '发型', accessory: '配饰', footwear: '鞋靴', headwear: '头饰',
  story_event: '剧情事件', quest: '任务', encounter: '遭遇', lore: '背景设定',
  companion: '伙伴', calibration: '校准样件', prop: '通用道具', container: '容器', sign: '标牌',
  resource: '资源', mechanism: '机构', artifact: '器物', treasure: '珍宝', clue: '线索',
  ritual_object: '仪式用品', collectible: '收藏品', ship: '船舰', boat: '小舟',
  cart: '陆行车', airship: '飞艇', vehicle: '载具', weapon: '武器', shield: '盾牌',
  tool: '工具', instrument: '乐器', ammunition: '弹药', weather_effect: '天气效果',
  atmospheric_effect: '大气效果',
});

const SCALE_LABELS = Object.freeze({
  landform_prototype: '宏观地貌原型',
  world_scale: '世界实尺度',
});

export function normalizeTopCategoryId(raw) {
  const key = String(raw || '').trim().toLowerCase();
  return Object.hasOwn(TOP_CATEGORY_BY_ID, key) ? key : 'all';
}

export function classifyTopCategory(item) {
  const tags = item?.worldTags;
  if (tags?.showcaseGroup === 'prop/calibration') return 'characters';
  const category = tags?.category ?? item?.previewCategory;
  return isWorldCategory(category) ? CATEGORY_PRESENTATION[category]?.top ?? null : null;
}

export function matchesTopCategory(item, topCategory = 'all') {
  const normalized = normalizeTopCategoryId(topCategory);
  return normalized === 'all' || classifyTopCategory(item) === normalized;
}

export function labelWorldCategory(category) {
  return isWorldCategory(category) ? CATEGORY_PRESENTATION[category]?.label ?? category : '';
}

export function labelWorldRole(role) {
  return Object.hasOwn(ROLE_LABELS, role) ? ROLE_LABELS[role] : role;
}

export function labelWorldScale(scale) {
  return Object.hasOwn(SCALE_LABELS, scale) ? SCALE_LABELS[scale] : '';
}

export function getCleanAssetTag(item) {
  return labelWorldCategory(item?.worldTags?.category ?? item?.previewCategory);
}

export function getShowcaseSublabel(item) {
  const tags = item?.worldTags;
  if (!tags) return '';
  return [
    tags.subCategory ? labelWorldRole(tags.subCategory) : '用途待审',
    labelWorldScale(tags.scaleSemantic),
  ].filter(Boolean).join(' / ');
}

export function getWorldCategoryOptions(topCategory = 'all') {
  return WORLD_CATEGORIES.filter((category) =>
    topCategory === 'all' || CATEGORY_PRESENTATION[category]?.top === topCategory ||
    (topCategory === 'characters' && worldRolesFor(category).includes('calibration')),
  );
}

export function worldTagSearchText(tags) {
  if (!tags) return '';
  return [
    tags.category, labelWorldCategory(tags.category), tags.subCategory, labelWorldRole(tags.subCategory),
    tags.showcaseGroup, tags.scaleSemantic, labelWorldScale(tags.scaleSemantic),
    ...tags.world.biomes, ...tags.world.cultures, ...tags.world.zones,
    tags.world.placement.surface, tags.world.placement.alignment, tags.world.rarity,
  ].filter(Boolean).join(' ');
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
