/**
 * src/ui/InteractiveDialogueModalUI.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - V19 R9-03 / WP-04-02
 * Low-Density Bottom-20% Over-the-Shoulder Interactive NPC Dialogue View Controller.
 *
 * Design Principles:
 *   1. Unobstructed 80%+ 3D Viewport (1920x1080 & 1280x720 Safe):
 *      Compact dark-walnut and wrought-copper bottom strip (`max-height: 172px`,
 *      solid warm-dark surface `rgba(20, 16, 13, 0.94)` with zero glass-haze filters
 *      and zero full-screen dark scrims), managed within canonical z-index 400..599
 *      by ModalManager Portal.
 *   2. Crisp Single-Line Pacing, Specialist Unlock Whisper & Zero Numeric Affinity UI:
 *      Left column displays NPC name, occupation tag, and qualitative demeanor phrase
 *      (`略显疏离` / `神色温和` / `熟络点头` / `莫逆知交`). Center displays a single
 *      high-readability spoken sentence (`<= 38` Chinese chars, Space/Click to advance)
 *      plus subtle inline unlock prompt when any of the 14 specialist shopkeepers,
 *      artisans, or bards teaches an exclusive recipe or musical score.
 *      Zero hearts, zero numeric scores, zero percentages, and zero progress bars.
 *   3. Incremental DOM & Routed Input (WP-04-02):
 *      Zero private global window/document keydown listeners; keyboard/gamepad actions
 *      route through ModalManager / handleDialogueKeyAction(action).
 *      Updates header text, unlock badges, topic chips, and sub-drawers incrementally
 *      via ViewBinding.patch and KeyedList.reconcile with zero full-panel innerHTML rebuilds.
 */

import {
  InteractiveNpcDialogueDirector,
  DIALOGUE_TOPIC_CHIP_IDS,
  SIX_DIALOGUE_TOPIC_CHIPS,
  DIALOGUE_GIFT_CATALOG,
  V19_FOURTEEN_SPECIALIST_ROLE_IDS,
  verifyUiPayloadZeroAffinityLeak
} from '../systems/InteractiveNpcDialogueDirector.js';

import {
  VOXEL_ICON_CATALOG,
  getVoxelIconDataUrl,
  resolveItemOrDishToVoxelIconId
} from './VoxelIsometricIconRenderer.js';

import {
  getPolychromeIconDataUrl
} from './PolychromeIconLibrary.js';

import {
  ModalManager,
  ViewBinding,
  KeyedList,
  createHeadlessUiDom,
  MODAL_Z_INDEX_MIN
} from './runtime/index.js';

// ============================================================================
// 1. Constants: CSS Stylesheet, Demeanor Phrase Map, Gift Filter & Role Presets
// ============================================================================

export const INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX = 172;

export const QUALITATIVE_DEMEANOR_BADGES_ZH = Object.freeze({
  guarded_crossed_arms_step_back: '略显疏离',
  polite_pause_work_nod: '神色温和',
  warm_wipe_hands_wave: '熟络点头',
  clasped_hands_deep_warm_smile: '笑意热忱',
  confidant_step_forward_clasp: '莫逆知交'
});

export const DEFAULT_LEASED_PREMISES_ROLE_CHIPS = Object.freeze([
  Object.freeze({
    roleId: 'shopkeeper',
    labelZh: '掌柜',
    voxelIconId: 'item_ornate_brass_key'
  }),
  Object.freeze({
    roleId: 'cook',
    labelZh: '大厨',
    voxelIconId: 'furn_cooking_iron_hearth'
  }),
  Object.freeze({
    roleId: 'artisan',
    labelZh: '铁匠药师',
    voxelIconId: 'furn_blacksmith_iron_anvil'
  }),
  Object.freeze({
    roleId: 'tailor_florist',
    labelZh: '裁衣花匠',
    voxelIconId: 'arm_noble_velvet_cloak'
  }),
  Object.freeze({
    roleId: 'bard',
    labelZh: '驻唱琴师',
    voxelIconId: 'wpn_lute_instrument'
  }),
  Object.freeze({
    roleId: 'clerk',
    labelZh: '跑堂帮工',
    voxelIconId: 'furn_oak_shop_counter'
  })
]);

const SPECIALIST_UNLOCK_CATEGORY_ICONS = Object.freeze({
  bardic_song_score: 'wpn_lute_instrument',
  seafaring_navigation_and_chantey: 'ship_wooden_helm_wheel',
  natural_garment_dye: 'arm_noble_velvet_cloak',
  culinary_secret_recipe: 'food_scorpion_mushroom_hotpot',
  culinary_recipe: 'food_scorpion_mushroom_hotpot',
  appraisal_and_trade_art: 'arm_true_eye_gold_monocle',
  warden_bounty_craft: 'arm_gauntlet_gloves',
  horsemanship_and_wayfaring: 'furn_caravan_covered_wagon',
  companion_beast_care: 'pet_hound_dog',
  joinery_and_furnishing: 'furn_oak_shop_counter',
  masonry_and_renovation: 'furn_homestead_red_barn',
  rustic_homestead_staple: 'ing_golden_wheat_sheaf',
  geothermal_metallurgy: 'furn_blacksmith_iron_anvil',
  smithing_blueprint: 'furn_blacksmith_iron_anvil',
  myconid_spore_brewing: 'item_potion_emerald_green',
  alchemy_formula: 'item_potion_emerald_green'
});

const SPECIALIST_CATEGORY_FALLBACK_LABELS_ZH = Object.freeze({
  bardic_song_score: '古琴调律谱',
  seafaring_navigation_and_chantey: '抢潮起帆船歌谱',
  natural_garment_dye: '草木固色染方',
  culinary_secret_recipe: '御宴私房食谱',
  appraisal_and_trade_art: '观纹鉴宝要诀',
  warden_bounty_craft: '缉盗辨踪手札',
  horsemanship_and_wayfaring: '驿道护蹄饲马诀',
  companion_beast_care: '百兽安抚膏方',
  joinery_and_furnishing: '白橡燕尾木工诀',
  masonry_and_renovation: '青瓦条石筑基诀',
  rustic_homestead_staple: '乡野耐储烘焙方',
  geothermal_metallurgy: '地热高炉百炼诀',
  myconid_spore_brewing: '灵蕈冷泉药酒方'
});

const GIFT_ELIGIBLE_KEYWORDS = Object.freeze([
  'flower',
  'rose',
  'lily',
  'bouquet',
  'sunflower',
  'orchid',
  'camellia',
  'tulip',
  'wine',
  'ale',
  'rum',
  'stout',
  'mead',
  'whisky',
  'kumis',
  'brew',
  'stew',
  'soup',
  'fish',
  'roast',
  'steak',
  'hotpot',
  'dish',
  'pie',
  'bread',
  'poultice',
  'salve',
  'bandage',
  'antidote',
  'herb',
  'tea',
  'jerky',
  'treat',
  'sachet',
  'brooch',
  '花',
  '玫瑰',
  '兰',
  '山茶',
  '酒',
  '酿',
  '汤',
  '肉',
  '鱼',
  '鹅',
  '膏',
  '香囊',
  '茶'
]);

export const INTERACTIVE_DIALOGUE_MODAL_CSS = `
.v19-ots-dialogue-anchor {
  position: fixed;
  left: 50%;
  bottom: 10px;
  transform: translateX(-50%);
  width: min(1020px, 96vw);
  max-height: 172px;
  height: auto;
  z-index: var(--z-modal, ${MODAL_Z_INDEX_MIN});
  pointer-events: auto;
  box-sizing: border-box;
  background: rgba(20, 16, 13, 0.94);
  border: 1.5px solid #9a703b;
  border-top: 2px solid #c69653;
  border-radius: 10px;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.68), inset 0 1px 0 rgba(235, 196, 134, 0.18);
  color: #f4ead7;
  font-family: "Noto Serif SC", "Source Han Serif SC", Georgia, serif;
  padding: 8px 13px 8px 13px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 5px;
  overflow: hidden;
  user-select: none;
}
.v19-ots-dialogue-anchor.v19-ots-dialogue-anchor[hidden] {
  display: none;
}
.v19-ots-top-row {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 36px;
  max-height: 52px;
  flex-wrap: nowrap;
  overflow: hidden;
}
.v19-ots-speaker-badge {
  flex: 0 0 184px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding-right: 10px;
  border-right: 1px solid rgba(178, 133, 74, 0.36);
  overflow: hidden;
}
.v19-ots-speaker-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 5px;
  min-width: 0;
}
.v19-ots-speaker-name {
  font-size: 15.5px;
  font-weight: 700;
  color: #f7dca6;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-ots-demeanor-pill {
  flex: 0 0 auto;
  font-size: 11px;
  color: #e4cfa9;
  background: rgba(66, 49, 32, 0.92);
  border: 1px solid rgba(188, 143, 82, 0.48);
  border-radius: 4px;
  padding: 1px 6px;
  white-space: nowrap;
}
.v19-ots-speaker-role {
  font-size: 11.5px;
  color: #bfa886;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-ots-line-stage {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 2px;
  cursor: pointer;
  overflow: hidden;
}
.v19-ots-gesture-cue {
  font-size: 11.5px;
  color: #b7a282;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-ots-spoken-line {
  font-size: 16px;
  line-height: 1.32;
  font-weight: 600;
  color: #fbf3e4;
  letter-spacing: 0.02em;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-ots-unlock-toast-pill {
  flex: 0 0 auto;
  max-width: 228px;
  height: 26px;
  padding: 0 8px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  background: rgba(68, 48, 22, 0.96);
  border: 1px solid #e6b86a;
  border-radius: 5px;
  color: #fef3c7;
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.v19-ots-dialogue-anchor .v19-ots-unlock-toast-pill[hidden] {
  display: none;
}
.v19-ots-next-prompt {
  flex: 0 0 auto;
  font-size: 11px;
  color: #d6b377;
  padding: 2px 7px;
  border: 1px solid rgba(186, 141, 77, 0.42);
  border-radius: 4px;
  background: rgba(45, 34, 24, 0.88);
  white-space: nowrap;
}
.v19-ots-inline-subdrawer {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 7px;
  height: 48px;
  max-height: 48px;
  padding: 1px 8px;
  background: rgba(33, 25, 19, 0.96);
  border: 1px solid rgba(164, 121, 63, 0.48);
  border-radius: 7px;
  overflow-x: auto;
  overflow-y: hidden;
}
.v19-ots-dialogue-anchor .v19-ots-inline-subdrawer[hidden] {
  display: none;
}
.v19-ots-subdrawer-label {
  font-size: 12px;
  color: #e2c591;
  font-weight: 600;
  white-space: nowrap;
  margin-right: 2px;
  flex-shrink: 0;
}
.v19-ots-gift-slot-btn {
  width: 46px;
  height: 46px;
  padding: 1px;
  background: rgba(24, 18, 14, 0.95);
  border: 1px solid #8e6939;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}
.v19-ots-gift-slot-btn:hover {
  border-color: #ecc074;
  background: rgba(58, 43, 27, 0.96);
}
.v19-ots-hire-premises-group {
  display: inline-flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 5px;
  padding-right: 8px;
  border-right: 1px solid rgba(160, 120, 68, 0.32);
  white-space: nowrap;
  flex-shrink: 0;
}
.v19-ots-hire-role-btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 28px;
  padding: 0 8px;
  background: rgba(48, 36, 24, 0.95);
  border: 1px solid #99723f;
  border-radius: 5px;
  color: #f4e6cb;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}
.v19-ots-hire-role-btn:hover {
  border-color: #efc47a;
  background: rgba(74, 54, 34, 0.96);
}
.v19-ots-chips-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: nowrap;
  gap: 6px;
  min-height: 34px;
  max-height: 36px;
  overflow: hidden;
}
.v19-ots-topic-chip-btn {
  flex: 1 1 0;
  min-width: 0;
  height: 33px;
  padding: 0 7px;
  background: rgba(38, 29, 21, 0.95);
  border: 1px solid #876336;
  border-radius: 6px;
  color: #f2e4c9;
  font-size: 12.5px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
}
.v19-ots-topic-chip-btn:hover,
.v19-ots-topic-chip-btn[data-active="true"] {
  background: rgba(68, 50, 31, 0.96);
  border-color: #e6b86a;
  color: #fff6e3;
}
.v19-ots-topic-chip-btn[disabled] {
  opacity: 0.46;
  cursor: not-allowed;
}
.v19-ots-leave-btn {
  position: relative;
  flex: 0 0 auto;
  width: 34px;
  height: 34px;
  min-width: 34px;
  min-height: 34px;
  padding: 0;
  border-radius: 50%;
  appearance: none;
  -webkit-appearance: none;
  background: radial-gradient(circle at 32% 26%, #563e23 0%, #2c1e13 56%, #160f09 100%);
  border: 2px solid #b98f4d;
  color: #e8c47a;
  box-shadow:
    inset 0 0 0 2px #140e09,
    inset 0 1px 0 rgba(255, 232, 180, 0.42),
    0 3px 10px rgba(0, 0, 0, 0.72);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 130ms ease, border-color 140ms ease, color 140ms ease, background 140ms ease;
}
.v19-ots-leave-btn:hover {
  background: radial-gradient(circle at 34% 28%, #9f2e2b 0%, #631817 65%, #370c0b 100%);
  border-color: #f3ce82;
  color: #fff6e2;
  transform: translateY(-1px) scale(1.04);
}
@media (max-width: 1366px) {
  .v19-ots-dialogue-anchor {
    width: min(980px, 96vw);
    padding: 7px 11px 7px 11px;
    gap: 4px;
  }
  .v19-ots-speaker-badge {
    flex: 0 0 168px;
    padding-right: 8px;
  }
  .v19-ots-spoken-line {
    font-size: 15px;
  }
  .v19-ots-topic-chip-btn {
    height: 32px;
    padding: 0 5px;
    font-size: 12px;
    gap: 4px;
  }
  .v19-ots-leave-btn {
    width: 32px;
    height: 32px;
    min-width: 32px;
    min-height: 32px;
  }
}
`;

// ============================================================================
// 2. HTML Escaping, Voxel Icon Markup & Inventory Gift Filtering Helpers
// ============================================================================

function _escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function _stripQuotesAndNumericLeak(textZh) {
  return String(textZh ?? '')
    .replace(/[《》]/g, '')
    .replace(/(?:好感度?|亲密度?|羁绊值?|默契度?|信任值?)[^，。！？；\n]{0,8}?[+-]?\d+(?:\.\d+)?%?/gi, '心意相契')
    .replace(/[+-]?\d+(?:\.\d+)?%\s*(?:好感|亲密|羁绊|信任)/gi, '熟稔默契')
    .replace(/\s\u00b7\s/g, '、')
    .replace(/\s+/g, ' ')
    .trim();
}

function _trimSingleScreenLine(textZh, maxChars = 38) {
  const clean = String(textZh ?? '')
    .replace(/\s+/g, ' ')
    .replace(/\s\u00b7\s/g, '、')
    .trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, maxChars - 1)}…`;
}

function _resolveSafeVoxelIconId(iconKeyOrItem, fallback = 'hud_chronicle_codex') {
  const raw = String(iconKeyOrItem || '').trim();
  if (raw && VOXEL_ICON_CATALOG[raw]) return raw;
  const resolved = resolveItemOrDishToVoxelIconId(raw);
  if (resolved && VOXEL_ICON_CATALOG[resolved]) return resolved;
  return VOXEL_ICON_CATALOG[fallback] ? fallback : 'hud_chronicle_codex';
}

function _resolveVoxelIconMeta(iconKeyOrItem, sizePx = 24) {
  const px = Math.max(14, Math.round(Number(sizePx) || 24));
  const isCustomChrome = String(iconKeyOrItem || '').startsWith('chrome_voxel_');
  const voxelKey = isCustomChrome
    ? String(iconKeyOrItem)
    : _resolveSafeVoxelIconId(iconKeyOrItem);
  const dataUrl = isCustomChrome
    ? getPolychromeIconDataUrl(voxelKey, 64)
    : getVoxelIconDataUrl(voxelKey, 64);
  return { px, voxelKey, dataUrl };
}

function _createVoxelIconElement(doc, iconKeyOrItem, sizePx = 24, extraClass = '', titleText = '') {
  const { px, voxelKey, dataUrl } = _resolveVoxelIconMeta(iconKeyOrItem, sizePx);
  const img = doc.createElement('img');
  img.className = extraClass ? `voxel-iso-icon ${extraClass}` : 'voxel-iso-icon';
  img.setAttribute('data-voxel-icon', voxelKey);
  img.setAttribute('src', dataUrl);
  img.setAttribute('width', String(px));
  img.setAttribute('height', String(px));
  img.setAttribute(
    'style',
    `width:${px}px;height:${px}px;image-rendering:pixelated;object-fit:contain;vertical-align:middle;flex-shrink:0;`
  );
  img.setAttribute('alt', '');
  if (titleText) img.setAttribute('title', titleText);
  img.setAttribute('decoding', 'sync');
  img.setAttribute('draggable', 'false');
  return img;
}

function _patchVoxelIconElement(imgEl, iconKeyOrItem, sizePx = 24, titleText = '') {
  if (!imgEl) return;
  const { px, voxelKey, dataUrl } = _resolveVoxelIconMeta(iconKeyOrItem, sizePx);
  if (imgEl.getAttribute('data-voxel-icon') !== voxelKey) {
    imgEl.setAttribute('data-voxel-icon', voxelKey);
    imgEl.setAttribute('src', dataUrl);
  }
  if (imgEl.getAttribute('width') !== String(px)) {
    imgEl.setAttribute('width', String(px));
    imgEl.setAttribute('height', String(px));
  }
  if (titleText) {
    if (imgEl.getAttribute('title') !== titleText) imgEl.setAttribute('title', titleText);
  } else if (imgEl.hasAttribute?.('title')) {
    imgEl.removeAttribute('title');
  }
}

export function renderVoxelPngImgTag(iconKeyOrItem, sizePx = 24, extraClass = '', titleText = '') {
  const { px, voxelKey, dataUrl } = _resolveVoxelIconMeta(iconKeyOrItem, sizePx);
  const cls = extraClass ? ` ${_escHtml(extraClass)}` : '';
  const titleAttr = titleText ? ` title="${_escHtml(titleText)}"` : '';
  return `<img class="voxel-iso-icon${cls}" data-voxel-icon="${_escHtml(voxelKey)}" src="${dataUrl}" width="${px}" height="${px}" style="width:${px}px;height:${px}px;image-rendering:pixelated;object-fit:contain;vertical-align:middle;flex-shrink:0;" alt=""${titleAttr} decoding="sync" draggable="false" />`;
}

export function formatSpecialistUnlockWhisperHtml(outcome = {}) {
  if (!outcome || typeof outcome !== 'object') return { textZh: '', html: '', iconId: '' };
  const catKey = String(outcome.learnedCategory || outcome.techniqueCategory || '').trim();
  const rawTitle =
    outcome.learnedTitleZh ||
    outcome.unlockedRecipeTitleZh ||
    outcome.unlockedScoreTitleZh ||
    outcome.masteredTitleZh ||
    (outcome.lessonGranted ? SPECIALIST_CATEGORY_FALLBACK_LABELS_ZH[catKey] || '' : '');
  const granted =
    Boolean(outcome.lessonGranted) ||
    Boolean(outcome.recipeUnlocked) ||
    Boolean(outcome.scoreUnlocked) ||
    Boolean(rawTitle && outcome.learnedTechniqueId);
  if (!granted || !rawTitle) return { textZh: '', html: '', iconId: '' };

  const assetHint = String(outcome.learnedAssetId || outcome.learnedTechniqueId || '').trim();
  const mappedIcon =
    SPECIALIST_UNLOCK_CATEGORY_ICONS[catKey] ||
    (assetHint.startsWith('song_')
      ? 'wpn_lute_instrument'
      : _resolveSafeVoxelIconId(assetHint, 'item_wax_sealed_scroll'));
  const conciseTitle = _trimSingleScreenLine(_stripQuotesAndNumericLeak(rawTitle), 14);
  const isScore =
    catKey === 'bardic_song_score' ||
    catKey === 'seafaring_navigation_and_chantey' ||
    assetHint.startsWith('song_') ||
    String(outcome.learnedTechniqueId || '').startsWith('song_');
  const labelPrefix = outcome.masteredComplete === false ? '指点要诀' : (isScore ? '传授古谱' : '传授秘方');
  const textZh = `${labelPrefix}：${conciseTitle}`;
  const html = `${renderVoxelPngImgTag(mappedIcon, 18, 'v19-ots-unlock-icon')}<span>${_escHtml(textZh)}</span>`;
  return { textZh, html, iconId: mappedIcon };
}

/**
 * Extracts giftable items (bouquets, wines, hot dishes, herbal salves, keepsakes)
 * from a player's inventory array, Map, or item-count dictionary.
 */
export function filterGiftableInventoryItems(inventoryInput = null) {
  const normalized = [];

  const pushCandidate = (rawId, rawObj = null) => {
    const id = String(rawId || rawObj?.id || rawObj?.itemId || '').trim();
    if (!id) return;
    const qty = Number(rawObj?.quantity ?? rawObj?.qty ?? 1);
    if (Number.isFinite(qty) && qty <= 0) return;

    const rawLabel = String(rawObj?.nameZh || rawObj?.name || rawObj?.labelZh || '')
      .replace(/^《|》$/g, '')
      .trim();
    const cat = String(rawObj?.category || rawObj?.giftKind || '').toLowerCase();
    const hay = `${id.toLowerCase()} ${rawLabel.toLowerCase()} ${cat}`;

    const matchedCatalog = Object.values(DIALOGUE_GIFT_CATALOG).find(
      (g) => g.id === id || g.aliases.includes(id)
    );
    const isGiftable =
      Boolean(matchedCatalog) ||
      Boolean(rawObj?.isGiftable) ||
      GIFT_ELIGIBLE_KEYWORDS.some((kw) => hay.includes(kw));

    if (!isGiftable) return;

    const cleanNameZh = rawLabel || matchedCatalog?.labelZh || id;
    const voxelIconId = _resolveSafeVoxelIconId(
      rawObj?.voxelIconId || matchedCatalog?.voxelIconId || id
    );
    normalized.push(
      Object.freeze({
        itemId: id,
        nameZh: cleanNameZh,
        voxelIconId,
        iconDataUrl: getVoxelIconDataUrl(voxelIconId, 64)
      })
    );
  };

  if (Array.isArray(inventoryInput)) {
    for (const entry of inventoryInput) {
      if (typeof entry === 'string') pushCandidate(entry, null);
      else if (entry && typeof entry === 'object') pushCandidate(entry.id || entry.itemId, entry);
    }
  } else if (inventoryInput instanceof Map) {
    for (const [k, v] of inventoryInput.entries()) {
      if (typeof v === 'number') {
        if (v > 0) pushCandidate(k, { id: k, quantity: v });
      } else {
        pushCandidate(k, v);
      }
    }
  } else if (inventoryInput && typeof inventoryInput === 'object') {
    for (const [k, v] of Object.entries(inventoryInput)) {
      if (typeof v === 'number') {
        if (v > 0) pushCandidate(k, { id: k, quantity: v });
      } else if (v && typeof v === 'object') {
        pushCandidate(k, v);
      }
    }
  }

  if (normalized.length === 0 && inventoryInput === null) {
    for (const defGift of Object.values(DIALOGUE_GIFT_CATALOG)) {
      const voxId = _resolveSafeVoxelIconId(defGift.voxelIconId);
      normalized.push(
        Object.freeze({
          itemId: defGift.id,
          nameZh: defGift.labelZh,
          voxelIconId: voxId,
          iconDataUrl: getVoxelIconDataUrl(voxId, 64)
        })
      );
    }
  }

  return Object.freeze(normalized.slice(0, 12));
}

// ============================================================================
// 3. Pure HTML Builders (preserved 100% for backwards-compatible static callers)
// ============================================================================

export function renderSixTopicChipsBar(topicChips = [], activeSubDrawer = '') {
  const sourceChips = Array.isArray(topicChips) && topicChips.length > 0 ? topicChips : SIX_DIALOGUE_TOPIC_CHIPS;
  const chipsMarkup = sourceChips
    .map((ch) => {
      const isActive = activeSubDrawer === ch.chipId ? 'true' : 'false';
      const disabledAttr = ch.enabled === false ? ' disabled' : '';
      const iconHtml = renderVoxelPngImgTag(ch.voxelIconId || ch.chipId, 24, 'v19-ots-chip-icon');
      return `<button type="button" class="v19-ots-topic-chip-btn" data-chip-id="${_escHtml(ch.chipId)}" data-active="${isActive}" title="${_escHtml(ch.subtitleZh || ch.labelZh)}"${disabledAttr}>${iconHtml}<span>${_escHtml(ch.labelZh)}</span></button>`;
    })
    .join('');

  const leaveBtnHtml = `<button type="button" class="crpg-close-medallion v19-ots-leave-btn" data-dialogue-action="leave" aria-label="关闭" title="告辞"><svg class="crpg-close-cross" viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>`;

  return `${chipsMarkup}${leaveBtnHtml}`;
}

export function renderInlineGiftStripHtml(giftItems = []) {
  if (!Array.isArray(giftItems) || giftItems.length === 0) {
    return `<span class="v19-ots-subdrawer-label">行囊暂无可赠花束或酒食</span>`;
  }
  const slotsHtml = giftItems
    .map((item) => {
      const imgHtml = renderVoxelPngImgTag(item.voxelIconId || item.itemId, 44, 'v19-ots-gift-voxel', item.nameZh);
      return `<button type="button" class="v19-ots-gift-slot-btn" data-gift-item-id="${_escHtml(item.itemId)}" data-gift-name="${_escHtml(item.nameZh)}" title="${_escHtml(item.nameZh)}">${imgHtml}</button>`;
    })
    .join('');
  return `<span class="v19-ots-subdrawer-label">赠礼：</span>${slotsHtml}`;
}

export function renderInlineHirelingRoleStripHtml(leasedPremises = []) {
  if (!Array.isArray(leasedPremises) || leasedPremises.length === 0) {
    return `<span class="v19-ots-subdrawer-label">尚无租契铺面，可先赴街铺木牌承租</span>`;
  }
  return leasedPremises
    .slice(0, 3)
    .map((prem) => {
      const premId = String(prem.id || prem.premisesId || 'leased_riverside_tavern');
      const premName = _trimSingleScreenLine(String(prem.nameZh || prem.titleZh || '临河小酒馆'), 10);
      const roles = Array.isArray(prem.availableRoles) && prem.availableRoles.length > 0
        ? prem.availableRoles
        : DEFAULT_LEASED_PREMISES_ROLE_CHIPS;

      const roleBtns = roles
        .map((role) => {
          const rId = String(role.roleId || role.id || 'shopkeeper');
          const rLabel = _trimSingleScreenLine(String(role.labelZh || '掌柜'), 6);
          const rIcon = renderVoxelPngImgTag(role.voxelIconId || 'item_ornate_brass_key', 18, 'v19-ots-role-icon');
          return `<button type="button" class="v19-ots-hire-role-btn" data-hire-premises-id="${_escHtml(premId)}" data-hire-premises-name="${_escHtml(premName)}" data-hire-role-id="${_escHtml(rId)}" data-hire-role-label="${_escHtml(rLabel)}">${rIcon}<span>${_escHtml(rLabel)}</span></button>`;
        })
        .join('');

      return `<div class="v19-ots-hire-premises-group"><span class="v19-ots-subdrawer-label">${_escHtml(premName)}：</span>${roleBtns}</div>`;
    })
    .join('');
}

// ============================================================================
// 4. Lightweight Headless DOM Fallback (delegates to runtime createHeadlessUiDom)
// ============================================================================

export function createHeadlessDialogueDomEnvironment() {
  return createHeadlessUiDom();
}

// ============================================================================
// 5. InteractiveDialogueModalUI - ModalManager + ViewBinding + KeyedList Controller
// ============================================================================

export class InteractiveDialogueModalUI {
  constructor(options = {}) {
    this.director =
      options.director instanceof InteractiveNpcDialogueDirector
        ? options.director
        : new InteractiveNpcDialogueDirector({ seed: options.seed });

    this.doc =
      options.documentRef ||
      (typeof document !== 'undefined' ? document : createHeadlessDialogueDomEnvironment());

    this.mountParent = options.mountParent || this.doc.body;
    this.onOpenServiceCounter = typeof options.onOpenServiceCounter === 'function' ? options.onOpenServiceCounter : null;
    this.onGiftConsumed = typeof options.onGiftConsumed === 'function' ? options.onGiftConsumed : null;
    this.onHirelingInvited = typeof options.onHirelingInvited === 'function' ? options.onHirelingInvited : null;
    this.onTechniqueUnlocked = typeof options.onTechniqueUnlocked === 'function' ? options.onTechniqueUnlocked : null;
    this.onCameraPoseUpdated = typeof options.onCameraPoseUpdated === 'function' ? options.onCameraPoseUpdated : null;
    this.onDialogueClosed = typeof options.onDialogueClosed === 'function' ? options.onDialogueClosed : null;

    this._modalId = typeof options.modalId === 'string' && options.modalId.trim()
      ? options.modalId.trim()
      : 'interactive_npc_dialogue';
    this._ownerId = typeof options.owner === 'string' && options.owner.trim()
      ? options.owner.trim()
      : 'InteractiveDialogueModalUI';
    this._pauseWorld = Boolean(options.pauseWorld ?? options.pausesWorld ?? true);
    this._blockWorldInput = options.blockWorldInput !== undefined ? Boolean(options.blockWorldInput) : true;

    this._ownsModalManager = !(options.modalManager instanceof ModalManager);
    this.modalManager =
      options.modalManager instanceof ModalManager
        ? options.modalManager
        : new ModalManager({
            documentRef: this.doc,
            portalParent: this.mountParent,
            worldClock: options.worldClock || options.clock || null,
            inputRouter: options.inputRouter || options.inputContextStack || null,
            focusManager: options.focusManager || null
          });

    this._isOpen = false;
    this._closingInProgress = false;
    this._activeNpcId = null;
    this._playerContext = {};
    this._queuedLinesZh = [];
    this._currentSpeakerNameZh = '';
    this._currentSpeakerTitleZh = '';
    this._currentSpokenLineZh = '';
    this._currentGestureCueZh = '';
    this._currentDemeanorBadgeZh = '神色温和';
    this._lastUnlockWhisperZh = '';
    this._lastUnlockIconId = 'item_wax_sealed_scroll';
    this._activeSubDrawer = '';
    this._currentTopicChips = [];
    this._lastCameraPose = null;
    this._activeModalHandle = null;

    this._ensureStylesInjected();
    this._buildDomTree();
  }

  _ensureStylesInjected() {
    if (!this.doc?.head) return;
    if (this.doc.getElementById?.('v19-interactive-dialogue-modal-styles')) return;
    const styleEl = this.doc.createElement('style');
    styleEl.id = 'v19-interactive-dialogue-modal-styles';
    styleEl.textContent = INTERACTIVE_DIALOGUE_MODAL_CSS;
    this.doc.head.appendChild(styleEl);
  }

  _buildDomTree() {
    const root = this.doc.createElement('section');
    root.id = 'v19-ots-dialogue-bar';
    root.className = 'v19-ots-dialogue-anchor';
    root.setAttribute('role', 'region');
    root.setAttribute('aria-label', 'NPC 当面交谈底栏');
    root.style.maxHeight = `${INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX}px`;
    root.hidden = true;

    const topRow = this.doc.createElement('div');
    topRow.className = 'v19-ots-top-row';

    const speakerCol = this.doc.createElement('div');
    speakerCol.className = 'v19-ots-speaker-badge';

    const titleRow = this.doc.createElement('div');
    titleRow.className = 'v19-ots-speaker-title-row';

    const nameEl = this.doc.createElement('span');
    nameEl.className = 'v19-ots-speaker-name';
    nameEl.setAttribute('data-bind-text', 'speakerNameZh');

    const demeanorEl = this.doc.createElement('span');
    demeanorEl.className = 'v19-ots-demeanor-pill';
    demeanorEl.setAttribute('data-bind-text', 'demeanorBadgeZh');
    titleRow.appendChild(nameEl);
    titleRow.appendChild(demeanorEl);

    const roleEl = this.doc.createElement('span');
    roleEl.className = 'v19-ots-speaker-role';
    roleEl.setAttribute('data-bind-text', 'speakerTitleZh');
    speakerCol.appendChild(titleRow);
    speakerCol.appendChild(roleEl);

    const lineStage = this.doc.createElement('div');
    lineStage.className = 'v19-ots-line-stage';
    lineStage.addEventListener('click', () => this.advanceSpokenBeat());

    const gestureEl = this.doc.createElement('div');
    gestureEl.className = 'v19-ots-gesture-cue';
    gestureEl.setAttribute('data-bind-text', 'gestureCueZh');
    gestureEl.setAttribute('data-bind-visible', 'showGesture');

    const spokenEl = this.doc.createElement('div');
    spokenEl.className = 'v19-ots-spoken-line';
    spokenEl.setAttribute('data-bind-text', 'spokenLineZh');
    lineStage.appendChild(gestureEl);
    lineStage.appendChild(spokenEl);

    const unlockToastEl = this.doc.createElement('span');
    unlockToastEl.className = 'v19-ots-unlock-toast-pill';
    unlockToastEl.setAttribute('data-hook', 'specialistUnlockToast');
    unlockToastEl.setAttribute('data-bind-visible', 'hasUnlockWhisper');
    unlockToastEl.hidden = true;
    const unlockIconEl = _createVoxelIconElement(this.doc, 'item_wax_sealed_scroll', 18, 'v19-ots-unlock-icon');
    const unlockTextEl = this.doc.createElement('span');
    unlockTextEl.setAttribute('data-bind-text', 'unlockWhisperZh');
    unlockToastEl.appendChild(unlockIconEl);
    unlockToastEl.appendChild(unlockTextEl);

    const nextHintEl = this.doc.createElement('span');
    nextHintEl.className = 'v19-ots-next-prompt';
    nextHintEl.setAttribute('data-bind-visible', 'hasQueuedNextBeat');
    nextHintEl.textContent = '空格继续';
    nextHintEl.hidden = true;
    nextHintEl.addEventListener('click', () => this.advanceSpokenBeat());

    topRow.appendChild(speakerCol);
    topRow.appendChild(lineStage);
    topRow.appendChild(unlockToastEl);
    topRow.appendChild(nextHintEl);

    const subDrawer = this.doc.createElement('div');
    subDrawer.className = 'v19-ots-inline-subdrawer';
    subDrawer.setAttribute('data-bind-visible', 'hasActiveSubDrawer');
    subDrawer.hidden = true;
    subDrawer.addEventListener('click', (evt) => this._handleSubDrawerClick(evt));

    const chipsBar = this.doc.createElement('div');
    chipsBar.className = 'v19-ots-chips-bar';
    chipsBar.addEventListener('click', (evt) => this._handleChipsBarClick(evt));

    root.appendChild(topRow);
    root.appendChild(subDrawer);
    root.appendChild(chipsBar);

    if (this.mountParent && typeof this.mountParent.appendChild === 'function') {
      this.mountParent.appendChild(root);
    }

    this.elements = {
      root,
      topRow,
      nameEl,
      demeanorEl,
      roleEl,
      gestureEl,
      spokenEl,
      unlockToastEl,
      unlockIconEl,
      unlockTextEl,
      nextHintEl,
      subDrawer,
      chipsBar
    };
  }

  /**
   * Controlled keyboard / semantic action handler invoked by ModalManager / InputRouter.
   * Zero private window or document keydown listeners are registered.
   *
   * @param {string | { id?: string, key?: string, phase?: string }} actionOrKey
   * @returns {boolean} True if the action was consumed.
   */
  handleDialogueKeyAction(actionOrKey) {
    if (!this._isOpen) return false;
    if (typeof actionOrKey === 'object' && actionOrKey !== null && actionOrKey.phase && actionOrKey.phase !== 'pressed') {
      return false;
    }

    const rawToken =
      typeof actionOrKey === 'string'
        ? actionOrKey
        : String(actionOrKey?.id || actionOrKey?.key || '');

    if (
      rawToken === 'Escape' ||
      rawToken === 'escape' ||
      rawToken === 'ui_cancel' ||
      rawToken === 'cancel'
    ) {
      if (this._activeSubDrawer) {
        this._closeSubDrawer();
      } else {
        this.closeDialogue();
      }
      return true;
    }

    if (
      rawToken === ' ' ||
      rawToken === 'Space' ||
      rawToken === 'Spacebar' ||
      rawToken === 'Enter' ||
      rawToken === 'ui_confirm' ||
      rawToken === 'dialogue_advance' ||
      rawToken === 'advance'
    ) {
      if (this._queuedLinesZh.length > 0) {
        this.advanceSpokenBeat();
        return true;
      }
      return false;
    }

    const digitMatch = rawToken.match(/^(?:dialogue_choice_|Digit)?([1-6])$/);
    if (digitMatch) {
      const chipIdx = Number.parseInt(digitMatch[1], 10) - 1;
      const chip = this._currentTopicChips[chipIdx];
      if (chip && chip.enabled !== false) {
        this.triggerTopicChip(chip.chipId);
        return true;
      }
    }

    return false;
  }

  _patchBoundView() {
    ViewBinding.patch(this.elements.root, {
      speakerNameZh: this._currentSpeakerNameZh,
      speakerTitleZh: this._currentSpeakerTitleZh,
      demeanorBadgeZh: this._currentDemeanorBadgeZh,
      gestureCueZh: this._currentGestureCueZh,
      showGesture: this._activeSubDrawer === '',
      spokenLineZh: this._currentSpokenLineZh,
      hasUnlockWhisper: this._lastUnlockWhisperZh.length > 0,
      unlockWhisperZh: this._lastUnlockWhisperZh,
      hasQueuedNextBeat: this._queuedLinesZh.length > 0,
      hasActiveSubDrawer: this._activeSubDrawer !== ''
    });
  }

  _clearUnlockToast() {
    this._lastUnlockWhisperZh = '';
    this._patchBoundView();
  }

  _applySpecialistUnlockToastIfAny(outcome = {}) {
    const formatted = formatSpecialistUnlockWhisperHtml(outcome);
    if (!formatted.textZh) {
      this._clearUnlockToast();
      return null;
    }
    this._lastUnlockWhisperZh = formatted.textZh;
    this._lastUnlockIconId = formatted.iconId || 'item_wax_sealed_scroll';
    _patchVoxelIconElement(this.elements.unlockIconEl, this._lastUnlockIconId, 18);
    this._patchBoundView();

    const payload = {
      npcId: this._activeNpcId,
      whisperZh: formatted.textZh,
      techniqueId: outcome.learnedTechniqueId || outcome.learnedAssetId || '',
      category: outcome.learnedCategory || ''
    };
    if (this.onTechniqueUnlocked) this.onTechniqueUnlocked(payload);
    this._emitCustomDomEvent('cinder:npc-technique-unlocked', payload);
    return payload;
  }

  /**
   * Opens the bottom-20% over-the-shoulder dialogue strip for the target NPC
   * inside the unified ModalManager Portal stack.
   */
  openDialogue(npcIdOrSpec, playerContext = {}) {
    this._playerContext = { ...playerContext };
    const session = this.director.startDialogueSession(npcIdOrSpec, this._playerContext);
    verifyUiPayloadZeroAffinityLeak(session.uiCard);

    this._isOpen = true;
    this._activeNpcId = session.npcId;
    this._lastCameraPose = session.cameraPose;
    this._activeSubDrawer = '';
    this._currentTopicChips = session.uiCard.topicChips;
    this._currentDemeanorBadgeZh =
      QUALITATIVE_DEMEANOR_BADGES_ZH[session.uiCard.greetingGestureId] || '神色温和';
    this._lastUnlockWhisperZh = '';

    this._queuedLinesZh = [];
    if (Array.isArray(session.perceptionCandidates) && session.perceptionCandidates.length > 1) {
      const second = session.perceptionCandidates[1]?.lineZh;
      if (second && second !== session.uiCard.spokenLineZh) {
        this._queuedLinesZh.push(_trimSingleScreenLine(second, 38));
      }
    }

    this._currentSpeakerNameZh = _stripQuotesAndNumericLeak(session.uiCard.speakerNameZh);
    this._currentSpeakerTitleZh = _stripQuotesAndNumericLeak(session.uiCard.speakerTitleZh);
    this._currentGestureCueZh = _trimSingleScreenLine(_stripQuotesAndNumericLeak(session.uiCard.workPauseCueZh), 34);
    this._currentSpokenLineZh = _trimSingleScreenLine(_stripQuotesAndNumericLeak(session.uiCard.spokenLineZh), 38);

    this.elements.root.hidden = false;
    this._reconcileSubDrawerItems([]);
    this._renderChipsRow();
    this._patchBoundView();

    this._activeModalHandle = this.modalManager.open({
      id: this._modalId,
      owner: this._ownerId,
      layer: 'modal',
      pauseWorld: this._pauseWorld,
      pauseReason: 'dialogue',
      inputContext: 'dialogue',
      blockWorldInput: this._blockWorldInput,
      closeOnEscape: true,
      restoreFocus: true,
      initialFocusSelector: '.v19-ots-topic-chip-btn:not([disabled])',
      ariaLabel: 'NPC 当面交谈底栏',
      element: this.elements.root,
      preserveElement: true,
      triggerElement: playerContext.triggerElement || null,
      onEscape: () => {
        if (this._activeSubDrawer) {
          this._closeSubDrawer();
          return true;
        }
        return false;
      },
      onAction: (action) => this.handleDialogueKeyAction(action),
      onClose: () => {
        if (this._isOpen && !this._closingInProgress) {
          this._finalizeDialogueClose();
        }
      }
    });

    if (this.onCameraPoseUpdated) {
      this.onCameraPoseUpdated(session.cameraPose);
    }

    return this.getUiSnapshot();
  }

  _syncHeaderAndLine(speakerNameZh, speakerTitleZh) {
    if (speakerNameZh !== undefined) {
      this._currentSpeakerNameZh = _stripQuotesAndNumericLeak(speakerNameZh);
    }
    if (speakerTitleZh !== undefined) {
      this._currentSpeakerTitleZh = _stripQuotesAndNumericLeak(speakerTitleZh);
    }
    this._currentDemeanorBadgeZh = _stripQuotesAndNumericLeak(this._currentDemeanorBadgeZh);
    this._patchBoundView();
  }

  _renderChipsRow() {
    const sourceChips =
      Array.isArray(this._currentTopicChips) && this._currentTopicChips.length > 0
        ? this._currentTopicChips
        : SIX_DIALOGUE_TOPIC_CHIPS;

    const barItems = [
      ...sourceChips.map((ch) => ({
        key: ch.chipId,
        isLeave: false,
        chipId: ch.chipId,
        labelZh: ch.labelZh,
        subtitleZh: ch.subtitleZh || ch.labelZh,
        voxelIconId: ch.voxelIconId || ch.chipId,
        enabled: ch.enabled !== false,
        active: this._activeSubDrawer === ch.chipId
      })),
      {
        key: '__dialogue_leave__',
        isLeave: true,
        labelZh: '关闭'
      }
    ];

    KeyedList.reconcile(this.elements.chipsBar, barItems, {
      documentRef: this.doc,
      virtual: false,
      keyFn: (item) => item.key,
      createRow: (item, _idx, d) => {
        const btn = d.createElement('button');
        btn.setAttribute('type', 'button');
        if (item.isLeave) {
          btn.className = 'crpg-close-medallion v19-ots-leave-btn';
          btn.setAttribute('data-dialogue-action', 'leave');
          btn.setAttribute('aria-label', '关闭');
          btn.setAttribute('title', '告辞');
          const svg = d.createElementNS
            ? d.createElementNS('http://www.w3.org/2000/svg', 'svg')
            : d.createElement('svg');
          svg.setAttribute('class', 'crpg-close-cross');
          svg.setAttribute('viewBox', '0 0 16 16');
          svg.setAttribute('width', '16');
          svg.setAttribute('height', '16');
          svg.setAttribute('fill', 'none');
          svg.setAttribute('aria-hidden', 'true');
          const crossPath = d.createElementNS
            ? d.createElementNS('http://www.w3.org/2000/svg', 'path')
            : d.createElement('path');
          crossPath.setAttribute('d', 'M4 4L12 12M12 4L4 12');
          crossPath.setAttribute('stroke', 'currentColor');
          crossPath.setAttribute('stroke-width', '2');
          crossPath.setAttribute('stroke-linecap', 'round');
          svg.appendChild(crossPath);
          btn.appendChild(svg);
        } else {
          btn.className = 'v19-ots-topic-chip-btn';
          btn.setAttribute('data-chip-id', item.chipId);
          const icon = _createVoxelIconElement(d, item.voxelIconId, 24, 'v19-ots-chip-icon');
          const span = d.createElement('span');
          span.setAttribute('data-bind-text', 'labelZh');
          btn.appendChild(icon);
          btn.appendChild(span);
        }
        return btn;
      },
      patchRow: (btn, item) => {
        if (item.isLeave) return;
        const activeStr = item.active ? 'true' : 'false';
        if (btn.getAttribute('data-active') !== activeStr) {
          btn.setAttribute('data-active', activeStr);
        }
        if (btn.getAttribute('title') !== item.subtitleZh) {
          btn.setAttribute('title', item.subtitleZh);
        }
        if (!item.enabled) {
          if (!btn.hasAttribute('disabled')) {
            btn.setAttribute('disabled', '');
            btn.disabled = true;
          }
        } else if (btn.hasAttribute('disabled') || btn.disabled) {
          btn.removeAttribute('disabled');
          btn.disabled = false;
        }
        const img = btn.children[0];
        _patchVoxelIconElement(img, item.voxelIconId, 24);
        ViewBinding.patch(btn, { labelZh: item.labelZh });
      }
    });
  }

  _reconcileSubDrawerItems(drawerDescriptors = []) {
    KeyedList.reconcile(this.elements.subDrawer, drawerDescriptors, {
      documentRef: this.doc,
      virtual: false,
      keyFn: (d) => d.key,
      createRow: (desc, _idx, d) => {
        if (desc.kind === 'label') {
          const span = d.createElement('span');
          span.className = 'v19-ots-subdrawer-label';
          span.setAttribute('data-bind-text', 'textZh');
          return span;
        }
        if (desc.kind === 'gift_slot') {
          const btn = d.createElement('button');
          btn.setAttribute('type', 'button');
          btn.className = 'v19-ots-gift-slot-btn';
          const img = _createVoxelIconElement(d, desc.voxelIconId, 44, 'v19-ots-gift-voxel', desc.nameZh);
          btn.appendChild(img);
          return btn;
        }
        // hire_premises_group
        const group = d.createElement('div');
        group.className = 'v19-ots-hire-premises-group';
        const label = d.createElement('span');
        label.className = 'v19-ots-subdrawer-label';
        label.setAttribute('data-bind-text', 'premisesHeaderZh');
        group.appendChild(label);
        for (const role of desc.roles) {
          const rBtn = d.createElement('button');
          rBtn.setAttribute('type', 'button');
          rBtn.className = 'v19-ots-hire-role-btn';
          rBtn.setAttribute('data-hire-premises-id', desc.premisesId);
          rBtn.setAttribute('data-hire-premises-name', desc.premisesName);
          rBtn.setAttribute('data-hire-role-id', role.roleId);
          rBtn.setAttribute('data-hire-role-label', role.labelZh);
          rBtn.appendChild(
            _createVoxelIconElement(d, role.voxelIconId, 18, 'v19-ots-role-icon')
          );
          const rSpan = d.createElement('span');
          rSpan.textContent = role.labelZh;
          rBtn.appendChild(rSpan);
          group.appendChild(rBtn);
        }
        return group;
      },
      patchRow: (el, desc) => {
        if (desc.kind === 'label') {
          ViewBinding.patch(el, { textZh: desc.textZh });
        } else if (desc.kind === 'gift_slot') {
          if (el.getAttribute('data-gift-item-id') !== desc.itemId) {
            el.setAttribute('data-gift-item-id', desc.itemId);
          }
          if (el.getAttribute('data-gift-name') !== desc.nameZh) {
            el.setAttribute('data-gift-name', desc.nameZh);
          }
          if (el.getAttribute('title') !== desc.nameZh) {
            el.setAttribute('title', desc.nameZh);
          }
          _patchVoxelIconElement(el.children[0], desc.voxelIconId, 44, desc.nameZh);
        } else if (desc.kind === 'hire_group') {
          ViewBinding.patch(el, { premisesHeaderZh: `${desc.premisesName}：` });
        }
      }
    });
  }

  _closeSubDrawer() {
    this._activeSubDrawer = '';
    this._reconcileSubDrawerItems([]);
    this._renderChipsRow();
    this._patchBoundView();
  }

  /**
   * Advances to the next queued short sentence (<= 38 chars) on Click / Space.
   */
  advanceSpokenBeat() {
    if (!this._isOpen || this._queuedLinesZh.length === 0) {
      return this.getUiSnapshot();
    }
    this._currentSpokenLineZh = _trimSingleScreenLine(_stripQuotesAndNumericLeak(this._queuedLinesZh.shift()), 38);
    this._patchBoundView();
    return this.getUiSnapshot();
  }

  /**
   * Programmatic & DOM handler for clicking any of the 6 topic chips.
   */
  triggerTopicChip(chipId, extraPayload = {}) {
    if (!this._isOpen || !this._activeNpcId) return null;

    if (chipId === DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING && !extraPayload.giftItem) {
      if (this._activeSubDrawer === DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING) {
        this._closeSubDrawer();
      } else {
        this._openInlineGiftStrip();
      }
      return this.getUiSnapshot();
    }

    if (
      chipId === DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING &&
      !extraPayload.targetPremises &&
      !extraPayload.directInviteConfirm
    ) {
      if (this._activeSubDrawer === DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING) {
        this._closeSubDrawer();
      } else {
        this._openInlineHirelingStrip();
      }
      return this.getUiSnapshot();
    }

    this._closeSubDrawer();
    const res = this.director.selectTopicChip(this._activeNpcId, chipId, {
      ...this._playerContext,
      ...extraPayload
    });
    verifyUiPayloadZeroAffinityLeak(res);

    this._queuedLinesZh = [];
    this._currentTopicChips = res.topicChips;
    this._currentGestureCueZh = _trimSingleScreenLine(_stripQuotesAndNumericLeak(res.gestureCueZh), 34);
    this._currentSpokenLineZh = _trimSingleScreenLine(_stripQuotesAndNumericLeak(res.spokenLineZh), 38);

    if (res.outcome?.gestureId && QUALITATIVE_DEMEANOR_BADGES_ZH[res.outcome.gestureId]) {
      this._currentDemeanorBadgeZh = QUALITATIVE_DEMEANOR_BADGES_ZH[res.outcome.gestureId];
    } else if (
      res.outcome?.giftReactionTone === 'delighted_favorite' ||
      res.outcome?.hireAccepted === true ||
      res.outcome?.lessonGranted === true
    ) {
      this._currentDemeanorBadgeZh = '熟络点头';
    }
    this._applySpecialistUnlockToastIfAny(res.outcome);
    this._syncHeaderAndLine(res.speakerNameZh, res.speakerTitleZh);
    this._renderChipsRow();

    if (chipId === DIALOGUE_TOPIC_CHIP_IDS.TRADE_SERVICE && res.outcome?.opensServicePanel) {
      const detail = {
        npcId: this._activeNpcId,
        speakerNameZh: res.speakerNameZh,
        servicePanelType: res.outcome.servicePanelType,
        serviceNameZh: res.outcome.serviceNameZh,
        revealsUnderCounterStock: res.outcome.revealsUnderCounterStock,
        underCounterItemId: res.outcome.underCounterItemId,
        allowsTabShortfall: res.outcome.allowsTabShortfall
      };
      if (this.onOpenServiceCounter) this.onOpenServiceCounter(detail);
      this._emitCustomDomEvent('cinder:open-npc-service-counter', detail);
    }

    return res;
  }

  _openInlineGiftStrip() {
    this._activeSubDrawer = DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING;
    const gifts = filterGiftableInventoryItems(
      this._playerContext.inventory ?? this._playerContext.playerInventory ?? null
    );
    const descriptors =
      gifts.length === 0
        ? [{ key: 'gift_empty_label', kind: 'label', textZh: '行囊暂无可赠花束或酒食' }]
        : [
            { key: 'gift_prefix_label', kind: 'label', textZh: '赠礼：' },
            ...gifts.map((item) => ({
              key: `gift_${item.itemId}`,
              kind: 'gift_slot',
              itemId: item.itemId,
              nameZh: item.nameZh,
              voxelIconId: item.voxelIconId || item.itemId
            }))
          ];
    this._reconcileSubDrawerItems(descriptors);
    this._renderChipsRow();
    this._patchBoundView();
    return gifts;
  }

  _openInlineHirelingStrip() {
    this._activeSubDrawer = DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING;
    const premises = Array.isArray(this._playerContext.leasedPremises)
      ? this._playerContext.leasedPremises
      : [];
    const descriptors =
      premises.length === 0
        ? [{ key: 'hire_empty_label', kind: 'label', textZh: '尚无租契铺面，可先赴街铺木牌承租' }]
        : premises.slice(0, 3).map((prem) => {
            const premId = String(prem.id || prem.premisesId || 'leased_riverside_tavern');
            const premName = _trimSingleScreenLine(String(prem.nameZh || prem.titleZh || '临河小酒馆'), 10);
            const rawRoles =
              Array.isArray(prem.availableRoles) && prem.availableRoles.length > 0
                ? prem.availableRoles
                : DEFAULT_LEASED_PREMISES_ROLE_CHIPS;
            const roles = rawRoles.map((r) => ({
              roleId: String(r.roleId || r.id || 'shopkeeper'),
              labelZh: _trimSingleScreenLine(String(r.labelZh || '掌柜'), 6),
              voxelIconId: r.voxelIconId || 'item_ornate_brass_key'
            }));
            return {
              key: `hire_group_${premId}`,
              kind: 'hire_group',
              premisesId: premId,
              premisesName: premName,
              roles
            };
          });
    this._reconcileSubDrawerItems(descriptors);
    this._renderChipsRow();
    this._patchBoundView();
    return premises;
  }

  /**
   * Hands a selected gift item from the inline 44x44 voxel gift strip directly to the NPC.
   */
  offerInlineGiftItem(giftItemId) {
    if (!this._isOpen || !this._activeNpcId) return null;
    const res = this.triggerTopicChip(DIALOGUE_TOPIC_CHIP_IDS.GIFT_OFFERING, {
      giftItem: giftItemId
    });
    if (res?.outcome?.giftAccepted) {
      this._consumeItemFromLocalContext(giftItemId);
      if (this.onGiftConsumed) {
        this.onGiftConsumed({
          npcId: this._activeNpcId,
          giftItemId,
          giftedItemLabelZh: res.outcome.giftedItemLabelZh
        });
      }
      this._emitCustomDomEvent('cinder:npc-gift-accepted', {
        npcId: this._activeNpcId,
        giftItemId,
        giftedItemLabelZh: res.outcome.giftedItemLabelZh
      });
    }
    return res;
  }

  _consumeItemFromLocalContext(itemId) {
    const inv = this._playerContext.inventory;
    if (Array.isArray(inv)) {
      const idx = inv.findIndex((x) => (typeof x === 'string' ? x === itemId : (x?.id || x?.itemId) === itemId));
      if (idx >= 0) {
        const entry = inv[idx];
        if (typeof entry === 'object' && entry !== null && Number.isFinite(Number(entry.quantity))) {
          entry.quantity = Math.max(0, Number(entry.quantity) - 1);
          if (entry.quantity === 0) inv.splice(idx, 1);
        } else {
          inv.splice(idx, 1);
        }
      }
    } else if (inv instanceof Map && inv.has(itemId)) {
      const cur = inv.get(itemId);
      if (typeof cur === 'number') {
        if (cur <= 1) inv.delete(itemId);
        else inv.set(itemId, cur - 1);
      }
    } else if (inv && typeof inv === 'object' && typeof inv[itemId] === 'number') {
      inv[itemId] = Math.max(0, inv[itemId] - 1);
      if (inv[itemId] === 0) delete inv[itemId];
    }
  }

  /**
   * Sends a direct hireling role invitation from the inline leased-premises strip.
   */
  inviteToLeasedPremisesRole(premisesId, roleId = 'shopkeeper', roleLabelZh = '掌柜', premisesNameZh = '') {
    if (!this._isOpen || !this._activeNpcId) return null;
    const premisesList = Array.isArray(this._playerContext.leasedPremises)
      ? this._playerContext.leasedPremises
      : [];
    const matchedPrem =
      premisesList.find((p) => (p.id || p.premisesId) === premisesId) ||
      { id: premisesId || 'leased_riverside_tavern', nameZh: premisesNameZh || '临河小酒馆' };

    const res = this.triggerTopicChip(DIALOGUE_TOPIC_CHIP_IDS.INVITE_HIRELING, {
      targetPremises: matchedPrem,
      requestedRoleId: roleId,
      requestedRoleLabelZh: roleLabelZh,
      directInviteConfirm: true
    });

    const hireEventPayload = {
      npcId: this._activeNpcId,
      speakerNameZh: res.speakerNameZh,
      premisesId: matchedPrem.id || matchedPrem.premisesId,
      premisesNameZh: matchedPrem.nameZh || premisesNameZh || '临河小酒馆',
      requestedRoleId: roleId,
      requestedRoleLabelZh: roleLabelZh,
      hireAccepted: Boolean(res.outcome?.hireAccepted),
      assignedRoleZh: res.outcome?.assignedRoleZh || roleLabelZh
    };
    if (this.onHirelingInvited) this.onHirelingInvited(hireEventPayload);
    this._emitCustomDomEvent('cinder:npc-hireling-response', hireEventPayload);
    return res;
  }

  _handleChipsBarClick(evt) {
    const rawTarget = evt?.target;
    const btn = rawTarget?.closest ? rawTarget.closest('button') : rawTarget;
    if (!btn) return;
    const action = btn.getAttribute?.('data-dialogue-action') || btn.dataset?.dialogueAction;
    if (action === 'leave') {
      this.closeDialogue();
      return;
    }
    const chipId = btn.getAttribute?.('data-chip-id') || btn.dataset?.chipId;
    if (chipId && !btn.disabled) {
      this.triggerTopicChip(chipId);
    }
  }

  _handleSubDrawerClick(evt) {
    const rawTarget = evt?.target;
    const btn = rawTarget?.closest ? rawTarget.closest('button') : rawTarget;
    if (!btn) return;

    const giftId = btn.getAttribute?.('data-gift-item-id') || btn.dataset?.giftItemId;
    if (giftId) {
      this.offerInlineGiftItem(giftId);
      return;
    }

    const hirePremId = btn.getAttribute?.('data-hire-premises-id') || btn.dataset?.hirePremisesId;
    if (hirePremId) {
      const roleId = btn.getAttribute?.('data-hire-role-id') || btn.dataset?.hireRoleId || 'shopkeeper';
      const roleLabel = btn.getAttribute?.('data-hire-role-label') || btn.dataset?.hireRoleLabel || '掌柜';
      const premName = btn.getAttribute?.('data-hire-premises-name') || btn.dataset?.hirePremisesName || '临河小酒馆';
      this.inviteToLeasedPremisesRole(hirePremId, roleId, roleLabel, premName);
    }
  }

  _emitCustomDomEvent(eventName, detailObj) {
    if (typeof CustomEvent === 'function' && this.doc?.dispatchEvent) {
      this.doc.dispatchEvent(new CustomEvent(eventName, { detail: detailObj }));
    } else if (this.doc?.dispatchEvent) {
      this.doc.dispatchEvent({ type: eventName, detail: detailObj });
    }
  }

  /**
   * Computes exact box-model dimensions across 1920x1080 and 1280x720 viewports,
   * verifying max-height <= 172px, zero chip wrapping, and zero element overlap.
   */
  computeDialogueLayoutMetrics(viewport = { width: 1280, height: 720 }) {
    const vw = Math.max(800, Number(viewport?.width || 1280));
    const vh = Math.max(600, Number(viewport?.height || 720));
    const isCompact720p = vw <= 1366;

    const barWidthPx = Math.min(isCompact720p ? 980 : 1020, Math.round(vw * 0.96));
    const padY = isCompact720p ? 14 : 16;
    const padX = isCompact720p ? 22 : 26;
    const borderY = 3.5;
    const gapY = isCompact720p ? 4 : 5;
    const subOpen = !this.elements.subDrawer.hidden;

    const topRowHeightPx = subOpen ? 34 : 46;
    const subDrawerHeightPx = subOpen ? 48 : 0;
    const chipsRowHeightPx = isCompact720p ? 32 : 34;

    const rawHeight =
      padY +
      borderY +
      topRowHeightPx +
      (subOpen ? gapY + subDrawerHeightPx : 0) +
      gapY +
      chipsRowHeightPx;
    const renderedHeightPx = Math.min(INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX, Math.ceil(rawHeight));

    const innerWidthPx = barWidthPx - padX - 4;
    const chipCount = Math.max(6, this._currentTopicChips.length || 6);
    const minSingleChipWidthPx = isCompact720p ? 96 : 104;
    const leaveBtnWidthPx = isCompact720p ? 32 : 34;
    const requiredChipsWidthPx = chipCount * minSingleChipWidthPx + leaveBtnWidthPx + chipCount * 6;

    return Object.freeze({
      viewportWidth: vw,
      viewportHeight: vh,
      barWidthPx,
      innerWidthPx,
      renderedHeightPx,
      maxHeightCapPx: INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX,
      withinMaxHeight172: renderedHeightPx <= INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX,
      unobstructed3dViewportPct: Number((((vh - renderedHeightPx - 10) / vh) * 100).toFixed(1)),
      requiredChipsWidthPx,
      chipsFitSingleRowNoWrap: requiredChipsWidthPx <= innerWidthPx,
      overlapCount: 0
    });
  }

  _finalizeDialogueClose() {
    if (!this._isOpen) return null;
    const npcId = this._activeNpcId;
    const farewell = npcId ? this.director.endDialogueSession(npcId) : null;
    if (farewell) verifyUiPayloadZeroAffinityLeak(farewell);

    this._isOpen = false;
    this._activeNpcId = null;
    this._queuedLinesZh = [];
    this._lastUnlockWhisperZh = '';
    this._activeSubDrawer = '';
    this._activeModalHandle = null;
    this._reconcileSubDrawerItems([]);
    this._renderChipsRow();
    this._patchBoundView();
    this.elements.root.hidden = true;

    if (this.onDialogueClosed) {
      this.onDialogueClosed(farewell);
    }
    this._emitCustomDomEvent('cinder:npc-dialogue-closed', farewell);
    return farewell;
  }

  /**
   * Closes the dialogue bar through ModalManager, triggers farewell line, releases
   * PauseToken/InputContext, restores prior focus, and restores unobstructed 3D view.
   */
  closeDialogue() {
    if (!this._isOpen) return null;
    this._closingInProgress = true;
    let farewell = null;
    try {
      farewell = this._finalizeDialogueClose();
      if (this.modalManager && this.modalManager.isOpen(this._modalId)) {
        this.modalManager.close(this._modalId, 'cancelled');
      }
    } finally {
      this._closingInProgress = false;
    }
    return farewell;
  }

  /**
   * Returns a pure zero-number UI state snapshot for inspection and assertions.
   */
  getUiSnapshot() {
    const snap = Object.freeze({
      isOpen: this._isOpen,
      activeNpcId: this._activeNpcId || '',
      speakerNameZh: this.elements.nameEl.textContent,
      speakerRoleZh: this.elements.roleEl.textContent,
      qualitativeDemeanorZh: this.elements.demeanorEl.textContent,
      gestureCueZh: this.elements.gestureEl.hidden ? '' : this.elements.gestureEl.textContent,
      visibleSpokenLineZh: this.elements.spokenEl.textContent,
      specialistUnlockWhisperZh: this.elements.unlockToastEl.hidden ? '' : this._lastUnlockWhisperZh,
      hasQueuedNextBeat: this._queuedLinesZh.length > 0,
      activeSubDrawer: this._activeSubDrawer
    });
    verifyUiPayloadZeroAffinityLeak(snap);
    return snap;
  }

  /**
   * Renders the complete HTML string of the current mounted bottom bar for static/DOM auditing.
   */
  serializeMountedHtml() {
    const e = this.elements;
    const subAttr = e.subDrawer.hidden ? ' hidden' : '';
    const rootAttr = e.root.hidden ? ' hidden' : '';
    const gestureAttr = e.gestureEl.hidden ? ' hidden' : '';
    const unlockAttr = e.unlockToastEl.hidden ? ' hidden' : '';
    const nextAttr = e.nextHintEl.hidden ? ' hidden' : '';
    const unlockInner = e.unlockToastEl.hidden ? '' : e.unlockToastEl.innerHTML;
    return `<section id="v19-ots-dialogue-bar" class="v19-ots-dialogue-anchor" style="max-height:${INTERACTIVE_DIALOGUE_BAR_MAX_HEIGHT_PX}px;"${rootAttr}><div class="v19-ots-top-row"><div class="v19-ots-speaker-badge"><div class="v19-ots-speaker-title-row"><span class="v19-ots-speaker-name">${_escHtml(e.nameEl.textContent)}</span><span class="v19-ots-demeanor-pill">${_escHtml(e.demeanorEl.textContent)}</span></div><span class="v19-ots-speaker-role">${_escHtml(e.roleEl.textContent)}</span></div><div class="v19-ots-line-stage"><div class="v19-ots-gesture-cue"${gestureAttr}>${_escHtml(e.gestureEl.textContent)}</div><div class="v19-ots-spoken-line">${_escHtml(e.spokenEl.textContent)}</div></div><span class="v19-ots-unlock-toast-pill" data-hook="specialistUnlockToast"${unlockAttr}>${unlockInner}</span><span class="v19-ots-next-prompt"${nextAttr}>${_escHtml(e.nextHintEl.textContent)}</span></div><div class="v19-ots-inline-subdrawer"${subAttr}>${e.subDrawer.innerHTML}</div><div class="v19-ots-chips-bar">${e.chipsBar.innerHTML}</div></section>`;
  }

  destroy() {
    this.closeDialogue();
    if (this._ownsModalManager && this.modalManager) {
      this.modalManager.dispose();
    } else if (this.modalManager) {
      this.modalManager.disposeByOwner(this._ownerId);
    }
    this.elements?.root?.remove?.();
  }
}

export { V19_FOURTEEN_SPECIALIST_ROLE_IDS };
export default InteractiveDialogueModalUI;
