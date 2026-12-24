/**
 * @file src/dev/showcase/AnnotationCategoryPresets.js
 * Pure, DOM-free and Three.js-free category-aware quick-tag presets for the
 * Showcase Annotation Dock. Maps every catalog category & domain to structured
 * issue presets (`code`, concise Chinese `label`, default `severity`) plus a
 * collapsible general issue group.
 */

const SEVERITY_RANK = Object.freeze({
  P0: 0,
  P1: 1,
  P2: 2,
  GOOD: 3,
});

function definePreset(groupId, code, label, severity) {
  return Object.freeze({
    code,
    label,
    severity,
    groupId,
  });
}

function defineGroup({ id, badgeLabel, title, categories, presets }) {
  return Object.freeze({
    id,
    badgeLabel,
    title,
    categories: Object.freeze([...categories]),
    presets: Object.freeze(presets.map(([code, label, severity]) => definePreset(id, code, label, severity))),
  });
}

export const ANNOTATION_PRESET_GROUPS = Object.freeze({
  building: defineGroup({
    id: 'building',
    badgeLabel: '建筑问题',
    title: '建筑与巨城',
    categories: [
      'building',
      'complex',
      'structure',
      'landmark',
      'megacity',
      'settlement',
      'ruin',
      'architecture',
      'district',
      'estate',
      'bridge',
      'keep',
      'dungeon_room',
    ],
    presets: [
      ['bld_no_entrance', '没有入口 / 门洞封死', 'P0'],
      ['bld_solid_window', '窗户实体 / 纯黑无采光', 'P1'],
      ['bld_glass_offset', '玻璃/窗框错位或漂浮', 'P0'],
      ['bld_unexpected_hole', '错误镂空 / 墙顶缝隙', 'P0'],
      ['bld_flag_misplaced', '旗子/布料位置不对（悬空/穿墙）', 'P1'],
      ['bld_door_pillar_overlap', '门窗与柱子/台阶重叠', 'P0'],
      ['bld_legacy_static_water', '遗留历史静态水体', 'P0'],
      ['bld_ungrounded_or_floating', '建筑悬空 / 地基未贴地', 'P0'],
      ['bld_coarse_or_flat', '体素偏粗 / 立面材质发平', 'P1'],
    ],
  }),

  creature: defineGroup({
    id: 'creature',
    badgeLabel: '生物问题',
    title: '生物、动物与宠物',
    categories: [
      'creature',
      'fauna',
      'pet',
      'monster',
      'boss',
      'companion',
      'mount',
    ],
    presets: [
      ['cre_eye_detached', '眼睛未贴合身体 / 悬空', 'P0'],
      ['cre_eye_back_gap', '眼睛背后漏空 / 穿洞', 'P0'],
      ['cre_double_eyes', '有多对眼睛 / 旧眼未清', 'P0'],
      ['cre_eye_color_style', '眼睛颜色 / 形态风格奇怪', 'P1'],
      ['cre_body_proportion', '身体奇怪（短颈/细腿/比例失调）', 'P0'],
      ['cre_ellipsoid_blob', '椭球感明显 / 造型粗糙', 'P0'],
      ['cre_motion_joint_break', '动作时明显断节 / 穿模', 'P0'],
      ['cre_motion_clip_weird', '当前查看的动作奇怪', 'P1'],
      ['cre_oral_or_floating', '口腔穿模 / 悬浮碎块', 'P0'],
    ],
  }),

  garment: defineGroup({
    id: 'garment',
    badgeLabel: '服装角色问题',
    title: '服装、角色与发型',
    categories: [
      'garment',
      'races_classes',
      'hair',
      'hero',
      'race',
      'npc',
      'avatar',
      'humanoid',
      'wardrobe',
      'clothing',
      'armor',
      'cloak',
      'accessory',
    ],
    presets: [
      ['gar_body_clipping', '穿身穿模（胸背/袖臂/腿部）', 'P0'],
      ['gar_cloak_barrel_or_gap', '披风闭合桶状 / 背部留缝过大', 'P0'],
      ['gar_standalone_pedestal', '仍是单独摆件 / 带底座未去', 'P0'],
      ['gar_floating_or_broken_strap', '悬浮碎片 / 绑带断裂', 'P0'],
      ['gar_face_neck_proportion', '脸型/颈部/头身比例奇怪', 'P1'],
      ['gar_hat_hair_ear_clip', '发帽穿模 / 耳部未让位', 'P1'],
      ['gar_clone_or_flat', '轮廓雷同 / 塑料平色', 'P1'],
    ],
  }),

  prop: defineGroup({
    id: 'prop',
    badgeLabel: '家具道具问题',
    title: '家具、道具与遗物',
    categories: [
      'furnishing',
      'prop',
      'relic',
      'artifact',
      'portable',
      'item',
      'quest',
      'container',
      'clue',
      'scroll',
      'decor',
    ],
    presets: [
      ['prop_legacy_static_water', '遗留历史静态水体', 'P0'],
      ['prop_floating_no_support', '部件悬浮 / 缺少支撑', 'P0'],
      ['prop_missing_main_parts', '缺核心主体件（如空架缺物）', 'P0'],
      ['prop_coarse_or_scale', '尺寸比例失调 / 体素偏粗', 'P1'],
      ['prop_lamp_or_static_flame', '灯具异常 / 含静态火焰块', 'P1'],
      ['prop_ungrounded', '未贴地 / 交互端口异常', 'P1'],
    ],
  }),

  weapon_tool: defineGroup({
    id: 'weapon_tool',
    badgeLabel: '武器工具问题',
    title: '武器与工具',
    categories: ['weapon_tool', 'weapon', 'tool', 'instrument'],
    presets: [
      ['wpn_grip_unclear', '握柄不明确 / 持握比例怪', 'P1'],
      ['wpn_detached_parts', '护手/剑尾/刃身悬浮断节', 'P0'],
      ['wpn_scale_mismatch', '尺寸过大或过小', 'P1'],
      ['wpn_flat_material', '金属/木柄材质发平', 'P2'],
    ],
  }),

  nature: defineGroup({
    id: 'nature',
    badgeLabel: '植被地貌问题',
    title: '植被与地貌奇观',
    categories: ['flora', 'biome_wonder', 'tree', 'plant', 'crop', 'biome', 'landform', 'water'],
    presets: [
      ['nat_sparse_vertical_leaves', '树叶稀疏 / 垂直不自然', 'P1'],
      ['nat_legacy_static_water', '遗留静态水体 / 冻结水柱', 'P0'],
      ['nat_flat_slab_or_box_wall', '大平板底座 / 侧面纯平墙', 'P1'],
      ['nat_floating_or_ungrounded', '浮空碎块 / 根基未贴地', 'P0'],
    ],
  }),

  vessel: defineGroup({
    id: 'vessel',
    badgeLabel: '船只载具问题',
    title: '船只与载具',
    categories: ['vessel', 'vehicle', 'ship', 'airship', 'carriage'],
    presets: [
      ['ves_scale_too_small', '船体过小 / 比例失真', 'P0'],
      ['ves_deck_unwalkable', '甲板不可走入 / 舱口封死', 'P1'],
      ['ves_static_water_slab', '船底附带静态水面块', 'P0'],
      ['ves_sail_rigging_broken', '风帆/索具穿模或浮空', 'P1'],
    ],
  }),

  dish_tableware: defineGroup({
    id: 'dish_tableware',
    badgeLabel: '食物餐具问题',
    title: '食物与餐具',
    categories: ['dish_tableware', 'culinary', 'tableware', 'food', 'dish'],
    presets: [
      ['food_static_steam', '残留静态白雾/蒸汽体素', 'P0'],
      ['food_floating', '食材悬浮未贴盘', 'P0'],
      ['food_scale_or_look', '尺寸或观感失真', 'P1'],
    ],
  }),

  general: defineGroup({
    id: 'general',
    badgeLabel: '通用问题',
    title: '通用问题',
    categories: ['weather_curtain', 'weather', 'narrative'],
    presets: [
      ['gen_needs_resculpt', '整体粗糙需重雕', 'P0'],
      ['gen_color_style_mismatch', '颜色/画风不协调', 'P1'],
      ['gen_variant_issue', '双变体 V1/V2 异常', 'P1'],
      ['gen_view_or_center_bug', '展馆居中/视角异常', 'P1'],
    ],
  }),
});

export const ANNOTATION_PRESET_GROUP_IDS = Object.freeze(Object.keys(ANNOTATION_PRESET_GROUPS));

export const GENERAL_ANNOTATION_PRESETS = ANNOTATION_PRESET_GROUPS.general.presets;

const _presetByCode = {};
const _presetsByLabel = {};
const _categoryToGroup = {};

for (const group of Object.values(ANNOTATION_PRESET_GROUPS)) {
  for (const cat of group.categories) {
    _categoryToGroup[cat] = group.id;
  }
  for (const preset of group.presets) {
    _presetByCode[preset.code] = preset;
    if (!_presetsByLabel[preset.label]) {
      _presetsByLabel[preset.label] = [];
    }
    _presetsByLabel[preset.label].push(preset);
  }
}

export const ANNOTATION_PRESET_BY_CODE = Object.freeze(_presetByCode);

const CATEGORY_TO_PRESET_GROUP = Object.freeze(_categoryToGroup);

const DOMAIN_TO_PRESET_GROUP = Object.freeze({
  buildings_rural: 'building',
  buildings_civic: 'building',
  settlement_layouts: 'building',
  premises: 'building',
  labyrinth_structures: 'building',

  monsters: 'creature',
  fauna: 'creature',
  pets: 'creature',

  wardrobe: 'garment',
  races_classes: 'garment',

  furnishings: 'prop',
  relics_artifacts: 'prop',
  quests_factions: 'prop',
  cultures: 'prop',

  weapons_tools: 'weapon_tool',

  flora: 'nature',
  biomes: 'nature',
  subterranean: 'nature',

  maritime: 'vessel',
  culinary_tableware: 'dish_tableware',
  weather_curtains: 'general',
});

const ZH_CATEGORY_TO_PRESET_GROUP = Object.freeze({
  村镇建筑: 'building',
  '主城/公共': 'building',
  '领地/布局': 'building',
  室内店铺: 'building',
  百层深井: 'building',
  建筑: 'building',
  主城: 'building',
  地标: 'building',
  聚落: 'building',
  遗迹: 'building',

  生态魔物: 'creature',
  坐骑伙伴: 'creature',
  自然动物: 'creature',
  生物: 'creature',
  动物: 'creature',
  伙伴: 'creature',
  魔物: 'creature',
  首领: 'creature',

  衣橱披风: 'garment',
  种族表情: 'garment',
  服装: 'garment',
  服饰: 'garment',
  甲胄: 'garment',
  角色: 'garment',
  发型: 'garment',

  庄园家具: 'prop',
  遗物古玩: 'prop',
  奇遇势力: 'prop',
  文化庆典: 'prop',
  家具: 'prop',
  道具: 'prop',
  遗物: 'prop',
  随身: 'prop',

  武器工具: 'weapon_tool',
  武器: 'weapon_tool',
  器具: 'weapon_tool',

  植被作物: 'nature',
  地貌奇观: 'nature',
  地下幽暗: 'nature',
  植被: 'nature',
  林木: 'nature',
  草木: 'nature',
  奇观: 'nature',

  航海舰船: 'vessel',
  舟车: 'vessel',
  载具: 'vessel',
  船只: 'vessel',

  美食宴席: 'dish_tableware',
  料理: 'dish_tableware',
  餐具: 'dish_tableware',
  食物: 'dish_tableware',

  水雾气象: 'general',
  气象: 'general',
  纪事: 'general',
});

const AVATAR_OR_RACE_PACK_IDS = new Set([
  'pack_hero_avatar_exemplars',
  'pack_c7_race_facial_expressions',
  'pack_c2_races_classes_builds',
  'pack_c6_route_c_cloaks_hair_expressions',
]);

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

function isAvatarOrHairDescriptor({ domain, subCategory, packId, targetId }) {
  if (domain === 'races_classes') return true;
  if (packId && AVATAR_OR_RACE_PACK_IDS.has(packId)) return true;
  if (subCategory) {
    if (
      subCategory.includes('avatar') ||
      subCategory.includes('hero') ||
      subCategory.includes('hair') ||
      subCategory.includes('humanoid')
    ) {
      return true;
    }
  }
  if (targetId && (targetId.startsWith('hero_') || targetId.startsWith('exemplar_wearable_avatar'))) {
    return true;
  }
  return false;
}

/**
 * Resolve any catalog category string, domain, or target descriptor object into
 * its canonical preset group ID (`building`, `creature`, `garment`, `prop`,
 * `weapon_tool`, `nature`, `vessel`, `dish_tableware`, or `general`).
 */
export function resolveAnnotationPresetGroupId(input) {
  if (!input) return 'general';
  if (typeof input === 'string') {
    const raw = input.trim();
    if (!raw) return 'general';
    const lower = raw.toLowerCase();
    if (hasOwn(ANNOTATION_PRESET_GROUPS, lower)) return lower;
    if (hasOwn(CATEGORY_TO_PRESET_GROUP, lower)) return CATEGORY_TO_PRESET_GROUP[lower];
    if (hasOwn(DOMAIN_TO_PRESET_GROUP, lower)) return DOMAIN_TO_PRESET_GROUP[lower];
    if (hasOwn(ZH_CATEGORY_TO_PRESET_GROUP, raw)) return ZH_CATEGORY_TO_PRESET_GROUP[raw];
    return 'general';
  }

  if (typeof input !== 'object') return 'general';

  const explicitGroup = String(input.presetGroup || '').trim().toLowerCase();
  if (explicitGroup && hasOwn(ANNOTATION_PRESET_GROUPS, explicitGroup)) {
    return explicitGroup;
  }

  if (input.showcaseGroup !== undefined) {
    if (input.showcaseGroup === 'prop/calibration') return 'garment';
    return resolveAnnotationPresetGroupId(String(input.assetCategory || input.category || ''));
  }

  const domain = String(input.domain || input.context?.domain || '').trim().toLowerCase();
  const subCategory = String(input.subCategory || input.context?.subCategory || '').trim().toLowerCase();
  const packId = String(input.packId || '').trim();
  const targetId = String(input.targetId || input.id || '').trim().toLowerCase();

  if (isAvatarOrHairDescriptor({ domain, subCategory, packId, targetId })) {
    return 'garment';
  }

  const candidates = [
    input.assetCategory,
    input.context?.assetCategory,
    input.category,
    domain,
    input.domainLabel,
  ];

  for (const candidate of candidates) {
    const raw = String(candidate || '').trim();
    if (!raw) continue;
    const lower = raw.toLowerCase();
    if (hasOwn(CATEGORY_TO_PRESET_GROUP, lower)) return CATEGORY_TO_PRESET_GROUP[lower];
    if (hasOwn(DOMAIN_TO_PRESET_GROUP, lower)) return DOMAIN_TO_PRESET_GROUP[lower];
    if (hasOwn(ZH_CATEGORY_TO_PRESET_GROUP, raw)) return ZH_CATEGORY_TO_PRESET_GROUP[raw];
  }

  return 'general';
}

/**
 * Resolve full preset bundle for a showcase category string or target descriptor.
 * Specific categories expose their own primary presets plus collapsible general
 * presets; fallback/general categories (`weather_curtain`, `narrative`, unknown)
 * surface the general presets directly as primary with no duplicate secondary group.
 */
export function resolveAnnotationPresets(input) {
  const groupId = resolveAnnotationPresetGroupId(input);
  const group = ANNOTATION_PRESET_GROUPS[groupId] || ANNOTATION_PRESET_GROUPS.general;
  const isGeneralPrimary = groupId === 'general';
  return {
    groupId: group.id,
    badgeLabel: group.badgeLabel,
    title: group.title,
    primaryPresets: group.presets,
    secondaryPresets: isGeneralPrimary ? Object.freeze([]) : GENERAL_ANNOTATION_PRESETS,
    hasSecondary: !isGeneralPrimary,
  };
}

/**
 * Resolve a preset object by machine code (`bld_no_entrance`, etc.).
 */
export function getAnnotationPresetByCode(code) {
  const clean = String(code || '').trim();
  if (!clean || !hasOwn(ANNOTATION_PRESET_BY_CODE, clean)) return null;
  return ANNOTATION_PRESET_BY_CODE[clean];
}

/**
 * Resolve a preset object by Chinese label, preferring the active preset group
 * when multiple groups share a concise label (e.g. `遗留历史静态水体`).
 */
export function getAnnotationPresetByLabel(label, groupId = '') {
  const clean = String(label || '').trim();
  if (!clean || !hasOwn(_presetsByLabel, clean)) return null;
  const matches = _presetsByLabel[clean];
  if (groupId) {
    const preferred = matches.find((item) => item.groupId === groupId);
    if (preferred) return preferred;
  }
  return matches[0] || null;
}

/**
 * Normalize and deduplicate canonical issue codes from explicit codes + tag labels.
 */
export function resolveIssueCodes({ issueCodes = [], tags = [], groupId = '' } = {}) {
  const seen = new Set();
  const out = [];
  const pushCode = (raw) => {
    const clean = String(raw || '').trim();
    if (!clean || seen.has(clean)) return;
    seen.add(clean);
    out.push(clean);
  };

  if (Array.isArray(issueCodes)) {
    for (const code of issueCodes) {
      pushCode(code);
    }
  }

  if (Array.isArray(tags)) {
    for (const tag of tags) {
      const byCode = getAnnotationPresetByCode(tag);
      if (byCode) {
        pushCode(byCode.code);
        continue;
      }
      const byLabel = getAnnotationPresetByLabel(tag, groupId);
      if (byLabel) {
        // Avoid duplicating when an explicit code already covers this exact label
        const alreadyCovered = out.some((c) => ANNOTATION_PRESET_BY_CODE[c]?.label === byLabel.label);
        if (!alreadyCovered) pushCode(byLabel.code);
      }
    }
  }

  return out;
}

/**
 * Infer highest severity (`P0` > `P1` > `P2`) across selected preset codes/labels.
 * Returns `fallback` when no selected item carries a preset severity.
 */
export function inferSeverityFromPresets(codesOrLabels = [], { groupId = '', fallback = 'P1' } = {}) {
  let best = null;
  let bestRank = Infinity;

  for (const item of codesOrLabels || []) {
    const preset = getAnnotationPresetByCode(item) || getAnnotationPresetByLabel(item, groupId);
    if (!preset) continue;
    const rank = hasOwn(SEVERITY_RANK, preset.severity) ? SEVERITY_RANK[preset.severity] : Infinity;
    if (rank < bestRank) {
      bestRank = rank;
      best = preset.severity;
    }
  }

  return best || fallback;
}

/**
 * Summary counts per preset group for diagnostics and regression tests.
 */
export function getPresetCountsByGroup() {
  const counts = {};
  for (const [id, group] of Object.entries(ANNOTATION_PRESET_GROUPS)) {
    counts[id] = group.presets.length;
  }
  return Object.freeze(counts);
}
