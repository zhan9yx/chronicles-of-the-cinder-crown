/* ============================================================================
 * 《烬冠之门》Chronicles of the Cinder Crown
 * CartographicAtlasAndPortraits.js
 * 1. BG3 / Pillars-of-Eternity Hand-Drawn Parchment Cartographic SVG Atlas
 *    (18 Settlements, 10 Factions, 14 Caravans, Mountain Hachures, Rivers & Dossier)
 * 2. Offscreen 128x128 High-Definition Hand-Painted Chiaroscuro Fantasy Portraits
 *    (12 Races x 24 Subraces, 12 Classes x 24 Subclasses, Sculpted Monsters, Cached)
 * 3. LiveWorldMinimapWidget — Top-Right 220m x 220m Open-World Topographic Radar
 *    (Continuous Terrain/Rivers/Roads/Canopy/Contours, FOV Cone, Entities & 18 Needles)
 * 4. Creator Live Six-Ability & Combat Vitals Calculator + Wrought-Bronze Filigree
 * Strict Zero-Emoji Policy | Zero Glass Blur | High-Framerate WebGL Safe
 * ============================================================================ */

import { t, resolveTerm } from '../i18n/index.js';
import {
  BAKED_OIL_PORTRAITS,
  BAKED_OIL_PORTRAIT_META,
  ISEKAI_CAST_PORTRAIT_SVGS,
  ISEKAI_CAST_PORTRAIT_META
} from './BakedFantasyArtAtlases.js';
import {
  LABYRINTH_SURFACE_ENTRANCES,
  COACHING_POST_STAGECOACH_NETWORK,
  COACHING_POST_STAGECOACH_STATIONS_24,
  COACHING_POST_STAGECOACH_EDGES,
  PELAGIC_SEA_LANE_EDGES,
  MINERAL_BELT_ZONES,
  SUBTERRANEAN_ENCLAVE_PORTALS,
  checkSettlementStagecoachEligibility,
  queryFiveDomainCompassRumorGuidance
} from '../world/MacroWorldGraph.js';
import {
  DEFAULT_HOSTILE_FACTION_DOMAINS,
  HOSTILE_FACTIONS_CATALOG
} from '../world/HostileFactionsAndDarkDomains3D.js';
import {
  renderVoxelIconImgHtml,
  getVoxelIconDataUrl
} from './VoxelIsometricIconRenderer.js';
import {
  getPolychromeIconDataUrl,
  renderPolychromeUiIcon,
  resolvePolychromeVoxelIconId
} from './PolychromeIconLibrary.js';
import {
  MAP_DOMAIN_KEYS,
  MapDomainResolver,
  PORTRAIT_SIZE_TIERS,
  PortraitProvider,
  SPATIAL_DOMAIN_IDS,
  SubterraneanFogMapModel,
  buildDeterministicSubterraneanTopology,
  buildResolvedDomainGrandMapHtml,
  normalizeMapDomainKey,
  paintResolvedDomainMinimapCanvas
} from './maps/index.js';

export {
  MAP_DOMAIN_KEYS,
  MapDomainResolver,
  PORTRAIT_SIZE_TIERS,
  PortraitProvider,
  SPATIAL_DOMAIN_IDS,
  SubterraneanFogMapModel,
  buildDeterministicSubterraneanTopology,
  buildResolvedDomainGrandMapHtml,
  normalizeMapDomainKey,
  paintResolvedDomainMinimapCanvas
};

function svgClosedPathFromPoints(pointsStr = '') {
  const pairs = String(pointsStr)
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (pairs.length === 0) return '';
  return pairs
    .map((pair, idx) => `${idx === 0 ? 'M' : 'L'} ${pair.replace(/,/g, ' ')}`)
    .join(' ') + ' Z';
}

function svgEllipseArcPath(cx, cy, rx, ry) {
  const nCx = Number(cx) || 0;
  const nCy = Number(cy) || 0;
  const nRx = Math.max(0.1, Number(rx) || 1);
  const nRy = Math.max(0.1, Number(ry) || 1);
  const xL = (nCx - nRx).toFixed(2);
  const xR = (nCx + nRx).toFixed(2);
  const yC = nCy.toFixed(2);
  const sRx = nRx.toFixed(2);
  const sRy = nRy.toFixed(2);
  return `M ${xL} ${yC} A ${sRx} ${sRy} 0 1 0 ${xR} ${yC} A ${sRx} ${sRy} 0 1 0 ${xL} ${yC} Z`;
}

const ATLAS_SCALE_VOXEL_ICON_MAP = Object.freeze({
  royal_capital: 'arm_tower_kite_shield',
  market_town: 'furn_oak_shop_counter',
  village: 'tool_camping_tent',
  fortress_citadel: 'arm_tower_kite_shield',
  sanctum_dungeon: 'hud_labyrinth_stone_gate',
  coastal_harbor_port: 'ship_iron_anchor',
  offshore_pelagic_island: 'ship_lateen_sloop',
  coastal_lighthouse: 'ship_harbor_lighthouse',
  coaching_inn: 'furn_caravan_covered_wagon',
  coaching_relay_post: 'furn_caravan_covered_wagon',
  mineral_belt: 'tool_iron_pickaxe',
  leased_premises: 'furn_for_rent_wooden_sign',
  pet_emporium: 'pet_hound_dog',
  subterranean_faction_enclave: 'hud_labyrinth_stone_gate',
  labyrinth_surface_entrance: 'hud_labyrinth_stone_gate',
  isekai_summon_ring: 'tool_brass_compass',
  neutral_enclave: 'tool_merchant_balance_scales',
  hostile_domain: 'furn_ironbound_treasure_chest',
  boss_arena: 'arm_tower_kite_shield',
  guild_hall: 'item_guild_plaque_s',
  sky_island: 'tool_brass_compass',
  hydrology_landmark: 'ship_wooden_helm_wheel',
  patrol_skirmish: 'arm_tower_kite_shield',
  homestead: 'tool_camping_tent'
});

function getAtlasPolychromeVoxelPngUrl(iconId = 'tool_brass_compass', sizePx = 32) {
  const safeId = resolvePolychromeVoxelIconId(iconId || 'tool_brass_compass');
  return getPolychromeIconDataUrl(safeId, sizePx) || getVoxelIconDataUrl(safeId, sizePx);
}

function renderAtlasVoxelImageTagSvg(iconId, sizePx = 12.6, offsetX = 0, offsetY = 0) {
  const url = getAtlasPolychromeVoxelPngUrl(iconId, 32);
  const half = sizePx * 0.5;
  return `<image class="atlas-voxel-pin-png" href="${url}" x="${(offsetX - half).toFixed(1)}" y="${(offsetY - half).toFixed(1)}" width="${sizePx.toFixed(1)}" height="${sizePx.toFixed(1)}" preserveAspectRatio="xMidYMid meet"/>`;
}

function stripEmojiSafe(str) {
  if (str === null || str === undefined) return '';
  return String(str).replace(
    /\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu,
    ''
  );
}

function esc(str) {
  return stripEmojiSafe(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function clampNum(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

/* ============================================================================
 * PART A: WROUGHT-BRONZE SVG CORNER FILIGREE & ORNAMENTAL DIVIDERS
 * ============================================================================ */

export function svgCornerFiligree(extraClass = '') {
  const cls = extraClass ? `brass-filigree-set ${extraClass}` : 'brass-filigree-set';
  const cornerSvg = `<svg viewBox="0 0 22 22" width="18" height="18" fill="none" aria-hidden="true">
    <path d="M1 21V4.5L4.5 1H21" stroke="currentColor" stroke-width="1.35"/>
    <path d="M4.5 17V6.5L6.5 4.5H17" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.72"/>
    <path d="M 4.5 4.5 L 7.5 4.5 L 4.5 7.5 Z" fill="currentColor" fill-opacity="0.85"/>
    <circle cx="11" cy="2.6" r="1" fill="currentColor" fill-opacity="0.7"/>
    <circle cx="2.6" cy="11" r="1" fill="currentColor" fill-opacity="0.7"/>
  </svg>`;
  return `
    <span class="${cls}" aria-hidden="true">
      <span class="filigree-corner fc-tl">${cornerSvg}</span>
      <span class="filigree-corner fc-tr">${cornerSvg}</span>
      <span class="filigree-corner fc-bl">${cornerSvg}</span>
      <span class="filigree-corner fc-br">${cornerSvg}</span>
    </span>
  `;
}

export function classifySpellSchoolTheme(ab = {}) {
  const hay = `${ab.id || ''} ${ab.name || ''} ${ab.school || ''} ${ab.damage || ''} ${ab.icon || ''}`.toLowerCase();
  if (
    hay.includes('治') ||
    hay.includes('愈') ||
    hay.includes('圣') ||
    hay.includes('光耀') ||
    hay.includes('祝') ||
    hay.includes('导引') ||
    hay.includes('灵体卫士') ||
    hay.includes('heal') ||
    hay.includes('cure') ||
    hay.includes('smite') ||
    hay.includes('radiant') ||
    hay.includes('sacred') ||
    hay.includes('bless')
  ) {
    return { key: 'divine', label: '神圣祝祷', accent: '#e6c25a' };
  }
  if (
    hay.includes('护盾') ||
    hay.includes('防护') ||
    hay.includes('反制') ||
    hay.includes('镜像') ||
    hay.includes('迷踪') ||
    hay.includes('法师护甲') ||
    hay.includes('shield') ||
    hay.includes('abjur') ||
    hay.includes('ward') ||
    hay.includes('misty') ||
    hay.includes('counterspell') ||
    hay.includes('agathys')
  ) {
    return { key: 'abjuration', label: '防护与空间', accent: '#56b0f0' };
  }
  if (
    hay.includes('死灵') ||
    hay.includes('魔能') ||
    hay.includes('诅咒') ||
    hay.includes('黯蚀') ||
    hay.includes('暗影') ||
    hay.includes('哈达') ||
    hay.includes('惑控') ||
    hay.includes('eldritch') ||
    hay.includes('necro') ||
    hay.includes('hex') ||
    hay.includes('hadar') ||
    hay.includes('shadow')
  ) {
    return { key: 'necromancy', label: '秘术与死灵', accent: '#b072f5' };
  }
  if (
    hay.includes('塑能') ||
    hay.includes('火') ||
    hay.includes('霜') ||
    hay.includes('寒') ||
    hay.includes('雷') ||
    hay.includes('电') ||
    hay.includes('冰') ||
    hay.includes('酸') ||
    hay.includes('飞弹') ||
    hay.includes('吐息') ||
    hay.includes('fire') ||
    hay.includes('frost') ||
    hay.includes('lightning') ||
    hay.includes('thunder') ||
    hay.includes('missile') ||
    hay.includes('evoc')
  ) {
    return { key: 'evocation', label: '元素塑能', accent: '#eb833c' };
  }
  return { key: 'martial', label: '兵刃武技', accent: '#9fb4c9' };
}

/* ============================================================================
 * PART B: 18-SETTLEMENT & 10-FACTION LORE GAZETTEER FOR GRAND CARTOGRAPHIC ATLAS
 * ============================================================================ */

const FACTION_GAZETTEER = {
  wayfarer_guild: {
    name: `${resolveTerm('region.longbay_coast')}行商与冷铁盟`,
    short: '行商冷铁盟',
    color: '#c98a3b',
    crest: 'wheel'
  },
  silver_dawn_inquisition: {
    name: '白银黎明审判庭',
    short: '白银审判庭',
    color: '#d4be88',
    crest: 'sun_shield'
  },
  silver_inquisition: {
    name: '白银黎明审判庭',
    short: '白银审判庭',
    color: '#d4be88',
    crest: 'sun_shield'
  },
  sunken_bell_abbey: {
    name: '沉钟守夜修道院',
    short: '沉钟修道院',
    color: '#7da9bd',
    crest: 'bell'
  },
  border_wardens: {
    name: '北境霜松守望军',
    short: '霜松守望军',
    color: '#579668',
    crest: 'pine'
  },
  thorn_wardens: {
    name: '荆棘冠荒野守望',
    short: '荆棘守望',
    color: '#4f9e64',
    crest: 'pine'
  },
  emerald_circle_druids: {
    name: '翠环古橡德鲁伊结社',
    short: '翠环古橡社',
    color: '#3f8f59',
    crest: 'oak'
  },
  copperanvil_dwarves: {
    name: '铜砧矮人锻炉氏族',
    short: '铜砧矮人盟',
    color: '#b86d3c',
    crest: 'anvil'
  },
  deepvein_miners: {
    name: '深脉矮人矿工公所',
    short: '深脉矿工盟',
    color: '#b86d3c',
    crest: 'anvil'
  },
  blackwake_syndicate: {
    name: '黑帆暗河走私同盟',
    short: '黑帆暗河盟',
    color: '#726596',
    crest: 'anchor'
  },
  shadow_ferrymen: {
    name: '雾渡暗巷摆渡人',
    short: '雾渡摆渡人',
    color: '#726596',
    crest: 'anchor'
  },
  starfall_arcanists: {
    name: '星陨断崖秘术议会',
    short: '星陨秘术会',
    color: '#6788db',
    crest: 'star'
  },
  arcane_conclave: {
    name: '紫微星秘术议会',
    short: '紫微秘术会',
    color: '#6788db',
    crest: 'star'
  },
  myconid_spore_choir: {
    name: '幽暗天坑蕈人共鸣群',
    short: '蕈人共鸣群',
    color: '#5fa89b',
    crest: 'spore'
  },
  ravencrown_council: {
    name: '鸦冠高城执政厅',
    short: '鸦冠执政厅',
    color: '#cfa85b',
    crest: 'crown'
  },
  black_iron_hounds: {
    name: '黑铁战犬佣兵团',
    short: '黑铁战犬团',
    color: '#8c7865',
    crest: 'blade'
  },
  cinder_crown_cabal: {
    name: '裂冠秘铸司教团',
    short: '裂冠秘铸司',
    color: '#b33636',
    crest: 'crown_thorn'
  },
  cinder_cult_remnant: {
    name: '裂冠秘铸司残党',
    short: '裂冠秘铸司',
    color: '#b33636',
    crest: 'crown_thorn'
  }
};

const SETTLEMENT_LORE_BY_ID = {
  anchor_mill_gorge: {
    category: 'forge_post',
    categoryLabel: '峡谷水车驿镇',
    factionId: 'wayfarer_guild',
    danger: '危险度 I：劫铁地精游骑',
    dangerTier: 1,
    terrain: '双层飞瀑石拱桥、青铜水车磨坊、冷铁锻坊与橡木桶旅店交汇的咽喉河谷。',
    rumor: '磨坊水车轴承内壁留有逆刻皇冠编号，石拱桥东端地精腰囊中发现了官铸白银定金。'
  },
  anchor_high_town: {
    category: 'walled_town',
    categoryLabel: '设防边塞重镇',
    factionId: 'wayfarer_guild',
    danger: '危险度 II：暗流谍影与税案',
    dangerTier: 2,
    terrain: '依花岗岩台地筑起的双层瓮城，内设条纹棚集市、鸦羽炼金铺与晨曦礼拜堂。',
    rumor: '城中硝石与水银被神秘买主一扫而空，执政厅与白银审判庭正就关税火漆暗中角力。'
  },
  anchor_sunken_abbey: {
    category: 'sacred_grove',
    categoryLabel: '沉没修院圣所',
    factionId: 'sunken_bell_abbey',
    danger: '危险度 III：古墓尸妖与残灵',
    dangerTier: 3,
    terrain: '半浸于暗河浅湾的哥特玫瑰窗残殿，地下藏有历代守夜圣骑士石棺与古语讲坛。',
    rumor: '冬至夜失踪的盲眼录事曾在此抄录《沉钟录》，地宫深处常传来无风自鸣的铜钟声。'
  },
  anchor_goblin_watch: {
    category: 'watch_keep',
    categoryLabel: '断桥险隘哨卡',
    factionId: 'border_wardens',
    danger: '危险度 II：劫掠地精营寨',
    dangerTier: 2,
    terrain: '扼守北峡古驿道的断裂石桥与骨图腾鹿砦，两侧高崖适合远程伏击与推撞破阵。',
    rumor: '被劫掠的灰铁商队马车仍停在营火旁，车板夹层内似乎藏有伪造的军塞调令。'
  },
  anchor_faction_keep: {
    category: 'watch_keep',
    categoryLabel: '白银棱堡军塞',
    factionId: 'silver_dawn_inquisition',
    danger: '危险度 III：戒严圣银卫戍',
    dangerTier: 3,
    terrain: '高耸于东南丘陵的星形石砌军塞，城垛架设重型床弩，俯瞰南北行商官道。',
    rumor: '军需官瓦伦斯私下悬赏搜集逆铭铁钉，塞内密牢关押着拒绝交出圣契的边疆铁匠。'
  },
  anchor_abyss_cathedral: {
    category: 'abyss_sanctum',
    categoryLabel: '裂冠深渊圣堂',
    factionId: 'cinder_crown_cabal',
    danger: '危险度 V：终局深渊魂炉',
    dangerTier: 5,
    terrain: '北境霜脊绝壁裂口之上的倒悬黑曜石圣堂，七道冷铁巨链悬吊着嗡鸣的灰烬铁冠。',
    rumor: '唯有在【三曜推演星盘】串联三宗关键铁证揭穿幕后真凶，通往圣堂的绝壁栈道方会开启。'
  },
  settlement_goldensheaf_hamlet: {
    category: 'village',
    categoryLabel: '风车田园农庄',
    factionId: 'wayfarer_guild',
    danger: '危险度 I：田园丰饶麦野',
    dangerTier: 1,
    terrain: '金穗麦浪环抱的木翼风车谷仓、雪松绞盘水井与茅草木筋农舍聚落。',
    rumor: '新磨金穗冬麦面粉正装车发往晨星王冠领诸城，风车阁楼偶有夜行枭熊出没。'
  },
  settlement_emerald_grove: {
    category: 'sacred_grove',
    categoryLabel: '古橡地脉圣林',
    factionId: 'emerald_circle_druids',
    danger: '危险度 II：荆棘魔网异动',
    dangerTier: 2,
    terrain: '千年古橡树冠蔽日的林间德鲁伊石环，泉水具抚愈创伤与净化水银腐毒之效。',
    rumor: '上游渗入暗河的炼金导流脂令古树根系枯萎，月亮结社正在招募外援清查排污暗渠。'
  },
  settlement_copperanvil_hold: {
    category: 'forge_hold',
    categoryLabel: '矮人熔炉山堡',
    factionId: 'copperanvil_dwarves',
    danger: '危险度 II：矿脉构装失控',
    dangerTier: 2,
    terrain: '嵌入西境铜砧山脉腹地的巨型玄武岩锻城，地热熔炉昼夜锻打秘银与生冷铁。',
    rumor: '铜须长老发现王室十年前订购的镇渊锁链备件被人用灰蜡伪印提走。'
  },
  settlement_greyhaven_port: {
    category: 'walled_town',
    categoryLabel: '暗河入海渡港',
    factionId: 'blackwake_syndicate',
    danger: '危险度 II：走私船坞暗斗',
    dangerTier: 2,
    terrain: `鸦栖河汇入${resolveTerm('region.longbay_coast')}迷雾海湾的木栈桥港口，停满双桅商船、暗渠驳船与黑市货栈。`,
    rumor: '夜半涨潮时常有铅封木匣自上游漂至渡口，摆渡人愿以密报交换行商通行印信。'
  },
  settlement_starfall_observatory: {
    category: 'sacred_grove',
    categoryLabel: '断崖奥术观星台',
    factionId: 'starfall_arcanists',
    danger: '危险度 III：以太裂隙紊乱',
    dangerTier: 3,
    terrain: `矗立于东北星陨高崖的黄铜浑天仪与秘术高塔，可俯瞰整片${resolveTerm('region.longbay_coast')}魔网潮汐。`,
    rumor: '紫微星学者观测到冬至星轨被人以逆向水银法阵强行扭曲，急需星界棱镜校准刻度。'
  },
  settlement_myconid_grotto: {
    category: 'catacomb_dungeon',
    categoryLabel: '幽暗天坑蕈窟',
    factionId: 'myconid_spore_choir',
    danger: '危险度 III：狂暴孢子与幽暗猎手',
    dangerTier: 3,
    terrain: '西北塌陷天坑连通的荧光巨蕈溶洞，空气中漂浮着可传递心灵低语的共鸣孢子。',
    rumor: '蕈人主脑感知到寒铁深渊矿坑下方传来剧烈的金属震颤与深渊魂火灼烧感。'
  },
  settlement_frostpine_outpost: {
    category: 'watch_keep',
    categoryLabel: '霜松北峡烽火台',
    factionId: 'border_wardens',
    danger: '危险度 III：双足飞龙与雪原伏兵',
    dangerTier: 3,
    terrain: '毗邻霜脊雪线的针叶林断崖哨塔，积雪栈道狭窄，是俯射低谷敌军的绝佳高地。',
    rumor: '哨塔悬赏讨平盘踞古道高台的裂岩双足飞龙，烽火卒曾目击黑衣车队夜入废矿密窖。'
  },
  settlement_cinder_safehouse: {
    category: 'catacomb_dungeon',
    categoryLabel: '废矿秘铸暗窖',
    factionId: 'cinder_crown_cabal',
    danger: '危险度 IV：秘铸死士与火油陷阱',
    dangerTier: 4,
    terrain: '伪装成废弃银币铸造场的半地下石窟，遍布炼金火油桶与重力踏板喷火石像鬼。',
    rumor: '窖内账册记录着流向十八聚落的逆刻皇冠楔子批次，是揭开弑君夜真相的重要旁证。'
  },
  dungeon_inquisitor_gaol: {
    category: 'catacomb_dungeon',
    categoryLabel: '秘审黑石地牢',
    factionId: 'silver_dawn_inquisition',
    danger: '危险度 IV：审判魔像与封魔锁链',
    dangerTier: 4,
    terrain: '白银军塞东南断崖下的多层水牢，设有机关吊桥、符文禁魔铁栅与审讯密档室。',
    rumor: '据传审判庭内部亦分裂为守印派与激进派，黑牢底层封存着冬至夜王座厅残片。'
  },
  dungeon_blackwake_cove: {
    category: 'catacomb_dungeon',
    categoryLabel: '黑帆海蚀私港',
    factionId: 'blackwake_syndicate',
    danger: '危险度 III：海盗伏兵与潮汐暗礁',
    dangerTier: 3,
    terrain: '南岸海蚀溶洞内的隐秘停泊港，沉船甲板与悬索木桥构成高低交错的立体战场。',
    rumor: '黑帆船长截获了一批贴有王室秘铸司封条的水银罐，正待价而沽。'
  },
  dungeon_ironthorn_tollgate: {
    category: 'watch_keep',
    categoryLabel: '铁棘峡道税卡',
    factionId: 'silver_dawn_inquisition',
    danger: '危险度 II：盘查重甲哨卫',
    dangerTier: 2,
    terrain: '横跨东路峡谷的铁索绞盘闸门与双塔税卡，商队往来鸦冠边城必经此关。',
    rumor: '持有行商盟或审判庭友善印信可免检通行，否则需凭巧手暗渠绕行或武力闯关。'
  },
  dungeon_coldiron_delve: {
    category: 'forge_hold',
    categoryLabel: '寒铁深渊矿井',
    factionId: 'copperanvil_dwarves',
    danger: '危险度 IV：水银魔像与深渊裂隙',
    dangerTier: 4,
    terrain: '深入地脉的螺旋矿车轨道与吊索平台，盛产可克制深渊魔物的原生寒铁矿脉。',
    rumor: '底层矿道已被水银构装体封锁，矿工公所重金悬赏勇士夺回三号秘银主井。'
  },
  dungeon_quicksilver_sluice: {
    category: 'catacomb_dungeon',
    categoryLabel: '银汞排污暗渠',
    factionId: 'cinder_crown_cabal',
    danger: '危险度 IV：炼金毒雾与暗渠伏击',
    dangerTier: 4,
    terrain: '古王朝遗留的地下石拱引水渠，棘轮水闸控制着银汞废液与暗河水位涨落。',
    rumor: '转动三座星轨泄洪闸即可排干毒水，露出通往秘铸司储藏室的裂隙暗墙。'
  },
  anchor_cold_iron_mine: {
    category: 'forge_hold',
    categoryLabel: '北峡寒铁深井',
    factionId: 'deepvein_miners',
    danger: '危险度 III：矿道构装异动',
    dangerTier: 3,
    terrain: '北峡峭壁开凿的深层冷铁竖井与滑轮矿车栈道，炉火映照终年不散的寒雾。',
    rumor: '近期出井的冷铁原矿屡遭半途截留，矿工公所怀疑内鬼伪造了押运火漆。'
  },
  anchor_frostpine_watch: {
    category: 'watch_keep',
    categoryLabel: '霜松断崖哨塔',
    factionId: 'thorn_wardens',
    danger: '危险度 III：裂岩飞龙盘踞',
    dangerTier: 3,
    terrain: '霜脊山麓针叶林海制高点上的石砌烽火哨塔，视野可囊括整条北境古商道。',
    rumor: '守望斥候在雪线以上拾获了刻有逆铭王冠纹章的折断银剑。'
  },
  anchor_weeping_fen: {
    category: 'sacred_grove',
    categoryLabel: '泣血苔原芦苇渡',
    factionId: 'shadow_ferrymen',
    danger: '危险度 II：沼泽毒雾与暗哨',
    dangerTier: 2,
    terrain: '西境暗河漫滩形成的迷雾芦苇泽，唯有熟悉木桩暗标的摆渡人方能安全撑船。',
    rumor: '河床淤泥中沉积着冷却地下法阵所用的水银导流脂，是三曜推演的核心物证之一。'
  },
  anchor_inquisition_bastion: {
    category: 'watch_keep',
    categoryLabel: '白银荆棘棱堡',
    factionId: 'silver_inquisition',
    danger: '危险度 III：审判圣银骑士',
    dangerTier: 3,
    terrain: '东境高地上的六角棱堡要塞，地下封魔库收容着自各地收缴的禁忌遗物。',
    rumor: '堡内钟楼每逢子时便会封闭内门，传闻高层正在秘密核对王室秘铸司旧档。'
  },
  anchor_obsidian_quarry: {
    category: 'forge_hold',
    categoryLabel: '星陨黑曜石矿坑',
    factionId: 'black_iron_hounds',
    danger: '危险度 III：重装佣兵与爆破桶',
    dangerTier: 3,
    terrain: '古老陨星砸出的阶梯状黑曜石露天巨坑，黑铁战犬佣兵团在此设卡弹压矿徒。',
    rumor: '矿坑最底层的玄武岩缝隙里曾挖出冬至夜失踪的荆棘铁冠残片。'
  },
  anchor_astral_spire: {
    category: 'sacred_grove',
    categoryLabel: '紫微断塔观星台',
    factionId: 'arcane_conclave',
    danger: '危险度 II：奥术余波幻象',
    dangerTier: 2,
    terrain: '南境孤峰上的古王朝断塔与悬浮星环，魔网微光在夜空中清晰可见。',
    rumor: '秘术议会愿为携来古卷原典的旅人开放三环抄卷密库。'
  },
  anchor_black_hound_gate: {
    category: 'walled_town',
    categoryLabel: '黑铁吊桥南关',
    factionId: 'black_iron_hounds',
    danger: '危险度 II：关隘重弩铁卫',
    dangerTier: 2,
    terrain: '锁控南境官道咽喉的巨型铁链吊桥与双层关城，军械贸易昼夜不息。',
    rumor: '核验南关调令火漆的真伪，将直接左右行商盟与执政厅的势力平衡。'
  },
  anchor_smuggler_sluice: {
    category: 'catacomb_dungeon',
    categoryLabel: '雾渡地下泄洪渠',
    factionId: 'shadow_ferrymen',
    danger: '危险度 III：暗渠刺客与水闸',
    dangerTier: 3,
    terrain: '纵横交错的地下石砌排水暗渠，连通黑市销赃码头与修道院外围水湾。',
    rumor: '失踪的修道院守夜人曾在此遗落断裂铜铃。'
  },
  anchor_druid_stonecircle: {
    category: 'sacred_grove',
    categoryLabel: '古橡地脉石环',
    factionId: 'thorn_wardens',
    danger: '危险度 II：荒野精魂试炼',
    dangerTier: 2,
    terrain: '西北苍翠林海深处的十二座苔藓立石阵，地脉暖流令周遭草木四季常青。',
    rumor: '守望长老知晓多条避开官道哨卡的林间密径。'
  },
  anchor_quicksilver_foundry: {
    category: 'catacomb_dungeon',
    categoryLabel: '废弃水银炼金坊',
    factionId: 'cinder_cult_remnant',
    danger: '危险度 IV：水银魔像与教徒',
    dangerTier: 4,
    terrain: '弥漫银色蒸汽的荒废蒸馏工坊，遍布冷却导管、坩埚高台与炼金火桶。',
    rumor: '裂冠残党正在此提纯破界楔子所需的导流银汞。'
  },
  anchor_drowned_aqueduct: {
    category: 'catacomb_dungeon',
    categoryLabel: '古王朝沉没引水桥',
    factionId: 'arcane_conclave',
    danger: '危险度 III：断桥机关与水鬼',
    dangerTier: 3,
    terrain: '横跨南泽的十孔巨石残拱引水桥，上层水道干涸可通行，下层暗流汹涌。',
    rumor: '桥墩暗室藏有古王朝星轨罗盘与秘术残页。'
  },
  anchor_amber_caravanserai: {
    category: 'walled_town',
    categoryLabel: '琥珀古道商队驿',
    factionId: 'wayfarer_guild',
    danger: '危险度 I：自由商贸集散驿',
    dangerTier: 1,
    terrain: '东境通往科米尔腹地的四方围廊驼铃商驿，篝火广场云集十方行商。',
    rumor: '行商总会在此发布护镖契约，声望达友善即可九折购入稀有军械。'
  },
  anchor_dwarven_anvil_hall: {
    category: 'forge_hold',
    categoryLabel: '铜须熔炉议事厅',
    factionId: 'deepvein_miners',
    danger: '危险度 II：氏族试炼铁砧',
    dangerTier: 2,
    terrain: '北境花岗岩巨窟内的矮人柱廊议事厅，中央矗立引地火淬剑的万年余烬铁砧。',
    rumor: '携秘银矿锭至此可请符文铁匠锻刻暴击铭纹。'
  },
  anchor_ashen_catacombs: {
    category: 'catacomb_dungeon',
    categoryLabel: '冬至弑君陵寝外墓',
    factionId: 'silver_inquisition',
    danger: '危险度 IV：封印死灵禁卫',
    dangerTier: 4,
    terrain: '冰封雪崖下的先王石窟陵寝，长明灰烬铜灯照亮刻满誓约碑文的长廊。',
    rumor: '陵寝重门已被审判庭铅封，唯有推进主线推演方可获准踏入查验先王遗诏。'
  },
  anchor_cinder_sanctum: {
    category: 'abyss_sanctum',
    categoryLabel: '裂冠深渊倒悬圣堂',
    factionId: 'cinder_cult_remnant',
    danger: '危险度 V：终局灾厄大祭司',
    dangerTier: 5,
    terrain: '深渊裂口上方倒悬的黑铁尖塔圣堂，七道锁链维系着摇摇欲坠的镇渊封印。',
    rumor: '集齐三曜物证推演真凶后解锁，战役最终裁决之地。'
  }
};

const CANONICAL_EIGHTEEN_SETTLEMENT_COORDS = [
  { id: 'anchor_mill_gorge', name: '碎石水车峡谷驿', shortName: '水车峡谷驿', worldX: 0, worldY: 6.0, worldZ: 0, factionId: 'wayfarer_guild', footprintRadius: 56 },
  { id: 'anchor_high_town', name: '鸦冠设防边城', shortName: '鸦冠边城', worldX: 170, worldY: 7.0, worldZ: -95, factionId: 'ravencrown_council', footprintRadius: 62 },
  { id: 'anchor_sunken_abbey', name: '沉钟修道院遗迹', shortName: '沉钟修道院', worldX: -152, worldY: 5.5, worldZ: 123, factionId: 'sunken_bell_abbey', footprintRadius: 56 },
  { id: 'anchor_goblin_watch', name: '断桥地精哨卡', shortName: '断桥哨卡', worldX: -109, worldY: 6.0, worldZ: -89, factionId: 'border_wardens', footprintRadius: 48 },
  { id: 'anchor_faction_keep', name: '白银守望军塞', shortName: '白银军塞', worldX: 146, worldY: 8.0, worldZ: 137, factionId: 'silver_dawn_inquisition', footprintRadius: 54 },
  { id: 'anchor_abyss_cathedral', name: '裂冠深渊圣堂', shortName: '裂冠圣堂', worldX: -18, worldY: 11.5, worldZ: -315, factionId: 'cinder_crown_cabal', footprintRadius: 62 },
  { id: 'settlement_greyhaven_port', name: '灰港河湾渡镇', shortName: '灰港河湾镇', worldX: -245, worldY: 3.5, worldZ: 45, factionId: 'blackwake_syndicate', footprintRadius: 32 },
  { id: 'settlement_copperanvil_hold', name: '铜砧矮人矿业山城', shortName: '铜砧矿山城', worldX: -220, worldY: 9.0, worldZ: -195, factionId: 'copperanvil_dwarves', footprintRadius: 32 },
  { id: 'settlement_goldensheaf_hamlet', name: '风车麦浪农庄聚落', shortName: '风车麦浪庄', worldX: 95, worldY: 6.0, worldZ: 185, factionId: 'wayfarer_guild', footprintRadius: 32 },
  { id: 'settlement_starfall_observatory', name: '星陨观星高塔', shortName: '星陨观星塔', worldX: 265, worldY: 11.5, worldZ: -210, factionId: 'starfall_arcanists', footprintRadius: 30 },
  { id: 'settlement_emerald_grove', name: '翠环德鲁伊林间圣所', shortName: '翠环古橡林', worldX: 235, worldY: 6.5, worldZ: 35, factionId: 'emerald_circle_druids', footprintRadius: 32 },
  { id: 'settlement_myconid_grotto', name: '幽暗天坑蕈人聚落', shortName: '天坑蕈人窟', worldX: -75, worldY: 3.0, worldZ: 235, factionId: 'myconid_spore_choir', footprintRadius: 30 },
  { id: 'dungeon_ironthorn_tollgate', name: '铁荆棘税关吊桥堡', shortName: '铁棘吊桥堡', worldX: 75, worldY: 7.0, worldZ: -135, factionId: 'silver_dawn_inquisition', footprintRadius: 20 },
  { id: 'dungeon_blackwake_cove', name: '黑帆走私者水洞', shortName: '黑帆走私洞', worldX: -295, worldY: 3.0, worldZ: 165, factionId: 'blackwake_syndicate', footprintRadius: 21 },
  { id: 'dungeon_shattered_barrow', name: '古战场断剑冢', shortName: '古战断剑冢', worldX: 35, worldY: 5.5, worldZ: -205, factionId: 'border_wardens', footprintRadius: 20 },
  { id: 'dungeon_duergar_foundry', name: '灰矮人地下熔炉哨站', shortName: '灰矮人熔炉', worldX: -165, worldY: 7.5, worldZ: -255, factionId: 'copperanvil_dwarves', footprintRadius: 20 },
  { id: 'dungeon_frostridge_crag', name: '霜脊巨魔冰窟', shortName: '霜脊巨魔窟', worldX: 185, worldY: 10.5, worldZ: -285, factionId: 'border_wardens', footprintRadius: 20 },
  { id: 'dungeon_inquisitor_gaol', name: '废弃审判庭黑狱', shortName: '审判庭黑狱', worldX: 255, worldY: 8.5, worldZ: 195, factionId: 'silver_dawn_inquisition', footprintRadius: 21 }
];

const CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS = [
  { id: 'capital_morningstar_dawncrest', name: '晨辉圣冠王都', shortName: '晨辉圣冠城', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'grand_city', morphologyId: 'imperial_terraced_acropolis', morphologyName: '皇家礼制中轴阶梯王城', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 90.5, prosperityState: 'prosperous', worldX: 247, worldY: 6.0, worldZ: 435, unlocked: true },
  { id: 'capital_emeraldbough_whitebirch', name: '白桦银月王都', shortName: '白桦银月城', polityId: 'concord_emerald_bough', polityName: '翠环精灵林间古盟', settlementType: 'grand_city', morphologyId: 'sylvan_petal_canopy', morphologyName: '精灵花瓣回廊圣林聚落', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 80.0, prosperityState: 'prosperous', worldX: 886, worldY: 18.0, worldZ: -9, unlocked: true },
  { id: 'capital_copperanvil_ironvein', name: '铁脉赤砧王都', shortName: '铁脉赤砧城', polityId: 'commonwealth_copperanvil', polityName: '铜砧矮人山岳联邦', settlementType: 'grand_city', morphologyId: 'dwarven_sunken_foundry_bowl', morphologyName: '矮人阶梯矿坑熔炉盆地城', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 91.5, prosperityState: 'prosperous', worldX: -732, worldY: 32.25, worldZ: 157, unlocked: true },
  { id: 'capital_ironthorn_frostgate', name: '铁荆霜关重城', shortName: '铁荆霜关城', polityId: 'marches_ironthorn', polityName: '铁荆边疆军政领', settlementType: 'royal_capital', morphologyId: 'concentric_spiral_citadel', morphologyName: '同心盘旋山岳堡城', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 57.8, prosperityState: 'flourishing', worldX: -98, worldY: 34.5, worldZ: -697, unlocked: true },
  { id: 'town_seagull_estuary_harbor', name: '白鸥海湾港镇', shortName: '白鸥海湾港', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'market_town', morphologyId: 'canal_harbor_quayside', morphologyName: '水乡运河双岸海港', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 54.3, prosperityState: 'prosperous', worldX: 403, worldY: 13.75, worldZ: 705, unlocked: true },
  { id: 'town_coralwatch_sea_port', name: '珊瑚望海商埠', shortName: '珊瑚望海港', polityId: 'concord_emerald_bough', polityName: '翠环精灵林间古盟', settlementType: 'market_town', morphologyId: 'canal_harbor_quayside', morphologyName: '水乡运河双岸海港', planningTier: 'high_planned', roadConstructionTierZh: '精凿平整条石街', footprintRadius: 56.4, prosperityState: 'prosperous', worldX: 702, worldY: 5.75, worldZ: 710, unlocked: true },
  { id: 'town_cloudbreak_pass_fortress', name: '断云山隘要塞', shortName: '断云山隘塞', polityId: 'marches_ironthorn', polityName: '铁荆边疆军政领', settlementType: 'military_barracks', morphologyId: 'linear_pass_bastion', morphologyName: '关隘狭长瓮城军塞', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 57.9, prosperityState: 'flourishing', worldX: -399, worldY: 13.0, worldZ: -352, unlocked: true },
  { id: 'town_redcopper_foothill_mine', name: '赤铜山麓矿镇', shortName: '赤铜矿山镇', polityId: 'commonwealth_copperanvil', polityName: '铜砧矮人山岳联邦', settlementType: 'market_town', morphologyId: 'dwarven_sunken_foundry_bowl', morphologyName: '矮人阶梯矿坑熔炉盆地城', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 55.7, prosperityState: 'flourishing', worldX: -666, worldY: 24.0, worldZ: 457, unlocked: true },
  { id: 'town_goldsheaf_ford_market', name: '晴川河津集镇', shortName: '晴川河津镇', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'market_town', morphologyId: 'organic_y_crossroads_market', morphologyName: '三岔古道自然生长集镇', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 49.4, prosperityState: 'flourishing', worldX: 425, worldY: 14.0, worldZ: -266, unlocked: true },
  { id: 'town_galesteppe_plateau_hub', name: '苍风高原商驿镇', shortName: '苍风高原镇', polityId: 'commonwealth_copperanvil', polityName: '铜砧矮人山岳联邦', settlementType: 'market_town', morphologyId: 'organic_y_crossroads_market', morphologyName: '三岔古道自然生长集镇', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 53.3, prosperityState: 'flourishing', worldX: -891, worldY: 27.25, worldZ: -233, unlocked: true },
  { id: 'village_wheatwind_mill', name: '麦风磨坊村', shortName: '麦风磨坊村', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 28.7, prosperityState: 'weathered', worldX: 408, worldY: 6.0, worldZ: 459, unlocked: true },
  { id: 'village_mirrorlake_fisher', name: '镜湖渔歌庄', shortName: '镜湖渔歌庄', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 28.0, prosperityState: 'weathered', worldX: 45, worldY: 6.0, worldZ: 463, unlocked: true },
  { id: 'village_sunmeadow_orchard', name: '晴野果园庄', shortName: '晴野果园庄', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 27.2, prosperityState: 'flourishing', worldX: 568, worldY: 6.0, worldZ: 553, unlocked: true },
  { id: 'village_birchdew_glade', name: '桦露林间村', shortName: '桦露林间村', polityId: 'concord_emerald_bough', polityName: '翠环精灵林间古盟', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 28.0, prosperityState: 'flourishing', worldX: 648, worldY: 6.75, worldZ: 288, unlocked: true },
  { id: 'village_stardew_tea_terrace', name: '星露茶坡村', shortName: '星露茶坡村', polityId: 'concord_emerald_bough', polityName: '翠环精灵林间古盟', settlementType: 'village', morphologyId: 'organic_y_crossroads_market', morphologyName: '三岔古道自然生长集镇', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 29.0, prosperityState: 'flourishing', worldX: 701, worldY: 16.5, worldZ: -108, unlocked: true },
  { id: 'village_amberbrook_dairy', name: '琥珀溪牧庄', shortName: '琥珀溪牧庄', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 30.9, prosperityState: 'flourishing', worldX: 325, worldY: 7.25, worldZ: 81, unlocked: true },
  { id: 'village_copperbrook_charcoal', name: '铜溪炭窑村', shortName: '铜溪炭窑村', polityId: 'commonwealth_copperanvil', polityName: '铜砧矮人山岳联邦', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 27.5, prosperityState: 'weathered', worldX: -530, worldY: 14.25, worldZ: 193, unlocked: true },
  { id: 'village_skyglass_shepherd', name: '天镜牧羊庄', shortName: '天镜牧羊庄', polityId: 'commonwealth_copperanvil', polityName: '铜砧矮人山岳联邦', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 27.5, prosperityState: 'weathered', worldX: -617, worldY: 28.25, worldZ: -258, unlocked: true },
  { id: 'village_pinehearth_post', name: '松炉山谷村', shortName: '松炉山谷村', polityId: 'marches_ironthorn', polityName: '铁荆边疆军政领', settlementType: 'village', morphologyId: 'unplanned_organic_hamlet', morphologyName: '无规划自由边村', planningTier: 'underdeveloped', roadConstructionTierZh: '起伏泥土双车辙', footprintRadius: 28.5, prosperityState: 'weathered', worldX: 250, worldY: 15.0, worldZ: -488, unlocked: true },
  { id: 'village_southbreeze_saltpan', name: '南风晒盐村', shortName: '南风晒盐村', polityId: 'kingdom_morningstar', polityName: '晨星王冠领', settlementType: 'village', morphologyId: 'organic_y_crossroads_market', morphologyName: '三岔古道自然生长集镇', planningTier: 'semi_organic', roadConstructionTierZh: '夯土砂砾碎石街', footprintRadius: 31.9, prosperityState: 'flourishing', worldX: 535, worldY: 14.75, worldZ: 782, unlocked: true }
];

const CANONICAL_FOURTEEN_CARAVANS = [
  { id: 'cv_01', worldX: 54, worldZ: -38, label: '冷铁行商重甲车队', factionId: 'wayfarer_guild' },
  { id: 'cv_02', worldX: 122, worldZ: -62, label: '鸦冠高城税银押运队', factionId: 'wayfarer_guild' },
  { id: 'cv_03', worldX: -66, worldZ: 56, label: '沉钟修院护药巡礼车', factionId: 'sunken_bell_abbey' },
  { id: 'cv_04', worldX: -58, worldZ: -46, label: '北峡断桥斥候巡逻骑', factionId: 'border_wardens' },
  { id: 'cv_05', worldX: 78, worldZ: 74, label: '白银审判圣银巡弋队', factionId: 'silver_dawn_inquisition' },
  { id: 'cv_06', worldX: -186, worldZ: 14, label: '翠环圣林草药行旅', factionId: 'emerald_circle_druids' },
  { id: 'cv_07', worldX: -204, worldZ: -142, label: '铜砧秘银矿锭骡马队', factionId: 'copperanvil_dwarves' },
  { id: 'cv_08', worldX: -112, worldZ: 204, label: '灰港暗河盐铁驳船队', factionId: 'blackwake_syndicate' },
  { id: 'cv_09', worldX: 206, worldZ: -172, label: '星陨议会秘卷护送团', factionId: 'starfall_arcanists' },
  { id: 'cv_10', worldX: -148, worldZ: -202, label: '天坑荧光孢子采集团', factionId: 'myconid_spore_choir' },
  { id: 'cv_11', worldX: 22, worldZ: -128, label: '霜松北道烽火补给车', factionId: 'border_wardens' },
  { id: 'cv_12', worldX: 194, worldZ: 162, label: '铁棘军塞重弩军械车', factionId: 'silver_dawn_inquisition' },
  { id: 'cv_13', worldX: -182, worldZ: 154, label: '银汞暗渠勘测苦修队', factionId: 'sunken_bell_abbey' },
  { id: 'cv_14', worldX: 34, worldZ: -242, label: '灰指密窖夜行黑衣车', factionId: 'cinder_crown_cabal' }
];

/* ============================================================================
 * V11 EXPANSION CARTOGRAPHIC DATASETS:
 * 4 Kingdoms, 6-Tier Settlement Prosperity, 12 Aincrad Gates, Homesteads & Encounters
 * ============================================================================ */

export const CANONICAL_FOUR_KINGDOMS = [
  {
    id: 'kingdom_morningstar',
    name: '晨星王冠领',
    shortName: '晨星王冠领',
    motto: '都铎木筋王城，蓝金狮鹫竖旗',
    garrisonZh: '晨星狮鹫王家卫戍团与灰铁护商骑士',
    specialtyZh: '金穗冬麦面粉、皇家紫葡萄酿与精铸银器',
    color: '#46637f',
    emblemColor: '#dfc07c',
    worldCenter: { worldX: 76, worldZ: 540 },
    polygonSvg: '264,252 556,246 576,412 252,408',
    borderPathSvg: 'M 262 254 Q 410 238 556 248 Q 582 326 566 408 Q 412 418 256 404 Q 242 328 262 254 Z',
    watermarkPos: { x: 422, y: 346 }
  },
  {
    id: 'commonwealth_copperanvil',
    name: '铜砧矮人山岳联邦',
    shortName: '铜砧山岳联邦',
    motto: '玄武岩重锻山堡，地热秘银铁砧',
    garrisonZh: '铜砧盾矮人重甲铁卫与深脉符文火枪队',
    specialtyZh: '原生寒铁矿锭、秘银链甲与矮人烈性黑啤',
    color: '#9c5a2b',
    emblemColor: '#e5c67a',
    worldCenter: { worldX: -880, worldZ: -120 },
    polygonSvg: '32,96 248,108 252,374 36,366',
    borderPathSvg: 'M 36 102 Q 144 92 246 112 Q 258 240 246 372 Q 140 382 38 362 Q 26 232 36 102 Z',
    watermarkPos: { x: 138, y: 228 }
  },
  {
    id: 'concord_emerald_bough',
    name: '翠环精灵林间古盟',
    shortName: '翠环林间古盟',
    motto: '千年古橡树冠，月影灵泉石环',
    garrisonZh: '翠环月影游侠与古橡德鲁伊荆棘卫',
    specialtyZh: '月瓣治愈灵草、千年古橡金蜜与荧光孢囊',
    color: '#3d6e53',
    emblemColor: '#bfe0c6',
    worldCenter: { worldX: 920, worldZ: -60 },
    polygonSvg: '566,136 782,142 780,392 574,386',
    borderPathSvg: 'M 568 142 Q 676 132 778 148 Q 788 268 774 388 Q 674 396 576 382 Q 560 262 568 142 Z',
    watermarkPos: { x: 682, y: 256 }
  },
  {
    id: 'marches_ironthorn',
    name: '铁荆边疆军政领',
    shortName: '铁荆边疆军政领',
    motto: '霜脊星形棱堡，圣银重弩防线',
    garrisonZh: '白银黎明圣银重弩军与霜松北境守望骑',
    specialtyZh: '圣银封魔熏香、星陨奥术棱晶与北境毛皮',
    color: '#7d4440',
    emblemColor: '#e3b8ae',
    worldCenter: { worldX: -145, worldZ: -860 },
    polygonSvg: '214,34 612,38 594,196 232,194',
    borderPathSvg: 'M 218 38 Q 416 28 608 42 Q 604 120 588 194 Q 412 204 236 192 Q 214 116 218 38 Z',
    watermarkPos: { x: 406, y: 108 }
  }
];

export const PROSPERITY_BADGE_META = {
  RUINED: { code: 'ruined', label: '残垣', full: '战火残垣', color: '#cbd5e1', bg: '#292524', rank: 1 },
  WEATHERED: { code: 'weathered', label: '萧条', full: '边塞萧条', color: '#fbbf24', bg: '#451a03', rank: 2 },
  DEPRESSED: { code: 'weathered', label: '萧条', full: '边塞萧条', color: '#fbbf24', bg: '#451a03', rank: 3 },
  STABLE: { code: 'flourishing', label: '安宁', full: '富庶安宁', color: '#8ab0c9', bg: '#283c4d', rank: 4 },
  FLOURISHING: { code: 'flourishing', label: '富庶', full: '富庶安宁', color: '#34d399', bg: '#064e3b', rank: 5 },
  THRIVING: { code: 'flourishing', label: '富庶', full: '富庶安宁', color: '#34d399', bg: '#064e3b', rank: 5 },
  PROSPEROUS: { code: 'prosperous', label: '盛世', full: '繁华盛世', color: '#fde047', bg: '#713f12', rank: 6 }
};

const PROSPERITY_TOKEN_TRANSLATIONS = [
  [/\bprosperous\b/gi, '繁华盛世'],
  [/\bflourishing\b/gi, '富庶安宁'],
  [/\bthriving\b/gi, '富庶安宁'],
  [/\bstable\b/gi, '富庶安宁'],
  [/\bweathered\b/gi, '边塞萧条'],
  [/\bdepressed\b/gi, '边塞萧条'],
  [/\bruined\b/gi, '战火残垣'],
  [/\bhigh_planned\b/gi, '高规格礼制规划'],
  [/\bsemi_organic\b/gi, '半有机顺势规划'],
  [/\bunderdeveloped\b/gi, '古朴泥路村落'],
  [/\bimperial_highway\b/gi, '皇家石砌官道'],
  [/\bwagon_road\b/gi, '商队砂砾车路'],
  [/\bcountry_lane\b/gi, '乡间夯土马路'],
  [/\bwild_footpath\b/gi, '盘山荒野小径'],
  [/\bstronghold\b/gi, '敌对暗域主堡'],
  [/\boutpost\b/gi, '敌对前哨据点'],
  [/\broadblock\b/gi, '野路伏击哨卡'],
  [/废墟倾颓/g, '战火残垣'],
  [/破败待建/g, '战火残垣'],
  [/风霜沧桑/g, '边塞萧条'],
  [/萧条凋敝/g, '边塞萧条'],
  [/兴旺活络/g, '富庶安宁'],
  [/平稳安宁/g, '富庶安宁'],
  [/繁荣鼎盛/g, '繁华盛世']
];

export function translateProsperityTokensZh(rawText = '') {
  let out = stripEmojiSafe(rawText);
  for (const [pattern, zh] of PROSPERITY_TOKEN_TRANSLATIONS) {
    out = out.replace(pattern, zh);
  }
  return out.replace(/\s+·\s+/g, '·').trim();
}

const CONCISE_SETTLEMENT_NAME_OVERRIDES = {
  anchor_mill_gorge: '水车峡谷驿',
  anchor_high_town: '鸦冠边城',
  anchor_sunken_abbey: '沉钟修道院',
  anchor_goblin_watch: '断桥哨卡',
  anchor_faction_keep: '白银军塞',
  anchor_abyss_cathedral: '裂冠圣堂',
  settlement_emerald_grove: '翠环古橡林',
  settlement_copperanvil_hold: '铜砧矿山城',
  settlement_greyhaven_port: '灰港河湾镇',
  settlement_goldensheaf_hamlet: '风车麦浪庄',
  settlement_starfall_observatory: '星陨观星塔',
  settlement_myconid_grotto: '天坑蕈人窟',
  settlement_frostpine_outpost: '霜松烽火台',
  settlement_cinder_safehouse: '秘铸暗窖',
  dungeon_inquisitor_gaol: '审判庭黑狱',
  dungeon_blackwake_cove: '黑帆走私洞',
  dungeon_ironthorn_tollgate: '铁棘吊桥堡',
  dungeon_coldiron_delve: '寒铁深渊井',
  dungeon_quicksilver_sluice: '银汞排污渠',
  dungeon_shattered_barrow: '古战断剑冢',
  dungeon_duergar_foundry: '灰矮人熔炉',
  dungeon_frostridge_crag: '霜脊巨魔窟',
  homestead_mill_gorge_riverbend: '向阳河湾庄',
  homestead_goldensheaf_outskirts: '金穗外苑庄',
  capital_morningstar_dawncrest: '晨辉圣冠城',
  capital_emeraldbough_whitebirch: '白桦银月城',
  capital_copperanvil_ironvein: '铁脉赤砧城',
  capital_ironthorn_frostgate: '铁荆霜关城',
  town_seagull_estuary_harbor: '白鸥海湾港',
  town_coralwatch_sea_port: '珊瑚望海港',
  town_cloudbreak_pass_fortress: '断云山隘塞',
  town_redcopper_foothill_mine: '赤铜矿山镇',
  town_goldsheaf_ford_market: '晴川河津镇',
  town_galesteppe_plateau_hub: '苍风高原镇',
  village_wheatwind_mill: '麦风磨坊村',
  village_mirrorlake_fisher: '镜湖渔歌庄',
  village_sunmeadow_orchard: '晴野果园庄',
  village_birchdew_glade: '桦露林间村',
  village_stardew_tea_terrace: '星露茶坡村',
  village_amberbrook_dairy: '琥珀溪牧庄',
  village_copperbrook_charcoal: '铜溪炭窑村',
  village_skyglass_shepherd: '天镜牧羊庄',
  village_pinehearth_post: '松炉山谷村',
  village_southbreeze_saltpan: '南风晒盐村',
  neutral_steppe_nomad_khanate: '敕勒游牧帐',
  neutral_enclave_01_nomad_grand_khan_felt_ger: '敕勒游牧帐',
  neutral_druidic_grove_circle: '翡翠德鲁伊',
  neutral_enclave_04_druid_living_root_arch_sanctuary: '翡翠德鲁伊',
  neutral_astral_monastic_order: '云顶隐修院',
  neutral_enclave_07_cliffside_monastic_grotto_cloister: '云顶隐修院',
  neutral_free_caravan_harbor_league: '灰帆行商驿',
  neutral_enclave_10_fortified_caravanserai_bazaar: '灰帆行商驿',
  neutral_mistfen_apothecary_coven: '迷雾炼金寨',
  neutral_enclave_13_stilted_boardwalk_apothecary_hall: '迷雾炼金寨',
  neutral_clockwork_relic_expedition: '发条考古团',
  neutral_enclave_16_brass_geared_survey_pavilion: '发条考古团',
  labyrinth_01_old_capital_sunken_necropolis: '王都下沉墓',
  labyrinth_02_emerald_giant_root_cavern: '翠环巨树窟',
  labyrinth_03_sunken_bell_black_marsh_aqueduct: '沉钟黑沼渠',
  labyrinth_04_greysail_sea_cave_smuggler_shaft: '灰帆海蚀井',
  labyrinth_05_mistfen_geothermal_glass_sinkhole: '迷雾花房坑',
  labyrinth_06_frostspine_avalanche_ice_crevasse: '霜脊雪崩井',
  labyrinth_07_dwarven_geothermal_fissure: '矮人地热谷',
  labyrinth_08_ironthorn_border_sunken_redoubt: '铁荆沉陷井',
  labyrinth_09_faulted_plateau_golden_ancient_well: '高原黄金井',
  labyrinth_10_ravencrown_sealed_bronze_catacomb: '鸦冠封门井',
  labyrinth_11_starfall_mesa_astrolabe_chasm: '陨星观星坑',
  labyrinth_12_cindercrown_volcanic_mana_abyss: '烬冠魔晶渊',
  isekai_ring_01_plateau_calculus_hexagram: '高原六芒环',
  isekai_ring_02_starfall_astral_hexagram: '星陨六芒环',
  isekai_ring_03_emerald_leyline_hexagram: '翠林六芒环'
};

export function extractConciseAtlasLabelZh(rawName = '', id = '', explicitShort = '') {
  if (id && CONCISE_SETTLEMENT_NAME_OVERRIDES[id]) {
    return CONCISE_SETTLEMENT_NAME_OVERRIDES[id];
  }
  const candidate = translateProsperityTokensZh(explicitShort || rawName || '');
  // Strip any parenthetical suffixes (both full-width Chinese and ASCII parentheses, even if truncated)
  let base = candidate
    .replace(/（[^）]*）?/g, '')
    .replace(/\([^)]*\)?/g, '')
    .replace(/^《|》$/g, '')
    .trim();
  if (base.includes('·')) {
    const parts = base.split('·').map((s) => s.trim()).filter(Boolean);
    base = parts[parts.length - 1] || parts[0] || base;
  }
  if (base.length > 6) {
    base = base
      .replace(/农牧庄园$/, '农庄')
      .replace(/外苑田庄$/, '田庄')
      .replace(/德鲁伊林间圣所$/, '古橡林')
      .replace(/矮人矿业山城$/, '矿山城')
      .replace(/农庄聚落$/, '农庄')
      .replace(/蕈人聚落$/, '蕈人窟')
      .replace(/税关吊桥堡$/, '吊桥堡')
      .replace(/地下熔炉哨站$/, '熔炉哨')
      .replace(/走私者水洞$/, '走私洞')
      .replace(/修道院遗迹$/, '修道院')
      .replace(/深渊圣堂外环$/, '裂冠圣堂')
      .replace(/设防边城$/, '边城')
      .replace(/聚落$/, '');
  }
  if (base.length > 6) {
    base = base.slice(0, 6);
  }
  return base || '边疆聚落';
}

export const CANONICAL_TWELVE_LABYRINTH_GATES = [
  { id: 'gate_mill_gorge_starter_rift', name: '水车北崖·初阶迷宫门', shortName: '水车初阶门', rank: 'E', floors: 2, worldX: -16.5, worldZ: -15.5 },
  { id: 'gate_goblin_outpost_warren', name: '断桥哨卡·暗影迷宫门', shortName: '断桥暗影门', rank: 'E', floors: 2, worldX: -108, worldZ: -84 },
  { id: 'gate_emerald_grove_root_sanctum', name: '翠林圣环·根脉迷宫门', shortName: '翠林根脉门', rank: 'C', floors: 3, worldX: 242, worldZ: 44 },
  { id: 'gate_myconid_spore_catacomb', name: '蕈人天坑·紫晶深脉门', shortName: '天坑紫晶门', rank: 'C', floors: 3, worldX: -66, worldZ: 236 },
  { id: 'gate_sunken_abbey_bell_vault', name: '沉钟修院·暗渠冥府门', shortName: '沉钟冥府门', rank: 'C', floors: 3, worldX: -158, worldZ: 118 },
  { id: 'gate_high_town_undercity', name: '鸦冠边城·血族地下门', shortName: '鸦冠地下门', rank: 'A', floors: 4, worldX: 186, worldZ: -92 },
  { id: 'gate_blackwake_abyssal_siphon', name: '黑帆私港·深渊暗渠门', shortName: '黑帆深渊门', rank: 'A', floors: 4, worldX: -278, worldZ: 146 },
  { id: 'gate_copperanvil_deep_furnace', name: '铜砧山城·熔岩泰坦门', shortName: '铜砧熔岩门', rank: 'A', floors: 5, worldX: -218, worldZ: -194 },
  { id: 'gate_silverwatch_trial_keep', name: '白银军塞·剑圣试炼门', shortName: '白银试炼门', rank: 'S', floors: 6, worldX: 164, worldZ: 152 },
  { id: 'gate_frostridge_mirror_glacier', name: '霜脊绝壁·霜晶巨龙门', shortName: '霜脊冰龙门', rank: 'S', floors: 6, worldX: 176, worldZ: -286 },
  { id: 'gate_starfall_floating_aincrad', name: '星陨高崖·浮空圣殿门', shortName: '星陨浮空门', rank: 'S', floors: 10, worldX: 264, worldZ: -196 },
  { id: 'gate_abyss_cinder_aincrad_citadel', name: `裂冠圣堂·${resolveTerm('landmark.deepwell')}百层门`, shortName: '裂冠百层门', rank: 'SS', floors: 100, worldX: -18, worldZ: -306 }
];

export const SURFACE_LABYRINTH_ECOLOGY_DOSSIER_BY_ID = Object.freeze({
  labyrinth_01_old_capital_sunken_necropolis: Object.freeze({
    shortName: '王都下沉墓',
    pairedGateId: 'gate_mill_gorge_starter_rift',
    stratumFloor: 1,
    stratumLabelZh: '第1层·采光天井坍塌墓廊与行走菇草坡',
    safeHousesZh: '迷宫一层半沉青石染坊屋、先遣队篝火铸铁炖锅安全屋',
    sagaTitleZh: '《四同伴篝火夜话：故土记忆与魔物火锅》',
    surfaceSpecialtyZh: '向阳阔伞走路菇、净水翠晶史莱姆凝露与王都古墓拓片'
  }),
  labyrinth_02_emerald_giant_root_cavern: Object.freeze({
    shortName: '翠环巨树窟',
    pairedGateId: 'gate_emerald_grove_root_sanctum',
    stratumFloor: 1,
    stratumLabelZh: '第1层·采光天井坍塌墓廊与行走菇草坡',
    safeHousesZh: '古母树盘根石灶猎屋、林间荧光孢子铁锅炊事台',
    sagaTitleZh: '《石化峡谷的无声骑士团与银镜工匠》',
    surfaceSpecialtyZh: '古橡甘露菌盖、抗石化草药束与石灰华灵泉'
  }),
  labyrinth_03_sunken_bell_black_marsh_aqueduct: Object.freeze({
    shortName: '沉钟黑沼渠',
    pairedGateId: 'gate_sunken_abbey_bell_vault',
    stratumFloor: 2,
    stratumLabelZh: '第2层·地下暗河古渠与潮汐淹水船窖',
    safeHousesZh: '迷宫二层半沉暗河水车屋（森西常驻乌亮精铁炖锅安全屋）',
    sagaTitleZh: '《史莱姆净水渠工程：从下水道害兽到王都环保功臣》',
    surfaceSpecialtyZh: '净水史莱姆滤芯胶条、水马昆布丝与暗河冷水鲜虾'
  }),
  labyrinth_04_greysail_sea_cave_smuggler_shaft: Object.freeze({
    shortName: '灰帆海蚀井',
    pairedGateId: 'gate_blackwake_abyssal_siphon',
    stratumFloor: 2,
    stratumLabelZh: '第2层·地下暗河古渠与潮汐淹水船窖',
    safeHousesZh: '迷宫二层潮汐淹水船匠地窖、礁湾避潮铁锅炊事屋',
    sagaTitleZh: '《灰帆走私团与宝箱怪养殖奇案》',
    surfaceSpecialtyZh: '寄居蟹宝箱怪肥美蟹腿肉、海蚀岩盐与走私樟木秘匣'
  }),
  labyrinth_05_mistfen_geothermal_glass_sinkhole: Object.freeze({
    shortName: '迷雾花房坑',
    pairedGateId: 'gate_myconid_spore_catacomb',
    stratumFloor: 3,
    stratumLabelZh: '第3层·恒温玻璃花房与雪崩冰窟过渡带',
    safeHousesZh: '迷宫三层拱顶铸铁玻璃花房、半沉玻璃吹制与银镜坊',
    sagaTitleZh: '《曼德拉草午夜合唱与迷雾炼金女巫的耳罩》',
    surfaceSpecialtyZh: '酣睡百年曼德拉参根、双层蜂蜡绵羊绒耳罩与锡兰蜂蜜红茶'
  }),
  labyrinth_06_frostspine_avalanche_ice_crevasse: Object.freeze({
    shortName: '霜脊雪崩井',
    pairedGateId: 'gate_frostridge_mirror_glacier',
    stratumFloor: 3,
    stratumLabelZh: '第3层·恒温玻璃花房与雪崩冰窟过渡带',
    safeHousesZh: '迷宫三层北坡冰封猎人木屋（松木石壁炉热汤安全屋）',
    sagaTitleZh: '《一角兔信使与双峰驼商帮的雪山绝境救援》',
    surfaceSpecialtyZh: '一角兔暖身炖肉香料、冻豆腐块与万年蓝冰棱晶'
  }),
  labyrinth_07_dwarven_geothermal_fissure: Object.freeze({
    shortName: '矮人地热谷',
    pairedGateId: 'gate_copperanvil_deep_furnace',
    stratumFloor: 4,
    stratumLabelZh: '第4层·矮人自愈石廊与沉陷北关营房',
    safeHousesZh: '迷宫四层半沉行旅驿站大厨房（传家双格鸳鸯铸铁锅安全屋）',
    sagaTitleZh: '《迷宫清道夫石砖不可移动定律：坍塌回廊的建筑师密码》',
    surfaceSpecialtyZh: '矮人黄铜营造折尺、拟态砖甲虫甘露蜜囊与地热岩烤肉排'
  }),
  labyrinth_08_ironthorn_border_sunken_redoubt: Object.freeze({
    shortName: '铁荆沉陷井',
    pairedGateId: 'gate_goblin_outpost_warren',
    stratumFloor: 4,
    stratumLabelZh: '第4层·矮人自愈石廊与沉陷北关营房',
    safeHousesZh: '迷宫四层半塌北关三号卫戍营房、哨所苦艾铜炉休整室',
    sagaTitleZh: '《活动铠甲里的守城老兵》',
    surfaceSpecialtyZh: '陈年苦艾草药熏香束、活动铠甲鲜活软体贝肉与边防军粮'
  }),
  labyrinth_09_faulted_plateau_golden_ancient_well: Object.freeze({
    shortName: '高原黄金井',
    pairedGateId: 'gate_silverwatch_trial_keep',
    stratumFloor: 5,
    stratumLabelZh: '第5层·沉没黄金乡田庄与青铜封门礼拜堂',
    safeHousesZh: '迷宫五层沉没黄金乡地热田庄（御厨雷蒙石砌大烤炉与铁锅膳房）',
    sagaTitleZh: '《沉没黄金乡的御厨与魔物食谱》',
    surfaceSpecialtyZh: '黄金乡地热金穗冬麦、炎鳞松露与《百味魔物本草》食单'
  }),
  labyrinth_10_ravencrown_sealed_bronze_catacomb: Object.freeze({
    shortName: '鸦冠封门井',
    pairedGateId: 'gate_high_town_undercity',
    stratumFloor: 5,
    stratumLabelZh: '第5层·沉没黄金乡田庄与青铜封门礼拜堂',
    safeHousesZh: '迷宫五层沉没白百合礼拜堂更衣室、半沉初代石匠行会大厅',
    sagaTitleZh: '《魔王军第七干部：无头骑士杜拉汉的昔日誓约》',
    surfaceSpecialtyZh: '白百合圣骑封门誓书、青铜封印残片与守夜安魂熏香'
  }),
  labyrinth_11_starfall_mesa_astrolabe_chasm: Object.freeze({
    shortName: '陨星观星坑',
    pairedGateId: 'gate_starfall_floating_aincrad',
    stratumFloor: 6,
    stratumLabelZh: '第6层·魔晶地幔裂隙与初代六芒召唤尖塔',
    safeHousesZh: '迷宫深层半沉星象官龙语膳房、星陨以太炉火铁锅安全屋',
    sagaTitleZh: '《云端浮空岛坠落的龙语菜谱与狮鹫骑士》',
    surfaceSpecialtyZh: '高空低沸点蜜炙龙排秘方、坠落黄铜星盘残环与星陨秘银'
  }),
  labyrinth_12_cindercrown_volcanic_mana_abyss: Object.freeze({
    shortName: '烬冠魔晶渊',
    pairedGateId: 'gate_abyss_cinder_aincrad_citadel',
    stratumFloor: 6,
    stratumLabelZh: '第6层·魔晶地幔裂隙与初代六芒召唤尖塔',
    safeHousesZh: '迷宫六层半沉异界学者观星尖塔书斋、地脉余烬铁锅休整室',
    sagaTitleZh: '《异界穿越者“星野”的机械怀表与六芒召唤阵》',
    surfaceSpecialtyZh: '星野微积分阻尼手札、深渊炎龙厚切脊排与高纯度青紫魔晶'
  })
});

export const CANONICAL_ISEKAI_SUMMONING_RINGS = Object.freeze([
  Object.freeze({
    id: 'isekai_ring_01_plateau_calculus_hexagram',
    nameZh: '苍风高原微积分六芒召唤古环',
    shortName: '高原六芒环',
    worldX: -362.0,
    worldY: 24.5,
    worldZ: -158.0,
    pairedGateId: 'gate_abyss_cinder_aincrad_citadel',
    stratumFloor: 6,
    stratumLabelZh: '第6层·魔晶地幔裂隙与初代六芒召唤尖塔（相位副锚）',
    safeHousesZh: '铜砧发条考古探方鉴定帐、六层半沉异界学者观星尖塔书斋',
    sagaTitleZh: '《异界穿越者“星野”的机械怀表与六芒召唤阵》',
    descZh: '苍风断层高原古商道旁矗立的双环黑曜六芒星石阵，石柱内侧镌刻星野诚一亲手推导的微积分无穷小地脉阻尼算式。',
    rumorZh: '以停在 11:42 的十九石银怀表贴近阵眼，可听见地底六层观星尖塔传来的清越发条共鸣声。'
  }),
  Object.freeze({
    id: 'isekai_ring_02_starfall_astral_hexagram',
    nameZh: '星陨台地星轨六芒阻尼古环',
    shortName: '星陨六芒环',
    worldX: 498.0,
    worldY: 15.2,
    worldZ: -162.0,
    pairedGateId: 'gate_starfall_floating_aincrad',
    stratumFloor: 6,
    stratumLabelZh: '第6层·魔晶地幔裂隙与初代六芒召唤尖塔（东境节点）',
    safeHousesZh: '星陨外勤测绘帐、迷宫深层半沉星象官龙语膳房',
    sagaTitleZh: '《异界穿越者“星野”的机械怀表与六芒召唤阵》',
    descZh: '东北陨星丘陵台地上的古代异界召唤副环，六根苍蓝符文方尖碑锁住东境地壳魔网潮汐。',
    rumorZh: '测绘学徒芬恩常在此抄录曲率参数，严禁旅人随意挪动刻有积分弯钩符号的镇脉石楔。'
  }),
  Object.freeze({
    id: 'isekai_ring_03_emerald_leyline_hexagram',
    nameZh: '翠环古林地脉六芒共鸣石环',
    shortName: '翠林六芒环',
    worldX: 612.0,
    worldY: 12.8,
    worldZ: 138.0,
    pairedGateId: 'gate_emerald_grove_root_sanctum',
    stratumFloor: 1,
    stratumLabelZh: '第1层·采光天井坍塌墓廊与行走菇草坡（灵脉回响点）',
    safeHousesZh: '古母树盘根石灶猎屋、迷宫一层先遣队篝火铸铁炖锅安全屋',
    sagaTitleZh: '《四同伴篝火夜话：故土记忆与魔物火锅》',
    descZh: '掩映于东境秋橡古林空地的覆苔六芒星召唤古坛，荧光蕈簇沿双层星环石槽静静生长。',
    rumorZh: '每逢魔素极光孢子潮降临之夜，古环石槽会浮现通往浅层迷宫温暖篝火营地的灵脉投影。'
  })
]);

export function resolveLabyrinthSurfaceEntrancesForAtlas(data = {}, _macroWorld = null) {
  const sourceList =
    Array.isArray(LABYRINTH_SURFACE_ENTRANCES) && LABYRINTH_SURFACE_ENTRANCES.length > 0
      ? LABYRINTH_SURFACE_ENTRANCES
      : CANONICAL_TWELVE_LABYRINTH_GATES;

  return sourceList.map((ent, idx) => {
    const id = String(ent.id || `labyrinth_surface_${idx + 1}`);
    const dossier = SURFACE_LABYRINTH_ECOLOGY_DOSSIER_BY_ID[id] || {};
    const wx = Number(ent.x ?? ent.center?.x ?? ent.worldX ?? 0);
    const wy = Number(ent.y ?? ent.rimY ?? ent.center?.y ?? ent.worldY ?? 8.0);
    const wz = Number(ent.z ?? ent.center?.z ?? ent.worldZ ?? 0);
    const floor = Number(ent.targetStratumFloor ?? dossier.stratumFloor ?? (idx % 6) + 1);
    const rawStratumName = stripEmojiSafe(ent.targetStratumNameZh || '').replace(/^第[一二三四五六1-6]+生态层\s*/, '').trim();
    const stratumLabelZh =
      dossier.stratumLabelZh ||
      (rawStratumName ? `第${floor}层·${rawStratumName}` : `第${floor}层·地下生态迷宫层`);
    const fullNm = translateProsperityTokensZh(ent.nameZh || ent.name || `迷宫地表下沉遗迹入口${idx + 1}`);
    const shortNm = dossier.shortName || extractConciseAtlasLabelZh(fullNm, id, ent.shortName || '');

    return {
      ...ent,
      id,
      index: Number(ent.index ?? idx + 1),
      nameZh: fullNm,
      shortName: shortNm,
      worldX: wx,
      worldY: wy,
      worldZ: wz,
      targetStratumFloor: floor,
      targetStratumId: ent.targetStratumId || `stratum_0${floor}`,
      stratumLabelZh,
      safeHousesZh: dossier.safeHousesZh || '半沉石砌民居壁炉与铸铁炖锅歇脚营地',
      sagaThreadId: ent.sagaThreadId || 'saga_01_golden_country_chef',
      sagaTitleZh: dossier.sagaTitleZh || '《沉没黄金乡的御厨与魔物食谱》',
      pairedGateId: dossier.pairedGateId || CANONICAL_TWELVE_LABYRINTH_GATES[idx % CANONICAL_TWELVE_LABYRINTH_GATES.length]?.id || 'gate_mill_gorge_starter_rift',
      surfaceSpecialtyZh: dossier.surfaceSpecialtyZh || '迷宫生态魔物食材、古代遗物与地脉魔晶',
      descZh: translateProsperityTokensZh(ent.causalLoreZh || `直通地下生态迷宫第${floor}层的地表下沉石阶遗迹与采光竖井。`),
      rumorZh: `自此阶梯拱门拾级而下可直抵【${stratumLabelZh}】，在层内地下石屋铁锅安全屋生火炖汤休整，并追索${dossier.sagaTitleZh || '异界群像长卷'}的因果线索。`
    };
  });
}

export function resolveIsekaiSummoningRingsForAtlas(data = {}) {
  if (Array.isArray(data.isekaiSummoningRings) && data.isekaiSummoningRings.length > 0) {
    return data.isekaiSummoningRings;
  }
  return [...CANONICAL_ISEKAI_SUMMONING_RINGS];
}

export const CANONICAL_TWELVE_SAGA_ATLAS_THREADS = Object.freeze([
  Object.freeze({
    id: 'saga_01_golden_country_chef',
    shortCode: 'saga_01',
    index: 1,
    pillZh: '01 黄金乡御厨',
    titleZh: '《沉没黄金乡的御厨与魔物食谱》',
    targetStratumFloor: 5,
    subterraneanHouseId: 'buried_golden_village_farmhouse',
    subterraneanHouseZh: '地下黄金乡田园农舍（御厨雷蒙大烤炉与三脚铁锅膳房）',
    settlementStops: Object.freeze(['anchor_mill_gorge', 'anchor_high_town', 'settlement_goldensheaf_hamlet']),
    labyrinthStops: Object.freeze([
      'labyrinth_03_sunken_bell_black_marsh_aqueduct',
      'labyrinth_09_faulted_plateau_golden_ancient_well'
    ])
  }),
  Object.freeze({
    id: 'saga_02_otherworlder_hoshino_pocketwatch',
    shortCode: 'saga_02',
    index: 2,
    pillZh: '02 星野十九钻怀表',
    titleZh: '《星野十九钻怀表》',
    targetStratumFloor: 6,
    subterraneanHouseId: 'mad_alchemist_hermit_tower_house',
    subterraneanHouseZh: '隐居炼金术士地下观测圆塔屋（星野微积分六芒书斋）',
    settlementStops: Object.freeze([
      'settlement_starfall_observatory',
      'anchor_mill_gorge',
      'settlement_copperanvil_hold',
      'isekai_ring_01_plateau_calculus_hexagram',
      'isekai_ring_02_starfall_astral_hexagram'
    ]),
    labyrinthStops: Object.freeze(['labyrinth_12_cindercrown_volcanic_mana_abyss'])
  }),
  Object.freeze({
    id: 'saga_03_living_armor_old_veteran',
    shortCode: 'saga_03',
    index: 3,
    pillZh: '03 铠甲守城老兵',
    titleZh: '《活动铠甲里的守城老兵》',
    targetStratumFloor: 4,
    subterraneanHouseId: 'adventurer_guild_relay_outpost_house',
    subterraneanHouseZh: '冒险者公会地下补给木屋（北关沉陷卫戍营房炉台）',
    settlementStops: Object.freeze(['anchor_faction_keep', 'dungeon_ironthorn_tollgate', 'capital_ironthorn_frostgate']),
    labyrinthStops: Object.freeze(['labyrinth_08_ironthorn_border_sunken_redoubt'])
  }),
  Object.freeze({
    id: 'saga_04_greysail_mimic_smuggling_case',
    shortCode: 'saga_04',
    index: 4,
    pillZh: '04 灰帆宝箱怪案',
    titleZh: '《灰帆走私团与宝箱怪养殖奇案》',
    targetStratumFloor: 2,
    subterraneanHouseId: 'orc_forager_timber_granary_hut',
    subterraneanHouseZh: '地下半兽人木栅储粮棚屋与熏肉架（潮汐船匠地窖）',
    settlementStops: Object.freeze(['settlement_greyhaven_port', 'dungeon_ironthorn_tollgate', 'dungeon_blackwake_cove']),
    labyrinthStops: Object.freeze(['labyrinth_04_greysail_sea_cave_smuggler_shaft'])
  }),
  Object.freeze({
    id: 'saga_05_petrified_gorge_cockatrice_mirror',
    shortCode: 'saga_05',
    index: 5,
    pillZh: '05 石化谷银镜匠',
    titleZh: '《石化峡谷的无声骑士团与银镜工匠》',
    targetStratumFloor: 3,
    subterraneanHouseId: 'sunken_royal_stone_cottage',
    subterraneanHouseZh: '半沉旧王都双层半木石屋（地下银镜与吹制玻璃工坊）',
    settlementStops: Object.freeze(['settlement_emerald_grove', 'anchor_mill_gorge', 'capital_emeraldbough_whitebirch']),
    labyrinthStops: Object.freeze(['labyrinth_02_emerald_giant_root_cavern'])
  }),
  Object.freeze({
    id: 'saga_06_dullahan_seventh_general_oath',
    shortCode: 'saga_06',
    index: 6,
    pillZh: '06 杜拉汉昔日誓',
    titleZh: '《无头骑士旧誓》',
    targetStratumFloor: 5,
    subterraneanHouseId: 'sunken_canal_bell_chapel',
    subterraneanHouseZh: '地下运河尖顶小礼拜钟楼（白百合圣骑封门晚祷室）',
    settlementStops: Object.freeze(['anchor_sunken_abbey', 'dungeon_shattered_barrow', 'anchor_high_town']),
    labyrinthStops: Object.freeze(['labyrinth_10_ravencrown_sealed_bronze_catacomb'])
  }),
  Object.freeze({
    id: 'saga_07_mandrake_midnight_choir_earmuffs',
    shortCode: 'saga_07',
    index: 7,
    pillZh: '07 曼德拉蜂蜡罩',
    titleZh: '《曼德拉草与耳罩》',
    targetStratumFloor: 3,
    subterraneanHouseId: 'mad_alchemist_hermit_tower_house',
    subterraneanHouseZh: '隐居炼金术士地下观测圆塔屋（恒温隔音玻璃本草花房）',
    settlementStops: Object.freeze(['settlement_myconid_grotto', 'anchor_sunken_abbey']),
    labyrinthStops: Object.freeze(['labyrinth_05_mistfen_geothermal_glass_sinkhole'])
  }),
  Object.freeze({
    id: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    shortCode: 'saga_08',
    index: 8,
    pillZh: '08 一角兔驼帮援',
    titleZh: '《雪山驼帮救援》',
    targetStratumFloor: 3,
    subterraneanHouseId: 'monster_gourmet_safe_camp_lodge',
    subterraneanHouseZh: '魔物料理猎人安全石庐（北坡冰封松木热汤避难屋）',
    settlementStops: Object.freeze(['town_galesteppe_plateau_hub', 'dungeon_ironthorn_tollgate', 'dungeon_frostridge_crag']),
    labyrinthStops: Object.freeze(['labyrinth_06_frostspine_avalanche_ice_crevasse'])
  }),
  Object.freeze({
    id: 'saga_09_slime_aqueduct_purification_project',
    shortCode: 'saga_09',
    index: 9,
    pillZh: '09 史莱姆净水渠',
    titleZh: '《王都净水暗渠志》',
    targetStratumFloor: 1,
    subterraneanHouseId: 'underground_stream_watermill_house',
    subterraneanHouseZh: '地下暗河木轮水车磨坊小屋（四十槽青石净水染坊）',
    settlementStops: Object.freeze(['anchor_high_town', 'capital_morningstar_dawncrest', 'anchor_sunken_abbey']),
    labyrinthStops: Object.freeze(['labyrinth_03_sunken_bell_black_marsh_aqueduct'])
  }),
  Object.freeze({
    id: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    shortCode: 'saga_10',
    index: 10,
    pillZh: '10 清道夫拱心石',
    titleZh: '《回廊拱心石密录》',
    targetStratumFloor: 4,
    subterraneanHouseId: 'dwarven_geothermal_smithy_cabin',
    subterraneanHouseZh: '矮人地热铁匠石屋（初代石匠燕尾榫拱心石营造坊）',
    settlementStops: Object.freeze(['anchor_mill_gorge', 'settlement_copperanvil_hold', 'capital_copperanvil_ironvein']),
    labyrinthStops: Object.freeze(['labyrinth_07_dwarven_geothermal_fissure'])
  }),
  Object.freeze({
    id: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    shortCode: 'saga_11',
    index: 11,
    pillZh: '11 浮岛龙语菜谱',
    titleZh: '《云端浮空岛坠落的龙语菜谱与狮鹫骑士》',
    targetStratumFloor: 6,
    subterraneanHouseId: 'ancient_seal_keeper_courtyard_manor',
    subterraneanHouseZh: '深层守印人围院古宅（星象官龙语烤炉膳房）',
    settlementStops: Object.freeze([
      'anchor_faction_keep',
      'settlement_starfall_observatory',
      'island_colossal_sky_dragon_pantheon_arena'
    ]),
    labyrinthStops: Object.freeze(['labyrinth_11_starfall_mesa_astrolabe_chasm'])
  }),
  Object.freeze({
    id: 'saga_12_four_companions_campfire_hotpot_memories',
    shortCode: 'saga_12',
    index: 12,
    pillZh: '12 四伴篝火火锅',
    titleZh: '《四同伴篝火夜话：故土记忆与魔物火锅》',
    targetStratumFloor: 4,
    subterraneanHouseId: 'monster_gourmet_safe_camp_lodge',
    subterraneanHouseZh: '魔物料理猎人安全石庐（双格鸳鸯铸铁锅驿站大厨房）',
    settlementStops: Object.freeze([
      'settlement_goldensheaf_hamlet',
      'anchor_mill_gorge',
      'isekai_ring_03_emerald_leyline_hexagram'
    ]),
    labyrinthStops: Object.freeze(['labyrinth_01_old_capital_sunken_necropolis'])
  })
]);

let _activeHighlightedSagaThreadId = null;

export function resolveAtlasSagaThreadSpec(threadIdOrAlias) {
  if (threadIdOrAlias === null || threadIdOrAlias === undefined) return null;
  const raw = String(threadIdOrAlias).trim();
  if (!raw || raw === 'none' || raw === 'clear' || raw === 'off') return null;
  if (/^\d+$/.test(raw)) {
    const idx = Number(raw);
    return CANONICAL_TWELVE_SAGA_ATLAS_THREADS.find((t) => t.index === idx) || null;
  }
  const lower = raw.toLowerCase();
  const exact = CANONICAL_TWELVE_SAGA_ATLAS_THREADS.find(
    (t) => t.id.toLowerCase() === lower || t.shortCode === lower
  );
  if (exact) return exact;
  const numMatch = lower.match(/^saga_?0?(\d+)/);
  if (numMatch) {
    const idx = Number(numMatch[1]);
    const byNum = CANONICAL_TWELVE_SAGA_ATLAS_THREADS.find((t) => t.index === idx);
    if (byNum) return byNum;
  }
  return (
    CANONICAL_TWELVE_SAGA_ATLAS_THREADS.find(
      (t) => t.id.toLowerCase().includes(lower) || t.titleZh.includes(raw) || t.pillZh.includes(raw)
    ) || null
  );
}

export function getActiveAtlasSagaThreadHighlight() {
  return _activeHighlightedSagaThreadId;
}

export const CANONICAL_HOMESTEAD_COORDS = [
  { id: 'homestead_mill_gorge_riverbend', name: '向阳河湾农牧庄园', shortName: '向阳河湾庄', worldX: -24.5, worldZ: 14.5 },
  { id: 'homestead_goldensheaf_outskirts', name: '风车金穗外苑田庄', shortName: '金穗外苑庄', worldX: 108.0, worldZ: 189.5 }
];

export const CANONICAL_ENCOUNTER_BEACONS = [
  { id: 'enc_a01_gorge_ironpot_soup', titleZh: '边防骑士团的铁锅觉醒', shortName: '铁锅觉醒营', category: 'CULINARY_DIPLOMACY', worldX: 26.5, worldZ: 16.5 },
  { id: 'enc_b01_gorge_mill_deed_gambit', titleZh: '水车使用权反向收购案', shortName: '水车地契局', category: 'ROUND_TABLE_CONTRACT', worldX: -31.5, worldZ: -5.5 },
  { id: 'enc_d01_waterfall_iaido_remnant', titleZh: '飞瀑古碑·口传拔刀术试炼', shortName: '飞瀑剑碑', category: 'OVERSKILL_ENLIGHTENMENT', worldX: 14.0, worldZ: -24.0 }
];

/* ============================================================================
 * PART C: CARTOGRAPHIC PROJECTION, 2D LABEL COLLISION SOLVER & HAND-DRAWN ATLAS
 *         Includes 3D Adventurers Guild Halls, Colossal Boss Ancient Battlefields,
 *         10 Polymorphic Sky Floating Islands & Single-Row Multi-Scale Camera Tour
 * ============================================================================ */

export const CANONICAL_ATLAS_GUILD_HALLS = [
  {
    id: 'guild_hall_mill_gorge_branch',
    branchId: 'anchor_mill_gorge',
    nameZh: '灰星冒险者公会峡谷分堂',
    shortName: '公会峡谷堂',
    tourLabel: '公会峡谷分堂',
    polityId: 'kingdom_morningstar',
    isHeadquarters: false,
    worldX: 26.0,
    worldY: 6.5,
    worldZ: 25.0,
    entranceX: 26.0,
    entranceZ: 30.25,
    descZh: '二层半都铎石木哥特式实体公会大楼，门廊悬挂火漆悬赏榜，一楼设冒险者登记柜台与大厨巴尔托食堂。',
    rumorZh: '新晋游击士可在此核发灰星铁牌、承接峡谷讨伐委托并品鉴铁锅秘制宴席。'
  },
  {
    id: 'guild_hall_ravencrown_grand_hq',
    branchId: 'anchor_high_town',
    nameZh: '鸦冠边城灰星冒险者公会总堂',
    shortName: '鸦冠公会堂',
    tourLabel: '鸦冠公会总堂',
    polityId: 'kingdom_morningstar',
    isHeadquarters: true,
    worldX: 168.2,
    worldY: 7.5,
    worldZ: -117.8,
    entranceX: 168.2,
    entranceZ: -112.55,
    descZh: '双塔花岗岩哥特城邦石砌公会总堂，挑高彩绘玻璃穹顶下统筹北境各阶讨伐与升阶试炼审定。',
    rumorZh: '总堂秘卷室封存着高阶紧急特别讨伐令，唯秘银阶以上精锐小队可调阅。'
  },
  {
    id: 'guild_hall_silverwatch_citadel_branch',
    branchId: 'anchor_faction_keep',
    nameZh: '白银高地灰星冒险者公会分堂',
    shortName: '白银公会堂',
    tourLabel: '白银公会分堂',
    polityId: 'marches_ironthorn',
    isHeadquarters: false,
    worldX: 190.0,
    worldY: 8.0,
    worldZ: 144.0,
    entranceX: 190.0,
    entranceZ: 149.25,
    descZh: '白岗岩重装军塞分堂，设有高阶秘银游击士巡查签章台与深渊前线军需补给库。',
    rumorZh: '军塞分堂与白银审判庭共享北境魔物异动情报，长期悬赏寒铁矿脉护卫契约。'
  },
  {
    id: 'guild_hall_morningstar_royal_hq',
    branchId: 'capital_morningstar_dawncrest',
    nameZh: '晨辉圣冠王都灰星公会王家总堂',
    shortName: '晨辉公会堂',
    tourLabel: '晨辉公会总堂',
    polityId: 'kingdom_morningstar',
    isHeadquarters: true,
    worldX: 260.5,
    worldY: 6.2,
    worldZ: 444.0,
    entranceX: 260.5,
    entranceZ: 448.25,
    descZh: '坐落于晨辉圣冠王都礼制内环中轴的皇家灰星公会总堂，飞扶壁钟楼与双剑星芒金徽俯瞰王城条石大道。',
    rumorZh: '四国王室勋爵与传奇游击士在此会盟，签发跨国讨伐巨神古兽的最高悬赏。'
  },
  {
    id: 'guild_hall_copperanvil_royal_hq',
    branchId: 'capital_copperanvil_ironvein',
    nameZh: '铁脉赤砧王都灰星公会熔炉总堂',
    shortName: '铁脉公会堂',
    tourLabel: '铁脉公会总堂',
    polityId: 'commonwealth_copperanvil',
    isHeadquarters: true,
    worldX: -720.5,
    worldY: 32.7,
    worldZ: 184.0,
    entranceX: -724.75,
    entranceZ: 184.0,
    descZh: '赤铜穹顶与玄武岩巨柱锻筑的矮人王都公会总堂，内设符文重甲鉴定台与深脉远征调度厅。',
    rumorZh: '铜砧长老议会在此常驻铁牌联络官，重金收购古战场龙骸结晶与星陨秘银。'
  },
  {
    id: 'guild_hall_emeraldbough_royal_hq',
    branchId: 'capital_emeraldbough_whitebirch',
    nameZh: '白桦银月王都灰星公会圣林总堂',
    shortName: '银月公会堂',
    tourLabel: '银月公会总堂',
    polityId: 'concord_emerald_bough',
    isHeadquarters: true,
    worldX: 879.0,
    worldY: 18.4,
    worldZ: -35.9,
    entranceX: 883.17,
    entranceZ: -36.5,
    descZh: '白玉飞拱与古橡树冠交织的东境王庭公会总堂，统筹圣湖林海奇遇勘探与远古秘境护林委托。',
    rumorZh: '翠环长老团在此颁发圣林通行玉牌，并收购稀世月露灵草与风道星羽。'
  }
];

export const CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS = [
  {
    id: 'grand_arena_crowncrag_titan_plain',
    nameZh: '晨曦东境太古巨神开阔决战平原',
    shortName: '太古巨神原',
    tourLabel: '太古巨神战原',
    archetypeNameZh: '巨神古战场开阔平原',
    polityId: 'kingdom_morningstar',
    worldX: 496.0,
    worldY: 7.0,
    worldZ: 143.0,
    diameterM: 127,
    descZh: '直径百二十七米的远古巨神开阔决战旷野，环列倾颓黑曜断柱与陨铁巨剑残骸，视野无遮。',
    rumorZh: '唯灰星高阶讨伐团敢于踏入此境迎战巨神级灾厄古兽，胜者可获传世龙骸晶核。'
  },
  {
    id: 'grand_arena_cinder_caldera_colosseum',
    nameZh: '烬冠东渊熔岩台地黑曜巨环谷',
    shortName: '烬冠巨环谷',
    tourLabel: '烬冠破火山口',
    archetypeNameZh: '巨型破火山口环谷',
    polityId: 'marches_ironthorn',
    worldX: 705.0,
    worldY: 28.3,
    worldZ: -603.0,
    diameterM: 126,
    descZh: '直径百二十六米的破火山口黑曜石环形决战谷，地脉余烬暗流环绕开阔玄武岩战台。',
    rumorZh: '火山口深处盘踞着吞吐硫火的太古熔岩巨兽，破除其护体熔壳需备寒铁重兵。'
  },
  {
    id: 'grand_arena_frostspine_glacial_cirque',
    nameZh: '霜脊北境巨神冰斗环形决战谷',
    shortName: '霜脊冰斗谷',
    tourLabel: '霜脊冰斗战谷',
    archetypeNameZh: '冰斗环形山谷',
    polityId: 'marches_ironthorn',
    worldX: -326.0,
    worldY: 45.0,
    worldZ: -913.0,
    diameterM: 115,
    descZh: '直径百十五米的万年冰川削蚀环形冰斗，雪壁合围如天然巨神角斗场，寒雾终年不散。',
    rumorZh: '北境守望斥候曾目击霜翼古龙在此落爪长啸，冰层下封冻着远古远征军旌旗。'
  },
  {
    id: 'grand_arena_copperanvil_basalt_mesa',
    nameZh: '铜砧西岭断层高原孤山王座台',
    shortName: '铜砧玄武台',
    tourLabel: '铜砧玄武王台',
    archetypeNameZh: '平顶玄武岩孤山台地',
    polityId: 'commonwealth_copperanvil',
    worldX: -876.0,
    worldY: 46.8,
    worldZ: -562.0,
    diameterM: 109,
    descZh: '直径百零九米的六棱玄武岩柱状节理平顶王座孤山，四壁陡立，顶面平坦如锻铁巨砧。',
    rumorZh: '山岳矮人相传此处乃锻神试锤之台，构装泰坦苏醒时整座西岭皆闻雷鸣。'
  },
  {
    id: 'grand_arena_goldensheaf_downs_bowl',
    nameZh: '金穗南境冲积旷野古战场舞台',
    shortName: '金穗巨环谷',
    tourLabel: '金穗南境环谷',
    archetypeNameZh: '起伏金秋丘陵',
    polityId: 'kingdom_morningstar',
    worldX: 98.0,
    worldY: 5.5,
    worldZ: 597.0,
    diameterM: 106,
    descZh: '直径百零六米的金秋草甸天然浅碟环谷，缓坡看台层层拱卫中央百米决战沙场。',
    rumorZh: '每逢季风南渡，成群荒野巨兽与裂隙霸主常在此争夺地脉暖泉。'
  },
  {
    id: 'grand_arena_emerald_travertine_sanctum',
    nameZh: '翠环东境喀斯特钙华天阶巨台',
    shortName: '翠环钙华台',
    tourLabel: '翠环钙华巨台',
    archetypeNameZh: '喀斯特钙华阶梯台地',
    polityId: 'concord_emerald_bough',
    worldX: 1061.0,
    worldY: 18.0,
    worldZ: 400.0,
    diameterM: 99,
    descZh: '直径九十九米的玉白色钙华阶梯瑶池巨台，浅水镜面映照苍穹与古神石柱。',
    rumorZh: '魔网潮汐汇聚之夜，沉眠于林海深处的荒野古神化身将在此显圣试炼勇者。'
  },
  {
    id: 'grand_arena_redrock_butte_amphitheater',
    nameZh: '西境高山风蚀花岗方山斗技谷',
    shortName: '赤岩斗技谷',
    tourLabel: '赤岩方山斗谷',
    archetypeNameZh: '风蚀赤岩方山群',
    polityId: 'commonwealth_copperanvil',
    worldX: -968.0,
    worldY: 15.2,
    worldZ: 553.0,
    diameterM: 95,
    descZh: '直径九十五米的赤砂岩风蚀方山环谷，丹霞石柱围合出恢弘的古战场回音壁。',
    rumorZh: '赤岩砂砾间散落着古王朝重骑兵团与巨龙决战遗留的折戟残甲。'
  },
  {
    id: 'grand_arena_greyharbor_headland_promontory',
    nameZh: '南岬望海海蚀断崖巨型誓约台',
    shortName: '南岬誓约台',
    tourLabel: '南岬断崖誓台',
    archetypeNameZh: '海岬悬崖潮汐台地',
    polityId: 'kingdom_morningstar',
    worldX: 466.0,
    worldY: 8.7,
    worldZ: 643.0,
    diameterM: 89,
    descZh: '直径八十九米的临海花岗岩高崖誓约巨台，南望蔚蓝外洋惊涛拍岸，北通海湾商道。',
    rumorZh: `深海风暴掀起之时，潜伏${resolveTerm('region.longbay_coast')}外海的巨型渊海领主常攀崖现身。`
  }
];

export const CANONICAL_FOURTEEN_FLOATING_ISLANDS = [
  {
    id: 'island_colossal_sky_dragon_pantheon_arena',
    archetypeId: 'ColossalSkyDragonPantheonArenaIsle',
    archetypeZh: '白玉万神殿巨龙决战主岛',
    biomeTheme: 'pantheon_jade',
    nameZh: '云端万神殿巨龙古神决战主岛',
    shortName: '巨龙万神殿',
    tourLabel: '云端天龙万神殿',
    polityId: 'kingdom_morningstar',
    worldX: 95.0,
    deckY: 61.5,
    worldZ: -529.5,
    spanMeters: 67.5,
    isMainPantheon: true,
    secretArtNameZh: '高空秘传：万神龙皇破穹天翼',
    descZh: '悬浮于北境天穹中枢六十一米云海之巅的六十七米巨型白玉万神殿主岛，十二根断折巨神石柱环卫无遮巨龙决战圣坛。',
    rumorZh: '唯有驾驭狮鹫或天马拔升至高空风道方可登临，圣坛中央沉眠着天穹古龙与万神殿龙皇星穹圣匣。'
  },
  {
    id: 'island_volcanic_ember_crucible_forge',
    archetypeId: 'VolcanicEmberCrucibleSkyIsle',
    archetypeZh: '火山余烬黑曜锻星熔炉岛',
    biomeTheme: 'volcanic_ember',
    nameZh: '烬冠活火山黑曜锻星熔炉岛',
    shortName: '火山锻星岛',
    tourLabel: '火山余烬锻星浮岛',
    polityId: 'marches_ironthorn',
    worldX: 1021.0,
    deckY: 97.5,
    worldZ: -766.0,
    spanMeters: 42.2,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：熔脉热流冲霄翼',
    descZh: '高悬于东北活火山破火山口九十七米上空的黑曜悬浮锻星台，赤金余烬熔脉自星砧导流槽倾泻入云。',
    rumorZh: '借助火山口强劲上升热气流可一举冲霄登台，开启黑曜锻星金脉秘匣并收集熔火余烬星羽。'
  },
  {
    id: 'island_oceanic_cloud_lighthouse_beacon',
    archetypeId: 'OceanicCloudLighthouseSkyIsle',
    archetypeZh: '南洋云帆航海星塔浮岛',
    biomeTheme: 'oceanic_cloud',
    nameZh: '南部沧海云帆航海星塔浮岛',
    shortName: '云帆星塔岛',
    tourLabel: '南洋云帆航海星塔浮岛',
    polityId: 'kingdom_morningstar',
    worldX: 158.5,
    deckY: 41.0,
    worldZ: 979.5,
    spanMeters: 38.9,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：沧海信风万里航',
    descZh: '悬浮于南部浩瀚外海四十一米海雾之上的远古航海星塔浮岛，云帆翼梁环绕长明以太星芒灯室。',
    rumorZh: '星塔为远洋船队与跨海狮鹫指引航向，塔顶封存着远古星航罗盘秘宝箱与沧海云帆星羽。'
  },
  {
    id: 'island_glacial_aurora_ice_spire',
    archetypeId: 'GlacialAuroraSpireSkyIsle',
    archetypeZh: '北境极光垂悬蓝冰棱柱岛',
    biomeTheme: 'glacial_aurora',
    nameZh: '北境极寒雪峰极光冰棱浮岛',
    shortName: '极光蓝冰岛',
    tourLabel: '北境极光蓝冰浮岛',
    polityId: 'marches_ironthorn',
    worldX: -118.0,
    deckY: 84.5,
    worldZ: -1055.5,
    spanMeters: 40.2,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：极光御寒破雪翼',
    descZh: '悬停于极北万年雪山冰脊八十四米高空的极光寒晶浮岛，岛底垂挂巨型透光蓝冰棱柱，天顶流转青紫极光。',
    rumorZh: '登临冰晶圣坛开启极光万年寒晶圣匣，可参悟抵御极北暴雪寒流的御寒破雪秘传。'
  },
  {
    id: 'island_sylvan_inland_lake_waterfall_garden',
    archetypeId: 'SylvanHangingWaterfallGardenIsle',
    archetypeZh: '圣湖飞瀑古树花廊花园岛',
    biomeTheme: 'sylvan_lake',
    nameZh: '银桦圣湖云瀑古树花廊花园岛',
    shortName: '圣湖云瀑岛',
    tourLabel: '圣湖飞瀑空中花园岛',
    polityId: 'concord_emerald_bough',
    worldX: 851.5,
    deckY: 49.5,
    worldZ: 102.0,
    spanMeters: 39.5,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：飞瀑穿花轻灵舞',
    descZh: '俯瞰东境白桦森海圣镜大湖的空中花园仙岛，云端飞瀑自汉白玉花廊倾泻而下，古树繁花四季常春。',
    rumorZh: '飞骑穿行云瀑水虹与花廊风道之间，可开启云瀑花廊灵泉秘匣并采集飞瀑落樱星羽。'
  },
  {
    id: 'island_ironthorn_twin_chained_citadel',
    archetypeId: 'TwinChainedCitadelArchipelago',
    archetypeZh: '黑铁巨链双子浮空堡',
    biomeTheme: 'iron_citadel',
    nameZh: '黑铁巨链双子浮空堡垒群岛',
    shortName: '双子天堡岛',
    tourLabel: '双子浮空天堡',
    polityId: 'marches_ironthorn',
    worldX: -970.5,
    deckY: 56.5,
    worldZ: -203.0,
    spanMeters: 56.8,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：铁索横江破云势',
    descZh: '高悬西境断层高原上空、以粗重黑铁巨链横跨相连的双子云端石堡，跨度近五十七米，铁索桥下云涛翻涌。',
    rumorZh: '双堡秘库封存着古代天空戍卫军团的锁链雷霆星羽与重装徽记。'
  },
  {
    id: 'island_greyharbor_ruined_gothic_sky_cathedral',
    archetypeId: 'RuinedGothicSkyCathedralIsle',
    archetypeZh: '哥特飞扶壁云中圣堂',
    biomeTheme: 'gothic_cathedral',
    nameZh: '残破哥特飞扶壁云中圣堂岛',
    shortName: '云中圣堂岛',
    tourLabel: '云中哥特圣堂',
    polityId: 'concord_emerald_bough',
    worldX: -486.5,
    deckY: 47.5,
    worldZ: 689.5,
    spanMeters: 44.4,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：飞扶壁圣咏滑翔',
    descZh: '高悬西南海湾上空四十七米的残破哥特飞扶壁圣堂浮岛，镂空玫瑰窗间回荡高空海风圣咏。',
    rumorZh: '穿行圣堂飞扶壁回响风廊，可参悟远距离高速滑翔秘技。'
  },
  {
    id: 'island_copperanvil_meteor_forge',
    archetypeId: 'DwarvenAetherSkyDockIsle',
    archetypeZh: '矮人赤铜飞艇锚坞岛',
    biomeTheme: 'dwarven_dock',
    nameZh: '铜砧星陨悬空古锻台',
    shortName: '赤铜飞艇坞',
    tourLabel: '赤铜飞艇浮坞',
    polityId: 'commonwealth_copperanvil',
    worldX: -573.0,
    deckY: 55.0,
    worldZ: 182.5,
    spanMeters: 40.6,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：星陨重锤俯冲术',
    descZh: '伸出赤铜铆接系泊栈桥与风车信标的矮人以太飞艇锚坞岛，底部镶嵌星陨赤铁矿脉。',
    rumorZh: '古代山岳天空工匠曾在此停靠运矿飞艇，栈桥尽头留有赤岩星陨锻羽。'
  },
  {
    id: 'island_emerald_ancient_world_tree_canopy',
    archetypeId: 'AncientWorldTreeCanopyIsle',
    archetypeZh: '盘根世界树冠神殿岛',
    biomeTheme: 'world_tree',
    nameZh: '盘根云端世界树冠神殿岛',
    shortName: '世界树冠岛',
    tourLabel: '世界树冠浮岛',
    polityId: 'concord_emerald_bough',
    worldX: 1139.0,
    deckY: 51.0,
    worldZ: 273.0,
    spanMeters: 40.0,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：万木归风托云翼',
    descZh: '极东古林上空千年巨木虬根抱合浮岩的云端树冠神殿岛，翠绿华盖四周升腾温暖生命气流。',
    rumorZh: '沐浴树冠上升暖流可令飞骑久翔不殆，林间藏有建木苍穹灵羽。'
  },
  {
    id: 'island_morningstar_sunspire_altar',
    archetypeId: 'TieredLotusCloudPagodaIsle',
    archetypeZh: '三叠白玉莲台云阁岛',
    biomeTheme: 'lotus_pagoda',
    nameZh: '晨星曜金浮空天坛',
    shortName: '白玉莲台岛',
    tourLabel: '白玉莲台浮岛',
    polityId: 'kingdom_morningstar',
    worldX: 424.0,
    deckY: 45.0,
    worldZ: -135.0,
    spanMeters: 38.9,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：曜金圣翼巡天诀',
    descZh: '三层汉白玉莲瓣露台层叠而上的皇家云端祭坛，赤铜栏楯在阳光下熠熠生辉。',
    rumorZh: '王冠领历代狮鹫骑士皆以登临此坛采集晨星皇冠耀羽为成年试炼。'
  },
  {
    id: 'island_frostspine_aurora_observatory',
    archetypeId: 'ShatteredAstrolabeObservatoryIsle',
    archetypeZh: '碎裂赤铜浑天星盘岛',
    biomeTheme: 'aurora_astrolabe',
    nameZh: '霜脊极光观星浮岛',
    shortName: '极光星盘岛',
    tourLabel: '极光星盘浮岛',
    polityId: 'marches_ironthorn',
    worldX: -438.0,
    deckY: 58.5,
    worldZ: -724.0,
    spanMeters: 36.4,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：极光裂空疾翔术',
    descZh: '斜悬巨型碎裂赤铜浑天仪环的北境观星浮岛，拱廊立柱直指霜脊极光天幕。',
    rumorZh: '校准星盘残环刻度即可借北境极光风道激发破风疾翔。'
  },
  {
    id: 'island_starfall_crystal_monolith_sanctuary',
    archetypeId: 'CrystalMonolithSanctuaryIsle',
    archetypeZh: '悬浮奥术巨晶方尖碑岛',
    biomeTheme: 'arcane_crystal',
    nameZh: '悬浮奥术巨晶方尖碑圣所岛',
    shortName: '巨晶圣所岛',
    tourLabel: '奥术巨晶浮岛',
    polityId: 'kingdom_morningstar',
    worldX: 552.5,
    deckY: 55.5,
    worldZ: -592.0,
    spanMeters: 34.6,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：棱晶折跃御风诀',
    descZh: '澄澈以太巨晶方尖碑悬浮于东北高岭白玉回廊中央的奥术圣所浮岛，魔网辉光彻夜不息。',
    rumorZh: '星陨议会大奥术师曾在此观测天球交汇，遗下紫晶以太星羽。'
  },
  {
    id: 'island_emerald_cloudspring_ruins',
    archetypeId: 'HangingWaterfallGardenIsle',
    archetypeZh: '悬瀑流云空中花园岛',
    biomeTheme: 'cloudspring_garden',
    nameZh: '翠环流云飞瀑仙岛',
    shortName: '流云飞瀑岛',
    tourLabel: '流云飞瀑仙岛',
    polityId: 'concord_emerald_bough',
    worldX: 315.5,
    deckY: 43.0,
    worldZ: 309.0,
    spanMeters: 30.6,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：翠风流云回环术',
    descZh: '灵泉自浮岛边缘垂落成云中飞瀑的空中花园，藤蔓石亭与清澈天池相映成趣。',
    rumorZh: '飞瀑水雾富含自然魔力，飞骑掠过瀑帘即可习得灵巧盘旋回环之术。'
  },
  {
    id: 'island_canyon_starfall_sanctum',
    archetypeId: 'WindstoneSteppingIsle',
    archetypeZh: '踏风浮石轻灵跳台群',
    biomeTheme: 'canyon_windstone',
    nameZh: '碎石峡谷星陨悬空圣坛',
    shortName: '峡谷踏风岛',
    tourLabel: '峡谷踏风浮岛',
    polityId: 'kingdom_morningstar',
    worldX: -18.0,
    deckY: 35.5,
    worldZ: -26.0,
    spanMeters: 14.4,
    isMainPantheon: false,
    secretArtNameZh: '高空秘传：苍穹破风升龙翼',
    descZh: '悬于出生水车峡谷北崖上空的轻灵踏风浮石群，由符文风桥串联初阶高空圣坛。',
    rumorZh: '初获飞骑的冒险者最宜自此起步，迎风拔升采集第一枚天穹初啼星羽。'
  }
];

// Backwards-compatible export alias retaining all 14 distant floating islands
export const CANONICAL_TEN_FLOATING_ISLANDS = CANONICAL_FOURTEEN_FLOATING_ISLANDS;

function getLiveAppSafe() {
  return typeof window !== 'undefined' ? window.__CINDER_CROWN_APP__ || null : null;
}

/**
 * Dynamically resolves 3D Adventurers Guild Halls, Colossal World Boss Ancient Battlefields,
 * 14 Distant Polymorphic Sky Floating Islands, 5 Hostile Faction Dark Domains, and Coastal Lighthouses
 * from passed `data` or live engine subsystems with 1:1 ground-truth coordinate fallbacks.
 */
export const CANONICAL_SIX_COASTAL_HARBOR_PORTS = Object.freeze([
  Object.freeze({
    id: 'harbor_01_seagull_estuary_port',
    nameZh: '白鸥海湾王家商港码头',
    shortName: '白鸥王家港',
    polityId: 'kingdom_morningstar',
    worldX: 320,
    worldY: 2.2,
    worldZ: 746,
    voxelIconId: 'ship_iron_anchor',
    qualTagsZh: Object.freeze(['南洋良港', '远洋启航']),
    coreSummaryZh: '双岸运河通海良港，远洋白帆在此停泊。',
    visitedMarketMemoZh: '麦酒海盐价平',
    hasVacantShop: true
  }),
  Object.freeze({
    id: 'harbor_02_coralwatch_emerald_wharf',
    nameZh: '珊瑚望海翠环木栈港',
    shortName: '珊瑚木栈港',
    polityId: 'concord_emerald_bough',
    worldX: 880,
    worldY: 2.2,
    worldZ: 754,
    voxelIconId: 'ship_lateen_sloop',
    qualTagsZh: Object.freeze(['东海木栈', '船胶产地']),
    coreSummaryZh: '古杉长栈伸入碧海，盛产灵松防水船胶。',
    visitedMarketMemoZh: '船胶珠贝充裕',
    hasVacantShop: false
  }),
  Object.freeze({
    id: 'harbor_03_bellchannel_free_anchorage',
    nameZh: '圣钟海峡自由锚地栈桥',
    shortName: '圣钟自由港',
    polityId: 'kingdom_morningstar',
    worldX: -180,
    worldY: 2.2,
    worldZ: 822,
    voxelIconId: 'ship_brigantine_galleon',
    qualTagsZh: Object.freeze(['海峡锚地', '有空铺招租']),
    coreSummaryZh: '扼守南洋海峡咽喉，四方自由商船云集。',
    visitedMarketMemoZh: '腌鲱鱼足香料俏',
    hasVacantShop: true
  }),
  Object.freeze({
    id: 'harbor_04_warmbay_copperanvil_foundry_pier',
    nameZh: '暖湾矮人铁栈煤港',
    shortName: '暖湾铁栈港',
    polityId: 'commonwealth_copperanvil',
    worldX: -760,
    worldY: 2.4,
    worldZ: 814,
    voxelIconId: 'ship_steam_paddlewheeler',
    qualTagsZh: Object.freeze(['矮人煤港', '明轮船坞']),
    coreSummaryZh: '蒸汽吊臂林立，专供铁甲明轮船锅炉精煤。',
    visitedMarketMemoZh: '无烟煤铆锭偏低',
    hasVacantShop: false
  }),
  Object.freeze({
    id: 'harbor_05_sunset_cove_west_jetty',
    nameZh: '落日西湾礁石长栈',
    shortName: '落日礁长栈',
    polityId: 'marches_ironthorn',
    worldX: -1068,
    worldY: 2.2,
    worldZ: 520,
    voxelIconId: 'ship_iron_anchor',
    qualTagsZh: Object.freeze(['西海长堤', '麻缆船材']),
    coreSummaryZh: '红岩防波堤抵御西洋涌浪，晚霞映照渔火。',
    visitedMarketMemoZh: '焦油缆足铁器贵',
    hasVacantShop: false
  }),
  Object.freeze({
    id: 'harbor_06_mistcape_northwest_wharf',
    nameZh: '雾角西海捕鲸古码头',
    shortName: '雾角捕鲸港',
    polityId: 'marches_ironthorn',
    worldX: -1194,
    worldY: 2.3,
    worldZ: 240,
    voxelIconId: 'ship_harbor_lighthouse',
    qualTagsZh: Object.freeze(['西北雾港', '鲸油灯坊']),
    coreSummaryZh: '常年海雾缭绕的古石港，防风鲸油灯长明。',
    visitedMarketMemoZh: '鲸油宽裕干粮紧',
    hasVacantShop: false
  })
]);

export const CANONICAL_EIGHT_OFFSHORE_PELAGIC_ISLANDS = Object.freeze([
  Object.freeze({
    id: 'island_01_cliff_lighthouse_islet',
    nameZh: '断崖古灯塔孤岛',
    shortName: '断崖灯塔岛',
    motif: 'lighthouse',
    worldX: -240,
    worldY: 8.5,
    worldZ: 1120,
    voxelIconId: 'ship_harbor_lighthouse',
    qualTagsZh: Object.freeze(['远洋灯塔', '避风暗湾']),
    coreSummaryZh: '孤悬南洋的黑岩断崖，千年铜镜灯火引航。',
    visitedMarketMemoZh: '守塔人偶换干粮'
  }),
  Object.freeze({
    id: 'island_02_coral_atoll_pearl_lagoon',
    nameZh: '珊瑚环礁珍珠浅湾',
    shortName: '珊瑚珍珠礁',
    motif: 'coral_atoll',
    worldX: 640,
    worldY: 1.6,
    worldZ: 1140,
    voxelIconId: 'tool_brass_compass',
    qualTagsZh: Object.freeze(['珊瑚环礁', '虹彩珠贝']),
    coreSummaryZh: '白沙环礁怀抱翡翠泻湖，浅滩珠贝盈泽。',
    visitedMarketMemoZh: '采珠船驻湾锚泊'
  }),
  Object.freeze({
    id: 'island_03_sunken_golden_galleon_reef',
    nameZh: '沉没黄金商船暗礁区',
    shortName: '黄金沉船礁',
    motif: 'shipwreck_reef',
    worldX: 180,
    worldY: 1.2,
    worldZ: 1290,
    voxelIconId: 'furn_ironbound_treasure_chest',
    qualTagsZh: Object.freeze(['沉船潜礁', '急流险域']),
    coreSummaryZh: '折断桅杆斜刺浪尖，礁盘散落古商船货箱。',
    visitedMarketMemoZh: '无集市需乘船打捞'
  }),
  Object.freeze({
    id: 'island_04_sea_cave_smuggler_cove',
    nameZh: '海蚀溶洞走私者藏船湾',
    shortName: '溶洞藏船湾',
    motif: 'sea_cave',
    worldX: -820,
    worldY: 2.0,
    worldZ: 1160,
    voxelIconId: 'ship_cargo_bale_net',
    qualTagsZh: Object.freeze(['海蚀溶洞', '隐秘暗泊']),
    coreSummaryZh: '巨型海蚀石拱遮蔽内湾，暗藏浮木栈台。',
    visitedMarketMemoZh: '私枭偶收龙涎香'
  }),
  Object.freeze({
    id: 'island_05_volcanic_hotspring_blacksand',
    nameZh: '火山温泉黑沙岛',
    shortName: '黑沙温泉岛',
    motif: 'volcanic_isle',
    worldX: -1360,
    worldY: 5.5,
    worldZ: 960,
    voxelIconId: 'hud_campfire_rest',
    qualTagsZh: Object.freeze(['外海火山岛', '硫晶温泉']),
    coreSummaryZh: '玄武黑沙环绕滚烫硫泉，海雾蒸腾暖润。',
    visitedMarketMemoZh: '盛产海底纯硫晶'
  }),
  Object.freeze({
    id: 'island_06_chalk_cliff_seabird_roost',
    nameZh: '远洋海鸟栖息白垩崖岛',
    shortName: '白垩海鸟崖',
    motif: 'chalk_cliff',
    worldX: 1080,
    worldY: 9.0,
    worldZ: 1110,
    voxelIconId: 'tool_brass_compass',
    qualTagsZh: Object.freeze(['白垩海崖', '海鸟栖岛']),
    coreSummaryZh: '雪白峭壁矗立碧波，万千信天翁盘旋筑巢。',
    visitedMarketMemoZh: '崖台可拾海鸟羽'
  }),
  Object.freeze({
    id: 'island_07_mist_elven_astrolabe_ruins',
    nameZh: '迷雾古精灵航海星盘遗迹岛',
    shortName: '古星盘遗岛',
    motif: 'astrolabe_ruin',
    worldX: -1480,
    worldY: 4.5,
    worldZ: 620,
    voxelIconId: 'tool_brass_compass',
    qualTagsZh: Object.freeze(['西海迷雾', '精灵星盘']),
    coreSummaryZh: '白石断柱环拱青铜星盘，夜潮映出月长石光。',
    visitedMarketMemoZh: '荒岛藏古海图线索'
  }),
  Object.freeze({
    id: 'island_08_whaler_driftwood_supply_cay',
    nameZh: '远洋捕鲸人与老渔夫浮木补给栈岛',
    shortName: '浮木补给岛',
    motif: 'supply_cay',
    worldX: -1460,
    worldY: 2.0,
    worldZ: 310,
    voxelIconId: 'ship_wooden_helm_wheel',
    qualTagsZh: Object.freeze(['西洋栈岛', '淡水补船']),
    coreSummaryZh: '浮木拼筑的远洋歇脚屿，备有淡水与麻絮。',
    visitedMarketMemoZh: '淡水补船板价公道'
  })
]);

export const CANONICAL_EIGHT_LEASABLE_PREMISES_ATLAS = Object.freeze([
  Object.freeze({
    id: 'valley_corner_shop',
    nameZh: '碎石驿街角百货小铺',
    shortName: '街角百货铺',
    premisesKind: 'shop',
    worldX: 24,
    worldY: 6.2,
    worldZ: -18,
    voxelIconId: 'furn_oak_shop_counter',
    qualTagsZh: Object.freeze(['峡谷驿铺', '有空铺招租']),
    coreSummaryZh: '临街双扇木窗杂货铺，宜摆设货架招客。',
    visitedMarketMemoZh: '过往行商客流稳'
  }),
  Object.freeze({
    id: 'riverside_hearth_tavern',
    nameZh: '临河木廊小酒馆',
    shortName: '临河小酒馆',
    premisesKind: 'tavern',
    worldX: 76,
    worldY: 5.8,
    worldZ: 42,
    voxelIconId: 'furn_oak_shop_counter',
    qualTagsZh: Object.freeze(['河畔食肆', '有空铺招租']),
    coreSummaryZh: '凭栏听涛的木廊酒肆，带石砌壁炉灶台。',
    visitedMarketMemoZh: '热汤麦酒最畅销'
  }),
  Object.freeze({
    id: 'anvil_street_smithy',
    nameZh: '铁匠街炉火工坊',
    shortName: '铁匠街工坊',
    premisesKind: 'smithy',
    worldX: 224,
    worldY: 6.5,
    worldZ: 382,
    voxelIconId: 'furn_blacksmith_iron_anvil',
    qualTagsZh: Object.freeze(['王都工坊', '有空铺招租']),
    coreSummaryZh: '自带风箱锻炉与重砧，宜聘铁匠打造兵甲。',
    visitedMarketMemoZh: '冷铁锭需求旺盛'
  }),
  Object.freeze({
    id: 'herb_lane_apothecary',
    nameZh: '百草巷炼金药庐',
    shortName: '百草炼金庐',
    premisesKind: 'apothecary',
    worldX: 248,
    worldY: 6.5,
    worldZ: 412,
    voxelIconId: 'furn_oak_shop_counter',
    qualTagsZh: Object.freeze(['清幽药庐', '有空铺招租']),
    coreSummaryZh: '后院设晾药木架，前堂适合陈列灵药香膏。',
    visitedMarketMemoZh: '解毒灵药周转快'
  }),
  Object.freeze({
    id: 'cobble_courtyard_cottage',
    nameZh: '青石小院温馨民居',
    shortName: '青石小院居',
    premisesKind: 'cottage',
    worldX: -18,
    worldY: 6.2,
    worldZ: 26,
    voxelIconId: 'tool_camping_tent',
    qualTagsZh: Object.freeze(['安居小院', '空院可租']),
    coreSummaryZh: '青石围墙带宠物窝位，可邀熟人登门叙旧。',
    visitedMarketMemoZh: '静谧宜居免商税'
  }),
  Object.freeze({
    id: 'harbor_pier_fish_warehouse',
    nameZh: '南洋海港船坞栈房',
    shortName: '海港船坞房',
    premisesKind: 'warehouse',
    worldX: -312,
    worldY: 2.8,
    worldZ: 518,
    voxelIconId: 'ship_cargo_bale_net',
    qualTagsZh: Object.freeze(['临港栈房', '有空铺招租']),
    coreSummaryZh: '紧邻卸货码头的通风石仓，专囤海产香料。',
    visitedMarketMemoZh: '冰鲜海鱼批发平'
  }),
  Object.freeze({
    id: 'highway_caravan_inn',
    nameZh: '官道车马客栈',
    shortName: '官道车马栈',
    premisesKind: 'inn',
    worldX: 142,
    worldY: 7.0,
    worldZ: -164,
    voxelIconId: 'furn_oak_shop_counter',
    qualTagsZh: Object.freeze(['官道驿栈', '有空铺招租']),
    coreSummaryZh: '南北驼队歇脚大院，配饮马石槽与宽敞厅堂。',
    visitedMarketMemoZh: '干粮草料走量快'
  }),
  Object.freeze({
    id: 'underdark_river_supply_post',
    nameZh: '地下二层暗河拾荒补给小铺',
    shortName: '暗河补给铺',
    premisesKind: 'subterranean_shop',
    isSubterranean: true,
    targetStratumFloor: 2,
    worldX: -168,
    worldY: -18.0,
    worldZ: -242,
    voxelIconId: 'hud_campfire_rest',
    qualTagsZh: Object.freeze(['地下二层', '暗河招租铺']),
    coreSummaryZh: '嵌于暗河石壁的提灯木铺，专供探险补给。',
    visitedMarketMemoZh: '荧光菌干收购高'
  })
]);

export const CANONICAL_SPARSE_SUBTERRANEAN_FACTION_ENCLAVES = Object.freeze([
  Object.freeze({
    id: 'sub_enclave_geothermal_rail_hub',
    placeArchetypeId: 'geothermal_steam_rail_junction',
    factionId: 'deepwell_dwarven_miners_guild',
    factionNameZh: '灰须深井矮人矿业行会',
    nameZh: '灰须地热蒸汽矿轨中转站',
    shortName: '灰须矿轨站',
    targetStratumFloor: 3,
    worldX: -620,
    worldY: -36.0,
    worldZ: -210,
    accentHex: '#f59e0b',
    voxelIconId: 'furn_blacksmith_iron_anvil',
    qualTagsZh: Object.freeze(['地下三层', '矮人矿轨']),
    coreSummaryZh: '地热蒸汽驱动铁轨矿车，灰须矮人转运精矿。',
    visitedMarketMemoZh: '矿镐精煤可现场换'
  }),
  Object.freeze({
    id: 'sub_enclave_black_iron_repair_forge',
    placeArchetypeId: 'black_iron_furnace_repair_shop',
    factionId: 'deepwell_dwarven_miners_guild',
    factionNameZh: '灰须深井矮人矿业行会',
    nameZh: '地下黑铁熔炉修械铺',
    shortName: '黑铁修械炉',
    targetStratumFloor: 4,
    worldX: -410,
    worldY: -48.0,
    worldZ: -520,
    accentHex: '#f59e0b',
    voxelIconId: 'furn_blacksmith_iron_anvil',
    qualTagsZh: Object.freeze(['地下四层', '熔炉修械']),
    coreSummaryZh: '引地脉火流重锻重甲，炉光在幽深岩腔长明。',
    visitedMarketMemoZh: '耐热重甲修缮实惠'
  }),
  Object.freeze({
    id: 'sub_enclave_violet_mushroom_commune',
    placeArchetypeId: 'hollow_violet_mushroom_cluster',
    factionId: 'myconid_spore_grove_commune',
    factionNameZh: '荧光孢子蕈人静谧公社',
    nameZh: '镂空巨型紫伞菌屋群落',
    shortName: '紫伞蕈人村',
    targetStratumFloor: 2,
    worldX: 165,
    worldY: -22.0,
    worldZ: -215,
    accentHex: '#a855f7',
    voxelIconId: 'hud_labyrinth_stone_gate',
    qualTagsZh: Object.freeze(['地下二层', '蕈人公社']),
    coreSummaryZh: '巨型发光紫伞菌镂空成屋，蕈人以孢子传意。',
    visitedMarketMemoZh: '温顺接纳持灯旅人'
  }),
  Object.freeze({
    id: 'sub_enclave_spore_resonance_altar',
    placeArchetypeId: 'spore_resonance_altar_ring',
    factionId: 'myconid_spore_grove_commune',
    factionNameZh: '荧光孢子蕈人静谧公社',
    nameZh: '静谧孢子共鸣祭坛',
    shortName: '孢子共鸣坛',
    targetStratumFloor: 2,
    worldX: 430,
    worldY: -24.0,
    worldZ: -120,
    accentHex: '#a855f7',
    voxelIconId: 'hud_labyrinth_stone_gate',
    qualTagsZh: Object.freeze(['地下二层', '荧光苔圃']),
    coreSummaryZh: '渗泉环绕微光苔藓阶田，舒缓孢子安抚心神。',
    visitedMarketMemoZh: '产净制发光菌丝露'
  }),
  Object.freeze({
    id: 'sub_enclave_shipwreck_darkriver_bazaar',
    placeArchetypeId: 'cantilevered_shipwreck_river_bazaar',
    factionId: 'lantern_drifter_outcast_bazaar',
    factionNameZh: '提灯流放者暗河集市',
    nameZh: '沉船浮木半悬挑暗河栈桥集市',
    shortName: '暗河沉船集',
    targetStratumFloor: 2,
    worldX: -145,
    worldY: -20.0,
    worldZ: 185,
    accentHex: '#38bdf8',
    voxelIconId: 'furn_oak_shop_counter',
    qualTagsZh: Object.freeze(['地下二层', '拾荒互市']),
    coreSummaryZh: '暗河冲积沉船搭起悬挑木栈，提灯客在此易物。',
    visitedMarketMemoZh: '古币魔核以物易物'
  }),
  Object.freeze({
    id: 'sub_enclave_tripod_cauldron_camp',
    placeArchetypeId: 'tripod_cauldron_broth_stall',
    factionId: 'lantern_drifter_outcast_bazaar',
    factionNameZh: '提灯流放者暗河集市',
    nameZh: '拾荒猎人三脚铁锅热汤摊',
    shortName: '铁锅热汤摊',
    targetStratumFloor: 1,
    worldX: 92,
    worldY: -12.0,
    worldZ: 118,
    accentHex: '#38bdf8',
    voxelIconId: 'hud_campfire_rest',
    qualTagsZh: Object.freeze(['地下一层', '热汤歇脚']),
    coreSummaryZh: '三脚铁锅慢炖净制魔物菌汤，驱散岩穴寒湿。',
    visitedMarketMemoZh: '热汤火把补给齐备'
  }),
  Object.freeze({
    id: 'sub_enclave_collapsed_aqueduct_pavilion',
    placeArchetypeId: 'collapsed_aqueduct_stele_pavilion',
    factionId: 'sunken_dynasty_wardens',
    factionNameZh: '沉没古朝守墓观测团',
    nameZh: '半坍塌古朝水渠碑亭',
    shortName: '古水渠碑亭',
    targetStratumFloor: 4,
    worldX: 520,
    worldY: -46.0,
    worldZ: -460,
    accentHex: '#2dd4bf',
    voxelIconId: 'hud_labyrinth_stone_gate',
    qualTagsZh: Object.freeze(['地下四层', '古朝遗碑']),
    coreSummaryZh: '断折石拱横跨深渊暗渠，残碑铭刻黄金乡水脉。',
    visitedMarketMemoZh: '老学者收拓印古卷'
  }),
  Object.freeze({
    id: 'sub_enclave_mana_sundial_observatory',
    placeArchetypeId: 'ruined_mana_sundial_observatory',
    factionId: 'sunken_dynasty_wardens',
    factionNameZh: '沉没古朝守墓观测团',
    nameZh: '残破魔导日晷星轨观测台',
    shortName: '地底星轨台',
    targetStratumFloor: 5,
    worldX: -65,
    worldY: -58.0,
    worldZ: -610,
    accentHex: '#2dd4bf',
    voxelIconId: 'tool_brass_compass',
    qualTagsZh: Object.freeze(['地下五层', '星轨秘室']),
    coreSummaryZh: '穹顶晶石投射拟态星轨，守墓遗民在此校对古历。',
    visitedMarketMemoZh: '星轨秘仪需信物开启'
  })
]);

export function resolveCoastalHarborPortsForAtlas(data = {}) {
  const byId = new Map(CANONICAL_SIX_COASTAL_HARBOR_PORTS.map((p) => [p.id, { ...p }]));
  const raw = Array.isArray(data.coastalHarborPorts) ? data.coastalHarborPorts : [];
  for (const item of raw) {
    if (!item || !item.id) continue;
    const prev = byId.get(item.id) || {};
    byId.set(item.id, {
      ...prev,
      ...item,
      worldX: Number(item.worldX ?? item.x ?? prev.worldX ?? 0),
      worldZ: Number(item.worldZ ?? item.z ?? prev.worldZ ?? 750)
    });
  }
  return Array.from(byId.values());
}

export function resolveOffshorePelagicIslandsForAtlas(data = {}) {
  const byId = new Map(CANONICAL_EIGHT_OFFSHORE_PELAGIC_ISLANDS.map((p) => [p.id, { ...p }]));
  const raw = Array.isArray(data.offshorePelagicIslands) ? data.offshorePelagicIslands : [];
  for (const item of raw) {
    if (!item || !item.id) continue;
    const prev = byId.get(item.id) || {};
    byId.set(item.id, {
      ...prev,
      ...item,
      worldX: Number(item.worldX ?? item.x ?? prev.worldX ?? 0),
      worldZ: Number(item.worldZ ?? item.z ?? prev.worldZ ?? 1120)
    });
  }
  return Array.from(byId.values());
}

export function resolveLeasablePremisesForAtlas(data = {}) {
  const app = getLiveAppSafe();
  const leasedSet = new Set(Array.isArray(data.playerLeasedPremisesIds) ? data.playerLeasedPremisesIds : []);
  const liveMgr = data.leasedPremisesManager || app?.leasedPremisesManager || null;
  if (liveMgr && typeof liveMgr.getPlayerLeasedPremisesIds === 'function') {
    for (const id of liveMgr.getPlayerLeasedPremisesIds() || []) leasedSet.add(id);
  }
  return CANONICAL_EIGHT_LEASABLE_PREMISES_ATLAS.map((p) => {
    const isLeased = leasedSet.has(p.id) || Boolean(data.allPremisesLeasedByPlayer);
    return {
      ...p,
      isLeasedByPlayer: isLeased,
      qualTagsZh: isLeased ? [p.qualTagsZh[0], '我的租产'] : [...p.qualTagsZh]
    };
  });
}

export function resolveSubterraneanFactionEnclavesForAtlas(data = {}) {
  const byId = new Map(CANONICAL_SPARSE_SUBTERRANEAN_FACTION_ENCLAVES.map((e) => [e.id, { ...e }]));
  const raw = Array.isArray(data.subterraneanFactionEnclaves) ? data.subterraneanFactionEnclaves : [];
  for (const item of raw) {
    if (!item || !item.id) continue;
    const prev = byId.get(item.id) || {};
    byId.set(item.id, {
      ...prev,
      ...item,
      worldX: Number(item.worldX ?? item.x ?? prev.worldX ?? 0),
      worldZ: Number(item.worldZ ?? item.z ?? prev.worldZ ?? 0)
    });
  }
  return Array.from(byId.values());
}

export const CANONICAL_SIX_PET_EMPORIUMS_ATLAS = Object.freeze([
  Object.freeze({
    id: 'pet_emporium_01_morningstar_royal_menagerie',
    nameZh: '晨辉王都锦羽萌宠兽舍',
    shortName: '晨辉萌宠舍',
    polityId: 'kingdom_morningstar',
    worldX: 256,
    worldY: 6.5,
    worldZ: 368,
    voxelIconId: 'pet_hound_dog',
    qualTagsZh: Object.freeze(['晨辉王邦', '伴宠口粮']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  }),
  Object.freeze({
    id: 'pet_emporium_02_whitebirch_sylvan_aviary',
    nameZh: '白桦王都灵猫林鸮宠坊',
    shortName: '白桦灵宠坊',
    polityId: 'concord_emerald_bough',
    worldX: 896,
    worldY: 9.2,
    worldZ: 104,
    voxelIconId: 'pet_tabby_cat',
    qualTagsZh: Object.freeze(['翠环林邦', '灵猫林鸮']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  }),
  Object.freeze({
    id: 'pet_emporium_03_copperanvil_hound_kennel',
    nameZh: '赤砧王都岩犬寻矿宠铺',
    shortName: '赤砧岩犬铺',
    polityId: 'commonwealth_copperanvil',
    worldX: -608,
    worldY: 18.2,
    worldZ: 126,
    voxelIconId: 'pet_hound_dog',
    qualTagsZh: Object.freeze(['铜砧山邦', '寻矿猎犬']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  }),
  Object.freeze({
    id: 'pet_emporium_04_frostgate_snowfox_house',
    nameZh: '铁荆重城雪狐毛绒兽舍',
    shortName: '铁荆雪狐舍',
    polityId: 'marches_ironthorn',
    worldX: -62,
    worldY: 22.0,
    worldZ: -702,
    voxelIconId: 'pet_tabby_cat',
    qualTagsZh: Object.freeze(['铁荆北境', '耐寒雪宠']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  }),
  Object.freeze({
    id: 'pet_emporium_05_seagull_harbor_otter_hut',
    nameZh: '白鸥港海獭水鸟伴宠铺',
    shortName: '白鸥伴宠铺',
    polityId: 'kingdom_morningstar',
    worldX: 334,
    worldY: 3.4,
    worldZ: 696,
    voxelIconId: 'pet_tabby_cat',
    qualTagsZh: Object.freeze(['南洋良港', '海獭鱼粮']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  }),
  Object.freeze({
    id: 'pet_emporium_06_goldsheaf_shepherd_yard',
    nameZh: '晴川河津牧羊犬良驹坊',
    shortName: '晴川牧犬坊',
    polityId: 'concord_emerald_bough',
    worldX: 438,
    worldY: 8.6,
    worldZ: -226,
    voxelIconId: 'pet_hound_dog',
    qualTagsZh: Object.freeze(['河津集镇', '牧犬草料']),
    coreSummaryZh: '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动'
  })
]);

export function resolveMineralBeltZonesForAtlas(data = {}) {
  const source = Array.isArray(data.mineralBeltZones) && data.mineralBeltZones.length > 0
    ? data.mineralBeltZones
    : MINERAL_BELT_ZONES;
  return source.map((bz) => ({
    ...bz,
    worldX: Number(bz.worldX ?? bz.x ?? 0),
    worldY: Number(bz.worldY ?? bz.y ?? 12.0),
    worldZ: Number(bz.worldZ ?? bz.z ?? 0),
    voxelIconId: bz.voxelIconId || 'tool_iron_pickaxe',
    qualTagsZh: [
      `${bz.minPickaxeRank || 1}阶矿脉`,
      String(bz.oreNameZh || '富集原矿').slice(0, 4)
    ]
  }));
}

export function resolveCompanionPetEmporiumsForAtlas(data = {}) {
  const source = Array.isArray(data.companionPetEmporiums) && data.companionPetEmporiums.length > 0
    ? data.companionPetEmporiums
    : CANONICAL_SIX_PET_EMPORIUMS_ATLAS;
  return source.map((pe) => ({
    ...pe,
    worldX: Number(pe.worldX ?? pe.x ?? 0),
    worldY: Number(pe.worldY ?? pe.y ?? 6.5),
    worldZ: Number(pe.worldZ ?? pe.z ?? 0),
    voxelIconId: pe.voxelIconId || 'pet_hound_dog'
  }));
}

export function resolveExtraCoachingRelayPostsForAtlas() {
  const existingWaystationIds = new Set(CANONICAL_GRAND_COACHING_INNS_AND_BEACONS.map((w) => w.id));
  return COACHING_POST_STAGECOACH_STATIONS_24
    .filter((st) => st.tier === 'trunk_relay_post' && !existingWaystationIds.has(st.settlementId))
    .map((st) => ({
      id: st.id,
      settlementId: st.settlementId,
      nameZh: st.nameZh,
      shortName: st.shortName,
      polityId: st.polityId,
      worldX: Number(st.x),
      worldY: Number(st.y),
      worldZ: Number(st.z),
      voxelIconId: 'furn_caravan_covered_wagon',
      qualTagsZh: ['官道大驿', '四轮驿车'],
      coreSummaryZh: '官道大驿：换马修车歇脚，连通王都集镇驿马车'
    }));
}

export function resolveAtlasLandmarkLayers(data = {}) {
  const app = getLiveAppSafe();
  const guildSys = data.guildSystem || app?.adventurersGuildSystem || app?.guildSystem || null;
  const kingdomDir = data.kingdomDirector || app?.worldDirector?.kingdomDirector || null;
  const macroWorld = data.macroWorld || data.macroGraph || app?.macroGraph || app?.worldDirector?.macroGraph || null;
  const mountCtrl = data.mountController || app?.mountController || null;

  // 1. Resolve 3D Adventurers Guild Halls (HQ & Branches)
  const hallByKey = new Map();
  for (const base of CANONICAL_ATLAS_GUILD_HALLS) {
    hallByKey.set(base.branchId || base.id, { ...base });
  }

  const rawHallCandidates = [];
  if (Array.isArray(data.guildHalls)) rawHallCandidates.push(...data.guildHalls);
  if (Array.isArray(data.guildHallBuildings)) rawHallCandidates.push(...data.guildHallBuildings);
  if (typeof guildSys?.getGuildHallBuildings === 'function') {
    const list = guildSys.getGuildHallBuildings();
    if (Array.isArray(list)) rawHallCandidates.push(...list);
  }
  if (typeof kingdomDir?.getLoadedSettlementGuildHalls === 'function') {
    const list = kingdomDir.getLoadedSettlementGuildHalls();
    if (Array.isArray(list)) rawHallCandidates.push(...list);
  }
  if (Array.isArray(kingdomDir?.settlements)) {
    for (const sp of kingdomDir.settlements) {
      if (!sp || (sp.settlementType !== 'grand_city' && sp.settlementType !== 'royal_capital')) continue;
      if (Array.isArray(sp.guildHalls) && sp.guildHalls.length > 0) {
        rawHallCandidates.push(...sp.guildHalls);
      }
    }
  }

  for (const h of rawHallCandidates) {
    if (!h) continue;
    const pos = h.worldPos || h.position || h;
    const wx = Number(pos.x ?? pos.worldX);
    const wz = Number(pos.z ?? pos.worldZ);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
    const wy = Number(pos.y ?? pos.worldY ?? 7.0);
    const key = String(h.branchId || h.settlementId || h.id || `${Math.round(wx)}_${Math.round(wz)}`);
    const prev = hallByKey.get(key) || {};
    const isHq = Boolean(
      h.isHeadquarters ??
      h.isRoyalHeadquarters ??
      prev.isHeadquarters ??
      (String(h.theme || '').includes('hq') || String(h.settlementType || '') === 'grand_city')
    );
    const cleanSettle = translateProsperityTokensZh(h.settlementName || '')
      .replace(/（[^）]*）?/g, '')
      .replace(/\([^)]*\)?/g, '')
      .trim();
    const rawTitle = translateProsperityTokensZh(
      h.nameZh || prev.nameZh || (cleanSettle ? `${cleanSettle}灰星公会${isHq ? '总堂' : '分堂'}` : '灰星冒险者公会分堂')
    ).replace(/\s*\[G\]\s*$/i, '');
    const shortNm = prev.shortName || extractConciseAtlasLabelZh(rawTitle, '', cleanSettle ? `${cleanSettle.slice(0, 2)}公会堂` : '灰星公会堂');
    const entPos = h.entrancePos || h.entrancePosition || null;
    hallByKey.set(key, {
      ...prev,
      id: String(h.id || prev.id || `guild_hall_${key}`),
      branchId: key,
      nameZh: rawTitle,
      shortName: shortNm,
      tourLabel: prev.tourLabel || shortNm,
      polityId: h.polityId || prev.polityId || 'kingdom_morningstar',
      isHeadquarters: isHq,
      worldX: wx,
      worldY: Number.isFinite(wy) ? wy : 7.0,
      worldZ: wz,
      entranceX: Number.isFinite(Number(entPos?.x)) ? Number(entPos.x) : wx,
      entranceZ: Number.isFinite(Number(entPos?.z)) ? Number(entPos.z) : wz + 4.5,
      descZh: translateProsperityTokensZh(h.subtitleZh || prev.descZh || '灰星冒险者公会实体石木总堂大楼，设有门廊火漆悬赏榜与游击士晋升柜台。'),
      rumorZh: translateProsperityTokensZh(prev.rumorZh || '承接讨伐委托、雇佣随行佣兵与核销迷宫首领赏银的核心据点。')
    });
  }

  const guildHalls = [];
  for (const item of hallByKey.values()) {
    const duplicate = guildHalls.some(
      (g) => Math.hypot(g.worldX - item.worldX, g.worldZ - item.worldZ) < 18.0
    );
    if (!duplicate && guildHalls.length < 8) {
      guildHalls.push(item);
    }
  }

  // 2. Resolve Colossal World Boss Ancient Battlegrounds (80m..130m Grand Arenas)
  const arenaById = new Map();
  for (const base of CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS) {
    arenaById.set(base.id, { ...base });
  }
  const rawArenas =
    (Array.isArray(data.bossBattlegrounds) && data.bossBattlegrounds.length > 0 && data.bossBattlegrounds) ||
    (Array.isArray(data.grandArenas) && data.grandArenas.length > 0 && data.grandArenas) ||
    (typeof macroWorld?.getMacroGrandArenaSites === 'function' ? macroWorld.getMacroGrandArenaSites() : null) ||
    [];

  for (const ar of rawArenas) {
    if (!ar || ar.suitableForColossalBoss === false) continue;
    const wx = Number(ar.x ?? ar.worldX);
    const wz = Number(ar.z ?? ar.worldZ);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
    const id = String(ar.id || `grand_arena_${Math.round(wx)}_${Math.round(wz)}`);
    const prev = arenaById.get(id) || {};
    const diam = Math.round(Number(ar.diameterM || prev.diameterM || 110));
    const nm = translateProsperityTokensZh(ar.nameZh || prev.nameZh || '太古巨神决战古战场');
    arenaById.set(id, {
      ...prev,
      id,
      nameZh: nm,
      shortName: prev.shortName || extractConciseAtlasLabelZh(nm, id, ''),
      tourLabel: prev.tourLabel || prev.shortName || '巨神古战场',
      archetypeNameZh: translateProsperityTokensZh(ar.archetypeNameZh || prev.archetypeNameZh || '巨神级环形古战场'),
      polityId: prev.polityId || 'kingdom_morningstar',
      worldX: wx,
      worldY: Number(ar.baseY ?? ar.worldY ?? prev.worldY ?? 6.8),
      worldZ: wz,
      diameterM: diam,
      descZh: prev.descZh || `直径 ${diam} 米的巨神级世界首领决战古战场，地势开阔恢弘，足以容纳百米巨兽舒展交锋。`,
      rumorZh: prev.rumorZh || '古战场中央残留远古龙骸威压，讨平盘踞巨兽可获传奇词缀锻材与巨额灰星功绩。'
    });
  }
  const bossBattlegrounds = Array.from(arenaById.values()).slice(0, 8);

  // 3. Resolve All 14 Distant Polymorphic Cloud Floating Islands
  const islandById = new Map();
  for (const base of CANONICAL_FOURTEEN_FLOATING_ISLANDS) {
    islandById.set(base.id, { ...base });
  }
  const rawIslands =
    (Array.isArray(data.floatingIslands) && data.floatingIslands.length > 0 && data.floatingIslands) ||
    (Array.isArray(data.skyIslands) && data.skyIslands.length > 0 && data.skyIslands) ||
    (typeof mountCtrl?.getFloatingIslandsStatus === 'function' ? mountCtrl.getFloatingIslandsStatus() : null) ||
    (Array.isArray(mountCtrl?.floatingArchipelago?.islands) ? mountCtrl.floatingArchipelago.islands : null) ||
    [];

  for (const isl of rawIslands) {
    if (!isl) continue;
    const pos = isl.worldPos || isl.position || isl;
    const wx = Number(pos.x ?? pos.worldX);
    const wz = Number(pos.z ?? pos.worldZ);
    const id = String(isl.id || '');
    const prev = islandById.get(id);
    if (!prev && (!Number.isFinite(wx) || !Number.isFinite(wz))) continue;
    const base = prev || {};
    const nm = translateProsperityTokensZh(isl.nameZh || base.nameZh || '云端浮空仙岛');
    const deckY = Number(isl.deckY ?? pos.y ?? base.deckY ?? 45.0);
    const spanM = Number(isl.spanMeters ?? (isl.deckRadius ? isl.deckRadius * 2 : base.spanMeters) ?? 38.0);
    const isPantheon = Boolean(
      isl.isMainPantheon ??
      isl.isColossalBossArena ??
      base.isMainPantheon ??
      id.includes('pantheon')
    );
    islandById.set(id || `sky_island_${Math.round(wx)}_${Math.round(wz)}`, {
      ...base,
      id: id || `sky_island_${Math.round(wx)}_${Math.round(wz)}`,
      archetypeId: isl.archetypeId || base.archetypeId || 'SkyIslandArchetypeBase',
      archetypeZh: translateProsperityTokensZh(isl.archetypeZh || base.archetypeZh || '云端白玉浮空遗迹岛'),
      biomeTheme: isl.biomeTheme || base.biomeTheme || 'cloud_jade',
      nameZh: nm,
      shortName: base.shortName || extractConciseAtlasLabelZh(nm, id, ''),
      tourLabel: base.tourLabel || base.shortName || '云端浮空岛',
      polityId: isl.polityId || base.polityId || 'kingdom_morningstar',
      worldX: Number.isFinite(wx) ? wx : base.worldX,
      deckY: Number.isFinite(deckY) ? deckY : 45.0,
      worldZ: Number.isFinite(wz) ? wz : base.worldZ,
      spanMeters: spanM,
      isMainPantheon: isPantheon,
      discovered: Boolean(isl.discovered ?? isl.visited ?? base.discovered ?? false),
      chestOpened: Boolean(isl.chestOpened ?? base.chestOpened ?? false),
      secretArtNameZh: translateProsperityTokensZh(isl.secretArtNameZh || base.secretArtNameZh || '高空御风秘传'),
      descZh: base.descZh || `高悬地表上方 +${deckY.toFixed(1)} 米的云端浮空秘境（跨度 ${Math.round(spanM)} 米），白玉柱廊与赤铜星轨交相辉映。`,
      rumorZh: base.rumorZh || '乘飞骑振翼拔升即可登岛开启苍穹秘匣并参悟高空飞行秘传。'
    });
  }
  const floatingIslands = Array.from(islandById.values()).slice(0, 14);

  // 4. Resolve 5 Hostile Faction Dark Corrupted Domains, 6 Neutral Faction Enclaves & Coastal Lighthouses
  const hostileDomains = resolveHostileDarkDomainsForAtlas(data, macroWorld);
  const neutralEnclaves = resolveNeutralFactionEnclavesForAtlas(data, macroWorld);
  const coastalLighthouses = resolveCoastalLighthousesForAtlas(data, macroWorld);
  const hydrologyLandmarks = resolveHydrologyMicroLandmarksForAtlas(data, macroWorld);
  const grandWaystations = resolveGrandCoachingInnsAndLighthousesForAtlas(data, macroWorld, coastalLighthouses);
  const patrolAndSkirmishes = resolveRoyalPatrolsAndSkirmishesForAtlas(data, macroWorld);
  const labyrinthSurfaceEntrances = resolveLabyrinthSurfaceEntrancesForAtlas(data, macroWorld);
  const isekaiSummoningRings = resolveIsekaiSummoningRingsForAtlas(data);
  const coastalHarborPorts = resolveCoastalHarborPortsForAtlas(data);
  const offshorePelagicIslands = resolveOffshorePelagicIslandsForAtlas(data);
  const leasablePremises = resolveLeasablePremisesForAtlas(data);
  const subterraneanFactionEnclaves = resolveSubterraneanFactionEnclavesForAtlas(data);
  const mineralBeltZones = resolveMineralBeltZonesForAtlas(data);
  const companionPetEmporiums = resolveCompanionPetEmporiumsForAtlas(data);
  const extraCoachingRelayPosts = resolveExtraCoachingRelayPostsForAtlas();

  return {
    guildHalls,
    bossBattlegrounds,
    floatingIslands,
    hostileDomains,
    neutralEnclaves,
    coastalLighthouses,
    hydrologyLandmarks,
    grandWaystations,
    patrolAndSkirmishes,
    labyrinthSurfaceEntrances,
    isekaiSummoningRings,
    coastalHarborPorts,
    offshorePelagicIslands,
    leasablePremises,
    subterraneanFactionEnclaves,
    mineralBeltZones,
    companionPetEmporiums,
    extraCoachingRelayPosts,
    stagecoachNetwork: COACHING_POST_STAGECOACH_NETWORK,
    pelagicSeaLaneEdges: PELAGIC_SEA_LANE_EDGES,
    subterraneanEnclavePortals: SUBTERRANEAN_ENCLAVE_PORTALS
  };
}

export const CANONICAL_FIVE_HOSTILE_DOMAINS = [
  {
    id: 'domain_cinder_abyss_cult',
    factionId: 'cinder_crown_cult',
    factionNameZh: '烬冠深渊教团',
    shortLabelZh: '烬冠火山暗堡',
    domainTitleZh: '烬冠黑曜熔岩深渊领',
    strongholdNameZh: '焦曜裂冠熔岩祭坛',
    morphologyNameZh: '活火山黑曜尖塔献祭邪堡',
    roadConstructionTierZh: '黑曜熔渣裂隙栈道',
    landformTagZh: '东北部活火山熔岩口',
    threatLevel: 5,
    threatTierZh: '天灾极危（建议 11 至 16 级）',
    bannerColorHex: '#6e2820',
    accentColorHex: '#b85442',
    atmosphereNameZh: '暗红火山阴霾与飘落余烬灰烬',
    centerX: 865.0,
    worldY: 32.5,
    centerZ: -594.0,
    coreRadiusM: 118,
    outerRadiusM: 255,
    descZh: '盘踞于东北部活火山黑曜熔岩深渊的邪教主堡，四座倒刺黑曜尖塔拱卫焦曜裂冠熔岩祭坛，天空终年笼罩暗红余烬阴霾。',
    rumorZh: '教团苦役矿井昼夜开采黑曜魔晶，摧毁锁链腐化图腾柱可削弱深渊领主的烈焰结界。'
  },
  {
    id: 'domain_redfang_orc_legion',
    factionId: 'redfang_orc_horde',
    factionNameZh: '赤牙兽人军团',
    shortLabelZh: '赤牙督军山寨',
    domainTitleZh: '赤牙荒山裂谷军团领',
    strongholdNameZh: '赤牙裂谷铁颅大寨',
    morphologyNameZh: '荒山裂谷拒马巨木军阀寨',
    roadConstructionTierZh: '碎骨夯土战车辙道',
    landformTagZh: '西境荒山断层裂谷',
    threatLevel: 4,
    threatTierZh: '甲等重危（建议 6 至 11 级）',
    bannerColorHex: '#783b20',
    accentColorHex: '#c26d38',
    atmosphereNameZh: '硝烟昏黄阴云与战鼓烽烟',
    centerX: -865.0,
    worldY: 36.6,
    centerZ: 235.0,
    coreRadiusM: 112,
    outerRadiusM: 248,
    descZh: '修筑于西境断层荒山裂谷咽喉的兽人军阀巨寨，削尖圆木鹿砦、座狼兽栏与重型配重投石机锁死山谷商路。',
    rumorZh: '赤牙劫掠骑兵常在盘山车路设下拒马伏击过往骡队，肃清哨卡可重开西境秘银商道。'
  },
  {
    id: 'domain_sunken_bell_scourge',
    factionId: 'sunken_bell_scourge',
    factionNameZh: '沉钟亡灵天灾',
    shortLabelZh: '沉钟黑沼墓园',
    domainTitleZh: '沉钟黑沼亡灵天灾领',
    strongholdNameZh: '幽沼腐钟骸骨修院',
    morphologyNameZh: '黑沼枯木哥特残垣死城',
    roadConstructionTierZh: '沉陷青苔残碑墓道',
    landformTagZh: '南境黑沼枯林泽地',
    threatLevel: 4,
    threatTierZh: '甲上高危（建议 8 至 13 级）',
    bannerColorHex: '#244d46',
    accentColorHex: '#5e9c8e',
    atmosphereNameZh: '幽冥苍青死雾与惨绿磷火',
    centerX: -159.0,
    worldY: 12.6,
    centerZ: 477.0,
    coreRadiusM: 114,
    outerRadiusM: 252,
    descZh: '深陷于黑沼枯木林的荒芜哥特陵寝墓园，扭曲灰白枯树与惨绿幽冥磷火环绕瘟疫铜釜祭坛。',
    rumorZh: '每逢夜雾弥漫，沉没古钟便会自沼泽深处无风自鸣，唯有神圣光耀祝祷可净化骸骨军阵。'
  },
  {
    id: 'domain_frostbone_troll_clan',
    factionId: 'frostbone_giant_clan',
    factionNameZh: '霜骸巨魔氏族',
    shortLabelZh: '霜骸寒冰蛮堡',
    domainTitleZh: '霜骸极北冰川雪山领',
    strongholdNameZh: '永冻冰斗巨兽骨窟',
    morphologyNameZh: '极北冰川巨兽骸骨环寨',
    roadConstructionTierZh: '冻土冰凌踏雪兽径',
    landformTagZh: '极北终年积雪冰原',
    threatLevel: 4,
    threatTierZh: '甲等重危（建议 9 至 14 级）',
    bannerColorHex: '#2a4a63',
    accentColorHex: '#769cb8',
    atmosphereNameZh: '铁青极夜暴雪与刺骨寒霾',
    centerX: -675.0,
    worldY: 50.8,
    centerZ: -865.0,
    coreRadiusM: 116,
    outerRadiusM: 254,
    descZh: '屹立于极北冰川雪峰之上的远古猛犸巨兽肋骨蛮王堡，霜骸冰晶巨角祭坛终年呼唤铁青极夜暴雪。',
    rumorZh: '悬崖白骨巢台栖息着被氏族驯化的霜脊飞龙，骑乘高原长毛牦牛可无视极寒暴雪减速。'
  },
  {
    id: 'domain_blacksail_pirate_fleet',
    factionId: 'blacksail_corsair_syndicate',
    factionNameZh: '黑帆海盗团',
    shortLabelZh: '黑帆暗礁海堡',
    domainTitleZh: '黑帆暗礁海湾劫掠领',
    strongholdNameZh: '暗礁黑帆沉船海窟',
    morphologyNameZh: '暗礁沉船栈桥连环水寨',
    roadConstructionTierZh: '潮汐礁岩船板栈桥',
    landformTagZh: '南海暗礁迷雾海湾',
    threatLevel: 3,
    threatTierZh: '乙上险境（建议 5 至 10 级）',
    bannerColorHex: '#283947',
    accentColorHex: '#6b94ad',
    atmosphereNameZh: '海雾阴霾与阴森绞架雷云',
    centerX: -325.0,
    worldY: 4.2,
    centerZ: 807.0,
    coreRadiusM: 110,
    outerRadiusM: 242,
    descZh: '由两艘巨型风帆战舰残骸架设于南海暗礁之上的黑帆海盗水寨，海崖设诱船假灯塔与走私藏宝暗窟。',
    rumorZh: '黑帆劫掠船队常借浓重海雾偷袭近海商船，海堡金库囤积着四国走私香料与沉船金币。'
  }
];

export const CANONICAL_COASTAL_LIGHTHOUSES = [
  {
    id: 'scenic_51_coastal_beacon_lighthouse_tower',
    nameZh: '南洋海蚀崖红白航标灯塔与海湾',
    shortName: '南洋引航塔',
    tourLabel: '南洋灯塔海湾',
    polityId: 'kingdom_morningstar',
    worldX: 128.0,
    worldY: 10.6,
    worldZ: 718.0,
    descZh: '矗立于南洋蔚蓝外洋花岗岩海岬高崖的红白条石引航灯塔与守塔人石屋，脚下金色沙滩与双线白浪层层拍岸。',
    rumorZh: `守塔老人掌管着${resolveTerm('region.longbay_coast')}南洋暗礁海图，黄铜菲涅尔透镜长明火光昼夜守护沿海商船与海湾栈桥。`
  },
  {
    id: 'scenic_48_seaside_timber_harbor_wharf',
    nameZh: '南洋海湾重木栈桥与双桅帆船港',
    shortName: '南洋帆船湾',
    tourLabel: '南洋帆船海湾',
    polityId: 'kingdom_morningstar',
    worldX: 218.0,
    worldY: 4.3,
    worldZ: 690.0,
    descZh: '深入南部浅湾碧波的重木货运栈桥码头，泊有双桅沿海风帆商船、起重吊臂与渔获盐桶。',
    rumorZh: '远洋水手常在此卸下深海珍珠与南洋香料，换乘灰耳驮驴商队沿官道北上晨辉王都。'
  }
];

export const CANONICAL_SIX_NEUTRAL_ENCLAVES = [
  {
    id: 'neutral_enclave_01_nomad_grand_khan_felt_ger',
    factionId: 'neutral_steppe_nomad_khanate',
    factionNameZh: '苍风敕勒游牧帐邦',
    enclaveNameZh: '苍风大汗雕花毛毡金帐',
    shortLabelZh: '敕勒游牧帐',
    tourLabelZh: '敕勒游牧金帐',
    crestStyle: 'amber_yurt',
    crestLabelZh: '暖琥珀毡帐徽',
    auraTheme: 'nomad_amber',
    accentColorHex: '#c48b3f',
    fillColorHex: '#593b1d',
    worldX: -469.1,
    worldY: 14.7,
    worldZ: 418.9,
    footprintRadius: 24,
    outskirtsRadiusM: 58,
    habitatMorphologyZh: '三十六座防风白羊毛毡帐车轮营盘、雕花大汗金帐与驯鹰木台',
    outskirtsAuraZh: '赭黄针茅放牧草场、蹄印猎径、风马敖包玛尼石堆与拴驼木桩圈',
    companionFaunaZh: '高原双峰重装驮驼、敕勒苍风追风骏马与金帐猎隼',
    tradeWaresZh: '陈酿马奶酒皮囊、暗赭几何毛毡鞍垫、敕勒羊毛防风毡屏',
    descZh: '逐水草而居的苍风敕勒游牧诸部会盟金帐，暖米白毛毡穹庐环拱苏鲁锭长矛与驯鹰台，向守信旅人开放互市与双峰重驼雇买。',
    rumorZh: '与唤隼大萨满共饮安达马奶酒可达友善声望，雇买高原双峰重装驮驼与敕勒追风骏马享九折礼遇。'
  },
  {
    id: 'neutral_enclave_04_druid_living_root_arch_sanctuary',
    factionId: 'neutral_druidic_grove_circle',
    factionNameZh: '古橡翡翠德鲁伊环盟',
    enclaveNameZh: '古橡活木树根拱穹圣所',
    shortLabelZh: '翡翠德鲁伊',
    tourLabelZh: '翡翠德鲁伊圣林',
    crestStyle: 'emerald_oak',
    crestLabelZh: '翡翠橡叶徽',
    auraTheme: 'emerald_moss',
    accentColorHex: '#5c8f67',
    fillColorHex: '#233d2c',
    worldX: 67.0,
    worldY: 6.0,
    worldZ: 609.6,
    footprintRadius: 22,
    outskirtsRadiusM: 54,
    habitatMorphologyZh: '交织活木树根拱穹圣所、千年树洞草药庐与月影立石灵泉',
    outskirtsAuraZh: '深褐腐殖苔藓三叶草毯、林间羽蕨发光灵花茵、青石汀步与萤火藤灯',
    companionFaunaZh: '林原温驯草药驮驼、翠冠茸角灵鹿与树洞夜光林鸮',
    tradeWaresZh: '古橡灵泉愈伤膏、树洞百花蜂巢蜜、月露净毒灵草',
    descZh: '守护古树母脉与林湖灵泉的自然德鲁伊环盟圣所，居所由交织活树根与覆苔巨石自然生长而成，从不砍伐活木。',
    rumorZh: '圣泉可涤荡暗域水银腐毒，协助环盟清查上游污染暗渠即可获授古橡灵泉秘药与林间密径向导。'
  },
  {
    id: 'neutral_enclave_07_cliffside_monastic_grotto_cloister',
    factionId: 'neutral_astral_monastic_order',
    factionNameZh: '云顶星穹苦修隐修院',
    enclaveNameZh: '依崖重檐石窟禅院',
    shortLabelZh: '云顶隐修院',
    tourLabelZh: '云顶星穹隐修院',
    crestStyle: 'bronze_astrolabe',
    crestLabelZh: '古铜星盘徽',
    auraTheme: 'slate_astral',
    accentColorHex: '#75939e',
    fillColorHex: '#283842',
    worldX: -867.8,
    worldY: 52.0,
    worldZ: -560.9,
    footprintRadius: 21,
    outskirtsRadiusM: 52,
    habitatMorphologyZh: '绝壁花岗岩石窟禅修回廊、风化青灰石板重檐梵钟亭与浑天石台',
    outskirtsAuraZh: '青白山石板山门阶道、崖畔迎客矮松台、石灯笼列与祈福星刻碑',
    companionFaunaZh: '雪垭耐寒长毛双峰驼、云顶白羽雪鸮与霜崖盘角岩羊',
    tradeWaresZh: '星穹浑天星历卷、寒松古钟定心香、古铜观星校准仪',
    descZh: '隐居于花岗岩绝壁与雪山垭口的观星苦修院，以古铜梵钟与黄铜浑天仪测算大陆星轨异变，对四国政争保持超然中立。',
    rumorZh: '隐修院藏有冬至夜天球异动的完整星历手稿，焚点寒松定心香可大幅提升短休法术专注恢复。'
  },
  {
    id: 'neutral_enclave_10_fortified_caravanserai_bazaar',
    factionId: 'neutral_free_caravan_harbor_league',
    factionNameZh: '灰帆自由行商驿盟',
    enclaveNameZh: '四合回廊中立驼马商队大客栈',
    shortLabelZh: '灰帆行商驿',
    tourLabelZh: '灰帆行商总栈',
    crestStyle: 'greysail_anchor',
    crestLabelZh: '灰帆商锚徽',
    auraTheme: 'nomad_amber',
    accentColorHex: '#c29b59',
    fillColorHex: '#3a342c',
    worldX: -138.0,
    worldY: 15.0,
    worldZ: -484.3,
    footprintRadius: 25,
    outskirtsRadiusM: 60,
    habitatMorphologyZh: '暖砂岩四合天井驼马总栈、白赭双色停战旗楼与自由比武天井',
    outskirtsAuraZh: '多色鹅卵石混黄沙卸货车场、货箱木桶堆场、饮驼石槽与休整篷车坪',
    companionFaunaZh: '丝路远征双峰商驼、灰耳行商驮驴与护镖巡营猎犬',
    tradeWaresZh: '自由港远洋香料匣、灰帆停战通行火漆令、跨城防潮商货囊',
    descZh: '由跨国驼马商帮、自由护卫佣兵与海岸中立货栈缔结的商业同盟总栈，高悬白赭停战旗，任何势力不得在驿盟界内动武。',
    rumorZh: '持有灰帆停战通行火漆令可减免官道关卡盘查，雇佣丝路双峰商驼跑商可额外提升两成跨城毛利。'
  },
  {
    id: 'neutral_enclave_13_stilted_boardwalk_apothecary_hall',
    factionId: 'neutral_mistfen_apothecary_coven',
    factionNameZh: '迷雾草泽炼金泽寨',
    enclaveNameZh: '连贯木桩栈桥芦苇炼金药堂',
    shortLabelZh: '迷雾炼金寨',
    tourLabelZh: '迷雾草泽炼金寨',
    crestStyle: 'emerald_oak',
    crestLabelZh: '翡翠橡叶徽',
    auraTheme: 'emerald_moss',
    accentColorHex: '#699986',
    fillColorHex: '#233b35',
    worldX: 621.3,
    worldY: 6.4,
    worldZ: 401.0,
    footprintRadius: 22,
    outskirtsRadiusM: 54,
    habitatMorphologyZh: '架空连贯木桩栈桥炼金药堂、古铜曲颈甑温室与芦苇晒药船坞',
    outskirtsAuraZh: '夯土碎石防潮堤岸、架空木板栈道延伸带、微光菌菇木箱与玻璃风灯杆',
    companionFaunaZh: '泽岸防潮药篓驮驼、微光孢子水黾与芦荡翠羽白鹭',
    tradeWaresZh: '蒸馏泽兰辟瘴灵剂、微光菌孢提灯油、草泽凝血灵散',
    descZh: '在河曲湿地与浅滩上架起连贯木桩栈桥的草泽炼金药师聚落，擅长以古铜蒸馏釜提炼辟瘴解毒药剂与培植微光药菌。',
    rumorZh: '深入沉钟亡灵黑沼前必赴泽寨购备蒸馏泽兰辟瘴灵剂，可大幅抵御幽冥瘴毒侵蚀。'
  },
  {
    id: 'neutral_enclave_16_brass_geared_survey_pavilion',
    factionId: 'neutral_clockwork_relic_expedition',
    factionNameZh: '秘银发条考古勘探团',
    enclaveNameZh: '黄铜齿轮穹顶考古勘探主帐',
    shortLabelZh: '发条考古团',
    tourLabelZh: '发条考古勘探团',
    crestStyle: 'bronze_astrolabe',
    crestLabelZh: '古铜星盘徽',
    auraTheme: 'slate_astral',
    accentColorHex: '#c49f58',
    fillColorHex: '#3b3022',
    worldX: 891.9,
    worldY: 20.2,
    worldZ: 344.5,
    footprintRadius: 23,
    outskirtsRadiusM: 56,
    habitatMorphologyZh: '黄铜齿轮古铜绿锈穹顶勘探主帐、探方木构起重架与蒸汽化验工坊',
    outskirtsAuraZh: '发掘探沟砂砾台地、铺设防滑木跳板、经纬测量三脚架与黄铜探照灯桩',
    companionFaunaZh: '勘探仪器重架双峰驼、发条黄铜侦察机械枭与寻矿岩鼹',
    tradeWaresZh: '黄铜遗迹共鸣罗盘、发条石魔像润泽精炼油、古纪元符文拓片匣',
    descZh: '由矮人机械师与人类古文字学者联合组建的野外考古勘探总营，在古遗迹裂谷搭建探方起重架，发掘失落纪元石魔像遗物。',
    rumorZh: '购置黄铜遗迹共鸣罗盘可自动感应地表迷宫巨构方位，精炼油更能显著提升符文锻造拆解成功率。'
  }
];

function inferCanonicalNeutralFactionKey(raw = {}) {
  const hay = `${raw.factionId || ''} ${raw.id || ''} ${raw.enclaveId || ''} ${raw.nameZh || ''} ${raw.factionNameZh || ''}`.toLowerCase();
  if (hay.includes('nomad') || hay.includes('yurt') || hay.includes('ger') || hay.includes('敕勒') || hay.includes('游牧')) {
    return 'neutral_steppe_nomad_khanate';
  }
  if (hay.includes('druid') || hay.includes('grove') || hay.includes('root') || hay.includes('德鲁伊') || hay.includes('古橡')) {
    return 'neutral_druidic_grove_circle';
  }
  if (hay.includes('astral') || hay.includes('monastic') || hay.includes('cloister') || hay.includes('隐修') || hay.includes('星穹')) {
    return 'neutral_astral_monastic_order';
  }
  if (hay.includes('caravan') || hay.includes('harbor_league') || hay.includes('bazaar') || hay.includes('行商') || hay.includes('灰帆')) {
    return 'neutral_free_caravan_harbor_league';
  }
  if (hay.includes('mistfen') || hay.includes('apothecary') || hay.includes('boardwalk') || hay.includes('泽寨') || hay.includes('草泽')) {
    return 'neutral_mistfen_apothecary_coven';
  }
  if (hay.includes('clockwork') || hay.includes('relic') || hay.includes('survey') || hay.includes('发条') || hay.includes('考古')) {
    return 'neutral_clockwork_relic_expedition';
  }
  return 'neutral_steppe_nomad_khanate';
}

export function resolveNeutralFactionEnclavesForAtlas(data = {}, macroWorld = null) {
  const app = getLiveAppSafe();
  const neutralDir =
    data.neutralEnclaveDirector ||
    data.worldDirector?.neutralEnclaveDirector ||
    app?.worldDirector?.neutralEnclaveDirector ||
    app?.neutralEnclaveDirector ||
    null;

  const byFaction = new Map();
  for (const base of CANONICAL_SIX_NEUTRAL_ENCLAVES) {
    byFaction.set(base.factionId, { ...base, branchSites: [] });
  }

  const rawList = [];
  if (Array.isArray(data.neutralEnclaves)) rawList.push(...data.neutralEnclaves);
  if (Array.isArray(data.neutralFactionEnclaves)) rawList.push(...data.neutralFactionEnclaves);
  if (typeof macroWorld?.getNeutralFactionEnclaves === 'function') {
    const mEnclaves = macroWorld.getNeutralFactionEnclaves();
    if (Array.isArray(mEnclaves)) rawList.push(...mEnclaves);
  }
  if (Array.isArray(neutralDir?.enclaves) && neutralDir.enclaves.length > 0) {
    rawList.push(...neutralDir.enclaves);
  } else if (typeof neutralDir?.getCartographicAtlasDescriptors === 'function') {
    const desc = neutralDir.getCartographicAtlasDescriptors();
    if (Array.isArray(desc?.enclaves)) rawList.push(...desc.enclaves);
  }

  const assignedPrimary = new Set();
  for (const item of rawList) {
    if (!item) continue;
    const fKey = inferCanonicalNeutralFactionKey(item);
    const base = byFaction.get(fKey);
    if (!base) continue;
    const wx = Number(item.worldX ?? item.x ?? item.worldPos?.x ?? item.center?.x);
    const wz = Number(item.worldZ ?? item.z ?? item.worldPos?.z ?? item.center?.z);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
    const wy = Number(item.worldY ?? item.y ?? item.worldPos?.y ?? base.worldY ?? 12.0);
    const encTitle = translateProsperityTokensZh(item.enclaveNameZh || item.nameZh || item.name || base.enclaveNameZh);
    const waresStr = Array.isArray(item.specialtyWares)
      ? item.specialtyWares.map((w) => w.nameZh || w.name).filter(Boolean).join('、')
      : (item.tradeWaresZh || base.tradeWaresZh);

    base.branchSites.push({
      id: String(item.id || item.enclaveId || base.id),
      nameZh: encTitle,
      worldX: wx,
      worldY: wy,
      worldZ: wz,
      outskirtsRadiusM: Math.max(42, Number(item.outskirtsRadiusM || base.outskirtsRadiusM || 54))
    });

    if (!assignedPrimary.has(fKey)) {
      assignedPrimary.add(fKey);
      base.id = String(item.id || item.enclaveId || base.id);
      base.enclaveNameZh = encTitle;
      base.factionNameZh = translateProsperityTokensZh(
        item.factionNameZh === '迷雾草泽炼金药师泽寨' ? '迷雾草泽炼金泽寨' : (item.factionNameZh || base.factionNameZh)
      );
      base.worldX = wx;
      base.worldY = wy;
      base.worldZ = wz;
      base.outskirtsRadiusM = Math.max(
        46,
        Number(
          item.outerTerritoryRadiusM ||
          (item.outskirtsRadiusM ? item.outskirtsRadiusM + 18 : base.outskirtsRadiusM)
        )
      );
      if (item.habitatMorphologyZh || item.architectureMorphologyZh) {
        base.habitatMorphologyZh = translateProsperityTokensZh(item.habitatMorphologyZh || item.architectureMorphologyZh);
      }
      if (item.outskirtsStyleZh || item.outskirtsAuraZh) {
        base.outskirtsAuraZh = translateProsperityTokensZh(item.outskirtsStyleZh || item.outskirtsAuraZh);
      }
      if (item.companionFaunaZh) {
        base.companionFaunaZh = translateProsperityTokensZh(item.companionFaunaZh);
      } else if (Array.isArray(item.signatureCreatures) && item.signatureCreatures.length > 0) {
        const faunaLabels = item.signatureCreatures
          .map((c) => (typeof c === 'string' ? c : (c?.nameZh || c?.name || '')))
          .filter((s) => /[一-龥]/.test(s));
        if (faunaLabels.length > 0) {
          base.companionFaunaZh = translateProsperityTokensZh(faunaLabels.join('、'));
        }
      }
      if (waresStr) base.tradeWaresZh = translateProsperityTokensZh(waresStr);
      if (item.loreZh || item.descZh || item.causalSiteReasonZh) {
        base.descZh = translateProsperityTokensZh(item.loreZh || item.descZh || item.causalSiteReasonZh);
      }
    }
  }

  return Array.from(byFaction.values());
}

function inferCanonicalHostileFactionKey(raw = {}) {
  const hay = `${raw.id || ''} ${raw.domainId || ''} ${raw.factionId || ''} ${raw.nameZh || ''} ${raw.factionNameZh || ''}`.toLowerCase();
  if (hay.includes('redfang') || hay.includes('orc') || hay.includes('赤牙') || hay.includes('兽人')) return 'redfang_orc_horde';
  if (hay.includes('sunken_bell') || hay.includes('necropolis') || hay.includes('scourge') || hay.includes('沉钟') || hay.includes('亡灵')) return 'sunken_bell_scourge';
  if (hay.includes('frostbone') || hay.includes('troll') || hay.includes('glacial') || hay.includes('霜骸') || hay.includes('巨魔')) return 'frostbone_giant_clan';
  if (hay.includes('blacksail') || hay.includes('pirate') || hay.includes('corsair') || hay.includes('黑帆') || hay.includes('海盗')) return 'blacksail_corsair_syndicate';
  return 'cinder_crown_cult';
}

export function resolveHostileDarkDomainsForAtlas(data = {}, macroWorld = null) {
  const app = getLiveAppSafe();
  const hostileDir =
    data.hostileDomainDirector ||
    data.hostileDirector ||
    app?.worldDirector?.hostileDomainDirector ||
    app?.worldDirector?.hostileDirector ||
    app?.hostileDomainDirector ||
    app?.hostileDirector ||
    null;
  const byFaction = new Map();
  for (const base of CANONICAL_FIVE_HOSTILE_DOMAINS) {
    byFaction.set(base.factionId, { ...base, sites: [] });
  }

  const rawList = [];
  if (Array.isArray(data.hostileDomains)) rawList.push(...data.hostileDomains);
  if (typeof hostileDir?.getCartographicAtlasDomains === 'function') {
    const live = hostileDir.getCartographicAtlasDomains();
    if (Array.isArray(live)) rawList.push(...live);
  } else if (typeof macroWorld?.getHostileFactionDomains === 'function') {
    const mDomains = macroWorld.getHostileFactionDomains();
    if (Array.isArray(mDomains)) rawList.push(...mDomains);
  } else if (Array.isArray(DEFAULT_HOSTILE_FACTION_DOMAINS)) {
    rawList.push(...DEFAULT_HOSTILE_FACTION_DOMAINS);
  }

  const CAUSAL_DOMAIN_IDS = new Set([
    'domain_cinder_abyss_cult',
    'domain_redfang_orc_legion',
    'domain_sunken_bell_scourge',
    'domain_frostbone_troll_clan',
    'domain_blacksail_pirate_fleet'
  ]);

  for (const item of rawList) {
    if (!item) continue;
    const fKey = inferCanonicalHostileFactionKey(item);
    const base = byFaction.get(fKey) || CANONICAL_FIVE_HOSTILE_DOMAINS[0];
    const catMeta = HOSTILE_FACTIONS_CATALOG?.[fKey] || {};
    const incomingSites = Array.isArray(item.sites) ? item.sites : [];
    const primarySite = incomingSites.find((s) => s && s.isPrimaryStronghold) || incomingSites[0] || null;
    const cx = Number(primarySite?.x ?? item.centerX ?? item.worldX ?? item.x ?? item.center?.x);
    const cz = Number(primarySite?.z ?? item.centerZ ?? item.worldZ ?? item.z ?? item.center?.z);
    if (!Number.isFinite(cx) || !Number.isFinite(cz)) continue;

    const itemId = String(item.id || item.domainId || '');
    const isCausalPrimary = CAUSAL_DOMAIN_IDS.has(itemId);
    if (base._isCausalLocked && !isCausalPrimary) continue;
    if (base._hasRichLiveSites && incomingSites.length <= 1 && !isCausalPrimary) continue;

    const lvlRange = Array.isArray(item.recommendedLevelRange) ? item.recommendedLevelRange : catMeta.recommendedLevelRange || [8, 14];
    const threatLv = Number(item.threatLevel || catMeta.threatLevel || base.threatLevel || 4);
    const rankPrefix = threatLv >= 5 ? '天灾极危' : threatLv === 4 ? '甲等重危' : '乙上险境';

    byFaction.set(fKey, {
      ...base,
      _hasRichLiveSites: incomingSites.length > 1,
      _isCausalLocked: isCausalPrimary || Boolean(base._isCausalLocked),
      id: String(itemId || base.id),
      factionId: fKey,
      factionNameZh: translateProsperityTokensZh(catMeta.nameZh || base.factionNameZh),
      shortLabelZh: base.shortLabelZh,
      domainTitleZh: translateProsperityTokensZh(base.domainTitleZh || item.nameZh || catMeta.nameZh),
      strongholdNameZh: translateProsperityTokensZh(primarySite?.nameZh || item.strongholdNameZh || base.strongholdNameZh),
      threatLevel: threatLv,
      threatTierZh: `${rankPrefix}（建议 ${lvlRange[0]} 至 ${lvlRange[1]} 级）`,
      bannerColorHex: catMeta.bannerColorHex || base.bannerColorHex,
      accentColorHex: catMeta.accentColorHex || base.accentColorHex,
      atmosphereNameZh: translateProsperityTokensZh(catMeta.atmosphereNameZh || item.atmosphereNameZh || base.atmosphereNameZh),
      centerX: cx,
      centerZ: cz,
      worldY: Number(primarySite?.y ?? item.centerY ?? item.y ?? base.worldY ?? 18.0),
      coreRadiusM: Number(item.coreRadiusM || item.radius || base.coreRadiusM || 114),
      outerRadiusM: Number(item.outerRadiusM || (item.radius ? item.radius * 1.75 : base.outerRadiusM) || 250),
      sites: incomingSites
    });
  }

  return Array.from(byFaction.values());
}

export function resolveCoastalLighthousesForAtlas(data = {}, macroWorld = null) {
  const app = getLiveAppSafe();
  const scenicDir =
    data.scenicArchitectureDirector ||
    app?.worldDirector?.scenicArchitectureDirector ||
    null;
  const results = CANONICAL_COASTAL_LIGHTHOUSES.map((b) => ({ ...b }));

  if (Array.isArray(scenicDir?.placements) && scenicDir.placements.length > 0) {
    const southLighthouse = scenicDir.placements
      .filter((p) => p && p.className === 'CoastalBeaconLighthouseTower' && Number(p.z) >= 560)
      .sort((a, b) => Number(b.z) - Number(a.z))[0];
    if (southLighthouse) {
      results[0] = {
        ...results[0],
        id: String(southLighthouse.id || results[0].id),
        nameZh: translateProsperityTokensZh(southLighthouse.nameZh || results[0].nameZh),
        worldX: Number(southLighthouse.x),
        worldY: Number(southLighthouse.y ?? results[0].worldY),
        worldZ: Number(southLighthouse.z)
      };
    }
    const southWharf = scenicDir.placements
      .filter((p) => p && p.className === 'SeasideTimberHarborWharf' && Number(p.z) >= 560)
      .sort((a, b) => Number(b.z) - Number(a.z))[0];
    if (southWharf && results[1]) {
      results[1] = {
        ...results[1],
        id: String(southWharf.id || results[1].id),
        nameZh: translateProsperityTokensZh(southWharf.nameZh || results[1].nameZh),
        worldX: Number(southWharf.x),
        worldY: Number(southWharf.y ?? results[1].worldY),
        worldZ: Number(southWharf.z)
      };
    }
    return results;
  }

  if (Array.isArray(data.coastalLighthouses) && data.coastalLighthouses.length > 0) {
    return data.coastalLighthouses.map((item, idx) => {
      const base = results[idx] || results[0];
      return {
        ...base,
        ...item,
        worldX: Number(item.worldX ?? item.x ?? base.worldX),
        worldY: Number(item.worldY ?? item.y ?? base.worldY),
        worldZ: Number(item.worldZ ?? item.z ?? base.worldZ)
      };
    });
  }

  void macroWorld;
  return results;
}

export const CANONICAL_HYDROLOGY_MICRO_LANDMARKS = [
  {
    id: 'hydro_wf_dawn_headwall',
    hydrologyKind: 'upstream_waterfall_terrace',
    nameZh: '晨辉雪源高山冰阶跌水瀑布',
    shortName: '晨辉冰阶瀑',
    polityId: 'marches_ironthorn',
    worldX: 159.7,
    worldY: 39.2,
    worldZ: -905.5,
    radiusM: 39,
    dropM: 7.5,
    descZh: '自霜脊雪山冰斗天池溢流而下的多级高山跌水冰瀑，白练飞泻激起寒雾水花，下接清冽冷泉深潭。',
    rumorZh: '瀑布岩阶后方生有耐寒冰脉灵苔，山涧急流驱动下游溪畔水轮工坊昼夜运转。'
  },
  {
    id: 'hydro_wf_plateau_cascade',
    hydrologyKind: 'upstream_waterfall_terrace',
    nameZh: '西境断崖双阶飞瀑与水雾潭',
    shortName: '断崖双飞瀑',
    polityId: 'commonwealth_copperanvil',
    worldX: -381.9,
    worldY: 20.0,
    worldZ: -163.0,
    radiusM: 37,
    dropM: 6.8,
    descZh: '切穿西境断层玄武岩台地的双阶高山跌水瀑布，落差激流带动邻近溪畔水力锯木坊巨型木水轮。',
    rumorZh: '飞瀑深潭盛产冷鳞虹鳟，伐木匠人常在晾木场旁以铁锅炖煮鲜鱼热汤。'
  },
  {
    id: 'hydro_wf_granite_fjord',
    hydrologyKind: 'upstream_waterfall_terrace',
    nameZh: '西南花岗岩峡湾悬崖飞瀑',
    shortName: '花岗峡湾瀑',
    polityId: 'commonwealth_copperanvil',
    worldX: -896.9,
    worldY: 29.0,
    worldZ: 58.2,
    radiusM: 35,
    dropM: 7.0,
    descZh: '自西岭花岗岩峭壁直坠峡湾河谷的高山飞瀑，水雾在午后斜阳下折射七彩虹霓。',
    rumorZh: '矮人勘探匠在此测得充沛水头落差，岩壁石龛留有古道巡礼路标。'
  },
  {
    id: 'hydro_delta_seagull_dawn',
    hydrologyKind: 'estuary_sandbar_delta',
    nameZh: '晨辉大河入海辫状沙洲三角洲',
    shortName: '晨辉沙洲滩',
    polityId: 'kingdom_morningstar',
    worldX: 234.1,
    worldY: 3.8,
    worldZ: 770.6,
    radiusM: 135,
    dropM: 0,
    descZh: '晨辉大河携冲积金沙汇入南洋外海形成的扇形辫状沙洲三角洲，浅滩芦苇与潮汐水道交错纵横。',
    rumorZh: '退潮时沙洲浅滩盛产海湾牡蛎与琥珀海贝，白鸥港驳船顺分汊水道往返转运盐粮。'
  },
  {
    id: 'hydro_delta_southwest_fjord',
    hydrologyKind: 'estuary_sandbar_delta',
    nameZh: '西南峡湾砾沙分汊河口三角洲',
    shortName: '峡湾河口洲',
    polityId: 'commonwealth_copperanvil',
    worldX: -488.0,
    worldY: 3.8,
    worldZ: 825.6,
    radiusM: 92,
    dropM: 0,
    descZh: '西南山岳急流冲刷花岗砾石在入海口堆叠出的分汊沙洲湿地，水鸟成群栖息于鹅卵石浅滩。',
    rumorZh: '灰帆商船常借河口沙洲遮蔽风浪休整补水，滩涂偶有远古沉船铜币冲上岸滩。'
  },
  {
    id: 'hydro_reef_west_headland',
    hydrologyKind: 'coastal_sea_stack_reef_bay',
    nameZh: '西岬玄武海蚀孤柱与碎浪礁湾',
    shortName: '西岬海蚀湾',
    polityId: 'commonwealth_copperanvil',
    worldX: -740.0,
    worldY: 4.5,
    worldZ: 892.0,
    radiusM: 84,
    dropM: 0,
    descZh: '受南洋惊涛千万年掏蚀而成的玄武岩海蚀石柱群与半月形暗礁海湾，双层白浪昼夜拍击孤岩。',
    rumorZh: '唯凭西岬领航灯塔长明火光指引航道，夜航帆船方可避开水下犬牙暗礁。'
  },
  {
    id: 'hydro_reef_south_arch_bay',
    hydrologyKind: 'coastal_sea_stack_reef_bay',
    nameZh: '南海暗潮海蚀石拱与浅礁海湾',
    shortName: '南海海蚀湾',
    polityId: 'kingdom_morningstar',
    worldX: -220.0,
    worldY: 4.4,
    worldZ: 792.0,
    radiusM: 82,
    dropM: 0,
    descZh: '天然海蚀石拱门耸立于碧蓝浅海礁盘之上，潮水涌入岩穴激起低沉如钟的涛声。',
    rumorZh: '黑帆私枭曾妄图借暗礁夜雾藏匿轻舸，已被灰帆护镖队与海岸灯塔联防清剿。'
  }
];

export const CANONICAL_GRAND_COACHING_INNS_AND_BEACONS = [
  {
    id: 'waystation_crossroads_coaching_inn_south',
    waystationKind: 'coaching_inn',
    nameZh: '十字官道驿马车马大客栈',
    shortName: '十字大驿馆',
    polityId: 'kingdom_morningstar',
    worldX: 162.0,
    worldY: 6.8,
    worldZ: 228.0,
    descZh: '坐落于晨辉王都北上皇家石砌官道枢纽的都铎木筋四合车马大驿馆，设三楹换马厩廊、饮驼石槽与热汤炉灶。',
    rumorZh: '南北双峰驼商与灰星游击士皆在此歇脚换乘，客栈掌柜通晓四国关税与巡逻路况。'
  },
  {
    id: 'waystation_north_relay_grand_hostelry',
    waystationKind: 'coaching_inn',
    nameZh: '北道行商换马饮水三楹大驿馆',
    shortName: '北道换马驿',
    polityId: 'marches_ironthorn',
    worldX: 80.0,
    worldY: 13.8,
    worldZ: -230.0,
    descZh: '扼守北境霜关官道咽喉的重石木构行商大驿馆，院内铺设防滑条石卸货坪并高悬防风黄铜马灯。',
    rumorZh: '驿馆备有御寒燕麦精料与热红酒，是商队翻越北境风雪山口前最重要的补给大站。'
  },
  {
    id: 'waystation_west_ridge_camel_hostelry',
    waystationKind: 'coaching_inn',
    nameZh: '西岭盘山古道驼马大驿馆',
    shortName: '西岭驼马驿',
    polityId: 'commonwealth_copperanvil',
    worldX: -577.0,
    worldY: 27.7,
    worldZ: -131.0,
    descZh: '依西境断层台地官道路肩修筑的矮人石拱行商大驿馆，配备重型货车检修木架与双峰驮驼挡风石栏。',
    rumorZh: '附近溪畔水力锯木坊直供干燥松木板材，过往矿石骡队常在此加挂备鞍。'
  },
  {
    id: 'waystation_east_forest_coaching_inn',
    waystationKind: 'coaching_inn',
    nameZh: '东森古橡商道四合车马大驿馆',
    shortName: '东森车马驿',
    polityId: 'concord_emerald_bough',
    worldX: 710.0,
    worldY: 14.3,
    worldZ: 98.0,
    descZh: '掩映于东境白桦与古橡林道交汇处的青石坡顶大驿馆，庭院设清泉饮马池与林间露台茶座。',
    rumorZh: '精灵草药商与人类丝绸行商常在此缔结互市契书，夜间有翠枝巡林游侠驻驿护卫。'
  },
  {
    id: 'beacon_south_ocean_pilot_lighthouse',
    waystationKind: 'coastal_lighthouse',
    nameZh: '南洋海蚀崖红白航标领航灯塔',
    shortName: '南洋引航塔',
    polityId: 'kingdom_morningstar',
    worldX: 128.0,
    worldY: 10.6,
    worldZ: 718.0,
    descZh: '矗立于南洋花岗岩海岬高崖的红白条石领航灯塔与守塔人石屋，黄铜透镜火光远照三十里外洋。',
    rumorZh: '守塔人每日校对潮汐罗盘，为驶入晨辉沙洲三角洲与白鸥海湾港的远洋帆船引航。'
  },
  {
    id: 'beacon_west_cape_cliff_lighthouse',
    waystationKind: 'coastal_lighthouse',
    nameZh: '西南海岬断崖红白航标领航灯塔',
    shortName: '西岬领航塔',
    polityId: 'commonwealth_copperanvil',
    worldX: -428.0,
    worldY: 16.8,
    worldZ: 780.0,
    descZh: '镇守西南峡湾河口与暗礁海湾外岬的高耸石砌航标灯塔，塔基与海崖玄武岩浑然一体。',
    rumorZh: '与灰帆自由港贸易同盟共享海况旗语，严密监视黑帆海盗船队动向。'
  }
];

export const CANONICAL_ROYAL_PATROLS_AND_SKIRMISHES = [
  {
    id: 'patrol_royal_morningstar_lancers',
    patrolKind: 'royal_patrol',
    isSkirmish: false,
    nameZh: '晨星王室银枪重骑官道巡逻队',
    shortName: '晨星皇家骑',
    polityId: 'kingdom_morningstar',
    factionNameZh: '晨星王冠领禁卫军',
    friendlyForceZh: '王都银甲骑巡队长与三名长戟巡卫',
    hostileForceZh: '沿途肃清流窜劫匪',
    worldX: 245.0,
    worldY: 13.8,
    worldZ: -225.0,
    routeWaypoints: [[238, 340], [195, 65], [245, -225], [385, -255]],
    descZh: '身披皇家蓝白金罩袍的晨星王室骑步混编巡逻队，沿南北主官道往返巡弋，核验通关火漆并护卫行商车马。',
    rumorZh: '与鸦冠晨曦王领签署边防联防军约后，巡逻队将增派精锐圣银重骑协同压制暗域前哨。'
  },
  {
    id: 'patrol_neutral_chile_camel_escort',
    patrolKind: 'neutral_patrol',
    isSkirmish: false,
    nameZh: '敕勒金帐双峰重驼鹰猎护镖队',
    shortName: '敕勒护镖队',
    polityId: 'neutral_steppe_nomad_khanate',
    factionNameZh: '苍风敕勒游牧帐邦',
    friendlyForceZh: '唤隼游牧护镖武士与满载双峰行商驮驼',
    hostileForceZh: '戒备赤牙座狼游骑',
    worldX: -580.0,
    worldY: 15.4,
    worldZ: 190.0,
    routeWaypoints: [[-469, 418], [-580, 190], [-631, 100]],
    descZh: '由苍风敕勒游牧猎隼武士押阵的跨城双峰重驼商帮护卫队，穿梭于草原金帐与西境矮人王都之间。',
    rumorZh: '缔结通商互惠盟契可大幅减免双峰驼队过境关税，并可随队交易稀世草原鞍具。'
  },
  {
    id: 'patrol_neutral_greysail_halberdiers',
    patrolKind: 'neutral_patrol',
    isSkirmish: false,
    nameZh: '灰帆自由港重戟行商护航队',
    shortName: '灰帆护航队',
    polityId: 'neutral_free_caravan_harbor_league',
    factionNameZh: '灰帆自由行商驿盟',
    friendlyForceZh: '灰帆重戟佣兵卫士与远洋香料骡车',
    hostileForceZh: '戒备南海走私私枭',
    worldX: 185.0,
    worldY: 4.3,
    worldZ: 615.0,
    routeWaypoints: [[128, 718], [185, 615], [238, 396]],
    descZh: '高举白赭双色海锚旌旗的灰帆自由行商护镖队，连接南洋引航灯塔海湾与内陆各大集镇。',
    rumorZh: '凡持灰帆停战火漆令者，皆可在野外向护航豪商即时补给远征干粮与修甲工具。'
  },
  {
    id: 'skirmish_tollgate_copperanvil_frostbone',
    patrolKind: 'patrol_skirmish',
    isSkirmish: true,
    nameZh: '北道石拱税卡皇家铁卫阻击战',
    shortName: '税卡巡逻战',
    polityId: 'commonwealth_copperanvil',
    factionNameZh: '铜砧重甲铁卫与霜骸掠夺团交锋',
    friendlyForceZh: '铜砧矮人重甲铁卫骑步巡逻队',
    hostileForceZh: '霜骸氏族冰原劫道先锋小队',
    worldX: -313.0,
    worldY: 17.8,
    worldZ: -480.0,
    routeWaypoints: [[-399, -352], [-313, -480], [-210, -560]],
    descZh: '在山口跨道石砌税卡尖拱关楼前爆发的官道遭遇战！铜砧矮人皇家铁卫正结成重盾方阵，迎击南下劫掠税银的霜骸蛮族先锋。',
    rumorZh: '驰援友方皇家巡逻队击退敌军可立获王国与商盟双重声望嘉奖，并保全税卡商路畅通。'
  },
  {
    id: 'skirmish_west_rift_ironthorn_redfang',
    patrolKind: 'patrol_skirmish',
    isSkirmish: true,
    nameZh: '西境裂谷官道赤铠龙骑遭遇战',
    shortName: '裂谷遭遇战',
    polityId: 'marches_ironthorn',
    factionNameZh: '铁棘赤铠龙骑与赤牙兽人交锋',
    friendlyForceZh: '铁棘边疆赤铠龙骑巡逻队',
    hostileForceZh: '赤牙军团座狼劫掠游骑队',
    worldX: -460.0,
    worldY: 15.4,
    worldZ: 120.0,
    routeWaypoints: [[-631, 100], [-460, 120], [-245, 45]],
    descZh: '西境断层要道上升起烽烟，铁棘边疆赤铠骑巡队正与企图设障截断秘银矿石车队的赤牙兽人游骑短兵相接。',
    rumorZh: '签署边防联防军约可向该路段增派跨国联防铁骑，彻底压制赤牙山寨外溢腐化。'
  },
  {
    id: 'skirmish_volcano_road_mithril_cinder',
    patrolKind: 'patrol_skirmish',
    isSkirmish: true,
    nameZh: '焦曜火山外道发条重卫交锋处',
    shortName: '焦曜护镖战',
    polityId: 'neutral_clockwork_relic_expedition',
    factionNameZh: '秘银发条护镖队与烬冠邪教交锋',
    friendlyForceZh: '秘银学会发条重卫双峰驼护镖队',
    hostileForceZh: '烬冠深渊教团黑曜苦修劫掠队',
    worldX: 585.0,
    worldY: 16.0,
    worldZ: -320.0,
    routeWaypoints: [[425, -266], [585, -320], [745, -420]],
    descZh: '东北活火山外缘古道上刀剑铿锵，秘银考古学会发条护卫正依托载重双峰驼车阵，抗击自黑曜主堡扑出的烬冠狂热教徒。',
    rumorZh: '击溃烬冠劫掠小队可缴获暗域首领徽核残片，用于百兵三阶母岩觉醒共鸣锻造。'
  }
];

export function resolveHydrologyMicroLandmarksForAtlas(data = {}, macroWorld = null) {
  const results = CANONICAL_HYDROLOGY_MICRO_LANDMARKS.map((item) => ({ ...item }));
  if (Array.isArray(data.hydrologyLandmarks) && data.hydrologyLandmarks.length > 0) {
    return data.hydrologyLandmarks.slice(0, 8).map((raw, idx) => {
      const base = results[idx] || results[0];
      const nm = translateProsperityTokensZh(raw.nameZh || raw.name || base.nameZh);
      return {
        ...base,
        ...raw,
        nameZh: nm,
        shortName: raw.shortName || base.shortName || extractConciseAtlasLabelZh(nm, raw.id, '水文奇观'),
        worldX: Number(raw.worldX ?? raw.x ?? base.worldX),
        worldY: Number(raw.worldY ?? raw.waterY ?? raw.y ?? base.worldY),
        worldZ: Number(raw.worldZ ?? raw.z ?? base.worldZ)
      };
    });
  }
  if (macroWorld) {
    const wfs = Array.isArray(macroWorld._waterfallTerraceZones)
      ? macroWorld._waterfallTerraceZones.filter((w) => Math.hypot(Number(w.x || 0), Number(w.z || 0)) > 60)
      : [];
    wfs.slice(0, 3).forEach((wf, i) => {
      if (results[i]) {
        results[i].worldX = Number(wf.x ?? results[i].worldX);
        results[i].worldY = Number(wf.waterY ?? results[i].worldY);
        results[i].worldZ = Number(wf.z ?? results[i].worldZ);
        results[i].radiusM = Number(wf.radiusM ?? results[i].radiusM);
      }
    });
    const deltas = Array.isArray(macroWorld._estuaryDeltaZones) ? macroWorld._estuaryDeltaZones : [];
    deltas.slice(0, 2).forEach((dl, i) => {
      const slot = results[3 + i];
      if (slot) {
        slot.worldX = Number(dl.x ?? slot.worldX);
        slot.worldZ = Number(dl.z ?? slot.worldZ);
        if (dl.nameZh) slot.nameZh = translateProsperityTokensZh(dl.nameZh);
      }
    });
  }
  return results;
}

export function resolveGrandCoachingInnsAndLighthousesForAtlas(data = {}, macroWorld = null, coastalLighthouses = []) {
  const app = getLiveAppSafe();
  const scenicDir =
    data.scenicArchitectureDirector ||
    app?.worldDirector?.scenicArchitectureDirector ||
    null;
  const results = CANONICAL_GRAND_COACHING_INNS_AND_BEACONS.map((item) => ({ ...item }));
  if (coastalLighthouses[0]) {
    results[4] = {
      ...results[4],
      id: coastalLighthouses[0].id || results[4].id,
      nameZh: translateProsperityTokensZh(coastalLighthouses[0].nameZh || results[4].nameZh),
      shortName: coastalLighthouses[0].shortName || results[4].shortName,
      worldX: Number(coastalLighthouses[0].worldX ?? results[4].worldX),
      worldY: Number(coastalLighthouses[0].worldY ?? results[4].worldY),
      worldZ: Number(coastalLighthouses[0].worldZ ?? results[4].worldZ)
    };
  }
  if (Array.isArray(scenicDir?.placements) && scenicDir.placements.length > 0) {
    const inns = scenicDir.placements.filter(
      (p) =>
        p &&
        (p.archetypeId === 'crossroads_coaching_inn_courtyard' ||
          p.archetypeId === 'caravan_relay_post_grand_hostelry' ||
          p.className === 'CrossroadsCoachingInnCourtyard' ||
          p.className === 'CaravanRelayPostGrandHostelry')
    );
    inns.slice(0, 4).forEach((inn, idx) => {
      if (results[idx]) {
        results[idx].id = String(inn.id || results[idx].id);
        results[idx].worldX = Number(inn.x ?? results[idx].worldX);
        results[idx].worldY = Number(inn.y ?? results[idx].worldY);
        results[idx].worldZ = Number(inn.z ?? results[idx].worldZ);
      }
    });
    const westLh = scenicDir.placements.find(
      (p) =>
        p &&
        (p.className === 'CoastalBeaconLighthouseTower' || p.archetypeId === 'coastal_beacon_lighthouse_tower') &&
        Number(p.x) < -150
    );
    if (westLh && results[5]) {
      results[5].id = String(westLh.id || results[5].id);
      results[5].worldX = Number(westLh.x);
      results[5].worldY = Number(westLh.y ?? results[5].worldY);
      results[5].worldZ = Number(westLh.z);
    }
  }
  void macroWorld;
  return results;
}

export function resolveRoyalPatrolsAndSkirmishesForAtlas(data = {}, macroWorld = null) {
  const app = getLiveAppSafe();
  const results = CANONICAL_ROYAL_PATROLS_AND_SKIRMISHES.map((item) => ({ ...item }));
  const liveSquads =
    (Array.isArray(data.royalPatrolSquads) && data.royalPatrolSquads) ||
    (Array.isArray(data.patrolAndSkirmishes) && data.patrolAndSkirmishes) ||
    (Array.isArray(app?.factionSimulator?.patrolSquads) && app.factionSimulator.patrolSquads) ||
    [];
  let dynamicSkirmishIdx = 0;
  for (const sq of liveSquads) {
    if (!sq) continue;
    const wx = Number(sq.worldX ?? sq.x ?? sq.patrolCenter?.x);
    const wz = Number(sq.worldZ ?? sq.z ?? sq.patrolCenter?.z);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
    const inSkirmish = Boolean(sq.isSkirmish || sq.state === 'skirmishing' || sq.skirmishOpponentId);
    if (inSkirmish && dynamicSkirmishIdx < 3) {
      const slot = results[3 + dynamicSkirmishIdx];
      if (slot && Math.hypot(wx, wz) > 35) {
        slot.worldX = wx;
        slot.worldZ = wz;
        dynamicSkirmishIdx++;
      }
    }
  }
  void macroWorld;
  return results;
}

/**
 * Shared Multi-Scale 3D Camera Tour Actuator:
 * Smoothly flies the 3D WebGL strategic camera to any Ground Settlement, 3D Guild Hall Facade,
 * Southern Ocean Lighthouse Bay, Hostile Dark Stronghold, 100m+ Colossal Boss Battlefield, or Distant Sky Island.
 */
export function triggerAtlas3DCameraTour(opts = {}) {
  let fx = Number(opts.x ?? opts.worldX ?? 0);
  let fz = Number(opts.z ?? opts.worldZ ?? 0);
  let explicitY = opts.y !== undefined && opts.y !== null && opts.y !== '' ? Number(opts.y) : NaN;
  const scaleKey = String(opts.scaleKey || 'market_town');
  const title = translateProsperityTokensZh(opts.title || '选定舆图地标');
  const sourceEl = opts.sourceEl || (typeof document !== 'undefined' ? document.body : null);
  const app = getLiveAppSafe();

  if (scaleKey === 'sky_island' && Array.isArray(app?.mountController?.floatingArchipelago?.islands)) {
    let bestIsl = null;
    let bestDist = Infinity;
    for (const isl of app.mountController.floatingArchipelago.islands) {
      if (!isl) continue;
      const d = Math.hypot((isl.x || 0) - fx, (isl.z || 0) - fz);
      if (d < bestDist) {
        bestDist = d;
        bestIsl = isl;
      }
    }
    if (bestIsl && bestDist < 120) {
      fx = Number(bestIsl.x);
      fz = Number(bestIsl.z);
      explicitY = Number(bestIsl.deckY);
    }
  }

  const defaultDist =
    scaleKey === 'royal_capital'
      ? 72.0
      : scaleKey === 'boss_arena'
        ? 62.0
        : scaleKey === 'sky_island'
          ? 56.0
          : scaleKey === 'hostile_domain'
            ? 52.0
            : scaleKey === 'market_town' || scaleKey === 'fortress_citadel'
              ? 46.0
              : scaleKey === 'neutral_enclave'
                ? 38.0
                : scaleKey === 'coastal_lighthouse' || scaleKey === 'hydrology_landmark'
                  ? 34.0
                  : scaleKey === 'patrol_skirmish' || scaleKey === 'coaching_inn' || scaleKey === 'village'
                    ? 30.0
                    : scaleKey === 'labyrinth_surface_entrance' || scaleKey === 'isekai_summon_ring'
                      ? 25.0
                      : scaleKey === 'guild_hall'
                        ? 20.5
                        : 28.0;

  const defaultPitch =
    scaleKey === 'guild_hall'
      ? 0.44
      : scaleKey === 'coastal_lighthouse' || scaleKey === 'sky_island'
        ? 0.47
        : scaleKey === 'neutral_enclave'
          ? 0.52
        : scaleKey === 'village'
          ? 0.53
          : scaleKey === 'market_town' || scaleKey === 'fortress_citadel' || scaleKey === 'hostile_domain'
            ? 0.56
            : scaleKey === 'royal_capital'
              ? 0.60
              : 0.58;

  const camDist = Number.isFinite(Number(opts.distance)) && Number(opts.distance) > 8
    ? Number(opts.distance)
    : defaultDist;
  const camPitch = Number.isFinite(Number(opts.pitch)) && Number(opts.pitch) > 0.15
    ? Number(opts.pitch)
    : defaultPitch;

  if (sourceEl && typeof CustomEvent === 'function' && typeof sourceEl.dispatchEvent === 'function') {
    sourceEl.dispatchEvent(
      new CustomEvent('atlas:focus', {
        bubbles: true,
        detail: {
          x: fx,
          y: Number.isFinite(explicitY) ? explicitY : undefined,
          z: fz,
          mode: 'camera',
          title,
          scale: scaleKey,
          distance: camDist,
          pitch: camPitch
        }
      })
    );
  }

  if (app) {
    app.hud?.closeCodex?.();
    const chunkRadius =
      scaleKey === 'royal_capital'
        ? 5
        : scaleKey === 'boss_arena' || scaleKey === 'market_town' || scaleKey === 'hostile_domain' || scaleKey === 'sky_island'
          ? 4
          : 3;
    if (typeof app.worldDirector?.primeAround === 'function') {
      app.worldDirector.primeAround(fx, fz, chunkRadius, { fastBoot: false });
    } else {
      app.worldDirector?.primeLocationImmediate?.(fx, fz);
    }
    app.worldDirector?.flushImmediateAround?.(fx, fz);
    app.worldDirector?.chunkStreamer?.ensureChunksAround?.(fx, fz, chunkRadius);
    app.worldDirector?.update?.(fx, fz, 0.05);

    const applyExactMultiScaleFraming = () => {
      const groundY = app.worldDirector?.getWalkableY?.(fx, fz, 6.0) ?? 6.0;
      const baseSurfaceY = Number.isFinite(explicitY) ? Math.max(groundY, explicitY) : groundY;
      const targetY =
        scaleKey === 'sky_island' && Number.isFinite(explicitY)
          ? explicitY + 1.8
          : scaleKey === 'guild_hall'
            ? (Number.isFinite(explicitY) ? explicitY : groundY) + 3.2
            : scaleKey === 'coastal_lighthouse'
              ? baseSurfaceY + 4.4
              : scaleKey === 'hostile_domain'
                ? baseSurfaceY + 3.8
                : scaleKey === 'royal_capital'
                  ? groundY + 3.6
                  : scaleKey === 'boss_arena'
                    ? groundY + 2.4
                    : scaleKey === 'market_town' || scaleKey === 'fortress_citadel'
                      ? groundY + 2.0
                      : groundY + 1.4;
      app.renderer3d?.setRecommendedCameraMaxDistance?.(Math.max(64.0, camDist + 16.0));
      app.renderer3d?.focusOn?.(
        { x: fx, y: targetY, z: fz },
        { distance: camDist, pitch: camPitch, immediate: false }
      );
    };

    applyExactMultiScaleFraming();
    if (typeof setTimeout === 'function') {
      setTimeout(applyExactMultiScaleFraming, 0);
    }

    const elevNote =
      scaleKey === 'sky_island' && Number.isFinite(explicitY)
        ? `｜云端高程 +${Math.round(explicitY)}m`
        : '';
    app.hud?.showRegionBanner?.(
      `舆图镜头巡览：${title}`,
      `战略镜头已飞往坐标 (${Math.round(fx)}m, ${Math.round(fz)}m${elevNote})`,
      3400
    );
  }
}

const MAP_W = 820;
const MAP_H = 490;
const PAD_X = 52;
const PAD_Y = 44;
export const ATLAS_SAFE_PADDING_PX = 40;

function projectContinentAxisNorm(val, innerLimitM = 270, innerShare = 0.34, outerSpanM = 1080) {
  const absV = Math.abs(val);
  if (absV <= innerLimitM) {
    return (val / innerLimitM) * innerShare;
  }
  const u = (absV - innerLimitM) / outerSpanM;
  const outerNorm = Math.tanh(u * 1.18) / Math.tanh(1.18);
  return Math.sign(val) * clampNum(innerShare + (1.0 - innerShare) * outerNorm, -1.03, 1.03);
}

export function projectWorldToAtlas(item = {}) {
  if (typeof item.svgX === 'number' && typeof item.svgY === 'number') {
    return {
      x: Number(Math.max(46, Math.min(MAP_W - 46, item.svgX)).toFixed(1)),
      y: Number(Math.max(42, Math.min(MAP_H - 42, item.svgY)).toFixed(1))
    };
  }
  const nestedPos = item.worldPos || item.position || item.center || null;
  const hasWorld =
    item.worldX !== undefined ||
    item.worldZ !== undefined ||
    item.centerX !== undefined ||
    item.centerZ !== undefined ||
    item.z !== undefined ||
    (nestedPos && (nestedPos.x !== undefined || nestedPos.z !== undefined));

  if (!hasWorld && typeof item.x === 'number' && typeof item.y === 'number') {
    const sx = (item.x / 780) * MAP_W;
    const sy = (item.y / 340) * MAP_H;
    return {
      x: Number(Math.max(46, Math.min(MAP_W - 46, sx)).toFixed(1)),
      y: Number(Math.max(42, Math.min(MAP_H - 42, sy)).toFixed(1))
    };
  }

  const rawWx = Number(item.worldX ?? item.centerX ?? nestedPos?.x ?? item.x ?? 0);
  const rawWz = Number(item.worldZ ?? item.centerZ ?? nestedPos?.z ?? item.z ?? 0);
  const nx = (projectContinentAxisNorm(rawWx, 270, 0.32, 1280) + 1.0) * 0.5;
  const nz = (projectContinentAxisNorm(rawWz, 270, 0.32, 1210) + 1.0) * 0.5;
  const sx = Math.max(48, Math.min(MAP_W - 48, PAD_X + nx * (MAP_W - PAD_X * 2)));
  const sy = Math.max(44, Math.min(MAP_H - 46, PAD_Y + nz * (MAP_H - PAD_Y * 2)));
  return { x: Number(sx.toFixed(1)), y: Number(sy.toFixed(1)) };
}

function projectWorldRadiusToAtlasPx(wx, wz, radiusM) {
  const c = projectWorldToAtlas({ worldX: wx, worldZ: wz });
  const pxE = projectWorldToAtlas({ worldX: wx + radiusM, worldZ: wz });
  const pxW = projectWorldToAtlas({ worldX: wx - radiusM, worldZ: wz });
  const pxS = projectWorldToAtlas({ worldX: wx, worldZ: wz + radiusM });
  const pxN = projectWorldToAtlas({ worldX: wx, worldZ: wz - radiusM });
  const rx = Math.max(8, (Math.abs(pxE.x - c.x) + Math.abs(c.x - pxW.x)) * 0.5);
  const ry = Math.max(7, (Math.abs(pxS.y - c.y) + Math.abs(c.y - pxN.y)) * 0.5);
  return { rx: Number(rx.toFixed(1)), ry: Number(ry.toFixed(1)), rAvg: Number(((rx + ry) * 0.5).toFixed(1)) };
}

function boxesOverlapArea(a, b, gap = 0) {
  const ox = Math.min(a.right + gap, b.right) - Math.max(a.left - gap, b.left);
  const oy = Math.min(a.bottom + gap, b.bottom) - Math.max(a.top - gap, b.top);
  return ox > 0 && oy > 0 ? ox * oy : 0;
}

/**
 * Deterministic 2D Label Collision Solver (`solveAtlas2DLabelLayout`):
 * Places all map nameplate pills (including all 14 distant floating islands, 38 settlements,
 * guild halls, colossal boss battlefields, hostile dark domains, and homesteads) within
 * `[safePad, mapW - safePad] x [safePad, mapH - safePad]` (`safePad >= 38px`) with strictly 0.00 px² overlap.
 */
export function solveAtlas2DLabelLayout(labelItems = [], fixedObstacles = [], options = {}) {
  const mapW = Number(options.mapW) || MAP_W;
  const mapH = Number(options.mapH) || MAP_H;
  const safePad = Math.max(38, Number(options.safePad) || ATLAS_SAFE_PADDING_PX);
  const gapPx = Number(options.gapPx ?? 2.2);
  const viewportWidth = Math.max(640, Number(options.viewportWidth) || 1440);
  const viewportHeight = Math.max(480, Number(options.viewportHeight) || 900);
  const estFrameW = Math.max(420, viewportWidth * 0.68 - 32);
  const estFrameH = Math.max(280, viewportHeight * 0.72 - 48);
  const screenScale = Math.min(estFrameW / mapW, estFrameH / mapH);

  const isHighDensity = labelItems.length >= 118;
  const charUnitPx = isHighDensity ? 7.9 : 9.0;
  const basePadPx = isHighDensity ? 7.4 : 10.0;
  const minWidthPx = isHighDensity ? 35.0 : 44.0;
  const defaultHeightPx = isHighDensity ? 11.6 : 13.2;

  const entries = labelItems.map((it, idx) => {
    const text = String(it.text || '');
    const charUnits = Array.from(text).reduce((acc, ch) => acc + (ch.charCodeAt(0) > 255 ? 1.0 : 0.58), 0);
    const width = Number((Math.max(minWidthPx, Math.ceil(charUnits * charUnitPx + basePadPx))).toFixed(1));
    const height = Number((it.height || defaultHeightPx).toFixed(1));
    return {
      ...it,
      _orderIdx: idx,
      text,
      width,
      height,
      pinX: Number(it.pinX),
      pinY: Number(it.pinY),
      x: Number(it.pinX),
      y: Number(it.pinY) + 19
    };
  });

  const clampCenter = (cx, cy, w, h) => {
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    return {
      x: clampNum(cx, safePad + halfW, mapW - safePad - halfW),
      y: clampNum(cy, safePad + halfH, mapH - safePad - halfH)
    };
  };

  const makeBox = (cx, cy, w, h) => ({
    left: cx - w * 0.5,
    right: cx + w * 0.5,
    top: cy - h * 0.5,
    bottom: cy + h * 0.5
  });

  const allObstacles = [
    ...fixedObstacles,
    ...entries.map((e) => ({
      id: `pin_${e.id}`,
      isPin: true,
      ownerId: e.id,
      left: e.pinX - (e.pinRadius || 10.6),
      right: e.pinX + (e.pinRadius || 10.6),
      top: e.pinY - (e.pinRadius || 10.6),
      bottom: e.pinY + (e.pinRadius || 10.6)
    }))
  ];

  const sortedIndices = entries
    .map((e, i) => {
      let crowding = 0;
      for (let j = 0; j < entries.length; j++) {
        if (i === j) continue;
        const d = Math.hypot(e.pinX - entries[j].pinX, e.pinY - entries[j].pinY);
        if (d < 96) crowding += (96 - d);
      }
      const priorityBoost = (e.isHere ? 5000 : 0) + (e.isSelected ? 2500 : 0) + (e.priority || 0) * 100;
      return { i, score: priorityBoost + crowding };
    })
    .sort((a, b) => b.score - a.score)
    .map((o) => o.i);

  const placedBoxes = [];

  for (const idx of sortedIndices) {
    const e = entries[idx];
    const hw = e.width * 0.5;
    const hh = e.height * 0.5;
    const pr = (e.pinRadius || 10.6) + 2.4;

    const rawOffsets = [
      { dx: 0, dy: pr + hh + 1.4 },
      { dx: 0, dy: -(pr + hh + 1.4) },
      { dx: pr + hw + 2.8, dy: 0 },
      { dx: -(pr + hw + 2.8), dy: 0 },
      { dx: (hw * 0.62) + 8, dy: pr + hh + 2.4 },
      { dx: -((hw * 0.62) + 8), dy: pr + hh + 2.4 },
      { dx: (hw * 0.62) + 8, dy: -(pr + hh + 2.4) },
      { dx: -((hw * 0.62) + 8), dy: -(pr + hh + 2.4) }
    ];

    for (const ringR of [22, 34, 48, 64, 82, 102, 124, 148, 174, 204, 238, 276, 320, 370]) {
      const steps = 32;
      for (let s = 0; s < steps; s++) {
        const ang = (s * Math.PI * 2) / steps + (ringR % 7) * 0.09;
        rawOffsets.push({
          dx: Math.cos(ang) * (ringR + hw * 0.36),
          dy: Math.sin(ang) * (ringR * 0.82 + hh)
        });
      }
    }

    let bestPos = null;
    let bestCost = Infinity;

    for (let cIdx = 0; cIdx < rawOffsets.length; cIdx++) {
      const off = rawOffsets[cIdx];
      const clamped = clampCenter(e.pinX + off.dx, e.pinY + off.dy, e.width, e.height);
      const box = makeBox(clamped.x, clamped.y, e.width, e.height);

      let labelOverlap = 0;
      for (const pb of placedBoxes) {
        labelOverlap += boxesOverlapArea(box, pb, gapPx);
      }
      let obstacleOverlap = 0;
      for (const ob of allObstacles) {
        obstacleOverlap += boxesOverlapArea(box, ob, ob.isPin ? 1.0 : 2.8);
      }

      const dist = Math.hypot(clamped.x - e.pinX, clamped.y - e.pinY);
      const cost = labelOverlap * 12000 + obstacleOverlap * 2200 + dist * 1.35 + cIdx * 0.22;
      if (cost < bestCost) {
        bestCost = cost;
        bestPos = clamped;
        if (labelOverlap === 0 && obstacleOverlap === 0 && cIdx < 4) {
          break;
        }
      }
    }

    e.x = bestPos.x;
    e.y = bestPos.y;
    placedBoxes.push({ ...makeBox(e.x, e.y, e.width, e.height), idx });
  }

  for (let iter = 0; iter < 220; iter++) {
    let moved = false;
    for (let i = 0; i < entries.length; i++) {
      const a = entries[i];
      const boxA = makeBox(a.x, a.y, a.width, a.height);

      for (let j = i + 1; j < entries.length; j++) {
        const b = entries[j];
        const boxB = makeBox(b.x, b.y, b.width, b.height);
        const ox = Math.min(boxA.right + gapPx, boxB.right) - Math.max(boxA.left - gapPx, boxB.left);
        const oy = Math.min(boxA.bottom + gapPx, boxB.bottom) - Math.max(boxA.top - gapPx, boxB.top);
        if (ox > 0 && oy > 0) {
          moved = true;
          if (ox < oy) {
            const dir = a.x <= b.x ? -1 : 1;
            const shift = ox * 0.55 + 0.4;
            const ca = clampCenter(a.x + dir * shift, a.y, a.width, a.height);
            const cb = clampCenter(b.x - dir * shift, b.y, b.width, b.height);
            a.x = ca.x;
            b.x = cb.x;
          } else {
            const dir = a.y <= b.y ? -1 : 1;
            const shift = oy * 0.55 + 0.4;
            const ca = clampCenter(a.x, a.y + dir * shift, a.width, a.height);
            const cb = clampCenter(b.x, b.y - dir * shift, b.width, b.height);
            a.y = ca.y;
            b.y = cb.y;
          }
        }
      }

      const curBox = makeBox(a.x, a.y, a.width, a.height);
      for (const ob of allObstacles) {
        const pad = ob.isPin ? 0.9 : 2.4;
        const ox = Math.min(curBox.right + pad, ob.right) - Math.max(curBox.left - pad, ob.left);
        const oy = Math.min(curBox.bottom + pad, ob.bottom) - Math.max(curBox.top - pad, ob.top);
        if (ox > 0 && oy > 0) {
          moved = true;
          const obCx = (ob.left + ob.right) * 0.5;
          const obCy = (ob.top + ob.bottom) * 0.5;
          if (ox < oy) {
            const dir = a.x < obCx ? -1 : 1;
            const c = clampCenter(a.x + dir * (ox + 0.6), a.y, a.width, a.height);
            a.x = c.x;
          } else {
            const dir = a.y < obCy ? -1 : 1;
            const c = clampCenter(a.x, a.y + dir * (oy + 0.6), a.width, a.height);
            a.y = c.y;
          }
        }
      }
    }
    if (!moved) break;
  }

  const makeRoundedBox = (rawCx, rawCy, w, h) => {
    const cx = Number(rawCx.toFixed(1));
    const cy = Number(rawCy.toFixed(1));
    return {
      cx,
      cy,
      left: Number((cx - w * 0.5).toFixed(1)),
      right: Number((cx + w * 0.5).toFixed(1)),
      top: Number((cy - h * 0.5).toFixed(1)),
      bottom: Number((cy + h * 0.5).toFixed(1))
    };
  };

  const hasLabelCollision = (targetIdx, testBox, padGap = 1.0) => {
    for (let k = 0; k < entries.length; k++) {
      if (k === targetIdx) continue;
      const otherBox = makeRoundedBox(entries[k].x, entries[k].y, entries[k].width, entries[k].height);
      if (boxesOverlapArea(testBox, otherBox, padGap) > 0) return true;
    }
    return false;
  };

  for (let pass = 0; pass < 36; pass++) {
    let anyCollision = false;
    const stepY = pass >= 22 ? 1.0 : pass >= 14 ? 1.5 : pass >= 7 ? 2 : 3;
    const stepX = pass >= 22 ? 1.0 : pass >= 14 ? 1.5 : pass >= 7 ? 2 : 3;
    const padGap = pass >= 28 ? 0.15 : pass >= 22 ? 0.35 : pass >= 16 ? 0.55 : pass >= 10 ? 0.8 : 1.1;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const myBox = makeRoundedBox(e.x, e.y, e.width, e.height);
      if (!hasLabelCollision(i, myBox, padGap)) continue;
      anyCollision = true;

      const candidates = [];
      const minCx = safePad + e.width * 0.5;
      const maxCx = mapW - safePad - e.width * 0.5;
      const minCy = safePad + e.height * 0.5;
      const maxCy = mapH - safePad - e.height * 0.5;
      for (let gy = minCy; gy <= maxCy; gy += stepY) {
        for (let gx = minCx; gx <= maxCx; gx += stepX) {
          candidates.push({ gx, gy, d: Math.hypot(gx - e.pinX, gy - e.pinY) });
        }
      }
      candidates.sort((u, v) => u.d - v.d);
      let relocated = false;
      for (const mode of ['avoid_all', 'avoid_fixed', 'labels_only']) {
        if (relocated) break;
        const obsList = mode === 'avoid_all' ? allObstacles : mode === 'avoid_fixed' ? fixedObstacles : [];
        for (const cand of candidates) {
          const tb = makeRoundedBox(cand.gx, cand.gy, e.width, e.height);
          if (hasLabelCollision(i, tb, padGap)) continue;
          let hitsObstacle = false;
          for (const ob of obsList) {
            if (boxesOverlapArea(tb, ob, ob.isPin ? 0.6 : 1.2) > 0) {
              hitsObstacle = true;
              break;
            }
          }
          if (!hitsObstacle) {
            e.x = tb.cx;
            e.y = tb.cy;
            relocated = true;
            break;
          }
        }
      }
    }
    if (!anyCollision) break;
  }

  // V19 Fine-Lattice Zero-Overlap Guarantee Pass (with stroke clearance >= 1.1px across 1280x720..1920x1080)
  const targetClearance = isHighDensity ? 1.15 : 1.8;
  for (let saRound = 0; saRound < 28; saRound++) {
    let anyLeft = false;
    const clearReq = saRound < 18 ? targetClearance : 0.65;
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      const curB = makeRoundedBox(e.x, e.y, e.width, e.height);
      if (!hasLabelCollision(i, curB, clearReq)) continue;
      anyLeft = true;
      const minCx = safePad + e.width * 0.5;
      const maxCx = mapW - safePad - e.width * 0.5;
      const minCy = safePad + e.height * 0.5;
      const maxCy = mapH - safePad - e.height * 0.5;
      let bestCand = null;
      let bestDist = Infinity;
      for (let gy = minCy; gy <= maxCy; gy += 1.5) {
        for (let gx = minCx; gx <= maxCx; gx += 1.5) {
          const d = Math.hypot(gx - e.pinX, gy - e.pinY);
          if (d >= bestDist) continue;
          const tb = makeRoundedBox(gx, gy, e.width, e.height);
          if (!hasLabelCollision(i, tb, clearReq)) {
            bestDist = d;
            bestCand = tb;
          }
        }
      }
      if (bestCand) {
        e.x = bestCand.cx;
        e.y = bestCand.cy;
      }
    }
    if (!anyLeft) break;
  }

  const solvedList = entries.map((e) => {
    const rb = makeRoundedBox(e.x, e.y, e.width, e.height);
    const nearX = clampNum(e.pinX, rb.left, rb.right);
    const nearY = clampNum(e.pinY, rb.top, rb.bottom);
    const edgeDist = Math.hypot(nearX - e.pinX, nearY - e.pinY);
    return {
      id: e.id,
      kind: e.kind || 'settlement',
      layerClass: e.layerClass || '',
      text: e.text,
      pinX: e.pinX,
      pinY: e.pinY,
      x: rb.cx,
      y: rb.cy,
      width: e.width,
      height: e.height,
      left: rb.left,
      top: rb.top,
      right: rb.right,
      bottom: rb.bottom,
      screenScale: Number(screenScale.toFixed(4)),
      screenLeft: Number((rb.left * screenScale).toFixed(2)),
      screenTop: Number((rb.top * screenScale).toFixed(2)),
      screenRight: Number((rb.right * screenScale).toFixed(2)),
      screenBottom: Number((rb.bottom * screenScale).toFixed(2)),
      anchorEdgeX: Number(nearX.toFixed(1)),
      anchorEdgeY: Number(nearY.toFixed(1)),
      displaced: edgeDist > 13.5
    };
  });

  let totalOverlapAreaPx2 = 0;
  let overlapPairCount = 0;
  for (let i = 0; i < solvedList.length; i++) {
    for (let j = i + 1; j < solvedList.length; j++) {
      const area = boxesOverlapArea(solvedList[i], solvedList[j], 0);
      if (area > 0) {
        totalOverlapAreaPx2 += area;
        overlapPairCount++;
      }
    }
  }
  Object.defineProperty(solvedList, 'totalOverlapAreaPx2', {
    value: Number(totalOverlapAreaPx2.toFixed(4)),
    enumerable: false,
    configurable: true
  });
  Object.defineProperty(solvedList, 'overlapPairCount', {
    value: overlapPairCount,
    enumerable: false,
    configurable: true
  });

  return solvedList;
}

const ROYAL_CAPITAL_KINGDOM_LORE = {
  kingdom_morningstar: {
    factionId: 'ravencrown_council',
    terrain: '三环同心设防的都铎半木王城，钴蓝石板尖塔、鎏金狮鹫宫苑与双层圣水喷泉拱卫王座高台。',
    rumor: '王都内城汇聚四国使节与行商总会车马，皇家军需官正核发护境勋爵津贴与织金绒锦。'
  },
  commonwealth_copperanvil: {
    factionId: 'copperanvil_dwarves',
    terrain: '嵌入花岗岩主峰的三环赤铜穹顶王都，巨型高炉导流赤金熔铁，黑铁先祖巨像镇守山岳正门。',
    rumor: '矮人长老议会昼夜开炉精炼寒脉秘银，凡助山岳聚落复兴者皆可获授深炉火酒与符文重甲。'
  },
  concord_emerald_bough: {
    factionId: 'emerald_circle_druids',
    terrain: '千年古橡树冠与汉白玉飞桥交织的林间王庭，银月灵泉环绕三层翡翠露台与星辉议事圣殿。',
    rumor: '精灵长老正借月露灵泉修补魔网脉络，王庭秘市出产稀世月瓣灵草与古橡琥珀金蜜。'
  },
  marches_ironthorn: {
    factionId: 'silver_dawn_inquisition',
    terrain: '黑曜巨石筑就的三环星形军政王都，八座圣银重弩塔楼与铁卫大校场锁控北境霜脊咽喉。',
    rumor: '边疆军政署在此统筹破魔冷铁军备，重金嘉奖肃清裂隙魔物与督建边塞防线的自由冒险者。'
  }
};

function resolveSettlementMeta(node, index) {
  const byId = SETTLEMENT_LORE_BY_ID[node._id];
  if (byId) return byId;
  const nm = node._fullName || node._name || '';
  const rawType = String(node.settlementType || node.category || '').toLowerCase();
  const km = resolveNodeKingdomMeta(node);

  if (rawType === 'royal_capital' || rawType === 'grand_city' || String(node._id || '').startsWith('capital_') || nm.includes('王都')) {
    const capLore = ROYAL_CAPITAL_KINGDOM_LORE[km.id] || ROYAL_CAPITAL_KINGDOM_LORE.kingdom_morningstar;
    return {
      category: 'royal_capital',
      categoryLabel: '宏伟王都巨城',
      factionId: capLore.factionId,
      danger: '危险度 I：王家近卫军团驻防',
      dangerTier: 1,
      terrain: capLore.terrain,
      rumor: capLore.rumor
    };
  }
  if (rawType === 'market_town' || nm.includes('集镇')) {
    return {
      category: 'market_town',
      categoryLabel: '繁华商业集镇',
      factionId: 'wayfarer_guild',
      danger: '危险度 II：行商辐辏与税关盘查',
      dangerTier: 2,
      terrain: `${km.name}商道枢纽上的双塔瓮城集镇，彩篷街市、铁匠铺与驼铃驿栈沿石板主街次第铺展。`,
      rumor: '各地紧缺特产在此挂牌议价，协助集镇扩建商铺可显著抬升季度商税与繁荣品阶。'
    };
  }
  if (rawType === 'village' || rawType === 'hamlet' || nm.endsWith('庄') || nm.includes('农庄') || nm.includes('村')) {
    return {
      category: 'village',
      categoryLabel: '边陲田园村落',
      factionId: 'wayfarer_guild',
      danger: '危险度 I：田园牧歌与郊野巡守',
      dangerTier: 1,
      terrain: `${km.name}腹地的静谧田园村落，木翼风车、茅草木筋农舍与石砌水井掩映于开阔麦垄之间。`,
      rumor: '村民依四时节令耕作放牧，若得旅人援手修缮篱墙水井，荒僻小庄亦可蜕变为富庶乐土。'
    };
  }
  if (rawType === 'border_citadel' || nm.includes('雄关')) {
    return {
      category: 'watch_keep',
      categoryLabel: '边塞重防雄关',
      factionId: 'border_wardens',
      danger: '危险度 III：重装关城与边防军阵',
      dangerTier: 3,
      terrain: `扼守${km.name}疆界咽喉的巨型星形关城，双层铁闸瓮城与床弩角楼俯瞰南北军道。`,
      rumor: '关城军需官常年征集精炼冷铁与熏肉军粮，通关文牒在四国商路中价值千金。'
    };
  }
  if (rawType === 'military_barracks' || rawType === 'outpost_camp' || nm.includes('军营') || nm.includes('野战营')) {
    return {
      category: 'watch_keep',
      categoryLabel: rawType === 'outpost_camp' ? '前线鹿砦野战营' : '军团卫戍要塞',
      factionId: 'border_wardens',
      danger: '危险度 II：巡弋斥候与军阵操演',
      dangerTier: 2,
      terrain: `${km.name}常备军团驻扎的石木寨堡与校场营盘，瞭望塔篝火昼夜警戒荒野异动。`,
      rumor: '营中斥候掌握周边迷宫裂隙与奇遇信标的最新动向，补足军需即可换取边防嘉奖。'
    };
  }
  if (nm.includes('圣堂') || nm.includes('深渊')) {
    return SETTLEMENT_LORE_BY_ID.anchor_abyss_cathedral;
  }
  if (nm.includes('矮人') || nm.includes('矿') || nm.includes('熔炉')) {
    return SETTLEMENT_LORE_BY_ID.settlement_copperanvil_hold;
  }
  if (nm.includes('修道院') || nm.includes('圣林') || nm.includes('石环') || nm.includes('观星') || nm.includes('古橡')) {
    return SETTLEMENT_LORE_BY_ID.anchor_sunken_abbey;
  }
  if (nm.includes('牢') || nm.includes('渠') || nm.includes('墓') || nm.includes('窖') || nm.includes('窟') || nm.includes('狱')) {
    return SETTLEMENT_LORE_BY_ID.dungeon_quicksilver_sluice;
  }
  if (nm.includes('塞') || nm.includes('哨')) {
    return SETTLEMENT_LORE_BY_ID.anchor_faction_keep;
  }
  if (nm.includes('城') || nm.includes('港') || nm.includes('镇')) {
    return SETTLEMENT_LORE_BY_ID.anchor_high_town;
  }
  return index % 2 === 0 ? SETTLEMENT_LORE_BY_ID.anchor_mill_gorge : SETTLEMENT_LORE_BY_ID.anchor_faction_keep;
}

const MORPHOLOGY_ZH_BY_ID = Object.freeze({
  imperial_terraced_acropolis: '皇家礼制中轴阶梯王城',
  canal_harbor_quayside: '水乡运河双岸海港',
  concentric_spiral_citadel: '同心盘旋山岳堡城',
  dwarven_sunken_foundry_bowl: '矮人阶梯矿坑熔炉盆地城',
  sylvan_petal_canopy: '精灵花瓣回廊圣林聚落',
  linear_pass_bastion: '关隘狭长瓮城军塞',
  organic_y_crossroads_market: '三岔古道自然生长集镇',
  unplanned_organic_hamlet: '无规划自由边村'
});

export function resolveSettlementUrbanPlanningMeta(node = {}) {
  const scKey = String(node._scale?.scaleKey || node.settlementType || node.category || '').toLowerCase();
  const morphId = String(node.morphologyId || node.layout?.morphologyId || '').toLowerCase();
  const rawMorphName = translateProsperityTokensZh(
    node.morphologyName || node.morphologyNameZh || node.layout?.morphologyName || MORPHOLOGY_ZH_BY_ID[morphId] || ''
  );
  const rawPlanTier = String(
    node.planningTier || node.grounding?.planningTier || node.layout?.planningTier || ''
  ).toLowerCase();
  const nm = String(node._fullName || node._name || node.name || '');
  const id = String(node._id || node.id || '').toLowerCase();

  if (scKey === 'neutral_enclave') {
    return {
      morphologyLabelZh: translateProsperityTokensZh(node.habitatMorphologyZh || rawMorphName || '中立盟邦特色栖居聚落'),
      roadTierLabelZh: translateProsperityTokensZh(node.outskirtsAuraZh || '盟邦自治外延生态与商驿步道'),
      developmentBadgeZh: '中立自治盟邦'
    };
  }
  if (scKey === 'hostile_domain') {
    return {
      morphologyLabelZh: rawMorphName || '黑曜尖塔与拒马暗域邪堡',
      roadTierLabelZh: translateProsperityTokensZh(node.roadConstructionTierZh || '焦黑熔渣与碎骨战辙暗道'),
      developmentBadgeZh: '敌对割据暗域'
    };
  }
  if (scKey === 'sky_island') {
    return {
      morphologyLabelZh: '云端悬空汉白玉星环圣坛',
      roadTierLabelZh: '镂空浮石飞桥与白玉神道',
      developmentBadgeZh: '上古云端遗构'
    };
  }
  if (scKey === 'coastal_lighthouse') {
    return {
      morphologyLabelZh: '临海断崖花岗岩引航塔台',
      roadTierLabelZh: '海岬碎石栈道与盘山野径',
      developmentBadgeZh: '海事引航前哨'
    };
  }
  if (scKey === 'coaching_inn') {
    return {
      morphologyLabelZh: '官道四合车马院与三楹换马大驿馆',
      roadTierLabelZh: '皇家条石官道卸货坪与拴马石槽廊',
      developmentBadgeZh: '旅途行商大驿'
    };
  }
  if (scKey === 'hydrology_landmark') {
    return {
      morphologyLabelZh: translateProsperityTokensZh(node.morphologyName || '高山跌水飞瀑与入海辫状沙洲海蚀奇观'),
      roadTierLabelZh: '水系沿岸砾石滩涂与栈桥水道',
      developmentBadgeZh: '自然水文地标'
    };
  }
  if (scKey === 'patrol_skirmish') {
    return {
      morphologyLabelZh: translateProsperityTokensZh(node.morphologyName || '跨城皇家骑巡与官道护镖交锋战线'),
      roadTierLabelZh: translateProsperityTokensZh(node.roadConstructionTierZh || '城际石砌官道与边防税卡要冲'),
      developmentBadgeZh: '实时军情态势'
    };
  }
  if (scKey === 'boss_arena') {
    return {
      morphologyLabelZh: '百米环形无遮巨神决战旷野',
      roadTierLabelZh: '远古巨石残柱与原生岩盘',
      developmentBadgeZh: '太古决战禁地'
    };
  }
  if (scKey === 'labyrinth_surface_entrance') {
    return {
      morphologyLabelZh: '八角下沉采光天井与阶梯石拱门遗迹',
      roadTierLabelZh: '古王国条石盘旋暗阶与荧光蕈苔坡道',
      developmentBadgeZh: '地下迷宫生态入口'
    };
  }
  if (scKey === 'isekai_summon_ring') {
    return {
      morphologyLabelZh: '异界微积分双环黑曜六芒召唤古阵',
      roadTierLabelZh: '地脉阻尼符文石槽与古商道支径',
      developmentBadgeZh: '异界相位古迹'
    };
  }
  if (scKey === 'guild_hall') {
    return {
      morphologyLabelZh: '都铎石木哥特双剑星芒公会楼',
      roadTierLabelZh: '精凿平整条石门廊广场',
      developmentBadgeZh: '高规格礼制建筑'
    };
  }

  let morphologyLabelZh = rawMorphName;
  if (!morphologyLabelZh) {
    if (nm.includes('港') || nm.includes('湾') || nm.includes('运河') || id.includes('greyhaven') || id.includes('blackwake')) {
      morphologyLabelZh = '水乡运河双岸海港';
    } else if (scKey === 'royal_capital' || nm.includes('王都')) {
      const pid = String(node.polityId || node._kingdom?.id || '');
      morphologyLabelZh =
        pid.includes('copper')
          ? '矮人阶梯矿坑熔炉盆地城'
          : pid.includes('emerald')
            ? '精灵花瓣回廊圣林聚落'
            : pid.includes('iron')
              ? '同心盘旋山岳堡城'
              : '皇家礼制中轴阶梯王城';
    } else if (nm.includes('山堡') || nm.includes('熔炉') || id.includes('copperanvil')) {
      morphologyLabelZh = '矮人阶梯矿坑熔炉盆地城';
    } else if (nm.includes('圣林') || nm.includes('古橡')) {
      morphologyLabelZh = '精灵花瓣回廊圣林聚落';
    } else if (nm.includes('雄关') || nm.includes('税卡') || nm.includes('哨卡')) {
      morphologyLabelZh = '关隘狭长瓮城军塞';
    } else if (scKey === 'fortress_citadel' || nm.includes('军塞') || nm.includes('棱堡') || nm.includes('山岳塞')) {
      morphologyLabelZh = '同心盘旋山岳堡城';
    } else if (scKey === 'village' || nm.endsWith('庄') || nm.includes('村') || nm.includes('野战营') || id === 'anchor_mill_gorge') {
      morphologyLabelZh = id === 'anchor_mill_gorge' ? '河谷双桥水车顺势驿镇' : '无规划自由边村';
    } else {
      morphologyLabelZh = '三岔古道自然生长集镇';
    }
  }

  if (morphologyLabelZh.includes('水乡运河双岸海港')) morphologyLabelZh = '水乡运河双岸海港';
  if (morphologyLabelZh.includes('同心圆环山岳盘旋') || morphologyLabelZh.includes('同心盘旋山岳堡城')) {
    morphologyLabelZh = '同心盘旋山岳堡城';
  }
  if (morphologyLabelZh.includes('无规划自由')) morphologyLabelZh = '无规划自由边村';

  let roadTierLabelZh = translateProsperityTokensZh(node.roadConstructionTierZh || '');
  let developmentBadgeZh = '高规格营造';
  if (!roadTierLabelZh) {
    if (
      rawPlanTier === 'high_planned' ||
      scKey === 'royal_capital' ||
      morphologyLabelZh.includes('水乡运河') ||
      morphologyLabelZh.includes('礼制中轴') ||
      morphologyLabelZh.includes('瓮城军塞') ||
      id === 'anchor_high_town' ||
      id === 'anchor_faction_keep'
    ) {
      roadTierLabelZh = '精凿平整条石街（全城台地削平与路缘排水槽）';
      developmentBadgeZh = '高规格礼制营造';
    } else if (
      rawPlanTier === 'underdeveloped' ||
      scKey === 'village' ||
      morphologyLabelZh === '无规划自由边村'
    ) {
      roadTierLabelZh = '起伏泥土双车辙（顺应原生坡地无人工削平）';
      developmentBadgeZh = '欠发达原生聚落';
    } else {
      roadTierLabelZh = '夯土砂砾碎石街（局部顺坡整平与商队车辙石铺）';
      developmentBadgeZh = '中等商贸营造';
    }
  } else if (roadTierLabelZh.includes('起伏泥土')) {
    roadTierLabelZh = '起伏泥土双车辙（顺应原生坡地无人工削平）';
    developmentBadgeZh = '欠发达原生聚落';
  } else if (roadTierLabelZh.includes('精凿平整条石街')) {
    roadTierLabelZh = '精凿平整条石街（全城台地削平与路缘排水槽）';
    developmentBadgeZh = '高规格礼制营造';
  } else {
    roadTierLabelZh = '夯土砂砾碎石街（局部顺坡整平与商队车辙石铺）';
    developmentBadgeZh = '中等商贸营造';
  }

  return {
    morphologyLabelZh,
    roadTierLabelZh,
    conciseRoadBadgeZh: roadTierLabelZh.split('（')[0],
    developmentBadgeZh
  };
}

function resolveSettlementScaleMeta(node = {}) {
  const rawType = String(node.settlementType || node.category || '').toLowerCase();
  const metaCat = String(node._meta?.category || '').toLowerCase();
  const nm = String(node._fullName || node._name || '');
  const id = String(node._id || '');

  if (rawType === 'neutral_enclave' || metaCat === 'neutral_enclave') {
    return {
      scaleKey: 'neutral_enclave',
      badgeZh: translateProsperityTokensZh(node.factionNameZh ? `中立盟邦｜${node.factionNameZh}` : '六大中立盟邦栖居地'),
      shortTagZh: '中立盟邦',
      urbanSpanZh: translateProsperityTokensZh(node.crestLabelZh ? `${node.crestLabelZh}｜停战互市与双峰驮驼雇买` : '中立自治飞地｜特色器物与役畜互市'),
      accentHex: node.accentColorHex || '#c48b3f',
      badgeBg: node.fillColorHex || '#3a2b1a',
      badgeTextHex: '#f5e4bc',
      pinRadius: 11.8,
      priority: 4
    };
  }
  if (rawType === 'hostile_domain' || metaCat === 'hostile_domain') {
    return {
      scaleKey: 'hostile_domain',
      badgeZh: '敌对黑暗势力割据要塞',
      shortTagZh: '敌对暗域',
      urbanSpanZh: translateProsperityTokensZh(node.threatTierZh || '高危阴霾腐化领地｜敌对重兵盘踞'),
      accentHex: '#b85442',
      badgeBg: '#241416',
      badgeTextHex: '#f2d0c4',
      pinRadius: 12.6,
      priority: 4
    };
  }
  if (rawType === 'coastal_lighthouse' || metaCat === 'coastal_lighthouse') {
    return {
      scaleKey: 'coastal_lighthouse',
      badgeZh: '外洋海岬引航灯塔',
      shortTagZh: '海岸灯塔',
      urbanSpanZh: '临海断崖长明航标｜守护海湾商路',
      accentHex: '#739bb5',
      badgeBg: '#1c3244',
      badgeTextHex: '#f5e4b3',
      pinRadius: 10.2,
      priority: 3
    };
  }
  if (rawType === 'coaching_inn' || metaCat === 'coaching_inn') {
    return {
      scaleKey: 'coaching_inn',
      badgeZh: '官道枢纽车马大驿馆',
      shortTagZh: '旅途大驿馆',
      urbanSpanZh: '三楹换马厩廊与热汤客栈｜双峰驼队休整站',
      accentHex: '#d49b4b',
      badgeBg: '#3d2514',
      badgeTextHex: '#fae8c3',
      pinRadius: 10.0,
      priority: 3
    };
  }
  if (rawType === 'hydrology_landmark' || metaCat === 'hydrology_landmark') {
    return {
      scaleKey: 'hydrology_landmark',
      badgeZh: '山海自然水文微地貌奇观',
      shortTagZh: '水文奇观',
      urbanSpanZh: '高山跌水瀑布｜辫状沙洲三角洲｜海蚀礁湾',
      accentHex: '#5ca4c7',
      badgeBg: '#173647',
      badgeTextHex: '#e3f4fc',
      pinRadius: 10.2,
      priority: 3
    };
  }
  if (rawType === 'patrol_skirmish' || metaCat === 'patrol_skirmish') {
    return {
      scaleKey: 'patrol_skirmish',
      badgeZh: '城际皇家巡逻与遭遇交锋态势',
      shortTagZh: '巡逻交锋',
      urbanSpanZh: '皇家骑巡护镖编队｜官道遭遇阻击战线',
      accentHex: '#d67449',
      badgeBg: '#3b1915',
      badgeTextHex: '#fbe6c2',
      pinRadius: 10.4,
      priority: 3
    };
  }
  if (rawType === 'labyrinth_surface_entrance' || metaCat === 'labyrinth_surface_entrance') {
    return {
      scaleKey: 'labyrinth_surface_entrance',
      badgeZh: translateProsperityTokensZh(node.stratumLabelZh ? `地表迷宫入口｜${node.stratumLabelZh.split('·')[0]}` : '地表下沉迷宫生态入口'),
      shortTagZh: '迷宫入口',
      urbanSpanZh: translateProsperityTokensZh(node.stratumLabelZh ? `直通${node.stratumLabelZh}` : '采光天井下沉阶梯｜直通地下生态层'),
      accentHex: '#2dd4bf',
      badgeBg: '#0f2930',
      badgeTextHex: '#ccfbf1',
      pinRadius: 10.6,
      priority: 4
    };
  }
  if (rawType === 'isekai_summon_ring' || metaCat === 'isekai_summon_ring') {
    return {
      scaleKey: 'isekai_summon_ring',
      badgeZh: '异界六芒召唤与微积分阻尼古环',
      shortTagZh: '异界古环',
      urbanSpanZh: translateProsperityTokensZh(node.stratumLabelZh || '地脉相位共鸣锚点｜连通深层召唤尖塔'),
      accentHex: '#60a5fa',
      badgeBg: '#171b3a',
      badgeTextHex: '#e0e7ff',
      pinRadius: 10.2,
      priority: 3
    };
  }
  if (rawType === 'mineral_belt' || metaCat === 'mineral_belt') {
    return {
      scaleKey: 'mineral_belt',
      badgeZh: '地质富集矿脉带',
      shortTagZh: '富集矿带',
      urbanSpanZh: '露天岩脉与竖井矿点',
      accentHex: '#f59e0b',
      badgeBg: '#2e1f12',
      badgeTextHex: '#fde68a',
      pinRadius: 9.2,
      priority: 4
    };
  }
  if (rawType === 'pet_emporium' || metaCat === 'pet_emporium') {
    return {
      scaleKey: 'pet_emporium',
      badgeZh: '萌宠伴兽与口粮坊',
      shortTagZh: '萌宠兽舍',
      urbanSpanZh: '伴宠领养与口粮玩具',
      accentHex: '#34d399',
      badgeBg: '#163329',
      badgeTextHex: '#d1fae5',
      pinRadius: 9.0,
      priority: 4
    };
  }
  if (rawType === 'coaching_relay_post' || metaCat === 'coaching_relay_post' || rawType === 'coaching_inn' || metaCat === 'coaching_inn') {
    return {
      scaleKey: 'coaching_inn',
      badgeZh: '官道四轮车马大驿',
      shortTagZh: '官道大驿',
      urbanSpanZh: '王都集镇驿马班车换乘站',
      accentHex: '#deb062',
      badgeBg: '#3d2414',
      badgeTextHex: '#fbead0',
      pinRadius: 9.8,
      priority: 4
    };
  }
  if (rawType === 'coastal_harbor_port' || metaCat === 'coastal_harbor_port') {
    return {
      scaleKey: 'coastal_harbor_port',
      badgeZh: '沿海商港码头',
      shortTagZh: '沿海商港',
      urbanSpanZh: '深水泊位与港务栈桥',
      accentHex: '#f59e0b',
      badgeBg: '#0f2942',
      badgeTextHex: '#fef08a',
      pinRadius: 10.6,
      priority: 4
    };
  }
  if (rawType === 'offshore_pelagic_island' || metaCat === 'offshore_pelagic_island') {
    return {
      scaleKey: 'offshore_pelagic_island',
      badgeZh: '远洋海岛潜礁',
      shortTagZh: '远洋海岛',
      urbanSpanZh: '外海航道地标与锚泊湾',
      accentHex: '#38bdf8',
      badgeBg: '#0c3547',
      badgeTextHex: '#e0f2fe',
      pinRadius: 10.4,
      priority: 4
    };
  }
  if (rawType === 'leased_premises' || metaCat === 'leased_premises') {
    return {
      scaleKey: 'leased_premises',
      badgeZh: node.isLeasedByPlayer ? '我的租屋商铺' : '招租屋舍店铺',
      shortTagZh: node.isLeasedByPlayer ? '我的租产' : '有空铺招租',
      urbanSpanZh: '可签约装潢与驻宠看家',
      accentHex: '#f59e0b',
      badgeBg: '#3b2312',
      badgeTextHex: '#fde68a',
      pinRadius: 9.8,
      priority: 4
    };
  }
  if (rawType === 'subterranean_faction_enclave' || metaCat === 'subterranean_faction_enclave') {
    return {
      scaleKey: 'subterranean_faction_enclave',
      badgeZh: '地下势力飞地',
      shortTagZh: '地下飞地',
      urbanSpanZh: `地下稀疏聚落`,
      accentHex: '#a855f7',
      badgeBg: '#1b1429',
      badgeTextHex: '#f3e8ff',
      pinRadius: 10.2,
      priority: 4
    };
  }
  if (rawType === 'guild_hall' || metaCat === 'guild_hall') {
    return {
      scaleKey: 'guild_hall',
      badgeZh: node.isHeadquarters ? '灰星冒险者公会总堂' : '灰星冒险者公会分堂',
      shortTagZh: '冒险者公会',
      urbanSpanZh: '实体都铎哥特公会大楼｜悬赏与晋升中枢',
      accentHex: '#82a3bf',
      badgeBg: '#26384a',
      badgeTextHex: '#f5e4b3',
      pinRadius: 12.2,
      priority: 5
    };
  }
  if (rawType === 'boss_arena' || metaCat === 'boss_arena') {
    const dm = Math.round(Number(node.diameterM || 116));
    return {
      scaleKey: 'boss_arena',
      badgeZh: '巨神级首领决战古战场',
      shortTagZh: '巨神古战场',
      urbanSpanZh: `开阔巨神古战场｜直径 ${dm}m`,
      accentHex: '#f87171',
      badgeBg: '#450a0a',
      badgeTextHex: '#fde68a',
      pinRadius: 12.8,
      priority: 4
    };
  }
  if (rawType === 'sky_island' || metaCat === 'sky_island') {
    const dy = Number(node.deckY ?? node.worldY ?? 42.0);
    const sp = Math.round(Number(node.spanMeters || 38));
    return {
      scaleKey: 'sky_island',
      badgeZh: node.isMainPantheon ? '云端万神殿浮空主岛' : '云端高空浮空秘境岛',
      shortTagZh: '云端浮空岛',
      urbanSpanZh: `云海高程 +${dy.toFixed(1)}m｜岛体跨度 ${sp}m`,
      accentHex: '#38bdf8',
      badgeBg: '#0c2d48',
      badgeTextHex: '#e0f2fe',
      pinRadius: node.isMainPantheon ? 14.2 : 10.8,
      priority: node.isMainPantheon ? 5 : 3
    };
  }

  if (rawType === 'royal_capital' || rawType === 'grand_city' || metaCat === 'royal_capital' || id.startsWith('capital_') || nm.includes('王都')) {
    const r = Number(node.footprintRadius || node.radius || 52);
    const spanM = Math.max(96, Math.round(r * 2));
    return {
      scaleKey: 'royal_capital',
      badgeZh: '宏伟王都巨城',
      shortTagZh: '王都巨城',
      urbanSpanZh: `三环六十栋王城｜方圆 ${spanM}m`,
      accentHex: '#eab308',
      badgeBg: '#3b1d0a',
      badgeTextHex: '#fef08a',
      pinRadius: 15.6,
      priority: 5
    };
  }

  if (
    rawType === 'village' ||
    rawType === 'hamlet' ||
    metaCat === 'village' ||
    id.includes('hamlet') ||
    nm.endsWith('庄') ||
    nm.includes('农庄') ||
    nm.includes('村')
  ) {
    const r = Number(node.footprintRadius || node.radius || 22);
    const spanM = Math.max(36, Math.round(r * 2));
    return {
      scaleKey: 'village',
      badgeZh: '边陲田园村落',
      shortTagZh: '田园村落',
      urbanSpanZh: `茅屋风车良田｜方圆 ${spanM}m`,
      accentHex: '#ca8a04',
      badgeBg: '#382613',
      badgeTextHex: '#fde68a',
      pinRadius: 9.4,
      priority: 2
    };
  }

  if (
    rawType === 'market_town' ||
    rawType === 'walled_town' ||
    rawType === 'forge_post' ||
    rawType === 'town' ||
    metaCat === 'market_town' ||
    metaCat === 'walled_town' ||
    metaCat === 'forge_post' ||
    nm.includes('集镇') ||
    nm.includes('边城') ||
    nm.includes('渡口') ||
    nm.includes('河湾镇') ||
    nm.includes('商队驿') ||
    nm.includes('峡谷驿')
  ) {
    const r = Number(node.footprintRadius || node.radius || 36);
    const spanM = Math.max(64, Math.round(r * 2));
    return {
      scaleKey: 'market_town',
      badgeZh: '繁华商业集镇',
      shortTagZh: '商业集镇',
      urbanSpanZh: `双塔瓮城街市｜方圆 ${spanM}m`,
      accentHex: '#d97706',
      badgeBg: '#42230e',
      badgeTextHex: '#fed7aa',
      pinRadius: 11.4,
      priority: 3
    };
  }

  if (
    rawType === 'border_citadel' ||
    rawType === 'military_barracks' ||
    rawType === 'outpost_camp' ||
    metaCat === 'watch_keep' ||
    metaCat === 'forge_hold' ||
    nm.includes('雄关') ||
    nm.includes('军塞') ||
    nm.includes('军营') ||
    nm.includes('野战营') ||
    nm.includes('山堡') ||
    nm.includes('棱堡') ||
    nm.includes('税卡') ||
    nm.includes('哨')
  ) {
    const isGrandPass = rawType === 'border_citadel' || nm.includes('雄关');
    const r = Number(node.footprintRadius || node.radius || (isGrandPass ? 50 : 34));
    const spanM = Math.max(48, Math.round(r * 2));
    return {
      scaleKey: 'fortress_citadel',
      badgeZh: isGrandPass ? '边塞重防雄关' : '军团卫戍要塞',
      shortTagZh: '雄关要塞',
      urbanSpanZh: `${isGrandPass ? '重垣星形关城' : '棱堡军团驻防'}｜方圆 ${spanM}m`,
      accentHex: '#94a3b8',
      badgeBg: '#272422',
      badgeTextHex: '#e2e8f0',
      pinRadius: 11.8,
      priority: 3
    };
  }

  const isAbyss = metaCat === 'abyss_sanctum';
  const r = Number(node.footprintRadius || node.radius || (isAbyss ? 44 : 34));
  const spanM = Math.max(52, Math.round(r * 2));
  return {
    scaleKey: 'sanctum_dungeon',
    badgeZh: isAbyss ? '终局深渊圣堂' : metaCat === 'sacred_grove' ? '古迹秘境圣所' : '幽暗险境秘窟',
    shortTagZh: '古迹秘境',
    urbanSpanZh: `${isAbyss ? '倒悬黑曜圣堂' : '古迹禁地遗构'}｜方圆 ${spanM}m`,
    accentHex: isAbyss ? '#f87171' : '#5eead4',
    badgeBg: isAbyss ? '#451215' : '#1b312c',
    badgeTextHex: isAbyss ? '#fecaca' : '#ccfbf1',
    pinRadius: 10.8,
    priority: 2
  };
}

export function renderScaleTierMiniIconSvg(scaleKey = 'market_town', size = 15) {
  const PALETTE_BY_SCALE = {
    royal_capital: ['#2b170b', '#fbbf24', 'arm_tower_kite_shield'],
    market_town: ['#472812', '#f59e0b', 'furn_oak_shop_counter'],
    village: ['#5c3d20', '#eab308', 'tool_camping_tent'],
    coastal_harbor_port: ['#0f2942', '#f59e0b', 'ship_iron_anchor'],
    offshore_pelagic_island: ['#0c3547', '#38bdf8', 'ship_lateen_sloop'],
    coastal_lighthouse: ['#102a43', '#7dd3fc', 'ship_harbor_lighthouse'],
    coaching_inn: ['#3d2414', '#deb062', 'furn_caravan_covered_wagon'],
    coaching_relay_post: ['#3d2414', '#deb062', 'furn_caravan_covered_wagon'],
    mineral_belt: ['#2e1f12', '#f59e0b', 'tool_iron_pickaxe'],
    leased_premises: ['#3b2312', '#f59e0b', 'furn_for_rent_wooden_sign'],
    pet_emporium: ['#163329', '#34d399', 'pet_hound_dog'],
    subterranean_faction_enclave: ['#1b1429', '#a855f7', 'hud_labyrinth_stone_gate'],
    labyrinth_surface_entrance: ['#0d252c', '#2dd4bf', 'hud_labyrinth_stone_gate'],
    isekai_summon_ring: ['#151936', '#60a5fa', 'tool_brass_compass'],
    neutral_enclave: ['#3d2b18', '#d4a659', 'tool_merchant_balance_scales'],
    hostile_domain: ['#211417', '#b85442', 'furn_ironbound_treasure_chest'],
    guild_hall: ['#26384a', '#d9b466', 'item_guild_plaque_s'],
    boss_arena: ['#3b0a0a', '#f87171', 'arm_tower_kite_shield'],
    sky_island: ['#0c2d48', '#38bdf8', 'tool_brass_compass'],
    hydrology_landmark: ['#163547', '#6ec1e4', 'ship_wooden_helm_wheel'],
    patrol_skirmish: ['#3d1714', '#e6a953', 'arm_tower_kite_shield']
  };
  const [fillHex, strokeHex, iconId] = PALETTE_BY_SCALE[scaleKey] || ['#2b2522', '#cbd5e1', 'tool_brass_compass'];
  const pngUrl = getAtlasPolychromeVoxelPngUrl(iconId, 32);
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">
    <circle cx="12" cy="12" r="10.4" fill="${fillHex}" stroke="${strokeHex}" stroke-width="1.5"/>
    <image class="atlas-voxel-mini-png" href="${pngUrl}" x="2.8" y="2.8" width="18.4" height="18.4" preserveAspectRatio="xMidYMid meet"/>
  </svg>`;
}

export const renderAtlasLandmarkMiniBadgeSvg = renderScaleTierMiniIconSvg;

function projectWorldPolylineSvg(worldPts = [], closed = false) {
  if (!Array.isArray(worldPts) || worldPts.length === 0) return '';
  const projected = worldPts.map(([wx, wz]) => projectWorldToAtlas({ worldX: wx, worldZ: wz }));
  if (projected.length === 1) return `M ${projected[0].x} ${projected[0].y}`;
  const cmds = [`M ${projected[0].x} ${projected[0].y}`];
  for (let i = 1; i < projected.length - 1; i++) {
    const curr = projected[i];
    const next = projected[i + 1];
    const mx = ((curr.x + next.x) * 0.5).toFixed(1);
    const my = ((curr.y + next.y) * 0.5).toFixed(1);
    cmds.push(`Q ${curr.x} ${curr.y} ${mx} ${my}`);
  }
  const last = projected[projected.length - 1];
  cmds.push(`L ${last.x} ${last.y}`);
  if (closed) cmds.push('Z');
  return cmds.join(' ');
}

function buildMountainRangeSvg(macroWorld = null) {
  const ridgeChainsWorld = [
    {
      id: 'frostspine_polar_snow_cordillera',
      snow: true,
      glacier: true,
      abyssCenter: 0.55,
      reliefWidth: 23,
      worldPoints: [
        [-1120, -1080], [-860, -1160], [-610, -1090], [-360, -1180],
        [-110, -1120], [145, -1165], [395, -1110], [645, -1060]
      ]
    },
    {
      id: 'frostspine_inner_alpine_ridge',
      snow: true,
      glacier: false,
      abyssCenter: 0.48,
      reliefWidth: 18,
      worldPoints: [
        [-740, -790], [-480, -840], [-210, -780], [45, -830], [295, -770], [520, -810]
      ]
    },
    {
      id: 'copperanvil_western_granite_massif',
      snow: true,
      glacier: false,
      abyssCenter: -1,
      reliefWidth: 19,
      worldPoints: [
        [-1240, -680], [-1150, -420], [-1210, -150], [-1120, 140], [-1180, 380]
      ]
    },
    {
      id: 'emerald_eastern_foothill_spurs',
      snow: false,
      glacier: false,
      abyssCenter: -1,
      reliefWidth: 13.5,
      worldPoints: [
        [720, -480], [880, -340], [1160, -290], [1220, -40]
      ]
    }
  ];

  const renderChain = (chain) => {
    const pts = chain.worldPoints.map(([wx, wz]) => {
      const p = projectWorldToAtlas({ worldX: wx, worldZ: wz });
      return [p.x, p.y];
    });
    if (pts.length < 2) return '';

    const dense = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];
      const steps = 9;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const t2 = t * t;
        const t3 = t2 * t;
        const x =
          0.5 *
          ((2 * p1[0]) +
            (-p0[0] + p2[0]) * t +
            (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 +
            (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        const y =
          0.5 *
          ((2 * p1[1]) +
            (-p0[1] + p2[1]) * t +
            (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 +
            (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        dense.push([x, y]);
      }
    }
    dense.push(pts[pts.length - 1]);

    const hachureLines = [];
    const snowHighlights = [];
    const glacierTongues = [];
    const southWashPts = [];
    const northHighlightPts = [];

    for (let i = 0; i < dense.length; i++) {
      const prev = dense[Math.max(0, i - 1)];
      const curr = dense[i];
      const next = dense[Math.min(dense.length - 1, i + 1)];
      const tx = next[0] - prev[0];
      const ty = next[1] - prev[1];
      const len = Math.max(1e-3, Math.hypot(tx, ty));
      let nx = -ty / len;
      let ny = tx / len;
      if (ny < 0) {
        nx = -nx;
        ny = -ny;
      }

      const u = i / Math.max(1, dense.length - 1);
      const env = Math.sin(Math.PI * clampNum(u, 0.04, 0.96));
      const crestUndulation = 0.74 + 0.32 * Math.sin(i * 0.65) + 0.16 * Math.cos(i * 1.15);
      const w = chain.reliefWidth * (0.46 + 0.64 * env) * crestUndulation;

      southWashPts.push(`${(curr[0] + nx * w * 0.92).toFixed(1)},${(curr[1] + ny * w * 0.92 + 2.8).toFixed(1)}`);
      northHighlightPts.push(`${(curr[0] - nx * w * 0.62).toFixed(1)},${(curr[1] - ny * w * 0.62 - 1.6).toFixed(1)}`);

      if (i % 2 === 1) {
        const isAbyss = chain.abyssCenter > 0 && Math.abs(u - chain.abyssCenter) < 0.14;
        const shadeCol = isAbyss ? '#4f2020' : '#4a3520';
        const sLen = w * (0.76 + 0.22 * ((i * 7) % 3));
        const sx2 = curr[0] + nx * sLen + (tx / len) * 2.2;
        const sy2 = curr[1] + ny * sLen + 2.5;
        const mx = (curr[0] + sx2) * 0.5 + (tx / len) * 1.0;
        const my = (curr[1] + sy2) * 0.5 + 0.7;
        hachureLines.push(
          `<path d="M ${curr[0].toFixed(1)} ${curr[1].toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${sx2.toFixed(1)} ${sy2.toFixed(1)}" fill="none" stroke="${shadeCol}" stroke-width="${(0.72 + env * 0.42).toFixed(2)}" stroke-opacity="0.56" stroke-linecap="round"/>`
        );

        const nLen = w * (0.42 + 0.15 * ((i * 5) % 3));
        const nx2 = curr[0] - nx * nLen - (tx / len) * 1.3;
        const ny2 = curr[1] - ny * nLen - 1.4;
        hachureLines.push(
          `<line x1="${curr[0].toFixed(1)}" y1="${curr[1].toFixed(1)}" x2="${nx2.toFixed(1)}" y2="${ny2.toFixed(1)}" stroke="#6e5233" stroke-width="0.62" stroke-opacity="0.36" stroke-linecap="round"/>`
        );
      }

      if (chain.snow && env > 0.30 && i % 5 === 2) {
        const capW = w * 0.42;
        snowHighlights.push(
          `<path d="M ${(curr[0] - (tx / len) * 6.0).toFixed(1)} ${(curr[1] - (ty / len) * 6.0).toFixed(1)} Q ${(curr[0] - nx * capW).toFixed(1)} ${(curr[1] - ny * capW - 2.4).toFixed(1)} ${(curr[0] + (tx / len) * 6.0).toFixed(1)} ${(curr[1] + (ty / len) * 6.0).toFixed(1)}" fill="rgba(250, 253, 255, 0.84)" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/>`
        );
      }
      if (chain.glacier && env > 0.42 && i % 13 === 6) {
        const gx2 = curr[0] + nx * (w * 1.18);
        const gy2 = curr[1] + ny * (w * 1.18) + 4.5;
        glacierTongues.push(
          `<path d="M ${(curr[0] - 2.6).toFixed(1)} ${(curr[1] + 0.8).toFixed(1)} Q ${(curr[0] + nx * w * 0.6).toFixed(1)} ${(curr[1] + ny * w * 0.6 + 2.2).toFixed(1)} ${gx2.toFixed(1)} ${gy2.toFixed(1)}" fill="none" stroke="#bae6fd" stroke-width="2.1" stroke-opacity="0.62" stroke-linecap="round"/>`
        );
      }
    }

    const spineForward = dense.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`);
    const southPoly = [...spineForward, ...southWashPts.reverse()].join(' ');
    const northPoly = [...spineForward, ...northHighlightPts.reverse()].join(' ');
    const spinePath = dense
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`)
      .join(' ');

    return `
      <g class="atlas-hachure-ridge" data-ridge-id="${chain.id}">
        <path d="${svgClosedPathFromPoints(`${southPoly}`)}" fill="${chain.snow ? 'rgba(84, 96, 114, 0.20)' : 'rgba(96, 68, 39, 0.20)'}"/>
        <path d="${svgClosedPathFromPoints(`${northPoly}`)}" fill="${chain.snow ? 'rgba(245, 250, 255, 0.62)' : 'rgba(238, 222, 190, 0.34)'}"/>
        ${glacierTongues.join('')}
        ${hachureLines.join('')}
        ${snowHighlights.join('')}
        <path d="${spinePath}" fill="none" stroke="#3b2918" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.85" />
        ${
          chain.snow
            ? `<path d="${spinePath}" fill="none" stroke="#ffffff" stroke-width="0.85" stroke-dasharray="7 4" stroke-linecap="round" stroke-opacity="0.86" transform="translate(-0.7,-1.0)" />`
            : ''
        }
      </g>
    `;
  };

  const plateauEscarpmentsWorld = [
    [[-980, -560], [-820, -590], [-630, -520], [-540, -350], [-560, -120], [-650, 85], [-860, 130]],
    [[-890, -450], [-740, -470], [-645, -340], [-660, -165]]
  ];
  const plateauCliffSvg = plateauEscarpmentsWorld
    .map((chainW, idx) => {
      const pts = chainW.map(([wx, wz]) => projectWorldToAtlas({ worldX: wx, worldZ: wz }));
      const pathD = projectWorldPolylineSvg(chainW, false);
      const ticks = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const segLen = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
        const nx = -(b.y - a.y) / segLen;
        const ny = (b.x - a.x) / segLen;
        const steps = Math.max(3, Math.floor(segLen / 7.5));
        for (let s = 1; s < steps; s++) {
          const t = s / steps;
          const px = a.x + (b.x - a.x) * t;
          const py = a.y + (b.y - a.y) * t;
          const tickLen = (s % 2 === 0 ? 4.4 : 2.8) * (idx === 0 ? 1.0 : 0.8);
          ticks.push(
            `<line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${(px + nx * tickLen).toFixed(1)}" y2="${(py + ny * tickLen).toFixed(1)}" stroke="#5c3d22" stroke-width="0.85" stroke-opacity="0.65"/>`
          );
        }
      }
      return `
        <g class="atlas-faulted-plateau-escarpment">
          <path d="${pathD}" fill="none" stroke="rgba(164, 114, 68, 0.24)" stroke-width="${idx === 0 ? '5.5' : '3.8'}" stroke-linecap="round"/>
          <path d="${pathD}" fill="none" stroke="#5a3b1f" stroke-width="${idx === 0 ? '1.35' : '1.0'}" stroke-dasharray="${idx === 0 ? 'none' : '5 2.5'}"/>
          ${ticks.join('')}
        </g>
      `;
    })
    .join('');

  const vol = macroWorld?._volcano || { cx: 986, cz: -789, calderaRadiusM: 68, coneRadiusM: 215 };
  const vPt = projectWorldToAtlas({ worldX: vol.cx, worldZ: vol.cz });
  const coneR = projectWorldRadiusToAtlasPx(vol.cx, vol.cz, Number(vol.coneRadiusM || 215));
  const calR = projectWorldRadiusToAtlasPx(vol.cx, vol.cz, Number(vol.calderaRadiusM || 68));
  const volcanoRays = [];
  for (let k = 0; k < 18; k++) {
    const a = (k * Math.PI * 2) / 18;
    const r0 = Math.max(6.5, calR.rAvg * 1.05);
    const r1 = Math.max(18.0, coneR.rAvg * (0.85 + (k % 3) * 0.1));
    volcanoRays.push(
      `<line x1="${(vPt.x + Math.cos(a) * r0).toFixed(1)}" y1="${(vPt.y + Math.sin(a) * r0 * 0.86).toFixed(1)}" x2="${(vPt.x + Math.cos(a) * r1).toFixed(1)}" y2="${(vPt.y + Math.sin(a) * r1 * 0.86).toFixed(1)}" stroke="#3b1d16" stroke-width="${k % 2 === 0 ? '1.1' : '0.75'}" stroke-opacity="0.62" stroke-linecap="round"/>`
    );
  }
  const lavaStreamA = projectWorldPolylineSvg([
    [vol.cx - 18, vol.cz + 26],
    [vol.cx - 85, vol.cz + 95],
    [vol.cx - 165, vol.cz + 155],
    [vol.cx - 245, vol.cz + 185]
  ]);
  const lavaStreamB = projectWorldPolylineSvg([
    [vol.cx + 12, vol.cz + 32],
    [vol.cx + 38, vol.cz + 125],
    [vol.cx + 72, vol.cz + 220]
  ]);
  const volcanoEmblemSvg = `
    <g class="atlas-active-volcano-emblem" data-landform="active_volcano">
      <path d="${svgEllipseArcPath(vPt.x, vPt.y, Math.max(22, coneR.rx).toFixed(1), Math.max(18, coneR.ry * 0.88).toFixed(1))}" fill="rgba(58, 28, 22, 0.24)" stroke="rgba(92, 34, 24, 0.38)" stroke-width="0.9" stroke-dasharray="4 3"/>
      ${volcanoRays.join('')}
      <path d="${lavaStreamA}" fill="none" stroke="#7f1d1d" stroke-width="2.9" stroke-linecap="round" stroke-opacity="0.78"/>
      <path d="${lavaStreamA}" fill="none" stroke="#ff5722" stroke-width="1.35" stroke-dasharray="4 2" stroke-linecap="round"/>
      <path d="${lavaStreamB}" fill="none" stroke="#7f1d1d" stroke-width="2.4" stroke-linecap="round" stroke-opacity="0.72"/>
      <path d="${lavaStreamB}" fill="none" stroke="#fb923c" stroke-width="1.1" stroke-dasharray="3.5 2" stroke-linecap="round"/>
      <path d="${svgEllipseArcPath(vPt.x, vPt.y, Math.max(7.2, calR.rx).toFixed(1), Math.max(5.8, calR.ry * 0.85).toFixed(1))}" fill="#2b0f0c" stroke="#991b1b" stroke-width="1.45"/>
      <path d="${svgEllipseArcPath(vPt.x, vPt.y, Math.max(4.4, calR.rx * 0.62).toFixed(1), Math.max(3.4, calR.ry * 0.52).toFixed(1))}" fill="#b84a32" stroke="#e8c87d" stroke-width="0.75"/>
      <path d="M ${vPt.x.toFixed(1)} ${(vPt.y - 5.5).toFixed(1)} C ${(vPt.x - 8).toFixed(1)} ${(vPt.y - 16).toFixed(1)}, ${(vPt.x + 10).toFixed(1)} ${(vPt.y - 23).toFixed(1)}, ${(vPt.x + 4).toFixed(1)} ${(vPt.y - 33).toFixed(1)}" fill="none" stroke="rgba(52, 38, 34, 0.55)" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M ${(vPt.x + 4).toFixed(1)} ${(vPt.y - 6.5).toFixed(1)} C ${(vPt.x + 13).toFixed(1)} ${(vPt.y - 15).toFixed(1)}, ${(vPt.x + 18).toFixed(1)} ${(vPt.y - 22).toFixed(1)}, ${(vPt.x + 25).toFixed(1)} ${(vPt.y - 29).toFixed(1)}" fill="none" stroke="rgba(78, 42, 34, 0.44)" stroke-width="1.8" stroke-dasharray="3 2.2" stroke-linecap="round"/>
    </g>
  `;

  return `<g class="atlas-mountains-layer" aria-hidden="true">${plateauCliffSvg}${ridgeChainsWorld.map(renderChain).join('')}${volcanoEmblemSvg}</g>`;
}

function buildForestsAndMarshesSvg() {
  const pineWorld = [
    [-280, -820], [-230, -850], [-190, -790], [180, -820], [240, -850], [310, -790],
    [-920, -640], [-860, -610], [640, -620], [700, -580]
  ];
  const oakAndBirchWorld = [
    [680, -220], [740, -180], [830, -250], [910, -80], [760, 45], [860, 140], [950, 85],
    [-260, 35], [-215, 75], [260, 240], [325, 210]
  ];
  const autumnMapleWorld = [
    [430, -320], [490, -280], [545, -340], [-420, 145], [-365, 195]
  ];
  const reedWorld = [
    [-730, 320], [-650, 410], [-595, 355], [-190, 680], [185, 690], [510, 685]
  ];

  const pines = pineWorld.map(([wx, wz]) => {
    const { x, y } = projectWorldToAtlas({ worldX: wx, worldZ: wz });
    return `
      <g transform="translate(${x},${y})" opacity="0.72">
        <path d="M 0 -9.5 L -4.4 -2.6 L 4.4 -2.6 Z" fill="#3a5f43" stroke="#233726" stroke-width="0.6"/>
        <path d="M 0 -6.0 L -5.5 1.8 L 5.5 1.8 Z" fill="#2f4f38" stroke="#233726" stroke-width="0.6"/>
        <line x1="0" y1="1.8" x2="0" y2="4.6" stroke="#3b2b1b" stroke-width="0.9"/>
      </g>
    `;
  }).join('');

  const oaks = oakAndBirchWorld.map(([wx, wz], idx) => {
    const { x, y } = projectWorldToAtlas({ worldX: wx, worldZ: wz });
    const isBirch = idx % 3 === 1;
    return `
      <g transform="translate(${x},${y})" opacity="0.72">
        <circle cx="-2.6" cy="-1.6" r="3.9" fill="${isBirch ? '#8fa848' : '#567846'}" />
        <circle cx="2.8" cy="-1.5" r="3.7" fill="${isBirch ? '#789438' : '#466638'}" />
        <circle cx="0" cy="-4.4" r="4.2" fill="${isBirch ? '#a7be56' : '#678a52'}" />
        <line x1="0" y1="1.2" x2="0" y2="4.6" stroke="${isBirch ? '#ebe6da' : '#3b2b1b'}" stroke-width="1.05"/>
      </g>
    `;
  }).join('');

  const maples = autumnMapleWorld.map(([wx, wz], idx) => {
    const { x, y } = projectWorldToAtlas({ worldX: wx, worldZ: wz });
    const c1 = idx % 2 === 0 ? '#b84a27' : '#c97a24';
    const c2 = idx % 2 === 0 ? '#d97724' : '#a63a1e';
    return `
      <g transform="translate(${x},${y})" opacity="0.72">
        <circle cx="-2.4" cy="-1.8" r="3.8" fill="${c1}" />
        <circle cx="2.5" cy="-1.6" r="3.6" fill="${c2}" />
        <circle cx="0" cy="-4.3" r="4.0" fill="#d98a2b" />
        <line x1="0" y1="1.2" x2="0" y2="4.6" stroke="#3b2516" stroke-width="0.95"/>
      </g>
    `;
  }).join('');

  const reeds = reedWorld.map(([wx, wz]) => {
    const { x, y } = projectWorldToAtlas({ worldX: wx, worldZ: wz });
    return `
      <g transform="translate(${x},${y})" stroke="#465738" stroke-width="0.8" fill="none" opacity="0.64">
        <path d="M -4.2 2 Q -6.0 -2.4 -7.0 -5.2 M -0.8 2 L -0.8 -6.0 M 2.6 2 Q 4.2 -2.4 5.2 -5.2" />
        <line x1="-7.0" y1="2.6" x2="7.0" y2="2.6" stroke="#4f6670" stroke-width="0.65" />
      </g>
    `;
  }).join('');

  return `<g class="atlas-flora-layer" aria-hidden="true">${pines}${oaks}${maples}${reeds}</g>`;
}

function buildCompassRoseAndRhumbLinesSvg() {
  const cx = 762;
  const cy = 426;
  const hub2X = 112;
  const hub2Y = 424;

  const rhumbLines = [];
  for (let i = 0; i < 16; i++) {
    const ang = (i * Math.PI) / 8;
    const x2 = cx + Math.cos(ang) * 860;
    const y2 = cy + Math.sin(ang) * 860;
    rhumbLines.push(
      `<line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6e5433" stroke-width="${i % 4 === 0 ? '0.7' : '0.42'}" stroke-opacity="${i % 4 === 0 ? '0.20' : '0.11'}" />`
    );
  }
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    const x2 = hub2X + Math.cos(ang) * 760;
    const y2 = hub2Y + Math.sin(ang) * 760;
    rhumbLines.push(
      `<line x1="${hub2X}" y1="${hub2Y}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#6e5433" stroke-width="0.36" stroke-opacity="0.10" />`
    );
  }

  const points = [];
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const isCard = i % 2 === 0;
    const outerR = isCard ? 28 : 19;
    const sideR = isCard ? 6.2 : 4.2;
    const leftAng = ang - Math.PI / 2;
    const rightAng = ang + Math.PI / 2;

    const tipX = cx + Math.cos(ang) * outerR;
    const tipY = cy + Math.sin(ang) * outerR;
    const lx = cx + Math.cos(leftAng) * sideR;
    const ly = cy + Math.sin(leftAng) * sideR;
    const rx = cx + Math.cos(rightAng) * sideR;
    const ry = cy + Math.sin(rightAng) * sideR;

    const lightCol = i === 0 ? '#9e2422' : '#dfc184';
    const darkCol = i === 0 ? '#571211' : '#4a351f';
    points.push(
      `<path d="${svgClosedPathFromPoints(`${cx},${cy} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${lx.toFixed(1)},${ly.toFixed(1)}`)}" fill="${lightCol}" stroke="#2b1d10" stroke-width="0.6"/>`,
      `<path d="${svgClosedPathFromPoints(`${cx},${cy} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${rx.toFixed(1)},${ry.toFixed(1)}`)}" fill="${darkCol}" stroke="#2b1d10" stroke-width="0.6"/>`
    );
  }

  return `
    <g class="atlas-rhumb-layer" aria-hidden="true">${rhumbLines.join('')}</g>
    <g class="atlas-compass-rose" aria-hidden="true">
      <circle cx="${cx}" cy="${cy}" r="32" fill="rgba(238,223,192,0.86)" stroke="#4a351f" stroke-width="1.2" />
      <circle cx="${cx}" cy="${cy}" r="28.5" fill="none" stroke="#785a32" stroke-width="0.75" stroke-dasharray="2 1.6" />
      <circle cx="${cx}" cy="${cy}" r="20" fill="none" stroke="#5c4427" stroke-width="0.8" />
      ${points.join('')}
      <circle cx="${cx}" cy="${cy}" r="4.2" fill="#d7b472" stroke="#2b1d10" stroke-width="1" />
      <circle cx="${cx}" cy="${cy}" r="1.6" fill="#781f1c" />
      <text x="${cx}" y="${cy - 34.5}" text-anchor="middle" fill="#781f1c" font-size="9.5" font-weight="800">北</text>
      <text x="${cx + 38}" y="${cy + 3.2}" text-anchor="middle" fill="#3d2c1a" font-size="8.5" font-weight="700">东</text>
      <text x="${cx}" y="${cy + 42}" text-anchor="middle" fill="#3d2c1a" font-size="8.5" font-weight="700">南</text>
      <text x="${cx - 38}" y="${cy + 3.2}" text-anchor="middle" fill="#3d2c1a" font-size="8.5" font-weight="700">西</text>
    </g>
  `;
}

function buildTopographyAndHydrologySvg(macroWorld = null) {
  const coastWorld = [
    [-1320, 125], [-1185, 238], [-1110, 385], [-1058, 520], [-1105, 650],
    [-920, 745], [-660, 785], [-430, 820], [-210, 770], [35, 815],
    [260, 785], [465, 740], [720, 805], [1030, 795], [1380, 835]
  ];
  const coastPts = coastWorld.map(([wx, wz]) => projectWorldToAtlas({ worldX: wx, worldZ: wz }));
  const coastLineD = projectWorldPolylineSvg(coastWorld, false);
  const oceanPolyD = `${coastLineD} L ${MAP_W - 8} ${MAP_H - 8} L 8 ${MAP_H - 8} L 8 ${coastPts[0].y} Z`;
  const waveRipple1D = projectWorldPolylineSvg(coastWorld.map(([wx, wz]) => [wx, wz + 55]), false);
  const waveRipple2D = projectWorldPolylineSvg(coastWorld.map(([wx, wz]) => [wx, wz + 125]), false);
  const deepWaveCrests = [
    [-820, 1020], [-360, 1060], [110, 1035], [560, 1050], [920, 1070]
  ].map(([wx, wz]) => {
    const p = projectWorldToAtlas({ worldX: wx, worldZ: wz });
    return `<path d="M ${(p.x - 18).toFixed(1)} ${p.y.toFixed(1)} Q ${(p.x - 9).toFixed(1)} ${(p.y - 3.2).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)} T ${(p.x + 18).toFixed(1)} ${p.y.toFixed(1)}" fill="none" stroke="rgba(224, 242, 254, 0.45)" stroke-width="0.95" stroke-linecap="round"/>`;
  }).join('');

  const rawLakes = Array.isArray(macroWorld?.lakes) && macroWorld.lakes.length > 0
    ? macroWorld.lakes
    : [
        { id: 'lake_frostspine_glacial_tarn', name: '霜脊冰斗天池', x: 139, z: -917, radius: 76 },
        { id: 'lake_plateau_skyglass', name: '高原断层明镜湖', x: -703, z: -393, radius: 84 },
        { id: 'lake_sylvan_whitebirch_mirror', name: '白桦森海圣镜湖', x: 775, z: 132, radius: 108 },
        { id: 'lake_alluvial_dawn_mirror', name: '晨辉平原明镜湖', x: 80, z: 338, radius: 86 }
      ];

  const lakesSvg = rawLakes.map((lk) => {
    const lx = Number(lk.x ?? lk.cx ?? 0);
    const lz = Number(lk.z ?? lk.cz ?? 0);
    const lr = Number(lk.radius ?? lk.r ?? 82);
    const pt = projectWorldToAtlas({ worldX: lx, worldZ: lz });
    const rad = projectWorldRadiusToAtlasPx(lx, lz, lr);
    const rx = Math.max(9.5, rad.rx);
    const ry = Math.max(7.2, rad.ry * 0.84);
    return `
      <g class="atlas-inland-mirror-lake" data-lake-id="${esc(lk.id || 'lake')}">
        <path d="${svgEllipseArcPath(pt.x, pt.y, (rx + 2.2).toFixed(1), (ry + 1.8).toFixed(1))}" fill="rgba(232, 214, 174, 0.55)"/>
        <path d="${svgEllipseArcPath(pt.x, pt.y, rx.toFixed(1), ry.toFixed(1))}" fill="url(#atlasMirrorLakeGrad)" stroke="#29526e" stroke-width="1.15"/>
        <path d="${svgEllipseArcPath(pt.x, pt.y, (rx * 0.76).toFixed(1), (ry * 0.72).toFixed(1))}" fill="none" stroke="rgba(228, 245, 255, 0.62)" stroke-width="0.75" stroke-dasharray="5 3"/>
        <line x1="${(pt.x - rx * 0.45).toFixed(1)}" y1="${(pt.y - 1.2).toFixed(1)}" x2="${(pt.x + rx * 0.45).toFixed(1)}" y2="${(pt.y - 1.2).toFixed(1)}" stroke="rgba(255,255,255,0.55)" stroke-width="0.8" stroke-linecap="round" />
      </g>
    `;
  }).join('');

  let riverPathsSvg = '';
  if (Array.isArray(macroWorld?.riverSegments) && macroWorld.riverSegments.length > 0) {
    const byRiver = new Map();
    for (const seg of macroWorld.riverSegments) {
      if (!seg) continue;
      const rid = String(seg.riverId || 'main');
      if (!byRiver.has(rid)) byRiver.set(rid, []);
      byRiver.get(rid).push(seg);
    }
    const rendered = [];
    for (const [rid, segs] of byRiver.entries()) {
      segs.sort((a, b) => Number(a.seqIndex || 0) - Number(b.seqIndex || 0));
      const worldPts = [];
      for (let i = 0; i < segs.length; i += 3) {
        worldPts.push([segs[i].ax, segs[i].az]);
      }
      const lastSeg = segs[segs.length - 1];
      if (lastSeg) worldPts.push([lastSeg.bx, lastSeg.bz]);
      if (worldPts.length < 2) continue;
      const d = projectWorldPolylineSvg(worldPts, false);
      const isMain = rid.includes('main') || segs.length > 70;
      const wOuter = isMain ? 6.8 : 4.4;
      const wCore = isMain ? 4.4 : 2.7;
      rendered.push(`
        <path d="${d}" stroke="rgba(246, 236, 212, 0.55)" stroke-width="${(wOuter + 2.2).toFixed(1)}" />
        <path d="${d}" stroke="#284c66" stroke-width="${wOuter.toFixed(1)}" stroke-opacity="0.62" />
        <path d="${d}" stroke="url(#atlasRiverWaterGrad)" stroke-width="${wCore.toFixed(1)}" />
        ${isMain ? `<path d="${d}" stroke="#e0f2fe" stroke-width="1.15" stroke-dasharray="7 6" stroke-opacity="0.68" />` : ''}
      `);
    }
    riverPathsSvg = rendered.join('');
  } else {
    const mainRiverD = projectWorldPolylineSvg([
      [139, -917], [95, -620], [32, -310], [0, 0], [46, 185], [80, 338], [52, 560], [18, 818]
    ]);
    const westTribD = projectWorldPolylineSvg([
      [-703, -393], [-480, -240], [-220, -95], [0, 8]
    ]);
    const eastTribD = projectWorldPolylineSvg([
      [775, 132], [510, 210], [260, 290], [84, 342]
    ]);
    const southWestRiverD = projectWorldPolylineSvg([
      [-650, 95], [-540, 310], [-450, 560], [-395, 805]
    ]);
    riverPathsSvg = `
      <path d="${mainRiverD}" stroke="rgba(246, 236, 212, 0.58)" stroke-width="9.2" />
      <path d="${mainRiverD}" stroke="#284c66" stroke-width="6.8" stroke-opacity="0.64" />
      <path d="${mainRiverD}" stroke="url(#atlasRiverWaterGrad)" stroke-width="4.4" />
      <path d="${mainRiverD}" stroke="#e0f2fe" stroke-width="1.2" stroke-dasharray="7 6" stroke-opacity="0.70" />
      <path d="${westTribD}" stroke="#2c526e" stroke-width="4.4" stroke-opacity="0.55" />
      <path d="${westTribD}" stroke="url(#atlasRiverWaterGrad)" stroke-width="2.7" />
      <path d="${eastTribD}" stroke="#2c526e" stroke-width="4.4" stroke-opacity="0.55" />
      <path d="${eastTribD}" stroke="url(#atlasRiverWaterGrad)" stroke-width="2.7" />
      <path d="${southWestRiverD}" stroke="#2c526e" stroke-width="4.0" stroke-opacity="0.50" />
      <path d="${southWestRiverD}" stroke="url(#atlasRiverWaterGrad)" stroke-width="2.4" />
    `;
  }

  const estuaryPt = projectWorldToAtlas({ worldX: 18, worldZ: 822 });

  return `
    <g class="atlas-contours" fill="none" stroke="#7c613b" stroke-opacity="0.19" stroke-width="0.82" aria-hidden="true">
      <path d="M 48 82 C 168 34, 412 28, 594 56 C 708 74, 766 96, 776 164 C 742 212, 612 184, 464 164 C 312 144, 184 188, 126 254 C 76 302, 44 242, 48 82 Z" />
      <path d="M 560 176 C 646 156, 744 184, 768 258 C 780 314, 712 366, 616 352 C 542 340, 514 262, 560 176 Z" stroke-dasharray="6 3" />
      <path d="M 46 164 C 118 142, 212 174, 226 244 C 238 304, 168 352, 92 336 C 46 326, 32 232, 46 164 Z" />
    </g>

    <g class="atlas-ocean-coast-layer" data-landform="pelagic_ocean_and_bays" aria-hidden="true">
      <path d="${oceanPolyD}" fill="url(#atlasPelagicOceanGrad)" />
      <path d="${coastLineD}" fill="none" stroke="#e9d3a3" stroke-width="3.6" stroke-opacity="0.72" stroke-linecap="round" />
      <path d="${coastLineD}" fill="none" stroke="#1f4966" stroke-width="1.45" stroke-linecap="round" />
      <path d="${waveRipple1D}" fill="none" stroke="#bae6fd" stroke-width="1.05" stroke-opacity="0.68" stroke-dasharray="10 4 3 4" stroke-linecap="round" />
      <path d="${waveRipple2D}" fill="none" stroke="#7dd3fc" stroke-width="0.85" stroke-opacity="0.46" stroke-dasharray="7 6" stroke-linecap="round" />
      ${deepWaveCrests}
      <path d="${svgEllipseArcPath(estuaryPt.x, (estuaryPt.y + 3).toFixed(1), 12, 3.8)}" fill="#dfd0ae" stroke="#2b5573" stroke-width="0.85"/>
      ${(() => {
        const d1 = projectWorldToAtlas({ worldX: 234.1, worldZ: 770.6 });
        const d2 = projectWorldToAtlas({ worldX: -488.0, worldZ: 825.6 });
        const r1 = projectWorldToAtlas({ worldX: -740.0, worldZ: 892.0 });
        const r2 = projectWorldToAtlas({ worldX: -220.0, worldZ: 792.0 });
        return `
          <g class="atlas-estuary-delta-wash" opacity="0.86">
            <path d="${svgClosedPathFromPoints(`${(d1.x - 16).toFixed(1)},${(d1.y + 5).toFixed(1)} ${d1.x.toFixed(1)},${(d1.y - 7).toFixed(1)} ${(d1.x + 17).toFixed(1)},${(d1.y + 5).toFixed(1)}`)}" fill="rgba(218,195,144,0.68)" stroke="#356787" stroke-width="0.75"/>
            <path d="${svgEllipseArcPath((d1.x - 5).toFixed(1), (d1.y + 2).toFixed(1), 5.2, 2.1)}" fill="#e4cf9f" stroke="#2d5c7a" stroke-width="0.6"/>
            <path d="${svgEllipseArcPath((d1.x + 6).toFixed(1), (d1.y + 2.6).toFixed(1), 4.6, 1.9)}" fill="#e4cf9f" stroke="#2d5c7a" stroke-width="0.6"/>
            <path d="${svgClosedPathFromPoints(`${(d2.x - 13).toFixed(1)},${(d2.y + 4.5).toFixed(1)} ${d2.x.toFixed(1)},${(d2.y - 5.5).toFixed(1)} ${(d2.x + 13).toFixed(1)},${(d2.y + 4.5).toFixed(1)}`)}" fill="rgba(214,191,142,0.64)" stroke="#356787" stroke-width="0.7"/>
          </g>
          <g class="atlas-seastack-reef-wash" opacity="0.82">
            <path d="${svgEllipseArcPath(r1.x, (r1.y + 1.5).toFixed(1), 11.5, 4.0)}" fill="none" stroke="#c8e9f7" stroke-width="0.85" stroke-dasharray="3 2"/>
            <path d="${svgEllipseArcPath(r2.x, (r2.y + 1.5).toFixed(1), 10.8, 3.8)}" fill="none" stroke="#c8e9f7" stroke-width="0.85" stroke-dasharray="3 2"/>
          </g>
        `;
      })()}
    </g>

    <g class="atlas-lakes-layer" aria-hidden="true">${lakesSvg}</g>
    <g class="atlas-rivers-layer" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      ${riverPathsSvg}
    </g>

    <g class="atlas-region-labels" fill="#4e3922" fill-opacity="0.54" font-size="9.2" font-weight="700" letter-spacing="3.0" aria-hidden="true">
      <text x="382" y="29" text-anchor="middle">霜脊极北终年雪脉</text>
      <text x="128" y="88" text-anchor="middle">断层高原台地</text>
      <text x="698" y="64" text-anchor="middle" fill="#7a1c18" fill-opacity="0.70">烬冠活火山口</text>
      <text x="418" y="471" text-anchor="middle" fill="#e0f2fe" fill-opacity="0.82" font-size="9.0" letter-spacing="3.2">${esc(resolveTerm('region.longbay_coast'))}外洋与双岬海湾</text>
    </g>
  `;
}

function buildFourTierRoadNetworkSvg(macroWorld = null, projectedRegions = [], coastalLighthouses = []) {
  const rg = typeof macroWorld?.getRoadNetworkGraph === 'function' ? macroWorld.getRoadNetworkGraph() : null;
  const wildPaths = [];
  const countryLanes = [];
  const wagonRoads = [];
  const royalHighways = [];
  const bridgeMarks = [];

  if (rg && Array.isArray(rg.edges) && rg.edges.length > 0) {
    for (const edge of rg.edges) {
      if (!edge || !Array.isArray(edge.points) || edge.points.length < 2) continue;
      const tier = String(edge.roadTier || edge.tier || 'wagon_road');
      const sampled = [];
      const stride = Math.max(1, Math.floor(edge.points.length / 18));
      for (let i = 0; i < edge.points.length; i += stride) {
        const p = edge.points[i];
        sampled.push([Number(p.x ?? p[0] ?? 0), Number(p.z ?? p[1] ?? 0)]);
      }
      const lastP = edge.points[edge.points.length - 1];
      sampled.push([Number(lastP.x ?? lastP[0] ?? 0), Number(lastP.z ?? lastP[1] ?? 0)]);
      const dPath = projectWorldPolylineSvg(sampled, false);

      if (tier === 'imperial_highway') {
        royalHighways.push(dPath);
      } else if (tier === 'wagon_road') {
        wagonRoads.push(dPath);
      } else if (tier === 'country_lane') {
        countryLanes.push(dPath);
      } else {
        wildPaths.push(dPath);
      }
    }

    if (Array.isArray(rg.bridges)) {
      for (let i = 0; i < rg.bridges.length; i++) {
        const br = rg.bridges[i];
        if (!br) continue;
        const pt = projectWorldToAtlas({ worldX: br.x, worldZ: br.z });
        if (bridgeMarks.some((m) => Math.hypot(m.x - pt.x, m.y - pt.y) < 16)) continue;
        const angDeg = br.tangent ? (Math.atan2(br.tangent.z, br.tangent.x) * 180) / Math.PI : 0;
        bridgeMarks.push({ x: pt.x, y: pt.y, angDeg, isHighway: br.roadTier === 'imperial_highway' });
      }
    }
  } else {
    const highwayRoutesWorld = [
      [[0, 0], [146, 137], [247, 435]],
      [[247, 435], [560, 210], [886, -9]],
      [[0, 0], [-220, -195], [-510, -18], [-732, 157]],
      [[0, 0], [170, -95], [42, -390], [-98, -697]],
      [[-98, -697], [-399, -352], [-732, 157]]
    ];
    const wagonRoutesWorld = [
      [[247, 435], [403, 705], [702, 710], [886, -9]],
      [[170, -95], [425, -266], [886, -9]],
      [[-732, 157], [-891, -233], [-399, -352]],
      [[-732, 157], [-666, 457], [-245, 45], [0, 0]],
      [[0, 0], [-152, 123], [45, 463], [247, 435]]
    ];
    const laneRoutesWorld = [
      [[247, 435], [408, 459], [568, 553]],
      [[403, 705], [535, 782]],
      [[886, -9], [701, -108], [648, 288]],
      [[-732, 157], [-530, 193]],
      [[-891, -233], [-617, -258]],
      [[-98, -697], [250, -488], [425, -266]]
    ];
    const wildFootpathsWorld = [
      [[247, 435], [218, 690], [128, 718]],
      [[425, -266], [660, -450], [865, -594]],
      [[-732, 157], [-865, 235]],
      [[-152, 123], [-159, 477], [-325, 807]],
      [[-98, -697], [-380, -780], [-675, -865]]
    ];

    for (const r of highwayRoutesWorld) royalHighways.push(projectWorldPolylineSvg(r, false));
    for (const r of wagonRoutesWorld) wagonRoads.push(projectWorldPolylineSvg(r, false));
    for (const r of laneRoutesWorld) countryLanes.push(projectWorldPolylineSvg(r, false));
    for (const r of wildFootpathsWorld) wildPaths.push(projectWorldPolylineSvg(r, false));

    for (const [bx, bz, ang] of [[0, 4.5, 0], [58, 495, 12], [-230, -102, -24], [385, 252, -18]]) {
      const pt = projectWorldToAtlas({ worldX: bx, worldZ: bz });
      bridgeMarks.push({ x: pt.x, y: pt.y, angDeg: ang, isHighway: true });
    }
  }

  const wildSvg = wildPaths
    .map((d) => `<path d="${d}" fill="none" stroke="#5b4630" stroke-opacity="0.62" stroke-width="0.95" stroke-dasharray="1.5 2.7" stroke-linecap="round" />`)
    .join('');
  const laneSvg = countryLanes
    .map((d) => `<path d="${d}" fill="none" stroke="#6e4726" stroke-opacity="0.72" stroke-width="1.25" stroke-dasharray="3.8 2.5" stroke-linecap="round" />`)
    .join('');
  const wagonSvg = wagonRoads
    .map(
      (d) => `
      <path d="${d}" fill="none" stroke="rgba(247, 236, 210, 0.46)" stroke-width="2.9" stroke-linecap="round" />
      <path d="${d}" fill="none" stroke="#854d22" stroke-opacity="0.86" stroke-width="1.65" stroke-linecap="round" />`
    )
    .join('');
  const highwaySvg = royalHighways
    .map(
      (d) => `
      <path d="${d}" fill="none" stroke="#362415" stroke-opacity="0.90" stroke-width="3.4" stroke-linecap="round" />
      <path d="${d}" fill="none" stroke="#f2e7ce" stroke-opacity="0.96" stroke-width="1.65" stroke-linecap="round" />`
    )
    .join('');

  const bridgesSvg = bridgeMarks
    .slice(0, 16)
    .map(
      (b) => `
      <g class="atlas-stone-bridge-mark" transform="translate(${b.x},${b.y}) rotate(${b.angDeg.toFixed(1)})">
        <rect x="-4.6" y="-2.5" width="9.2" height="5.0" rx="0.9" fill="#e7dac2" stroke="#362312" stroke-width="0.85"/>
        <line x1="-4.6" y1="-1.1" x2="4.6" y2="-1.1" stroke="#362312" stroke-width="0.65"/>
        <line x1="-4.6" y1="1.1" x2="4.6" y2="1.1" stroke="#362312" stroke-width="0.65"/>
      </g>`
    )
    .join('');

  const lighthousesSvg = coastalLighthouses
    .map((lh) => {
      const pt = projectWorldToAtlas(lh);
      return `
        <g
          class="atlas-coastal-lighthouse-mark atlas-interactive-poi"
          transform="translate(${pt.x},${pt.y})"
          data-atlas-poi-kind="coastal_lighthouse"
          data-atlas-poi-scale="coastal_lighthouse"
          data-atlas-poi-id="${esc(lh.id)}"
          data-atlas-poi-title="${esc(lh.nameZh)}"
          data-atlas-poi-cat="外洋海岬引航灯塔"
          data-atlas-poi-desc="${esc(lh.descZh)}"
          data-atlas-poi-rumor="${esc(lh.rumorZh)}"
          data-atlas-poi-wx="${Number(lh.worldX).toFixed(1)}"
          data-atlas-poi-wy="${Number(lh.worldY || 8.5).toFixed(1)}"
          data-atlas-poi-wz="${Number(lh.worldZ).toFixed(1)}"
          data-atlas-tip-title="${esc(lh.nameZh)}"
          data-atlas-tip-cat="海岸引航灯塔"
          data-atlas-tip-polity="${esc(resolveTerm('region.longbay_coast'))}海事航标司"
          data-atlas-tip-prosperity="长明鲸油航标"
          data-atlas-tip-garrison="守塔航标官与巡海斥候"
          data-atlas-tip-specialty="外洋海图、海盐与深海珍珠"
          data-atlas-tip-coords="${Math.round(lh.worldX)}m, ${Math.round(lh.worldZ)}m"
        >
          <title>海岸灯塔：${esc(lh.nameZh)} (${Math.round(lh.worldX)}m, ${Math.round(lh.worldZ)}m)</title>
          <path d="M -10 -5.5 L 0 -3.2 L -10 -0.8 Z" fill="rgba(253, 224, 71, 0.34)"/>
          <path d="M 10 -5.5 L 0 -3.2 L 10 -0.8 Z" fill="rgba(253, 224, 71, 0.34)"/>
          <circle cx="0" cy="0" r="6.8" fill="rgba(16, 42, 67, 0.88)" stroke="#7dd3fc" stroke-width="1.05" />
          <path d="M -2.2 4.6 L -1.1 -2.2 L 1.1 -2.2 L 2.2 4.6 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="0.55"/>
          <circle cx="0" cy="-3.4" r="1.5" fill="#fde047" />
        </g>
      `;
    })
    .join('');

  return `
    <g class="atlas-roads-four-tier" data-road-tiers="imperial_highway,wagon_road,country_lane,wild_footpath">
      <g class="atlas-road-tier-wild">${wildSvg}</g>
      <g class="atlas-road-tier-lane">${laneSvg}</g>
      <g class="atlas-road-tier-wagon">${wagonSvg}</g>
      <g class="atlas-road-tier-highway">${highwaySvg}</g>
      <g class="atlas-road-bridges">${bridgesSvg}</g>
    </g>
    <g class="atlas-coastal-lighthouses-layer">${lighthousesSvg}</g>
  `;
}

function buildHostileDarkDomainsSvg(hostileDomains = [], solvedById = new Map()) {
  const washes = [];
  const pins = [];

  for (const dom of hostileDomains) {
    const pt = projectWorldToAtlas({ worldX: dom.centerX, worldZ: dom.centerZ });
    const outerPx = projectWorldRadiusToAtlasPx(dom.centerX, dom.centerZ, dom.outerRadiusM || 250);
    const corePx = projectWorldRadiusToAtlasPx(dom.centerX, dom.centerZ, dom.coreRadiusM || 114);
    const rx = clampNum(outerPx.rx, 26, 62);
    const ry = clampNum(outerPx.ry, 22, 52);
    const crx = clampNum(corePx.rx, 13, 30);
    const cry = clampNum(corePx.ry, 11, 26);

    washes.push(`
      <g class="atlas-hostile-domain-zone" data-hostile-faction="${esc(dom.factionId)}">
        <path d="${svgEllipseArcPath(pt.x, pt.y, rx.toFixed(1), ry.toFixed(1))}" fill="url(#atlasDarkDomainHatch)" stroke="${esc(dom.bannerColorHex)}" stroke-width="1.25" stroke-opacity="0.72" stroke-dasharray="5 3"/>
        <path d="${svgEllipseArcPath(pt.x, pt.y, rx.toFixed(1), ry.toFixed(1))}" fill="${esc(dom.bannerColorHex)}" fill-opacity="0.11"/>
        <path d="${svgEllipseArcPath(pt.x, pt.y, crx.toFixed(1), cry.toFixed(1))}" fill="rgba(18, 12, 16, 0.20)" stroke="${esc(dom.accentColorHex)}" stroke-width="0.9" stroke-opacity="0.58" stroke-dasharray="2.5 2.2"/>
      </g>
    `);

    const solvedLabel = solvedById.get(dom.id);
    const shortNm = solvedLabel ? solvedLabel.text : dom.shortLabelZh;
    const lx = solvedLabel ? solvedLabel.x : pt.x;
    const ly = solvedLabel ? solvedLabel.y : pt.y + 19;
    const pillW = solvedLabel ? solvedLabel.width : Math.max(52, shortNm.length * 9.4 + 10);
    const pillH = solvedLabel ? solvedLabel.height : 13.6;
    const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
    const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

    const leaderSvg =
      solvedLabel && solvedLabel.displaced
        ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${esc(dom.accentColorHex)}" stroke-width="0.9" stroke-dasharray="2.2 1.4" stroke-opacity="0.84" />`
        : '';

    pins.push(`
      <g
        class="atlas-hostile-domain-pin atlas-interactive-poi"
        data-atlas-poi-kind="hostile_domain"
        data-atlas-poi-scale="hostile_domain"
        data-atlas-poi-id="${esc(dom.id)}"
        data-atlas-poi-title="${esc(`${dom.domainTitleZh}（${dom.strongholdNameZh}）`)}"
        data-atlas-poi-cat="${esc(`敌对暗域｜${dom.factionNameZh}`)}"
        data-atlas-poi-desc="${esc(dom.descZh)}"
        data-atlas-poi-rumor="${esc(dom.rumorZh)}"
        data-atlas-poi-morphology="${esc(dom.morphologyNameZh)}"
        data-atlas-poi-road-tier="${esc(dom.roadConstructionTierZh)}"
        data-atlas-poi-wx="${Number(dom.centerX).toFixed(1)}"
        data-atlas-poi-wy="${Number(dom.worldY || 18).toFixed(1)}"
        data-atlas-poi-wz="${Number(dom.centerZ).toFixed(1)}"
        data-atlas-tip-title="${esc(dom.domainTitleZh)}"
        data-atlas-tip-cat="${esc(dom.factionNameZh)}"
        data-atlas-tip-polity="${esc(dom.landformTagZh)}"
        data-atlas-tip-prosperity="${esc(dom.threatTierZh)}"
        data-atlas-tip-garrison="${esc(dom.strongholdNameZh)}"
        data-atlas-tip-specialty="${esc(dom.atmosphereNameZh)}"
        data-atlas-tip-coords="${Math.round(dom.centerX)}m, ${Math.round(dom.centerZ)}m"
      >
        <title>${esc(dom.factionNameZh)}：${esc(dom.domainTitleZh)}（${esc(dom.threatTierZh)}）</title>
        ${leaderSvg}
        <g transform="translate(${pt.x},${pt.y})">
          <path d="M 0 -11.4 L 9.6 -5.8 L 9.6 5.8 L 0 11.4 L -9.6 5.8 L -9.6 -5.8 Z" fill="#160d12" stroke="${esc(dom.accentColorHex)}" stroke-width="1.4"/>
          <path d="M -5.2 6.2 L -5.2 -2.2 L -3.0 -6.6 L 0 -1.2 L 3.0 -6.6 L 5.2 -2.2 L 5.2 6.2 Z" fill="${esc(dom.bannerColorHex)}" stroke="#fecaca" stroke-width="0.75"/>
          <circle cx="0" cy="2.4" r="1.6" fill="#fde047" />
        </g>
        ${solvedLabel ? `<g
          class="atlas-solved-label-pill"
          data-label-id="${esc(dom.id)}"
          data-label-left="${pillLeft}"
          data-label-top="${pillTop}"
          data-label-right="${(pillLeft + pillW).toFixed(1)}"
          data-label-bottom="${(pillTop + pillH).toFixed(1)}"
        >
          <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(22, 13, 18, 0.95)" stroke="${esc(dom.accentColorHex)}" stroke-width="1.0" />
          <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#fecaca" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
        </g>` : ''}
      </g>
    `);
  }

  return {
    washesSvg: `<g class="atlas-hostile-domains-wash-layer" aria-hidden="true">${washes.join('')}</g>`,
    pinsSvg: `<g class="atlas-hostile-domains-layer">${pins.join('')}</g>`
  };
}

function resolveOutskirtsAuraThemeForNode(node = {}) {
  const pid = String(node.polityId || node._kingdom?.id || node.factionId || '').toLowerCase();
  if (pid.includes('copper') || pid.includes('dwarf')) {
    return { gradId: 'atlasAuraIronUmber', stroke: '#8f5338', hatchKind: 'mineral_vein' };
  }
  if (pid.includes('emerald') || pid.includes('druid') || pid.includes('mistfen')) {
    return { gradId: 'atlasAuraEmeraldMoss', stroke: '#467356', hatchKind: 'sylvan_glade' };
  }
  if (pid.includes('nomad') || pid.includes('caravan')) {
    return { gradId: 'atlasAuraNomadAmber', stroke: '#b57e38', hatchKind: 'steppe_pasture' };
  }
  if (pid.includes('iron') || pid.includes('astral') || pid.includes('clockwork')) {
    return { gradId: 'atlasAuraSlateAstral', stroke: '#546b7d', hatchKind: 'slate_terrace' };
  }
  return { gradId: 'atlasAuraWheatGold', stroke: '#b89240', hatchKind: 'wheat_furrow' };
}

function renderOutskirtsTextureMarksSvg(cx, cy, rx, ry, strokeHex, hatchKind) {
  const marks = [];
  if (hatchKind === 'wheat_furrow') {
    // Classical hand-drawn golden cultivation field furrow arcs around human capitals & market towns
    for (let k = -1; k <= 1; k++) {
      const yOff = k * (ry * 0.28);
      const halfSpan = rx * (k === 0 ? 0.62 : 0.48);
      marks.push(
        `<path d="M ${(cx - halfSpan).toFixed(1)} ${(cy + yOff).toFixed(1)} Q ${cx.toFixed(1)} ${(cy + yOff - 2.4).toFixed(1)} ${(cx + halfSpan).toFixed(1)} ${(cy + yOff).toFixed(1)}" fill="none" stroke="${strokeHex}" stroke-width="0.7" stroke-opacity="0.34" stroke-dasharray="3.2 2.2" stroke-linecap="round"/>`
      );
    }
  } else if (hatchKind === 'mineral_vein') {
    // Radial quarry & red-iron slag vein ticks around dwarven holds
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + 0.22;
      const r0 = rx * 0.56;
      const r1 = rx * 0.84;
      marks.push(
        `<line x1="${(cx + Math.cos(a) * r0).toFixed(1)}" y1="${(cy + Math.sin(a) * (ry * 0.56)).toFixed(1)}" x2="${(cx + Math.cos(a) * r1).toFixed(1)}" y2="${(cy + Math.sin(a) * (ry * 0.84)).toFixed(1)}" stroke="${strokeHex}" stroke-width="0.8" stroke-opacity="0.36" stroke-linecap="round"/>`
      );
    }
  } else if (hatchKind === 'steppe_pasture') {
    // Grazing contour arcs & wind-grass tufts around nomad & caravan enclaves
    for (const aDeg of [25, 155, 215, 335]) {
      const a = (aDeg * Math.PI) / 180;
      const tx = cx + Math.cos(a) * rx * 0.68;
      const ty = cy + Math.sin(a) * ry * 0.68;
      marks.push(
        `<path d="M ${(tx - 2.6).toFixed(1)} ${(ty + 1.2).toFixed(1)} L ${(tx - 1.2).toFixed(1)} ${(ty - 1.8).toFixed(1)} M ${tx.toFixed(1)} ${(ty + 1.2).toFixed(1)} L ${tx.toFixed(1)} ${(ty - 2.2).toFixed(1)} M ${(tx + 2.6).toFixed(1)} ${(ty + 1.2).toFixed(1)} L ${(tx + 1.2).toFixed(1)} ${(ty - 1.8).toFixed(1)}" fill="none" stroke="${strokeHex}" stroke-width="0.7" stroke-opacity="0.40" stroke-linecap="round"/>`
      );
    }
  } else {
    // Concentric botanical / stone terrace contour arc
    marks.push(
      `<path d="${svgEllipseArcPath(cx, cy, (rx * 0.72).toFixed(1), (ry * 0.72).toFixed(1))}" fill="none" stroke="${strokeHex}" stroke-width="0.68" stroke-opacity="0.30" stroke-dasharray="2.4 2.8"/>`
    );
  }
  return marks.join('');
}

function buildTerritoryOutskirtsAuraSvg(projectedRegions = [], neutralEnclaves = []) {
  const auraItems = [];

  for (const r of projectedRegions) {
    const scKey = r._scale?.scaleKey || '';
    if (scKey !== 'royal_capital' && scKey !== 'market_town' && scKey !== 'fortress_citadel') continue;
    const baseR = Number(r.footprintRadius || (scKey === 'royal_capital' ? 82 : 48));
    const outskirtsWorldR = baseR + (scKey === 'royal_capital' ? 68 : 54);
    const projR = projectWorldRadiusToAtlasPx(Number(r.worldX || 0), Number(r.worldZ || 0), outskirtsWorldR);
    const rx = clampNum(projR.rx, scKey === 'royal_capital' ? 24 : 16, scKey === 'royal_capital' ? 44 : 28);
    const ry = clampNum(projR.ry, scKey === 'royal_capital' ? 20 : 13, scKey === 'royal_capital' ? 36 : 24);
    const theme = resolveOutskirtsAuraThemeForNode(r);
    auraItems.push(`
      <g class="atlas-territory-outskirts-aura is-kingdom-aura" data-aura-owner="${esc(r._id)}">
        <path d="${svgEllipseArcPath(r._sx, r._sy, rx.toFixed(1), ry.toFixed(1))}" fill="url(#${theme.gradId})"/>
        <path d="${svgEllipseArcPath(r._sx, r._sy, (rx * 0.92).toFixed(1), (ry * 0.92).toFixed(1))}" fill="none" stroke="${theme.stroke}" stroke-opacity="0.28" stroke-width="0.85" stroke-dasharray="4.5 3.2"/>
        ${renderOutskirtsTextureMarksSvg(r._sx, r._sy, rx, ry, theme.stroke, theme.hatchKind)}
      </g>
    `);
  }

  for (const ne of neutralEnclaves) {
    const pt = projectWorldToAtlas(ne);
    const outskirtsWorldR = Number(ne.outskirtsRadiusM || 56) + 28;
    const projR = projectWorldRadiusToAtlasPx(Number(ne.worldX || 0), Number(ne.worldZ || 0), outskirtsWorldR);
    const rx = clampNum(projR.rx, 17, 29);
    const ry = clampNum(projR.ry, 14, 24);
    const theme = resolveOutskirtsAuraThemeForNode(ne);
    auraItems.push(`
      <g class="atlas-territory-outskirts-aura is-neutral-aura" data-aura-owner="${esc(ne.id)}">
        <path d="${svgEllipseArcPath(pt.x, pt.y, rx.toFixed(1), ry.toFixed(1))}" fill="url(#${theme.gradId})"/>
        <path d="${svgEllipseArcPath(pt.x, pt.y, (rx * 0.90).toFixed(1), (ry * 0.90).toFixed(1))}" fill="none" stroke="${esc(ne.accentColorHex || theme.stroke)}" stroke-opacity="0.38" stroke-width="0.9" stroke-dasharray="3.6 2.6"/>
        ${renderOutskirtsTextureMarksSvg(pt.x, pt.y, rx, ry, ne.accentColorHex || theme.stroke, theme.hatchKind)}
      </g>
    `);
  }

  return `<g class="atlas-territory-outskirts-aura-layer" aria-hidden="true">${auraItems.join('')}</g>`;
}

function renderNeutralCrestArtworkSvg(crestStyle = 'amber_yurt', fillHex = '#4a3319', accentHex = '#d4a659') {
  if (crestStyle === 'emerald_oak') {
    // 翡翠橡叶徽: Muted malachite-jade oak leaf & druidic stone-ring crest
    return `
      <circle cx="0" cy="0" r="10.2" fill="${esc(fillHex)}" stroke="${esc(accentHex)}" stroke-width="1.35"/>
      <circle cx="0" cy="0" r="8.0" fill="none" stroke="rgba(216, 234, 206, 0.45)" stroke-width="0.7" stroke-dasharray="2.2 1.6"/>
      <path d="M0,-6.2 C2.8,-5.2 4.6,-2.4 3.4,0.8 C4.2,2.4 2.4,4.4 0,4.8 C-2.4,4.4 -4.2,2.4 -3.4,0.8 C-4.6,-2.4 -2.8,-5.2 0,-6.2 Z" fill="#8ab88d" stroke="#1b3022" stroke-width="0.65"/>
      <line x1="0" y1="-4.8" x2="0" y2="6.4" stroke="#f2e6c2" stroke-width="1.0" stroke-linecap="round"/>
    `;
  }
  if (crestStyle === 'bronze_astrolabe') {
    // 古铜星盘徽: Patinated bronze armillary rings & cardinal star needle
    return `
      <circle cx="0" cy="0" r="10.2" fill="${esc(fillHex)}" stroke="${esc(accentHex)}" stroke-width="1.35"/>
      <circle cx="0" cy="0" r="6.6" fill="none" stroke="#dfc484" stroke-width="1.05"/>
      <path d="M -6.80 0.00 A 6.80 2.80 0 1 0 6.80 0.00 A 6.80 2.80 0 1 0 -6.80 0.00 Z" transform="rotate(-28)" fill="none" stroke="#c8ab68" stroke-width="0.9"/>
      <line x1="-5.2" y1="4.8" x2="5.2" y2="-4.8" stroke="#f5e7c4" stroke-width="1.1" stroke-linecap="round"/>
      <circle cx="0" cy="0" r="1.7" fill="#f5e7c4" stroke="#261c10" stroke-width="0.55"/>
    `;
  }
  if (crestStyle === 'greysail_anchor') {
    // 灰帆商锚徽: Weathered slate caravan sail & antique brass anchor
    return `
      <circle cx="0" cy="0" r="10.2" fill="${esc(fillHex)}" stroke="${esc(accentHex)}" stroke-width="1.35"/>
      <path d="M-0.4,-6.4 L5.4,-0.8 L-0.4,0.4 Z" fill="#e6dcc6" stroke="#2b251e" stroke-width="0.55"/>
      <line x1="-0.4" y1="-6.6" x2="-0.4" y2="5.6" stroke="#dfc182" stroke-width="1.2" stroke-linecap="round"/>
      <line x1="-3.4" y1="-2.2" x2="2.6" y2="-2.2" stroke="#dfc182" stroke-width="0.95" stroke-linecap="round"/>
      <path d="M-4.6,2.4 Q-0.4,6.8 3.8,2.4" fill="none" stroke="#dfc182" stroke-width="1.2" stroke-linecap="round"/>
    `;
  }
  // 暖琥珀毡帐徽 (amber_yurt): Domed cream-felt Khan yurt, terracotta girth band & golden smoke crown
  return `
    <circle cx="0" cy="0" r="10.4" fill="${esc(fillHex)}" stroke="${esc(accentHex)}" stroke-width="1.4"/>
    <path d="M-5.8,4.6 V0.4 Q0,-5.4 5.8,0.4 V4.6 Z" fill="#efe4cc" stroke="#3b2612" stroke-width="0.7"/>
    <line x1="-5.6" y1="1.6" x2="5.6" y2="1.6" stroke="#8f4734" stroke-width="1.2"/>
    <rect x="-1.6" y="1.8" width="3.2" height="2.8" fill="#7e4738"/>
    <circle cx="0" cy="-4.6" r="1.35" fill="#e5c375" stroke="#3b2612" stroke-width="0.5"/>
  `;
}

function buildNeutralEnclavesAtlasSvg(neutralEnclaves = [], solvedById = new Map()) {
  const pins = [];
  for (const ne of neutralEnclaves) {
    const pt = projectWorldToAtlas(ne);
    const solvedLabel = solvedById.get(ne.id);
    const shortNm = solvedLabel ? solvedLabel.text : ne.shortLabelZh;
    const lx = solvedLabel ? solvedLabel.x : pt.x;
    const ly = solvedLabel ? solvedLabel.y : pt.y + 19;
    const pillW = solvedLabel ? solvedLabel.width : Math.max(50, shortNm.length * 9.4 + 10);
    const pillH = solvedLabel ? solvedLabel.height : 13.6;
    const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
    const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

    const leaderSvg =
      solvedLabel && solvedLabel.displaced
        ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${esc(ne.accentColorHex)}" stroke-width="0.9" stroke-dasharray="2.2 1.4" stroke-opacity="0.84" />`
        : '';

    const fullTitle = `${ne.factionNameZh}（${ne.enclaveNameZh}）`;
    pins.push(`
      <g
        class="atlas-neutral-enclave-pin atlas-interactive-poi"
        data-atlas-poi-kind="neutral_enclave"
        data-atlas-poi-scale="neutral_enclave"
        data-atlas-poi-id="${esc(ne.id)}"
        data-atlas-poi-title="${esc(fullTitle)}"
        data-atlas-poi-cat="${esc(`中立盟邦｜${ne.crestLabelZh}`)}"
        data-atlas-poi-faction="${esc(ne.factionNameZh)}"
        data-atlas-poi-crest-label="${esc(ne.crestLabelZh)}"
        data-atlas-poi-accent="${esc(ne.accentColorHex)}"
        data-atlas-poi-fill="${esc(ne.fillColorHex)}"
        data-atlas-poi-habitat="${esc(ne.habitatMorphologyZh)}"
        data-atlas-poi-outskirts="${esc(ne.outskirtsAuraZh)}"
        data-atlas-poi-fauna="${esc(ne.companionFaunaZh)}"
        data-atlas-poi-wares="${esc(ne.tradeWaresZh)}"
        data-atlas-poi-desc="${esc(ne.descZh)}"
        data-atlas-poi-rumor="${esc(ne.rumorZh)}"
        data-atlas-poi-wx="${Number(ne.worldX).toFixed(1)}"
        data-atlas-poi-wy="${Number(ne.worldY || 14.0).toFixed(1)}"
        data-atlas-poi-wz="${Number(ne.worldZ).toFixed(1)}"
        data-atlas-tip-title="${esc(ne.factionNameZh)}"
        data-atlas-tip-cat="六大中立盟邦"
        data-atlas-tip-polity="${esc(ne.enclaveNameZh)}"
        data-atlas-tip-prosperity="中立停战互市"
        data-atlas-tip-garrison="${esc(ne.companionFaunaZh)}"
        data-atlas-tip-specialty="${esc(ne.tradeWaresZh)}"
        data-atlas-tip-coords="${Math.round(ne.worldX)}m, ${Math.round(ne.worldZ)}m"
      >
        <title>${esc(ne.factionNameZh)}：${esc(ne.enclaveNameZh)} (${Math.round(ne.worldX)}m, ${Math.round(ne.worldZ)}m)</title>
        ${leaderSvg}
        <g transform="translate(${pt.x},${pt.y})">
          <circle cx="0" cy="0" r="12.6" fill="rgba(224, 186, 118, 0.14)" stroke="${esc(ne.accentColorHex)}" stroke-width="0.85" stroke-dasharray="2.8 2.0" />
          ${renderNeutralCrestArtworkSvg(ne.crestStyle, ne.fillColorHex, ne.accentColorHex)}
        </g>
        ${solvedLabel ? `<g
          class="atlas-solved-label-pill"
          data-label-id="${esc(ne.id)}"
          data-label-left="${pillLeft}"
          data-label-top="${pillTop}"
          data-label-right="${(pillLeft + pillW).toFixed(1)}"
          data-label-bottom="${(pillTop + pillH).toFixed(1)}"
        >
          <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(48, 35, 22, 0.94)" stroke="${esc(ne.accentColorHex)}" stroke-width="1.0" />
          <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#f7e6bf" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
        </g>` : ''}
      </g>
    `);
  }
  return `<g class="atlas-neutral-enclaves-layer">${pins.join('')}</g>`;
}

function buildFourKingdomBordersSvg() {
  return `<g class="atlas-four-kingdoms-layer" aria-hidden="true">
    ${CANONICAL_FOUR_KINGDOMS.map((k) => {
      const wm = k.watermarkPos || { x: 400, y: 240 };
      return `
        <path d="${k.borderPathSvg}" fill="${k.color}" fill-opacity="0.055" stroke="${k.color}" stroke-opacity="0.34" stroke-width="1.3" stroke-dasharray="7 4 1.8 4" />
        <text x="${wm.x}" y="${wm.y}" text-anchor="middle" fill="${k.color}" fill-opacity="0.22" font-size="11.2" font-weight="800" letter-spacing="3.5">${esc(k.name)}</text>
      `;
    }).join('')}
  </g>`;
}

function resolveNodeKingdomMeta(node = {}) {
  const pid = String(node.polityId || node.kingdomId || '').toLowerCase();
  if (pid.includes('copper')) return CANONICAL_FOUR_KINGDOMS[1];
  if (pid.includes('emerald')) return CANONICAL_FOUR_KINGDOMS[2];
  if (pid.includes('iron')) return CANONICAL_FOUR_KINGDOMS[3];
  if (pid.includes('morning')) return CANONICAL_FOUR_KINGDOMS[0];
  const wx = Number(node.worldX ?? 0);
  const wz = Number(node.worldZ ?? 0);
  if (wz < -380) return CANONICAL_FOUR_KINGDOMS[3];
  if (wx < -280) return CANONICAL_FOUR_KINGDOMS[1];
  if (wx > 320) return CANONICAL_FOUR_KINGDOMS[2];
  return CANONICAL_FOUR_KINGDOMS[0];
}

function resolveNodeProsperityMeta(node = {}, prosperityLookup = null) {
  const rec = (prosperityLookup && prosperityLookup[node._id]) || null;
  const rawStr = String(
    node.prosperityTierId ||
      node.prosperityState ||
      rec?.tierId ||
      (node._unlocked === false ? 'RUINED' : node._idx % 5 === 0 ? 'PROSPEROUS' : node._idx % 3 === 0 ? 'FLOURISHING' : 'STABLE')
  )
    .trim()
    .toUpperCase();

  let key = rawStr;
  if (key.includes('PROSPER') || key.includes('盛世') || key.includes('鼎盛')) key = 'PROSPEROUS';
  else if (key.includes('FLOURISH') || key.includes('THRIV') || key.includes('富庶') || key.includes('兴旺')) key = 'FLOURISHING';
  else if (key.includes('STAB') || key.includes('安宁') || key.includes('平稳')) key = 'STABLE';
  else if (key.includes('WEATHER') || key.includes('DEPRESS') || key.includes('萧条') || key.includes('沧桑')) key = 'WEATHERED';
  else if (key.includes('RUIN') || key.includes('残垣') || key.includes('废墟') || key.includes('破败')) key = 'RUINED';

  const base = PROSPERITY_BADGE_META[key] || PROSPERITY_BADGE_META.FLOURISHING;
  const score = Number(node.prosperityScore ?? rec?.prosperityScore ?? (base.rank * 16));
  return { ...base, score };
}

function buildSettlementWaxSealSvg(node, idx, isHere, isSelected, factionColor, solvedLabel, factionInfo) {
  const { _sx: x, _sy: y, _unlocked: unlocked, _shortLabel: shortLabel, _fullName: fullName } = node;
  const cat = node._meta.category;
  const km = node._kingdom;
  const pm = node._prosperity;
  const sc = node._scale || resolveSettlementScaleMeta(node);
  const scaleKey = sc.scaleKey;
  const isCapital = scaleKey === 'royal_capital';
  const isMarketTown = scaleKey === 'market_town';
  const isVillage = scaleKey === 'village';
  const isFortress = scaleKey === 'fortress_citadel';
  const layerRole = node._isCoreAnchor ? 'atlas-node-core' : 'atlas-node-kingdom';

  const rimStroke = isHere ? '#fff0c2' : isSelected ? '#fde68a' : unlocked ? (pm?.color || '#dfc080') : '#8c7b65';

  let pinArtworkSvg = '';
  if (isCapital) {
    const coreFill = isHere ? '#7d2f27' : km.id === 'kingdom_morningstar' ? '#354f69' : km.id === 'commonwealth_copperanvil' ? '#733920' : km.id === 'concord_emerald_bough' ? '#274f38' : '#633230';
    const octPts = [];
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      octPts.push(`${(x + Math.cos(a) * 14.2).toFixed(1)},${(y + Math.sin(a) * 14.2).toFixed(1)}`);
    }
    const turretDots = [0, 1, 2, 3, 4, 5, 6, 7]
      .map((k) => {
        const a = (k * Math.PI) / 4;
        return `<circle cx="${(x + Math.cos(a) * 13.6).toFixed(1)}" cy="${(y + Math.sin(a) * 13.6).toFixed(1)}" r="1.45" fill="#fde047" stroke="#291709" stroke-width="0.55"/>`;
      })
      .join('');
    pinArtworkSvg = `
      <circle cx="${x}" cy="${y}" r="16.2" fill="rgba(251,191,36,0.16)" stroke="#d97706" stroke-width="0.95" stroke-dasharray="3.2 2.0" />
      <path d="${svgClosedPathFromPoints(`${x - 9.2},${y + 9.2} ${x - 13.8},${y + 16.0} ${x - 6.0},${y + 13.2}`)}" fill="${esc(km.color)}" stroke="#fbbf24" stroke-width="0.65"/>
      <path d="${svgClosedPathFromPoints(`${x + 9.2},${y + 9.2} ${x + 13.8},${y + 16.0} ${x + 6.0},${y + 13.2}`)}" fill="${esc(km.color)}" stroke="#fbbf24" stroke-width="0.65"/>
      <path d="${svgClosedPathFromPoints(`${octPts.join(' ')}`)}" fill="#26160b" stroke="#fbbf24" stroke-width="1.6"/>
      ${turretDots}
      <circle cx="${x}" cy="${y}" r="11.2" fill="#3a2010" stroke="#fde68a" stroke-width="1.2" />
      <circle cx="${x}" cy="${y}" r="9.3" fill="${coreFill}" stroke="${esc(rimStroke)}" stroke-width="1.25" />
      <path d="M${(x - 5.6).toFixed(1)},${(y + 4.8).toFixed(1)} H${(x + 5.6).toFixed(1)} V${(y + 2.1).toFixed(1)} H${(x + 3.4).toFixed(1)} V${(y + 3.2).toFixed(1)} H${(x + 1.4).toFixed(1)} V${(y + 2.1).toFixed(1)} H${(x - 1.4).toFixed(1)} V${(y + 3.2).toFixed(1)} H${(x - 3.4).toFixed(1)} V${(y + 2.1).toFixed(1)} H${(x - 5.6).toFixed(1)} Z" fill="#fef08a" stroke="#2b1406" stroke-width="0.45"/>
      <path d="M${(x - 5.4).toFixed(1)},${(y + 1.5).toFixed(1)} L${(x - 6.3).toFixed(1)},${(y - 3.6).toFixed(1)} L${(x - 2.8).toFixed(1)},${(y - 0.9).toFixed(1)} L${x.toFixed(1)},${(y - 5.8).toFixed(1)} L${(x + 2.8).toFixed(1)},${(y - 0.9).toFixed(1)} L${(x + 6.3).toFixed(1)},${(y - 3.6).toFixed(1)} L${(x + 5.4).toFixed(1)},${(y + 1.5).toFixed(1)} Z" fill="#fbbf24" stroke="#3b1806" stroke-width="0.72" stroke-linejoin="round"/>
      <circle cx="${(x - 6.3).toFixed(1)}" cy="${(y - 4.3).toFixed(1)}" r="0.95" fill="#fffbeb"/>
      <circle cx="${x.toFixed(1)}" cy="${(y - 6.5).toFixed(1)}" r="1.15" fill="#fffbeb"/>
      <circle cx="${(x + 6.3).toFixed(1)}" cy="${(y - 4.3).toFixed(1)}" r="0.95" fill="#fffbeb"/>
    `;
  } else if (isMarketTown) {
    const townFill = isHere ? '#8c1d1b' : !unlocked ? '#4a433b' : '#6e3d16';
    pinArtworkSvg = `
      <path d="${svgClosedPathFromPoints(`${x - 7.0},${y + 6.6} ${x - 10.4},${y + 11.8} ${x - 4.6},${y + 9.8}`)}" fill="${esc(factionColor)}" opacity="0.9"/>
      <path d="${svgClosedPathFromPoints(`${x + 7.0},${y + 6.6} ${x + 10.4},${y + 11.8} ${x + 4.6},${y + 9.8}`)}" fill="${esc(factionColor)}" opacity="0.9"/>
      <circle cx="${x}" cy="${y}" r="10.7" fill="#3b2210" stroke="#211308" stroke-width="1.3" />
      <circle cx="${x}" cy="${y}" r="8.8" fill="${townFill}" stroke="#f59e0b" stroke-width="1.45" />
      <path d="M${(x - 4.8).toFixed(1)},${(y + 4.0).toFixed(1)} V${(y - 1.5).toFixed(1)} L${(x - 3.3).toFixed(1)},${(y - 4.6).toFixed(1)} L${(x - 1.8).toFixed(1)},${(y - 1.5).toFixed(1)} V${(y + 4.0).toFixed(1)} Z" fill="#fde68a" stroke="#2d1708" stroke-width="0.45"/>
      <path d="M${(x + 1.8).toFixed(1)},${(y + 4.0).toFixed(1)} V${(y - 1.5).toFixed(1)} L${(x + 3.3).toFixed(1)},${(y - 4.6).toFixed(1)} L${(x + 4.8).toFixed(1)},${(y - 1.5).toFixed(1)} V${(y + 4.0).toFixed(1)} Z" fill="#fde68a" stroke="#2d1708" stroke-width="0.45"/>
      <path d="M${(x - 2.1).toFixed(1)},${(y + 0.4).toFixed(1)} L${x.toFixed(1)},${(y - 1.2).toFixed(1)} L${(x + 2.1).toFixed(1)},${(y + 0.4).toFixed(1)} V${(y + 4.0).toFixed(1)} H${(x - 2.1).toFixed(1)} Z" fill="#fffbeb" stroke="#451a03" stroke-width="0.45"/>
      <rect x="${(x - 0.85).toFixed(1)}" y="${(y + 1.5).toFixed(1)}" width="1.7" height="2.5" fill="#7c2d12"/>
    `;
  } else if (isVillage) {
    const woodFill = isHere ? '#8c1d1b' : !unlocked ? '#4a433b' : '#694624';
    pinArtworkSvg = `
      <circle cx="${x}" cy="${y}" r="8.5" fill="#3f2915" stroke="#211409" stroke-width="1.2" />
      <circle cx="${x}" cy="${y}" r="6.9" fill="${woodFill}" stroke="#eab308" stroke-width="1.2" />
      <path d="${svgClosedPathFromPoints(`${(x - 4.4).toFixed(1)},${(y + 0.4).toFixed(1)} ${(x - 1.1).toFixed(1)},${(y - 2.8).toFixed(1)} ${(x + 2.2).toFixed(1)},${(y + 0.4).toFixed(1)}`)}" fill="#fde68a" stroke="#361e0c" stroke-width="0.45"/>
      <rect x="${(x - 3.3).toFixed(1)}" y="${(y + 0.3).toFixed(1)}" width="4.4" height="3.2" fill="#fef3c7" stroke="#361e0c" stroke-width="0.4"/>
      <rect x="${(x - 1.7).toFixed(1)}" y="${(y + 1.2).toFixed(1)}" width="1.2" height="1.3" fill="#d97706"/>
      <line x1="${(x + 1.5).toFixed(1)}" y1="${(y - 3.7).toFixed(1)}" x2="${(x + 4.3).toFixed(1)}" y2="${(y + 0.3).toFixed(1)}" stroke="#fffbeb" stroke-width="1.05" stroke-linecap="round"/>
      <line x1="${(x + 4.3).toFixed(1)}" y1="${(y - 3.7).toFixed(1)}" x2="${(x + 1.5).toFixed(1)}" y2="${(y + 0.3).toFixed(1)}" stroke="#fffbeb" stroke-width="1.05" stroke-linecap="round"/>
    `;
  } else if (isFortress) {
    const fortFill = isHere ? '#8c1d1b' : !unlocked ? '#4a433b' : cat === 'forge_hold' ? '#5c341b' : '#2f2926';
    const oct = [];
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      oct.push(`${(x + Math.cos(a) * 11.2).toFixed(1)},${(y + Math.sin(a) * 11.2).toFixed(1)}`);
    }
    pinArtworkSvg = `
      <path d="${svgClosedPathFromPoints(`${x - 7.2},${y + 6.8} ${x - 10.6},${y + 11.8} ${x - 4.8},${y + 10.0}`)}" fill="${esc(factionColor)}" opacity="0.88"/>
      <path d="${svgClosedPathFromPoints(`${x + 7.2},${y + 6.8} ${x + 10.6},${y + 11.8} ${x + 4.8},${y + 10.0}`)}" fill="${esc(factionColor)}" opacity="0.88"/>
      <path d="${svgClosedPathFromPoints(`${oct.join(' ')}`)}" fill="#221c18" stroke="#cbd5e1" stroke-width="1.25"/>
      <circle cx="${x}" cy="${y}" r="8.6" fill="${fortFill}" stroke="${esc(rimStroke)}" stroke-width="1.3" />
      <path d="M${(x - 4.4).toFixed(1)},${(y + 3.6).toFixed(1)} V${(y - 2.6).toFixed(1)} H${(x - 2.2).toFixed(1)} V${(y - 0.8).toFixed(1)} H${(x - 0.9).toFixed(1)} V${(y - 2.6).toFixed(1)} H${(x + 0.9).toFixed(1)} V${(y - 0.8).toFixed(1)} H${(x + 2.2).toFixed(1)} V${(y - 2.6).toFixed(1)} H${(x + 4.4).toFixed(1)} V${(y + 3.6).toFixed(1)} Z" fill="#e2e8f0" stroke="#1e1b18" stroke-width="0.45"/>
      <rect x="${(x - 1.3).toFixed(1)}" y="${(y + 0.7).toFixed(1)}" width="2.6" height="2.9" rx="0.9" fill="#1e1b18"/>
    `;
  } else {
    const sealFill = isHere
      ? '#8c1d1b'
      : !unlocked
        ? '#4a433b'
        : cat === 'abyss_sanctum'
          ? '#5e1719'
          : cat === 'sacred_grove'
            ? '#264d3b'
            : '#3b2e4a';
    let innerGlyph = '';
    if (cat === 'sacred_grove') {
      innerGlyph = `<path d="${svgClosedPathFromPoints(`${x},${y - 4.6} ${x + 3.5},${y} ${x},${y + 4.6} ${x - 3.5},${y}`)}" fill="none" stroke="#f7e3b5" stroke-width="1.25"/><circle cx="${x}" cy="${y}" r="1.3" fill="#f7e3b5"/>`;
    } else if (cat === 'abyss_sanctum') {
      innerGlyph = `<path d="${svgClosedPathFromPoints(`${x - 4.4},${y + 2.8} ${x - 3.3},${y - 3.2} ${x},${y + 0.4} ${x},${y - 4.4} ${x},${y + 0.4} ${x + 3.3},${y - 3.2} ${x + 4.4},${y + 2.8}`)}" fill="none" stroke="#ffb8b8" stroke-width="1.3"/>`;
    } else {
      innerGlyph = `<path d="M${x - 3.3},${y + 3.3} V${y - 0.9} A3.3,3.3 0 0,1 ${x + 3.3},${y - 0.9} V${y + 3.3} Z" fill="none" stroke="#e8d8ff" stroke-width="1.2"/><line x1="${x}" y1="${y - 3.9}" x2="${x}" y2="${y + 3.3}" stroke="#e8d8ff" stroke-width="0.95"/>`;
    }
    pinArtworkSvg = `
      <path d="${svgClosedPathFromPoints(`${x - 7.2},${y + 6.6} ${x - 10.6},${y + 11.6} ${x - 4.8},${y + 9.8}`)}" fill="${esc(factionColor)}" opacity="0.86"/>
      <path d="${svgClosedPathFromPoints(`${x + 7.2},${y + 6.6} ${x + 10.6},${y + 11.6} ${x + 4.8},${y + 9.8}`)}" fill="${esc(factionColor)}" opacity="0.86"/>
      <circle cx="${x}" cy="${y}" r="10.4" fill="${sealFill}" stroke="#24180e" stroke-width="1.3" />
      <circle cx="${x}" cy="${y}" r="8.4" fill="${sealFill}" stroke="${esc(rimStroke)}" stroke-width="1.35" />
      ${innerGlyph}
    `;
  }

  const lx = solvedLabel ? solvedLabel.x : x;
  const ly = solvedLabel ? solvedLabel.y : y + 20;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(48, shortLabel.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  let leaderSvg = '';
  if (solvedLabel && solvedLabel.displaced) {
    const dx = solvedLabel.anchorEdgeX - x;
    const dy = solvedLabel.anchorEdgeY - y;
    const dLen = Math.max(1, Math.hypot(dx, dy));
    const startR = (sc.pinRadius || 11.2) + 0.6;
    const sx0 = x + (dx / dLen) * startR;
    const sy0 = y + (dy / dLen) * startR;
    const elbowX = sx0 + dx * 0.35;
    const elbowY = solvedLabel.anchorEdgeY;
    leaderSvg = `
      <path class="atlas-label-leader" d="M ${sx0.toFixed(1)} ${sy0.toFixed(1)} Q ${elbowX.toFixed(1)} ${elbowY.toFixed(1)} ${solvedLabel.anchorEdgeX} ${solvedLabel.anchorEdgeY}" fill="none" stroke="${isSelected || isHere || isCapital ? '#9e2422' : '#4a351f'}" stroke-width="0.9" stroke-opacity="0.78" stroke-dasharray="2.2 1.4" />
      <circle cx="${solvedLabel.anchorEdgeX}" cy="${solvedLabel.anchorEdgeY}" r="1.4" fill="${isSelected || isHere || isCapital ? '#eab308' : '#5c4024'}" />
    `;
  }

  const garrisonTitle = factionInfo?.name || km.garrisonZh;
  const wx = Math.round(Number(node.worldX ?? 0));
  const wz = Math.round(Number(node.worldZ ?? 0));
  const pulseR = isCapital ? 21 : 18;
  const selR = isCapital ? 19.5 : 15.5;

  const pillFill = isSelected || isHere
    ? 'rgba(42,24,18,0.96)'
    : isCapital
      ? 'rgba(40,22,12,0.94)'
      : 'rgba(246,236,213,0.93)';
  const pillStroke = isSelected || isHere
    ? '#fde047'
    : isCapital
      ? '#eab308'
      : isMarketTown
        ? 'rgba(146,84,28,0.82)'
        : 'rgba(92,68,38,0.72)';
  const pillTextFill = isSelected || isHere || isCapital ? '#fef08a' : '#22180f';

  return `
    <g
      class="map-node-group ${layerRole} atlas-tier-${esc(scaleKey)} ${unlocked ? '' : 'is-locked'} ${isHere ? 'is-here' : ''} ${isSelected ? 'is-selected' : ''}"
      data-map-region="${esc(String(node.idx ?? idx))}"
      data-region-id="${esc(node._id)}"
      data-settlement-scale="${esc(scaleKey)}"
      data-unlocked="${unlocked ? '1' : '0'}"
      data-atlas-tip-title="${esc(fullName)}"
      data-atlas-tip-cat="${esc(sc.badgeZh)}"
      data-atlas-tip-polity="${esc(km.name)}"
      data-atlas-tip-prosperity="${esc(`${pm.full} (${Math.round(pm.score)}/100)`)}"
      data-atlas-tip-garrison="${esc(garrisonTitle)}"
      data-atlas-tip-specialty="${esc(km.specialtyZh)}"
      data-atlas-tip-coords="${wx}m, ${wz}m"
    >
      <title>${esc(fullName)}（${esc(sc.badgeZh)} | ${esc(km.name)} | ${esc(pm.full)}）</title>

      ${leaderSvg}

      ${
        isHere
          ? `
        <circle class="atlas-pulse-ring" cx="${x}" cy="${y}" r="${pulseR}" fill="none" stroke="#b82927" stroke-width="1.5" stroke-dasharray="4 2.5" />
        <circle cx="${x}" cy="${y}" r="${(pulseR - 3.5).toFixed(1)}" fill="rgba(215,180,114,0.22)" stroke="#d7b472" stroke-width="1.3" />`
          : ''
      }
      ${
        isSelected && !isHere
          ? `<circle cx="${x}" cy="${y}" r="${selR}" fill="rgba(243,216,156,0.22)" stroke="#781f1c" stroke-width="1.6" stroke-dasharray="4.5 2.2" />`
          : ''
      }

      ${pinArtworkSvg}

      ${renderAtlasVoxelImageTagSvg(resolveLandmarkVoxelIconId(node), isCapital ? 13.6 : isMarketTown ? 11.8 : 10.2, x, y)}
      ${
        solvedLabel
          ? `<g
              class="atlas-solved-label-pill"
              data-label-id="${esc(node._id)}"
              data-label-left="${pillLeft}"
              data-label-top="${pillTop}"
              data-label-right="${(pillLeft + pillW).toFixed(1)}"
              data-label-bottom="${(pillTop + pillH).toFixed(1)}"
            >
              <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="${pillFill}" stroke="${pillStroke}" stroke-width="${isCapital ? '1.15' : '0.9'}" />
              <text x="${lx}" y="${(ly + 3.0).toFixed(1)}" text-anchor="middle" fill="${pillTextFill}" font-size="8.2" font-weight="${isCapital ? '800' : '700'}">${esc(shortLabel)}</text>
            </g>`
          : ''
      }
    </g>
  `;
}

/**
 * 1) 3D Adventurers Guild Hall Pin: Crossed Twin-Swords & Grey-Starburst Crest (双剑星芒公会矢量徽章图钉)
 */
function buildGuildHallAtlasPinSvg(gh, solvedLabel) {
  const pt = projectWorldToAtlas(gh);
  const fullNm = translateProsperityTokensZh(gh.nameZh || '灰星冒险者公会大楼');
  const shortNm = solvedLabel ? solvedLabel.text : (gh.shortName || '灰星公会堂');
  const wx = Number(gh.worldX ?? 26.0);
  const wy = Number(gh.worldY ?? 6.5);
  const wz = Number(gh.worldZ ?? 25.0);
  const isHq = Boolean(gh.isHeadquarters);
  const km = resolveNodeKingdomMeta(gh);

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 19;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(48, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#1d4ed8" stroke-width="0.9" stroke-dasharray="2.2 1.4" stroke-opacity="0.82" />`
      : '';

  const catLabel = isHq ? '灰星冒险者公会总堂' : '灰星冒险者公会分堂';

  return `
    <g
      class="atlas-guild-hall-pin atlas-interactive-poi"
      data-atlas-poi-kind="guild_hall"
      data-atlas-poi-scale="guild_hall"
      data-atlas-poi-id="${esc(gh.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(catLabel)}"
      data-atlas-poi-desc="${esc(gh.descZh)}"
      data-atlas-poi-rumor="${esc(gh.rumorZh)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="${esc(catLabel)}"
      data-atlas-tip-polity="${esc(km.name)}"
      data-atlas-tip-prosperity="${isHq ? '总堂悬赏中枢' : '实体公会大楼'}"
      data-atlas-tip-garrison="灰星游击士接待官与随行佣兵团"
      data-atlas-tip-specialty="讨伐悬赏签发、勋阶晋升试炼与酒馆铁锅盛宴"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>${esc(catLabel)}：${esc(fullNm)} (${Math.round(wx)}m, ${Math.round(wz)}m)</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        ${isHq ? '<circle cx="0" cy="0" r="13.6" fill="rgba(59,130,246,0.16)" stroke="#fbbf24" stroke-width="0.95" stroke-dasharray="2.6 1.8"/>' : ''}
        <path d="M0,-10.6 L8.6,-7.2 V1.2 C8.6,6.2 4.8,9.8 0,11.6 C-4.8,9.8 -8.6,6.2 -8.6,1.2 V-7.2 Z" fill="${isHq ? '#26384a' : '#344c63'}" stroke="#dfc07c" stroke-width="1.45"/>
        <line x1="-5.4" y1="5.2" x2="5.4" y2="-5.6" stroke="#f8fafc" stroke-width="1.45" stroke-linecap="round"/>
        <line x1="5.4" y1="5.2" x2="-5.4" y2="-5.6" stroke="#f8fafc" stroke-width="1.45" stroke-linecap="round"/>
        <line x1="-4.6" y1="2.2" x2="-2.2" y2="4.6" stroke="#fbbf24" stroke-width="1.15" stroke-linecap="round"/>
        <line x1="4.6" y1="2.2" x2="2.2" y2="4.6" stroke="#fbbf24" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M 0 -6.2 L 1.4 -1.4 L 6.2 0 L 1.4 1.4 L 0 6.2 L -1.4 1.4 L -6.2 0 L -1.4 -1.4 Z" fill="#fde047" stroke="#0f172a" stroke-width="0.55"/>
        <circle cx="0" cy="0" r="1.3" fill="#ffffff"/>
      </g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(gh.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(36,52,68,0.95)" stroke="#d6b265" stroke-width="1.0" />
        <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#fef08a" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

/**
 * 2) Colossal World Boss Ancient Battlefield Pin: Shattered Crown & Dragon Skull Crest (裂冠龙骸讨伐图钉)
 */
function buildColossalBossArenaAtlasPinSvg(arena, solvedLabel) {
  const pt = projectWorldToAtlas(arena);
  const fullNm = translateProsperityTokensZh(arena.nameZh || '巨神级决战古战场');
  const shortNm = solvedLabel ? solvedLabel.text : (arena.shortName || '巨神古战场');
  const wx = Number(arena.worldX ?? 540);
  const wy = Number(arena.worldY ?? 6.8);
  const wz = Number(arena.worldZ ?? -110);
  const diam = Math.round(Number(arena.diameterM || 116));
  const ringR = clampNum(11.5 + (diam - 85) * 0.09, 11.8, 15.8);
  const km = resolveNodeKingdomMeta(arena);

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 20;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(48, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#991b1b" stroke-width="0.9" stroke-dasharray="2.2 1.4" stroke-opacity="0.82" />`
      : '';

  return `
    <g
      class="atlas-boss-arena-pin atlas-interactive-poi"
      data-atlas-poi-kind="boss_arena"
      data-atlas-poi-scale="boss_arena"
      data-atlas-poi-id="${esc(arena.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="巨神级首领决战古战场"
      data-atlas-poi-desc="${esc(arena.descZh)}"
      data-atlas-poi-rumor="${esc(arena.rumorZh)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-poi-diam="${diam}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="巨神级古战场"
      data-atlas-tip-polity="${esc(km.name)}"
      data-atlas-tip-prosperity="决战环径 ${diam}米"
      data-atlas-tip-garrison="灾厄级太古巨兽与古神化身"
      data-atlas-tip-specialty="传奇龙骸晶核、神铸锻材与特级讨伐功绩"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>巨神级古战场：${esc(fullNm)}（直径 ${diam}m）</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <circle cx="0" cy="0" r="${ringR.toFixed(1)}" fill="rgba(153,27,27,0.13)" stroke="#b91c1c" stroke-width="0.95" stroke-dasharray="3.2 2.2"/>
        <circle cx="0" cy="0" r="9.6" fill="#3b0a0a" stroke="#f87171" stroke-width="1.3"/>
        <path d="M-5.2,-2.2 L-6.6,-6.2 L-2.6,-3.8 L-0.7,-6.8 L-0.3,-3.2 M5.2,-2.2 L6.6,-6.2 L2.6,-3.8 L0.7,-6.8 L0.3,-3.2" fill="#fbbf24" stroke="#290606" stroke-width="0.55"/>
        <path d="M-5.0,-0.6 C-6.4,-2.2 -6.6,-4.0 -5.0,-4.4 C-3.8,-2.6 -2.6,-1.8 0,-1.8 C2.6,-1.8 3.8,-2.6 5.0,-4.4 C6.6,-4.0 6.4,-2.2 5.0,-0.6 L3.3,3.6 L0,7.2 L-3.3,3.6 Z" fill="#fef2f2" stroke="#290606" stroke-width="0.7"/>
        <path d="M -2.8 0.8 L -1.0 1.5 L -2.3 2.5 Z" fill="#ef4444"/>
        <path d="M 2.8 0.8 L 1.0 1.5 L 2.3 2.5 Z" fill="#ef4444"/>
      </g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(arena.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(59,10,10,0.94)" stroke="#f87171" stroke-width="0.95" />
        <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#fde68a" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

/**
 * 3) Cloud Floating Sky Island Pin: Winged Astral-Ring Floating Isle Crest (羽翼星环浮岛图钉)
 */
function buildFloatingSkyIslandAtlasPinSvg(isle, solvedLabel) {
  const pt = projectWorldToAtlas(isle);
  const fullNm = translateProsperityTokensZh(isle.nameZh || '云端浮空仙岛');
  const shortNm = solvedLabel ? solvedLabel.text : (isle.shortName || '云端浮空岛');
  const wx = Number(isle.worldX ?? 95);
  const deckY = Number(isle.deckY ?? 46.0);
  const wz = Number(isle.worldZ ?? -529.5);
  const spanM = Math.round(Number(isle.spanMeters || 38));
  const isMain = Boolean(isle.isMainPantheon);
  const km = resolveNodeKingdomMeta(isle);
  const hayId = `${isle.id || ''} ${isle.archetypeId || ''} ${isle.biomeTheme || ''}`.toLowerCase();
  const isVolcanicIsle = hayId.includes('volcanic') || hayId.includes('crucible');
  const isOceanicIsle = hayId.includes('oceanic') || hayId.includes('lighthouse');
  const isGlacialIsle = hayId.includes('glacial') || hayId.includes('ice_spire');
  const isSylvanLakeIsle = hayId.includes('sylvan') || hayId.includes('inland_lake');

  const coreBg = isVolcanicIsle
    ? '#3b120e'
    : isGlacialIsle
      ? '#0f2942'
      : isSylvanLakeIsle
        ? '#0f3830'
        : '#0c2d48';
  const rimHex = isVolcanicIsle
    ? '#fb923c'
    : isOceanicIsle
      ? '#fde047'
      : isGlacialIsle
        ? '#67e8f9'
        : isSylvanLakeIsle
          ? '#34d399'
          : '#38bdf8';
  const keelHex = isVolcanicIsle
    ? '#f97316'
    : isGlacialIsle
      ? '#a5f3fc'
      : isSylvanLakeIsle
        ? '#6ee7b7'
        : '#7dd3fc';

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 20;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(48, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${isVolcanicIsle ? '#c2410c' : '#0284c7'}" stroke-width="0.9" stroke-dasharray="2.2 1.4" stroke-opacity="0.82" />`
      : '';

  const catLabel = isMain ? '云端万神殿浮空主岛' : `远距云端浮空岛｜${isle.archetypeZh || '白玉浮岛'}`;

  return `
    <g
      class="atlas-sky-island-pin atlas-interactive-poi ${isMain ? 'is-pantheon-main' : ''}"
      data-atlas-poi-kind="sky_island"
      data-atlas-poi-scale="sky_island"
      data-atlas-poi-id="${esc(isle.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(catLabel)}"
      data-atlas-poi-desc="${esc(isle.descZh)}"
      data-atlas-poi-rumor="${esc(isle.rumorZh)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${deckY.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-poi-span="${spanM}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="${isMain ? '云端万神殿主岛' : '远距云端浮空秘境'}"
      data-atlas-tip-polity="${esc(km.name)}"
      data-atlas-tip-prosperity="高程 +${deckY.toFixed(1)}米｜跨度 ${spanM}米"
      data-atlas-tip-garrison="${isMain ? '天穹万神殿古龙与星界圣卫' : '天穹风灵与星羽秘匣'}"
      data-atlas-tip-specialty="${esc(isle.secretArtNameZh || '苍穹星羽与高空飞行秘传')}"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>${esc(catLabel)}：${esc(fullNm)}（高程 +${deckY.toFixed(1)}m，跨度 ${spanM}m）</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <path d="${svgEllipseArcPath(1.2, 8.2, isMain ? '10.5' : '7.5', 2.6)}" fill="rgba(28,36,48,0.24)"/>
        ${isMain ? '<circle cx="0" cy="0" r="14.2" fill="rgba(56,189,248,0.15)" stroke="#fde047" stroke-width="1.0" stroke-dasharray="3.0 1.8"/>' : ''}
        <circle cx="0" cy="0" r="${isMain ? '10.8' : '8.8'}" fill="${coreBg}" stroke="${rimHex}" stroke-width="${isMain ? '1.5' : '1.25'}"/>
        <path d="${svgEllipseArcPath(0, 0.6, isMain ? '11.4' : '9.2', isMain ? '3.8' : '3.0')}" fill="none" stroke="#fde047" stroke-width="${isMain ? '1.3' : '1.05'}"/>
        <path d="M-${isMain ? '10.4' : '8.4'},-0.8 C-${isMain ? '8.2' : '6.6'},-4.4 -${isMain ? '5.4' : '4.2'},-4.2 -${isMain ? '3.6' : '2.8'},-1.4 C-${isMain ? '6.2' : '4.8'},-1.0 -${isMain ? '8.4' : '6.8'},-0.2 -${isMain ? '10.4' : '8.4'},-0.8 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.55"/>
        <path d="M${isMain ? '10.4' : '8.4'},-0.8 C${isMain ? '8.2' : '6.6'},-4.4 ${isMain ? '5.4' : '4.2'},-4.2 ${isMain ? '3.6' : '2.8'},-1.4 C${isMain ? '6.2' : '4.8'},-1.0 ${isMain ? '8.4' : '6.8'},-0.2 ${isMain ? '10.4' : '8.4'},-0.8 Z" fill="#e0f2fe" stroke="#0284c7" stroke-width="0.55"/>
        <path d="${svgClosedPathFromPoints(`-${isMain ? '4.2' : '3.3'},-0.4 0,-${isMain ? '6.8' : '5.4'} ${isMain ? '4.2' : '3.3'},-0.4`)}" fill="#fffbeb" stroke="#1e293b" stroke-width="0.6"/>
        <path d="${svgClosedPathFromPoints(`-${isMain ? '5.0' : '4.0'},-0.2 ${isMain ? '5.0' : '4.0'},-0.2 0,${isMain ? '7.6' : '6.0'}`)}" fill="${keelHex}" stroke="#0f172a" stroke-width="0.65"/>
      </g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(isle.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="${isMain ? 'rgba(12,45,72,0.96)' : 'rgba(236,250,255,0.94)'}" stroke="${isMain ? '#fde047' : rimHex}" stroke-width="${isMain ? '1.15' : '0.95'}" />
        <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="${isMain ? '#fef08a' : '#0c2d48'}" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildLabyrinthGateAtlasSvg(gate) {
  const pt = projectWorldToAtlas(gate.worldPos || gate);
  const rawRk = stripEmojiSafe(gate.difficultyRank || gate.rank || 'E').toUpperCase();
  const GATE_RANK_ZH = { E: '初', D: '丁', C: '丙', B: '乙', A: '甲', S: '圣', SS: '神' };
  const rk = GATE_RANK_ZH[rawRk] || '秘';
  const fullNm = translateProsperityTokensZh(gate.nameZh || gate.name || `${resolveTerm('landmark.deepwell')}迷宫裂隙石门`);
  const wx = Math.round(Number(gate.worldPos?.x ?? gate.worldX ?? 0));
  const wz = Math.round(Number(gate.worldPos?.z ?? gate.worldZ ?? 0));
  const floors = Number(gate.totalFloors || gate.floors || 3);
  return `
    <g
      class="atlas-labyrinth-gate atlas-interactive-poi"
      transform="translate(${pt.x},${pt.y})"
      data-atlas-poi-kind="labyrinth"
      data-atlas-poi-scale="sanctum_dungeon"
      data-atlas-poi-id="${esc(gate.id || fullNm)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(resolveTerm('landmark.deepwell'))}迷宫石门（${esc(rk)}阶）"
      data-atlas-poi-desc="纵深 ${floors} 层的古代巨石迷宫裂隙，驻有高阶魔物守卫与秘宝铭文。"
      data-atlas-poi-rumor="突破底层首领石室可获传奇词缀武具与星界锻材。"
      data-atlas-poi-wx="${wx}"
      data-atlas-poi-wz="${wz}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="迷宫裂隙石门"
      data-atlas-tip-polity="古代${esc(resolveTerm('landmark.deepwell'))}遗迹"
      data-atlas-tip-prosperity="险境 ${esc(rk)} 阶（共 ${floors} 层）"
      data-atlas-tip-garrison="迷宫构装守卫与深渊魔物"
      data-atlas-tip-specialty="秘银词缀装备、古碑残页与奥术晶核"
      data-atlas-tip-coords="${wx}m, ${wz}m"
    >
      <title>迷宫石门：${esc(fullNm)}（${esc(rk)}阶，共${floors}层）</title>
      <path d="M-5.8,5.4 V-1.6 A5.8,5.8 0 0,1 5.8,-1.6 V5.4 Z" fill="#0f172a" stroke="#eab308" stroke-width="1.3"/>
      <path d="M-3.3,5.0 V-1.2 A3.3,3.3 0 0,1 3.3,-1.2 V5.0 Z" fill="#38bdf8" fill-opacity="0.9"/>
      <rect x="-7.0" y="4.5" width="14.0" height="2.0" rx="0.7" fill="#d97706" stroke="#1e1b18" stroke-width="0.6"/>
      <rect x="4.0" y="-8.8" width="11.0" height="7.2" rx="1.4" fill="#1e1b4b" stroke="#38bdf8" stroke-width="0.75"/>
      <text x="9.5" y="-3.2" text-anchor="middle" fill="#7dd3fc" font-size="6.1" font-weight="800">${esc(rk)}</text>
    </g>
  `;
}

function buildSurfaceLabyrinthEntranceAtlasPinSvg(ent, solvedLabel) {
  const pt = projectWorldToAtlas(ent);
  const fullNm = translateProsperityTokensZh(ent.nameZh || '地表迷宫下沉入口');
  const shortNm = solvedLabel ? solvedLabel.text : (ent.shortName || extractConciseAtlasLabelZh(fullNm, ent.id, '迷宫古井'));
  const wx = Number(ent.worldX ?? ent.x ?? 0);
  const wy = Number(ent.worldY ?? ent.y ?? 8.0);
  const wz = Number(ent.worldZ ?? ent.z ?? 0);
  const floor = Number(ent.targetStratumFloor || 1);
  const stratumLabel = ent.stratumLabelZh || `第${floor}层·地下生态迷宫`;
  const safeHouses = ent.safeHousesZh || '半沉石屋壁炉与铁锅歇脚营地';
  const sagaTitle = ent.sagaTitleZh || '《沉没黄金乡的御厨与魔物食谱》';
  const pairedGateId = ent.pairedGateId || 'gate_mill_gorge_starter_rift';

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 18;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#14b8a6" stroke-width="0.9" stroke-dasharray="2.1 1.4" stroke-opacity="0.86" />`
      : '';

  // Stepped Stone Archway + Underground Bioluminescent Mushrooms + Floor Badge Emblem
  const emblemInner = `
    <circle cx="0" cy="0" r="9.6" fill="rgba(13,37,44,0.92)" stroke="#2dd4bf" stroke-width="1.25"/>
    <path d="M-5.8,5.6 V-1.6 A5.8,5.8 0 0,1 5.8,-1.6 V5.6 Z" fill="#0f172a" stroke="#eab308" stroke-width="1.25"/>
    <rect x="-3.4" y="-0.4" width="6.8" height="1.5" fill="#64748b"/>
    <rect x="-4.1" y="1.5" width="8.2" height="1.6" fill="#94a3b8"/>
    <rect x="-4.8" y="3.5" width="9.6" height="1.8" fill="#cbd5e1"/>
    <line x1="-5.2" y1="5.4" x2="-5.2" y2="2.8" stroke="#ccfbf1" stroke-width="0.95"/>
    <path d="M-7.2,3.0 C-7.2,0.8 -3.2,0.8 -3.2,3.0 Z" fill="#2dd4bf" stroke="#ecfeff" stroke-width="0.55"/>
    <line x1="4.8" y1="5.4" x2="4.8" y2="3.2" stroke="#ccfbf1" stroke-width="0.9"/>
    <path d="M2.9,3.4 C2.9,1.3 6.7,1.3 6.7,3.4 Z" fill="#38bdf8" stroke="#ecfeff" stroke-width="0.55"/>
    <circle cx="0" cy="-3.4" r="1.25" fill="#fde047"/>
    <rect x="4.0" y="-9.2" width="10.4" height="6.8" rx="1.4" fill="#0f2930" stroke="#2dd4bf" stroke-width="0.8"/>
    <text x="9.2" y="-4.1" text-anchor="middle" fill="#99f6e4" font-size="5.8" font-weight="900">F${floor}</text>
  `;

  return `
    <g
      class="atlas-labyrinth-surface-entrance atlas-interactive-poi"
      data-atlas-poi-kind="labyrinth_surface_entrance"
      data-atlas-poi-scale="labyrinth_surface_entrance"
      data-atlas-poi-id="${esc(ent.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="地表下沉迷宫入口（F${floor}）"
      data-atlas-poi-desc="${esc(ent.descZh)}"
      data-atlas-poi-rumor="${esc(ent.rumorZh)}"
      data-atlas-poi-stratum="${esc(stratumLabel)}"
      data-atlas-poi-stratum-floor="${floor}"
      data-atlas-poi-stratum-id="${esc(ent.targetStratumId || `stratum_0${floor}`)}"
      data-atlas-poi-safehouses="${esc(safeHouses)}"
      data-atlas-poi-saga="${esc(sagaTitle)}"
      data-atlas-poi-gate-id="${esc(pairedGateId)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="地表迷宫生态入口"
      data-atlas-tip-polity="${esc(sagaTitle)}"
      data-atlas-tip-prosperity="${esc(stratumLabel)}"
      data-atlas-tip-garrison="${esc(safeHouses)}"
      data-atlas-tip-specialty="${esc(ent.surfaceSpecialtyZh || '迷宫魔物食材与地下遗物')}"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>地表迷宫入口：${esc(fullNm)}（直通${esc(stratumLabel)}）</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">${emblemInner}</g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(ent.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(13,42,48,0.95)" stroke="#2dd4bf" stroke-width="0.95" />
        <text data-atlas-label="1" x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#ccfbf1" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildIsekaiSummoningRingAtlasPinSvg(ring, solvedLabel) {
  const pt = projectWorldToAtlas(ring);
  const fullNm = translateProsperityTokensZh(ring.nameZh || '异界六芒召唤古环');
  const shortNm = solvedLabel ? solvedLabel.text : (ring.shortName || '异界六芒环');
  const wx = Number(ring.worldX ?? 0);
  const wy = Number(ring.worldY ?? 15.0);
  const wz = Number(ring.worldZ ?? 0);
  const floor = Number(ring.stratumFloor || 6);

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 18;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#60a5fa" stroke-width="0.88" stroke-dasharray="2.1 1.4" stroke-opacity="0.85" />`
      : '';

  const emblemInner = `
    <circle cx="0" cy="0" r="9.2" fill="rgba(21,25,54,0.94)" stroke="#60a5fa" stroke-width="1.25"/>
    <circle cx="0" cy="0" r="7.0" fill="none" stroke="#fbbf24" stroke-width="0.7" stroke-dasharray="1.8 1.2"/>
    <path d="M 0 -6.2 L 5.4 3.1 L -5.4 3.1 Z" fill="none" stroke="#fde047" stroke-width="1.15"/>
    <path d="M 0 6.2 L 5.4 -3.1 L -5.4 -3.1 Z" fill="none" stroke="#38bdf8" stroke-width="1.15"/>
    <circle cx="0" cy="0" r="1.9" fill="#c084fc" stroke="#ffffff" stroke-width="0.55"/>
  `;

  return `
    <g
      class="atlas-isekai-summon-ring atlas-interactive-poi"
      data-atlas-poi-kind="isekai_summon_ring"
      data-atlas-poi-scale="isekai_summon_ring"
      data-atlas-poi-id="${esc(ring.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="异界六芒召唤古环"
      data-atlas-poi-desc="${esc(ring.descZh)}"
      data-atlas-poi-rumor="${esc(ring.rumorZh)}"
      data-atlas-poi-stratum="${esc(ring.stratumLabelZh)}"
      data-atlas-poi-stratum-floor="${floor}"
      data-atlas-poi-safehouses="${esc(ring.safeHousesZh)}"
      data-atlas-poi-saga="${esc(ring.sagaTitleZh)}"
      data-atlas-poi-gate-id="${esc(ring.pairedGateId || 'gate_abyss_cinder_aincrad_citadel')}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="异界六芒召唤古环"
      data-atlas-tip-polity="${esc(ring.sagaTitleZh)}"
      data-atlas-tip-prosperity="${esc(ring.stratumLabelZh)}"
      data-atlas-tip-garrison="${esc(ring.safeHousesZh)}"
      data-atlas-tip-specialty="微积分阻尼碑文与异界相位共鸣"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>异界六芒召唤古环：${esc(fullNm)} (${Math.round(wx)}m, ${Math.round(wz)}m)</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">${emblemInner}</g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(ring.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(23,27,58,0.95)" stroke="#60a5fa" stroke-width="0.92" />
        <text data-atlas-label="1" x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#e0e7ff" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildHomesteadAtlasSvg(hs, solvedLabel) {
  const pt = projectWorldToAtlas(hs);
  const fullNm = translateProsperityTokensZh(hs.name || hs.nameZh || '向阳河湾农牧庄园');
  const shortNm = solvedLabel ? solvedLabel.text : extractConciseAtlasLabelZh(fullNm, hs.id, hs.shortName);
  const wx = Number(hs.worldX ?? hs.x ?? -24.5);
  const wz = Number(hs.worldZ ?? hs.z ?? 14.5);

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 18;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  let leaderSvg = '';
  if (solvedLabel && solvedLabel.displaced) {
    leaderSvg = `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#781f1c" stroke-width="0.85" stroke-dasharray="2 1.4" stroke-opacity="0.78" />`;
  }

  return `
    <g
      class="atlas-homestead-marker atlas-interactive-poi"
      data-atlas-poi-kind="homestead"
      data-atlas-poi-scale="village"
      data-atlas-poi-id="${esc(hs.id || 'homestead_mill_gorge_riverbend')}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="田园农牧庄园"
      data-atlas-poi-desc="铺设碎石镶边橡木庭院沃土基台的十二垄良田与红顶谷仓牧场，放牧绵羊、花斑奶牛与聪慧边境牧羊犬。"
      data-atlas-poi-rumor="当季作物享丰产加成，收获的星级食材可直供铁锅烹饪与十二城商贸。"
      data-atlas-poi-wx="${wx}"
      data-atlas-poi-wz="${wz}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="田园农牧庄园"
      data-atlas-tip-polity="自由冒险者私家庄园"
      data-atlas-tip-prosperity="富庶安宁 (沃土良田 12 垄)"
      data-atlas-tip-garrison="边境牧羊犬麦穗与庄园老管家"
      data-atlas-tip-specialty="金穗冬麦、翠峡番茄、鲜牛奶与精品白羊毛"
      data-atlas-tip-coords="${wx.toFixed(1)}m, ${wz.toFixed(1)}m"
    >
      <title>田园农牧庄园：${esc(fullNm)} (${wx.toFixed(1)}m, ${wz.toFixed(1)}m)</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <circle cx="0" cy="0" r="8.8" fill="rgba(120,53,15,0.24)" stroke="#d97706" stroke-width="1.1" stroke-dasharray="2.4 1.6"/>
        <path d="M 0 -6.4 L 6.4 -1.1 L 5.0 5.4 L -5.0 5.4 L -6.4 -1.1 Z" fill="#b91c1c" stroke="#fef08a" stroke-width="1.2"/>
        <rect x="-2.2" y="0.4" width="4.4" height="4.8" fill="#fde68a" stroke="#451a03" stroke-width="0.65"/>
      </g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(hs.id || shortNm)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="rgba(252,243,219,0.94)" stroke="#8c2d19" stroke-width="0.9" />
        <text x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="#6e1815" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildEncounterBeaconAtlasSvg(enc) {
  const pt = projectWorldToAtlas(enc.worldPos || enc);
  const title = translateProsperityTokensZh(enc.titleZh || enc.title || '动态世界奇遇');
  const wx = Number(enc.worldPos?.x ?? enc.worldX ?? 26.5);
  const wz = Number(enc.worldPos?.z ?? enc.worldZ ?? 16.5);
  return `
    <g
      class="atlas-encounter-beacon atlas-interactive-poi"
      transform="translate(${pt.x},${pt.y})"
      data-atlas-poi-kind="encounter"
      data-atlas-poi-scale="village"
      data-atlas-poi-id="${esc(enc.encounterId || enc.id || title)}"
      data-atlas-poi-title="${esc(title)}"
      data-atlas-poi-cat="动态世界奇遇信标"
      data-atlas-poi-desc="${esc(translateProsperityTokensZh(enc.subtitleZh || '大地人与自由冒险者交汇的动态事件微剧场，可通过厨艺、契约智谋、公会特权或战术破局。'))}"
      data-atlas-poi-rumor="成功破局可扭转聚落兴衰度，并缔结每日免税分红契约或顿悟口传秘技。"
      data-atlas-poi-wx="${wx}"
      data-atlas-poi-wz="${wz}"
      data-atlas-tip-title="${esc(title)}"
      data-atlas-tip-cat="动态世界奇遇"
      data-atlas-tip-polity="${esc(resolveTerm('region.four_realms'))}自由边疆"
      data-atlas-tip-prosperity="活跃事件信标"
      data-atlas-tip-garrison="大地人当事方与巡游冒险者"
      data-atlas-tip-specialty="免税商契、口传秘技与聚落繁荣度加成"
      data-atlas-tip-coords="${wx.toFixed(1)}m, ${wz.toFixed(1)}m"
    >
      <title>动态世界奇遇：${esc(title)} (${wx.toFixed(1)}m, ${wz.toFixed(1)}m)</title>
      <circle cx="0" cy="0" r="8.4" fill="rgba(234,179,8,0.22)" stroke="#dc2626" stroke-width="1.1" stroke-dasharray="2.8 1.8"/>
      <path d="M 0 -6.5 L 2.0 -2.0 L 6.5 0 L 2.0 2.0 L 0 6.5 L -2.0 2.0 L -6.5 0 L -2.0 -2.0 Z" fill="#fbbf24" stroke="#7f1d1d" stroke-width="1.05"/>
      <circle cx="0" cy="0" r="1.7" fill="#ffffff"/>
    </g>
  `;
}

function buildCaravanWheelSvg(cv) {
  const { x, y, color, label } = cv;
  return `
    <g
      class="atlas-caravan-wheel"
      transform="translate(${x},${y})"
      data-atlas-tip-title="${esc(label)}"
      data-atlas-tip-cat="巡行商队与卫戍军列"
      data-atlas-tip-polity="官道实时巡弋编队"
      data-atlas-tip-prosperity="商路畅通"
      data-atlas-tip-garrison="${esc(label)}"
      data-atlas-tip-specialty="大宗紧缺特产护运与行商情报"
    >
      <title>巡行商队：${esc(label)}</title>
      <circle cx="0" cy="0" r="6.8" fill="rgba(30,22,14,0.84)" stroke="${esc(color)}" stroke-width="1.1" />
      <circle cx="0" cy="0" r="4.4" fill="none" stroke="#f5d996" stroke-width="1.0" />
      <line x1="-4.4" y1="0" x2="4.4" y2="0" stroke="#f5d996" stroke-width="0.8" />
      <line x1="0" y1="-4.4" x2="0" y2="4.4" stroke="#f5d996" stroke-width="0.8" />
      <circle cx="0" cy="0" r="1.4" fill="#781f1c" stroke="#fff0c2" stroke-width="0.55" />
    </g>
  `;
}

function buildHydrologyLandmarkAtlasPinSvg(hl, solvedLabel) {
  const pt = projectWorldToAtlas(hl);
  const fullNm = translateProsperityTokensZh(hl.nameZh || '山海水文奇观');
  const shortNm = solvedLabel ? solvedLabel.text : (hl.shortName || '水文奇观');
  const wx = Number(hl.worldX ?? 0);
  const wy = Number(hl.worldY ?? 8.0);
  const wz = Number(hl.worldZ ?? 0);
  const hKind = String(hl.hydrologyKind || 'upstream_waterfall_terrace');
  const isWaterfall = hKind === 'upstream_waterfall_terrace';
  const isDelta = hKind === 'estuary_sandbar_delta';

  const catLabel = isWaterfall
    ? '高山阶梯跌水瀑布'
    : isDelta
      ? '入海辫状沙洲三角洲'
      : '外洋玄武海蚀礁湾';
  const fillBg = isWaterfall ? 'rgba(22,56,76,0.94)' : isDelta ? 'rgba(66,53,31,0.94)' : 'rgba(25,52,66,0.94)';
  const strokeHex = isWaterfall ? '#7ec8e8' : isDelta ? '#d8b774' : '#89c7d9';
  const textHex = isWaterfall ? '#e8f7fd' : isDelta ? '#fbf0d1' : '#e6f6fa';

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 17;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${strokeHex}" stroke-width="0.85" stroke-dasharray="2.1 1.4" stroke-opacity="0.82" />`
      : '';

  const emblemInner = isWaterfall
    ? `
        <circle cx="0" cy="0" r="8.2" fill="#173a4f" stroke="#7ec8e8" stroke-width="1.2"/>
        <line x1="-4.8" y1="-4.2" x2="4.8" y2="-4.2" stroke="#d8c39e" stroke-width="1.3" stroke-linecap="round"/>
        <line x1="-2.8" y1="-3.4" x2="-2.8" y2="3.4" stroke="#e6f7fd" stroke-width="1.25" stroke-linecap="round"/>
        <line x1="0" y1="-3.4" x2="0" y2="4.0" stroke="#ffffff" stroke-width="1.35" stroke-linecap="round"/>
        <line x1="2.8" y1="-3.4" x2="2.8" y2="3.4" stroke="#e6f7fd" stroke-width="1.25" stroke-linecap="round"/>
        <path d="M-4.6,4.6 Q-2.2,3.0 0,4.6 T4.6,4.6" fill="none" stroke="#8fd4f2" stroke-width="1.05" stroke-linecap="round"/>
      `
    : isDelta
      ? `
        <circle cx="0" cy="0" r="8.2" fill="#3a2f1c" stroke="#d8b774" stroke-width="1.2"/>
        <path d="M 0 -5.0 L -5.2 3.8 L 5.2 3.8 Z" fill="#d9be86" stroke="#27506b" stroke-width="0.75"/>
        <path d="M0,-4.8 L-2.4,3.8 M0,-4.8 L2.4,3.8 M0,-4.8 L0,4.2" stroke="#5399bf" stroke-width="1.05" stroke-linecap="round"/>
      `
      : `
        <circle cx="0" cy="0" r="8.2" fill="#1a3747" stroke="#89c7d9" stroke-width="1.2"/>
        <path d="M -3.6 3.4 L -2.0 -4.4 L -0.3 3.4 Z" fill="#cfc3ac" stroke="#2c221b" stroke-width="0.65"/>
        <path d="M 0.6 3.4 L 2.4 -3.2 L 4.1 3.4 Z" fill="#bfb197" stroke="#2c221b" stroke-width="0.65"/>
        <path d="M-5.2,4.2 Q-2.6,2.6 0,4.2 T5.2,4.2" fill="none" stroke="#dff4fc" stroke-width="1.05" stroke-linecap="round"/>
      `;

  return `
    <g
      class="atlas-hydrology-pin atlas-interactive-poi"
      data-atlas-poi-kind="hydrology_landmark"
      data-atlas-poi-scale="hydrology_landmark"
      data-atlas-poi-id="${esc(hl.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(catLabel)}"
      data-atlas-poi-desc="${esc(hl.descZh)}"
      data-atlas-poi-rumor="${esc(hl.rumorZh)}"
      data-atlas-poi-morphology="${esc(catLabel)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="${esc(catLabel)}"
      data-atlas-tip-polity="${esc(resolveTerm('region.four_realms'))}山海水系奇观"
      data-atlas-tip-prosperity="${isWaterfall ? `落差 ${Number(hl.dropM || 7).toFixed(1)}米` : `水域半径 ${Math.round(Number(hl.radiusM || 90))}米`}"
      data-atlas-tip-garrison="溪涧水灵、冷鳞鱼群与巡岸水鸟"
      data-atlas-tip-specialty="冰脉灵苔、河口海贝与水轮动力"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>${esc(catLabel)}：${esc(fullNm)} (${Math.round(wx)}m, ${Math.round(wz)}m)</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">${emblemInner}</g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(hl.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="${fillBg}" stroke="${strokeHex}" stroke-width="0.92" />
        <text data-atlas-label="1" x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="${textHex}" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildGrandWaystationAtlasPinSvg(ws, solvedLabel) {
  const pt = projectWorldToAtlas(ws);
  const fullNm = translateProsperityTokensZh(ws.nameZh || '官道车马大驿馆');
  const shortNm = solvedLabel ? solvedLabel.text : (ws.shortName || '车马大驿');
  const wx = Number(ws.worldX ?? 0);
  const wy = Number(ws.worldY ?? 8.0);
  const wz = Number(ws.worldZ ?? 0);
  const isLighthouse = ws.waystationKind === 'coastal_lighthouse';
  const scaleKey = isLighthouse ? 'coastal_lighthouse' : 'coaching_inn';
  const catLabel = isLighthouse ? '海岸断崖领航灯塔' : '官道枢纽车马大驿馆';
  const fillBg = isLighthouse ? 'rgba(18,44,68,0.95)' : 'rgba(62,36,20,0.95)';
  const strokeHex = isLighthouse ? '#84cbe8' : '#deb062';
  const textHex = isLighthouse ? '#fef08a' : '#fbead0';

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 17;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${strokeHex}" stroke-width="0.85" stroke-dasharray="2.1 1.4" stroke-opacity="0.82" />`
      : '';

  const emblemInner = isLighthouse
    ? `
        <circle cx="0" cy="0" r="8.6" fill="#132e46" stroke="#84cbe8" stroke-width="1.25"/>
        <line x1="-6.4" y1="-3.4" x2="-2.2" y2="-3.4" stroke="#fde047" stroke-width="1.1" stroke-linecap="round"/>
        <line x1="2.2" y1="-3.4" x2="6.4" y2="-3.4" stroke="#fde047" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M -2.4 5.4 L -1.3 -2.2 L 1.3 -2.2 L 2.4 5.4 Z" fill="#f8fafc" stroke="#1e293b" stroke-width="0.65"/>
        <rect x="-1.8" y="0.6" width="3.6" height="1.9" fill="#9e2a25"/>
        <circle cx="0" cy="-3.6" r="1.7" fill="#fde047"/>
      `
    : `
        <circle cx="0" cy="0" r="8.4" fill="#3d2414" stroke="#deb062" stroke-width="1.25"/>
        <path d="M -5.4 -0.4 L 0 -5.2 L 5.4 -0.4 Z" fill="#9e3d22" stroke="#f7e4bc" stroke-width="0.7"/>
        <rect x="-4.0" y="-0.4" width="8.0" height="5.0" fill="#efe0be" stroke="#3b2313" stroke-width="0.65"/>
        <circle cx="0" cy="2.0" r="1.45" fill="#f5b841"/>
      `;

  return `
    <g
      class="atlas-waystation-pin atlas-interactive-poi"
      data-atlas-poi-kind="${scaleKey}"
      data-atlas-poi-scale="${scaleKey}"
      data-atlas-poi-id="${esc(ws.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(catLabel)}"
      data-atlas-poi-desc="${esc(ws.descZh)}"
      data-atlas-poi-rumor="${esc(ws.rumorZh)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="${esc(catLabel)}"
      data-atlas-tip-polity="${isLighthouse ? `${esc(resolveTerm('region.longbay_coast'))}海事领航署` : `${esc(resolveTerm('region.four_realms'))}官道驿传盟`}"
      data-atlas-tip-prosperity="${isLighthouse ? '长明菲涅尔航标' : '三楹车马换乘大站'}"
      data-atlas-tip-garrison="${isLighthouse ? '守塔人与巡岸水手' : '驿丞、铁匠与护镖商客'}"
      data-atlas-tip-specialty="${isLighthouse ? '暗礁海图与潮汐航标' : '精麦草料、热汤客房与驼马换乘'}"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>${esc(catLabel)}：${esc(fullNm)} (${Math.round(wx)}m, ${Math.round(wz)}m)</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">${emblemInner}</g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(ws.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="${fillBg}" stroke="${strokeHex}" stroke-width="0.92" />
        <text data-atlas-label="1" x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="${textHex}" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

function buildRoyalPatrolAndSkirmishAtlasPinSvg(ps, solvedLabel) {
  const pt = projectWorldToAtlas(ps);
  const fullNm = translateProsperityTokensZh(ps.nameZh || '皇家官道巡逻队');
  const shortNm = solvedLabel ? solvedLabel.text : (ps.shortName || '皇家巡逻');
  const wx = Number(ps.worldX ?? 0);
  const wy = Number(ps.worldY ?? 10.0);
  const wz = Number(ps.worldZ ?? 0);
  const isSkirmish = Boolean(ps.isSkirmish);
  const isNeutral = ps.patrolKind === 'neutral_patrol';

  const routeSvg =
    Array.isArray(ps.routeWaypoints) && ps.routeWaypoints.length >= 2
      ? `<path d="${projectWorldPolylineSvg(ps.routeWaypoints, false)}" fill="none" stroke="${isSkirmish ? '#b83c28' : isNeutral ? '#b8843b' : '#325a82'}" stroke-width="1.35" stroke-dasharray="3.4 2.4" stroke-opacity="0.72" />`
      : '';

  const catLabel = isSkirmish
    ? '官道巡逻遭遇交锋战'
    : isNeutral
      ? '中立盟邦双峰驼护镖队'
      : '跨城皇家铁骑巡逻队';
  const fillBg = isSkirmish
    ? 'rgba(68,20,18,0.95)'
    : isNeutral
      ? 'rgba(62,44,22,0.95)'
      : 'rgba(28,48,72,0.95)';
  const strokeHex = isSkirmish ? '#e88b5a' : isNeutral ? '#d9a557' : '#8cb8de';
  const textHex = isSkirmish ? '#fde68a' : '#f7ead0';

  const lx = solvedLabel ? solvedLabel.x : pt.x;
  const ly = solvedLabel ? solvedLabel.y : pt.y + 17;
  const pillW = solvedLabel ? solvedLabel.width : Math.max(46, shortNm.length * 9.4 + 10);
  const pillH = solvedLabel ? solvedLabel.height : 13.6;
  const pillLeft = solvedLabel ? solvedLabel.left : Number((lx - pillW * 0.5).toFixed(1));
  const pillTop = solvedLabel ? solvedLabel.top : Number((ly - pillH * 0.5).toFixed(1));

  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${strokeHex}" stroke-width="0.88" stroke-dasharray="2.1 1.4" stroke-opacity="0.84" />`
      : '';

  const emblemInner = isSkirmish
    ? `
        <circle cx="0" cy="0" r="10.4" fill="rgba(184,60,40,0.20)" stroke="#d95f3b" stroke-width="0.9" stroke-dasharray="2.6 1.8"/>
        <circle cx="0" cy="0" r="8.4" fill="#471614" stroke="#f0b35e" stroke-width="1.3"/>
        <line x1="-4.8" y1="4.6" x2="4.8" y2="-4.6" stroke="#fbf3e4" stroke-width="1.65" stroke-linecap="round"/>
        <line x1="4.8" y1="4.6" x2="-4.8" y2="-4.6" stroke="#fbf3e4" stroke-width="1.65" stroke-linecap="round"/>
        <circle cx="0" cy="0" r="2.0" fill="#e85d38" stroke="#fef08a" stroke-width="0.7"/>
      `
    : `
        <circle cx="0" cy="0" r="8.4" fill="${isNeutral ? '#473219' : '#1d3652'}" stroke="${strokeHex}" stroke-width="1.25"/>
        <path d="M0,-5.2 L4.4,-3.2 V0.8 C4.4,3.4 2.4,5.0 0,5.8 C-2.4,5.0 -4.4,3.4 -4.4,0.8 V-3.2 Z" fill="${isNeutral ? '#c48b3f' : '#3a6694'}" stroke="#fbe8bd" stroke-width="0.85"/>
        <circle cx="0" cy="-0.4" r="1.45" fill="#fef08a"/>
      `;

  return `
    <g
      class="atlas-patrol-skirmish-pin atlas-interactive-poi ${isSkirmish ? 'is-active-skirmish' : 'is-friendly-patrol'}"
      data-atlas-poi-kind="patrol_skirmish"
      data-atlas-poi-scale="patrol_skirmish"
      data-atlas-poi-id="${esc(ps.id)}"
      data-atlas-poi-title="${esc(fullNm)}"
      data-atlas-poi-cat="${esc(catLabel)}"
      data-atlas-poi-desc="${esc(ps.descZh)}"
      data-atlas-poi-rumor="${esc(ps.rumorZh)}"
      data-atlas-poi-faction="${esc(ps.factionNameZh || catLabel)}"
      data-atlas-poi-wx="${wx.toFixed(1)}"
      data-atlas-poi-wy="${wy.toFixed(1)}"
      data-atlas-poi-wz="${wz.toFixed(1)}"
      data-atlas-tip-title="${esc(fullNm)}"
      data-atlas-tip-cat="${esc(catLabel)}"
      data-atlas-tip-polity="${esc(ps.factionNameZh || '城际联防编队')}"
      data-atlas-tip-prosperity="${isSkirmish ? '交锋激战中｜可驰援破敌' : '官道正常巡弋护航'}"
      data-atlas-tip-garrison="${esc(ps.friendlyForceZh || fullNm)}"
      data-atlas-tip-specialty="${esc(ps.hostileForceZh || '护卫过境商帮与通关核验')}"
      data-atlas-tip-coords="${Math.round(wx)}m, ${Math.round(wz)}m"
    >
      <title>${esc(catLabel)}：${esc(fullNm)} (${Math.round(wx)}m, ${Math.round(wz)}m)</title>
      ${routeSvg}
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">${emblemInner}</g>
      ${solvedLabel ? `<g
        class="atlas-solved-label-pill"
        data-label-id="${esc(ps.id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.2" fill="${fillBg}" stroke="${strokeHex}" stroke-width="0.95" />
        <text data-atlas-label="1" x="${lx}" y="${(ly + 3.2).toFixed(1)}" text-anchor="middle" fill="${textHex}" font-size="8.2" font-weight="800">${esc(shortNm)}</text>
      </g>` : ''}
    </g>
  `;
}

let _activeAtlasCompassWaypoint = null;

export function setActiveAtlasCompassWaypoint(waypointSpec = null) {
  if (!waypointSpec || typeof waypointSpec !== 'object') {
    _activeAtlasCompassWaypoint = null;
    return null;
  }
  const wx = Number(waypointSpec.worldX ?? waypointSpec.x ?? 0);
  const wy = Number(waypointSpec.worldY ?? waypointSpec.y ?? 6.0);
  const wz = Number(waypointSpec.worldZ ?? waypointSpec.z ?? 0);
  _activeAtlasCompassWaypoint = Object.freeze({
    id: String(waypointSpec.id || waypointSpec.regionId || 'waypoint_target'),
    title: stripEmojiSafe(String(waypointSpec.title || '罗盘路标')).replace(/\s*·\s*/g, ''),
    scaleKey: String(waypointSpec.scaleKey || 'market_town'),
    worldX: Number(wx.toFixed(1)),
    worldY: Number.isFinite(wy) ? Number(wy.toFixed(1)) : 6.0,
    worldZ: Number(wz.toFixed(1)),
    updatedAtMs: Date.now()
  });
  const app = getLiveAppSafe();
  if (app) {
    app.activeCompassWaypoint = _activeAtlasCompassWaypoint;
    app.hud?.setCompassWaypoint?.(_activeAtlasCompassWaypoint);
  }
  return _activeAtlasCompassWaypoint;
}

export function getActiveAtlasCompassWaypoint() {
  return _activeAtlasCompassWaypoint;
}

export function clearActiveAtlasCompassWaypoint() {
  _activeAtlasCompassWaypoint = null;
  const app = getLiveAppSafe();
  if (app && app.activeCompassWaypoint) {
    app.activeCompassWaypoint = null;
  }
  return true;
}

export function resolveLandmarkVoxelIconId(node = {}) {
  if (node.voxelIconId) return resolvePolychromeVoxelIconId(node.voxelIconId);
  const scKey = String(node._scale?.scaleKey || node.settlementType || node.category || '').toLowerCase();
  const nm = String(node._fullName || node._name || node.nameZh || '');
  if (scKey === 'mineral_belt') return 'tool_iron_pickaxe';
  if (scKey === 'pet_emporium') return nm.includes('猫') || nm.includes('狐') ? 'pet_tabby_cat' : 'pet_hound_dog';
  if (scKey === 'coaching_inn' || scKey === 'coaching_relay_post' || nm.includes('车马') || nm.includes('大驿')) return 'furn_caravan_covered_wagon';
  if (scKey === 'coastal_harbor_port' || nm.includes('港') || nm.includes('码头')) return 'ship_iron_anchor';
  if (scKey === 'offshore_pelagic_island') {
    if (nm.includes('灯塔')) return 'ship_harbor_lighthouse';
    if (nm.includes('沉船')) return 'furn_ironbound_treasure_chest';
    return 'ship_lateen_sloop';
  }
  if (scKey === 'coastal_lighthouse' || nm.includes('灯塔')) return 'ship_harbor_lighthouse';
  if (scKey === 'leased_premises') {
    if (nm.includes('铁匠') || nm.includes('工坊')) return 'furn_blacksmith_iron_anvil';
    if (nm.includes('船坞') || nm.includes('栈房')) return 'ship_cargo_bale_net';
    if (nm.includes('药')) return 'furn_alchemy_distiller_table';
    return 'furn_for_rent_wooden_sign';
  }
  if (scKey === 'subterranean_faction_enclave') {
    if (nm.includes('熔炉') || nm.includes('矿轨')) return 'furn_blacksmith_iron_anvil';
    if (nm.includes('热汤')) return 'hud_campfire_rest';
    if (nm.includes('星轨')) return 'tool_brass_compass';
    return 'hud_labyrinth_stone_gate';
  }
  if (scKey === 'labyrinth_surface_entrance' || scKey === 'isekai_summon_ring') return 'hud_labyrinth_stone_gate';
  if (scKey === 'guild_hall') return 'item_guild_plaque_s';
  if (scKey === 'royal_capital' || scKey === 'fortress_citadel') return 'arm_tower_kite_shield';
  if (scKey === 'sky_island') return 'tool_brass_compass';
  if (scKey === 'village' || scKey === 'homestead') return 'tool_camping_tent';
  if (scKey === 'neutral_enclave') return 'tool_merchant_balance_scales';
  if (scKey === 'hostile_domain' || scKey === 'boss_arena') return 'furn_ironbound_treasure_chest';
  return resolvePolychromeVoxelIconId(ATLAS_SCALE_VOXEL_ICON_MAP[scKey] || 'furn_oak_shop_counter');
}

function clampStrictZhChars(str = '', maxLen = 6) {
  const clean = stripEmojiSafe(String(str || ''))
    .replace(/\s*·\s*/g, '')
    .replace(/[（(][^）)]*[）)]/g, '')
    .replace(/\s+/g, '')
    .trim();
  const arr = Array.from(clean);
  return arr.length <= maxLen ? clean : arr.slice(0, maxLen).join('');
}

function resolveDossierPolityAndSpecialtyTagsZh(node, sc, km) {
  const scKey = sc?.scaleKey || 'market_town';
  if (Array.isArray(node.qualTagsZh) && node.qualTagsZh.length >= 2) {
    return [
      clampStrictZhChars(node.qualTagsZh[0], 4) || '山海要地',
      clampStrictZhChars(node.qualTagsZh[1], 4) || '风物特产'
    ];
  }
  const pid = String(node.polityId || km?.id || '').toLowerCase();
  const polityTag =
    pid.includes('copper')
      ? '铜砧山邦'
      : pid.includes('emerald')
        ? '翠环林邦'
        : pid.includes('iron')
          ? '铁荆北境'
          : '晨辉王邦';
  const specialtyByPolity =
    pid.includes('copper')
      ? '精煤重铁'
      : pid.includes('emerald')
        ? '灵木草药'
        : pid.includes('iron')
          ? '秘银毛皮'
          : '丝绒精麦';

  if (scKey === 'mineral_belt') {
    return [`${node.minPickaxeRank || 1}阶矿带`, clampStrictZhChars(node.oreNameZh || '露天富矿', 4)];
  }
  if (scKey === 'coastal_harbor_port') return [polityTag, '远洋商港'];
  if (scKey === 'offshore_pelagic_island') return ['外海群岛', '顺风海图'];
  if (scKey === 'leased_premises') return [node.isLeasedByPlayer ? '我的租产' : '街市招租', '亲临陈设'];
  if (scKey === 'pet_emporium') return [polityTag, '伴宠口粮'];
  if (scKey === 'subterranean_faction_enclave') return [`地下${node.targetStratumFloor || 2}层`, '稀疏飞地'];
  if (scKey === 'labyrinth_surface_entrance' || scKey === 'isekai_summon_ring') {
    return [`直通${node.targetStratumFloor || 1}层`, '地下裂隙'];
  }
  if (scKey === 'coaching_inn' || scKey === 'coaching_relay_post') return [polityTag, '四轮驿车'];
  if (scKey === 'village') return [polityTag, '田园小村'];
  return [polityTag, specialtyByPolity];
}

function resolveDossierScaleAndFacilityLineZh(node, sc) {
  const scKey = sc?.scaleKey || 'market_town';
  if (scKey === 'royal_capital') {
    return '王都巨城：设拍卖行牢狱成衣乐坊酒楼，通驿车';
  }
  if (scKey === 'market_town') {
    const coachOk = checkSettlementStagecoachEligibility(node._id || node.id);
    return coachOk.eligible
      ? '中型集镇：设六行店铺与官道车马大驿，通班车'
      : '商业集镇：设六行实体店铺，车马往来互市';
  }
  if (scKey === 'village') {
    return '偏远小村：仅村口古井杂货摊，泥路不通驿马车';
  }
  if (scKey === 'coaching_inn' || scKey === 'coaching_relay_post') {
    return '官道大驿：换马修车歇脚，连通王都集镇驿马车';
  }
  if (scKey === 'coastal_harbor_port') {
    return '沿海商港：深水长栈码头，乘顺风航向外海八岛';
  }
  if (scKey === 'offshore_pelagic_island') {
    return '外海群岛：远洋潜礁孤岛，需自沿海商港扬帆抵近';
  }
  if (scKey === 'mineral_belt') {
    const oreShort = clampStrictZhChars(node.oreNameZh || '富集原矿', 4);
    return `地质矿带：产${oreShort}，需亲携矿镐采掘冶炼`;
  }
  if (scKey === 'leased_premises') {
    return node.isLeasedByPlayer
      ? '我的租产：已签约铺院，需亲临陈设家具与驻宠'
      : '招租铺院：空置待租，需亲临掌柜签约布置陈设';
  }
  if (scKey === 'pet_emporium') {
    return '萌宠兽舍：育伴宠与口粮，需亲临挑选领养互动';
  }
  if (scKey === 'subterranean_faction_enclave') {
    return '地下飞地：稀疏四势力聚落，经裂隙古井往返互市';
  }
  if (scKey === 'labyrinth_surface_entrance' || scKey === 'isekai_summon_ring') {
    const fl = Number(node.targetStratumFloor || 1);
    return `地下入口：通地下${fl}层，连接稀疏地下四势力`;
  }
  if (scKey === 'guild_hall') {
    return '冒险公会：签发悬赏与晋升，需亲临柜台接取';
  }
  if (scKey === 'neutral_enclave') {
    return '中立盟邦：停战互市营盘，需亲临交涉与雇驮驼';
  }
  if (scKey === 'hostile_domain' || scKey === 'boss_arena') {
    return '高危禁地：强敌首领盘踞，需整备兵甲亲往讨伐';
  }
  if (scKey === 'sky_island') {
    return '云端浮岛：高空浮空秘境，需乘飞骑拔升登岛';
  }
  if (scKey === 'fortress_citadel') {
    return '雄关军塞：边防重兵驻守，扼控跨国官道咽喉';
  }
  return '山海要地：风物独具，需亲临实地查访交互';
}

export function buildSettlementDossierHtml(node, _activeNode, _factionLookup) {
  if (!node) return '';
  const km = node._kingdom || resolveNodeKingdomMeta(node);
  const sc = node._scale || resolveSettlementScaleMeta(node);
  const wx = Number(node.worldX ?? node.centerX ?? node.x ?? 0);
  const wy = Number(node.deckY ?? node.worldY ?? node.y ?? NaN);
  const wz = Number(node.worldZ ?? node.centerZ ?? node.z ?? 0);
  const yAttr = Number.isFinite(wy) ? ` data-atlas-focus-y="${wy.toFixed(1)}"` : '';

  const rawTitle = stripEmojiSafe(translateProsperityTokensZh(node.shortName || node._shortLabel || node._fullName || node._name || node.nameZh || '边疆地标'))
    .replace(/\s*·\s*/g, '');
  const displayTitle = clampStrictZhChars(
    extractConciseAtlasLabelZh(rawTitle, node._id || node.id, node.shortName),
    7
  ) || '边疆地标';

  const voxelIconId = resolveLandmarkVoxelIconId(node);
  const voxelIconHtml = renderPolychromeUiIcon(voxelIconId, {
    size: 42,
    className: 'dossier-voxel-landmark-icon'
  });
  const [tagA, tagB] = resolveDossierPolityAndSpecialtyTagsZh(node, sc, km);
  const facilityLineZh = clampStrictZhChars(resolveDossierScaleAndFacilityLineZh(node, sc), 23);

  const nodeId = String(node._id || node.id || 'poi_target');
  const isActiveWaypoint = Boolean(_activeAtlasCompassWaypoint && _activeAtlasCompassWaypoint.id === nodeId);
  const btnLabelZh = isActiveWaypoint ? '已设罗盘路标' : '设为罗盘路标';

  return `<div class="atlas-dossier-inner is-v19-slim-card" data-dossier-region-id="${esc(nodeId)}" data-dossier-scale="${esc(sc.scaleKey)}" data-voxel-icon-id="${esc(voxelIconId)}" data-no-remote-trade="1"><header class="dossier-open-header dossier-v19-header"><div class="dossier-v19-hero-row"><div class="dossier-v19-voxel-badge" aria-hidden="true">${voxelIconHtml}</div><div class="dossier-v19-title-col"><h4 class="dossier-settlement-title" title="${esc(rawTitle)} (${Math.round(wx)}m, ${Math.round(wz)}m)">${esc(displayTitle)}</h4><div class="dossier-badges-inline"><span class="dossier-meta-badge dossier-qual-tag" style="border-color:${esc(sc.accentHex || '#c9a05b')};">${esc(tagA)}</span><span class="dossier-meta-badge dossier-qual-tag">${esc(tagB)}</span></div></div></div></header><section class="dossier-open-section dossier-slim-body" data-hook="dossierSlimBody"><p class="dossier-lore-para dossier-core-summary">${esc(facilityLineZh)}</p></section><footer class="dossier-travel-footer"><button type="button" class="crpg-brass-btn btn-crimson dossier-travel-btn atlas-compass-waypoint-btn ${isActiveWaypoint ? 'is-active' : ''}" data-atlas-compass-waypoint="1" data-region-id="${esc(nodeId)}" data-atlas-scale="${esc(sc.scaleKey)}" data-atlas-focus-x="${wx.toFixed(1)}"${yAttr} data-atlas-focus-z="${wz.toFixed(1)}" data-waypoint-title="${esc(displayTitle)}"><span>${btnLabelZh}</span></button></footer></div>`;
}

let _atlasDelegatedHandlersInstalled = false;

function installAtlasDelegatedInteractions() {
  if (_atlasDelegatedHandlersInstalled || typeof document === 'undefined') return;
  _atlasDelegatedHandlersInstalled = true;

  document.addEventListener('click', (ev) => {
    const target = ev.target && typeof ev.target.closest === 'function' ? ev.target : null;
    if (!target) return;

    const waypointBtn = target.closest('[data-atlas-compass-waypoint]');
    if (waypointBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      const regionId = waypointBtn.getAttribute('data-region-id') || 'waypoint_target';
      const title = waypointBtn.getAttribute('data-waypoint-title') || '罗盘路标';
      const scaleKey = waypointBtn.getAttribute('data-atlas-scale') || 'market_town';
      const wx = Number(waypointBtn.getAttribute('data-atlas-focus-x') || 0);
      const rawWy = waypointBtn.getAttribute('data-atlas-focus-y');
      const wy = rawWy !== null && rawWy !== '' ? Number(rawWy) : 6.0;
      const wz = Number(waypointBtn.getAttribute('data-atlas-focus-z') || 0);
      const wp = setActiveAtlasCompassWaypoint({ id: regionId, title, scaleKey, worldX: wx, worldY: wy, worldZ: wz });
      const span = waypointBtn.querySelector('span');
      if (span) span.textContent = '已设罗盘路标';
      waypointBtn.classList.add('is-active');
      if (typeof CustomEvent === 'function') {
        waypointBtn.dispatchEvent(
          new CustomEvent('atlas:set-compass-waypoint', {
            bubbles: true,
            detail: wp
          })
        );
      }
      const app = getLiveAppSafe();
      if (app) {
        app.hud?.showRegionBanner?.(`罗盘路标：${title}`, `已锁定方位 (${Math.round(wx)}m, ${Math.round(wz)}m)，请沿罗盘指引亲往实地`, 3200);
      }
      return;
    }

    const mapNodeEl = target.closest('.map-node-group[data-region-id]');
    if (mapNodeEl && !target.closest('.atlas-interactive-poi')) {
      const layout = mapNodeEl.closest('.atlas-grand-layout');
      const sidebar = layout ? layout.querySelector('[data-hook="atlasDossierSidebar"]') : null;
      if (sidebar) {
        const rid = mapNodeEl.getAttribute('data-region-id') || '';
        const scKey = mapNodeEl.getAttribute('data-settlement-scale') || 'market_town';
        const coordsRaw = mapNodeEl.getAttribute('data-atlas-tip-coords') || '0m, 0m';
        const m = coordsRaw.match(/(-?\d+)m,\s*(-?\d+)m/);
        const nodeStub = {
          _id: rid,
          id: rid,
          _name: mapNodeEl.getAttribute('data-atlas-tip-title') || rid,
          _fullName: mapNodeEl.getAttribute('data-atlas-tip-title') || rid,
          settlementType: scKey,
          worldX: m ? Number(m[1]) : 0,
          worldZ: m ? Number(m[2]) : 0
        };
        nodeStub._kingdom = resolveNodeKingdomMeta(nodeStub);
        nodeStub._scale = resolveSettlementScaleMeta(nodeStub);
        sidebar.innerHTML = buildSettlementDossierHtml(nodeStub, null, new Map());
      }
    }

    const sagaFilterBtn = target.closest('[data-atlas-saga-filter]');
    if (sagaFilterBtn) {
      ev.preventDefault();
      const rawThreadId = sagaFilterBtn.getAttribute('data-atlas-saga-filter') || 'none';
      const layout = sagaFilterBtn.closest('.atlas-grand-layout');
      highlightSagaThreadOnAtlas(rawThreadId === 'none' ? null : rawThreadId, {
        containerEl: layout || undefined
      });
      return;
    }

    const layerBtn = target.closest('[data-atlas-layer-toggle]');
    if (layerBtn) {
      ev.preventDefault();
      const mode = layerBtn.getAttribute('data-atlas-layer-toggle') || 'all';
      const layout = layerBtn.closest('.atlas-grand-layout');
      if (layout) {
        layout.setAttribute('data-atlas-layer', mode);
        layout.querySelectorAll('[data-atlas-layer-toggle]').forEach((b) => {
          const active = b.getAttribute('data-atlas-layer-toggle') === mode;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
      }
      return;
    }

    const poiEl = target.closest('.atlas-interactive-poi');
    if (poiEl) {
      const layout = poiEl.closest('.atlas-grand-layout');
      const sidebar = layout ? layout.querySelector('[data-hook="atlasDossierSidebar"]') : null;
      if (sidebar) {
        const wx = Number(poiEl.getAttribute('data-atlas-poi-wx') || 0);
        const rawWy = poiEl.getAttribute('data-atlas-poi-wy');
        const wy = rawWy !== null && rawWy !== '' ? Number(rawWy) : undefined;
        const wz = Number(poiEl.getAttribute('data-atlas-poi-wz') || 0);
        const poiKind = poiEl.getAttribute('data-atlas-poi-kind') || 'sacred_grove';
        const poiScale = poiEl.getAttribute('data-atlas-poi-scale') || poiKind;
        const diam = Number(poiEl.getAttribute('data-atlas-poi-diam') || 116);
        const spanM = Number(poiEl.getAttribute('data-atlas-poi-span') || 40);
        const poiNode = {
          _id: poiEl.getAttribute('data-atlas-poi-id') || 'poi_target',
          _idx: -1,
          _name: poiEl.getAttribute('data-atlas-poi-title') || '边疆地标',
          _fullName: poiEl.getAttribute('data-atlas-poi-title') || '边疆地标',
          _unlocked: true,
          _isDirectPoi: true,
          settlementType: poiScale,
          category: poiScale,
          worldX: wx,
          worldY: wy,
          deckY: poiScale === 'sky_island' ? wy : undefined,
          diameterM: diam,
          spanMeters: spanM,
          isHeadquarters: (poiEl.getAttribute('data-atlas-poi-cat') || '').includes('总堂'),
          isMainPantheon: poiEl.classList.contains('is-pantheon-main'),
          worldZ: wz,
          description: poiEl.getAttribute('data-atlas-poi-desc') || '',
          rumor: poiEl.getAttribute('data-atlas-poi-rumor') || '',
          morphologyName: poiEl.getAttribute('data-atlas-poi-morphology') || '',
          roadConstructionTierZh: poiEl.getAttribute('data-atlas-poi-road-tier') || '',
          factionNameZh: poiEl.getAttribute('data-atlas-poi-faction') || '',
          crestLabelZh: poiEl.getAttribute('data-atlas-poi-crest-label') || '',
          accentColorHex: poiEl.getAttribute('data-atlas-poi-accent') || '',
          fillColorHex: poiEl.getAttribute('data-atlas-poi-fill') || '',
          habitatMorphologyZh: poiEl.getAttribute('data-atlas-poi-habitat') || '',
          outskirtsAuraZh: poiEl.getAttribute('data-atlas-poi-outskirts') || '',
          companionFaunaZh: poiEl.getAttribute('data-atlas-poi-fauna') || '',
          tradeWaresZh: poiEl.getAttribute('data-atlas-poi-wares') || '',
          stratumLabelZh: poiEl.getAttribute('data-atlas-poi-stratum') || '',
          targetStratumFloor: Number(poiEl.getAttribute('data-atlas-poi-stratum-floor') || 1),
          targetStratumId: poiEl.getAttribute('data-atlas-poi-stratum-id') || '',
          safeHousesZh: poiEl.getAttribute('data-atlas-poi-safehouses') || '',
          sagaTitleZh: poiEl.getAttribute('data-atlas-poi-saga') || '',
          pairedGateId: poiEl.getAttribute('data-atlas-poi-gate-id') || '',
          threatTierZh: poiEl.getAttribute('data-atlas-tip-prosperity') || '',
          specialtyZh: poiEl.getAttribute('data-atlas-tip-specialty') || '',
          garrisonZh: poiEl.getAttribute('data-atlas-tip-garrison') || '',
          voxelIconId: poiEl.getAttribute('data-atlas-poi-voxel-icon') || '',
          coreSummaryZh: poiEl.getAttribute('data-atlas-poi-desc') || '',
          visitedMarketMemoZh: poiEl.getAttribute('data-atlas-poi-memo') || '',
          oreNameZh: poiEl.getAttribute('data-atlas-poi-ore') || '',
          minPickaxeRank: Number(poiEl.getAttribute('data-atlas-poi-pick-rank') || 1),
          isLeasedByPlayer: poiEl.getAttribute('data-atlas-poi-owned') === '1',
          qualTagsZh: poiEl.getAttribute('data-atlas-poi-tag1')
            ? [poiEl.getAttribute('data-atlas-poi-tag1'), poiEl.getAttribute('data-atlas-poi-tag2') || '实地交互']
            : undefined,
          _meta: {
            category: poiScale,
            categoryLabel: poiEl.getAttribute('data-atlas-poi-cat') || '要地信标',
            factionId: 'wayfarer_guild',
            dangerTier: poiScale === 'boss_arena' ? 5 : 2,
            danger: poiEl.getAttribute('data-atlas-tip-prosperity') || '自由探索区域',
            terrain: poiEl.getAttribute('data-atlas-poi-desc') || '',
            rumor: poiEl.getAttribute('data-atlas-poi-rumor') || ''
          }
        };
        poiNode._scale = resolveSettlementScaleMeta(poiNode);
        sidebar.innerHTML = buildSettlementDossierHtml(poiNode, null, new Map());
      }
      return;
    }

    const camPanBtn = target.closest('[data-atlas-camera-pan]');
    if (camPanBtn) {
      ev.preventDefault();
      const fx = Number(camPanBtn.getAttribute('data-atlas-focus-x') || 0);
      const rawFy = camPanBtn.getAttribute('data-atlas-focus-y');
      const fy = rawFy !== null && rawFy !== '' ? Number(rawFy) : undefined;
      const fz = Number(camPanBtn.getAttribute('data-atlas-focus-z') || 0);
      const rawDist = camPanBtn.getAttribute('data-atlas-distance');
      const distance = rawDist !== null && rawDist !== '' ? Number(rawDist) : undefined;
      const rawPitch = camPanBtn.getAttribute('data-atlas-pitch');
      const pitch = rawPitch !== null && rawPitch !== '' ? Number(rawPitch) : undefined;
      const title = camPanBtn.getAttribute('data-focus-title') || '选定舆图坐标';
      const scaleKey = camPanBtn.getAttribute('data-atlas-scale') || 'market_town';
      triggerAtlas3DCameraTour({
        x: fx,
        y: fy,
        z: fz,
        distance,
        pitch,
        scaleKey,
        title,
        sourceEl: camPanBtn
      });
      return;
    }

    const enterLabBtn = target.closest('[data-atlas-enter-labyrinth]');
    if (enterLabBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      const entranceId = enterLabBtn.getAttribute('data-labyrinth-entrance-id') || '';
      const gateId = enterLabBtn.getAttribute('data-labyrinth-gate-id') || 'gate_mill_gorge_starter_rift';
      const targetFloor = Math.max(1, Number(enterLabBtn.getAttribute('data-labyrinth-stratum-floor') || 1));
      const stratumLabel = enterLabBtn.getAttribute('data-labyrinth-stratum-label') || `第${targetFloor}层`;
      const wx = Number(enterLabBtn.getAttribute('data-labyrinth-wx') || 0);
      const wz = Number(enterLabBtn.getAttribute('data-labyrinth-wz') || 0);
      const title = enterLabBtn.getAttribute('data-focus-title') || '地下迷宫生态层';
      if (typeof CustomEvent === 'function') {
        enterLabBtn.dispatchEvent(
          new CustomEvent('atlas:enter-labyrinth-stratum', {
            bubbles: true,
            detail: { entranceId, gateId, targetFloor, stratumLabel, worldX: wx, worldZ: wz, title }
          })
        );
      }
      const app = getLiveAppSafe();
      if (app && !app.combat?.inCombat) {
        app.hud?.closeCodex?.();
        if (typeof app.enterLabyrinthFlow === 'function') {
          const res = app.enterLabyrinthFlow({
            id: gateId,
            surfaceEntranceId: entranceId,
            nameZh: `${title}（${stratumLabel}）`,
            worldPos: { x: wx, y: 8.0, z: wz },
            totalFloors: Math.max(6, targetFloor)
          });
          if (res?.ok && targetFloor > 1 && app.labyrinthController?.activeSession) {
            for (let f = 1; f < targetFloor; f++) {
              if (typeof app.labyrinthController.nextFloor === 'function') {
                app.labyrinthController.nextFloor(app.party, { allowBeyondTotalFloors: true });
              }
            }
            app._enterLabyrinthCameraAndEntityMode?.();
            app._syncHud?.();
          }
        }
        app.hud?.showRegionBanner?.(title, `已直入${stratumLabel}`, 3800);
      }
      return;
    }

    const fastGotoBtn = target.closest('[data-atlas-fast-goto]');
    if (fastGotoBtn) {
      ev.preventDefault();
      const fx = Number(fastGotoBtn.getAttribute('data-atlas-focus-x') || 0);
      const rawFy = fastGotoBtn.getAttribute('data-atlas-focus-y');
      const fy = rawFy !== null && rawFy !== '' ? Number(rawFy) : NaN;
      const fz = Number(fastGotoBtn.getAttribute('data-atlas-focus-z') || 0);
      const scaleKey = fastGotoBtn.getAttribute('data-atlas-scale') || '';
      const title = fastGotoBtn.getAttribute('data-focus-title') || '舆图目标点';
      const app = getLiveAppSafe();
      if (app && !app.combat?.inCombat) {
        app.hud?.closeCodex?.();
        app.worldDirector?.primeLocationImmediate?.(fx, fz);
        const zOff = scaleKey === 'guild_hall' ? 5.2 : scaleKey === 'sky_island' ? 0.0 : 2.5;
        const dest =
          scaleKey === 'sky_island' && Number.isFinite(fy)
            ? { x: fx, y: fy + 0.08, z: fz }
            : app._snapPos
              ? app._snapPos(fx, fz + zOff, 6.0, true)
              : { x: fx, y: Number.isFinite(fy) ? fy : 6.0, z: fz + zOff };
        if (Array.isArray(app.party)) {
          app.party.forEach((member, idx) => {
            const mp =
              scaleKey === 'sky_island' && Number.isFinite(fy)
                ? { x: dest.x + (idx % 2) * 1.4, y: dest.y, z: dest.z + Math.floor(idx / 2) * 1.4 }
                : app._snapPos
                  ? app._snapPos(dest.x + (idx % 2) * 1.5, dest.z + Math.floor(idx / 2) * 1.5, dest.y, true)
                  : dest;
            member.position = { ...mp };
            const ent = app.worldEntities?.find?.((e) => e.id === member.id);
            if (ent?.mesh) ent.mesh.position.set(mp.x, mp.y, mp.z);
          });
        }
        app.activePaths?.clear?.();
        app.renderer3d?.focusOn?.(dest, { distance: scaleKey === 'sky_island' ? 34.0 : 22.5, immediate: true });
        app.hud?.showRegionBanner?.(title, `队伍已快速抵达 (${Math.round(fx)}m, ${Math.round(fz)}m)`, 3600);
        app._syncHud?.();
      }
    }
  });

  const updateHoverTip = (ev) => {
    const target = ev.target && typeof ev.target.closest === 'function' ? ev.target : null;
    if (!target) return;
    const tipHost = target.closest('[data-atlas-tip-title]');
    const frame = target.closest('.cartography-svg-frame');
    if (!frame) return;
    const tipEl = frame.querySelector('[data-hook="atlasFloatingTooltip"]');
    if (!tipEl) return;
    if (!tipHost) {
      tipEl.classList.remove('is-visible');
      return;
    }
    const title = tipHost.getAttribute('data-atlas-tip-title') || '';
    const cat = tipHost.getAttribute('data-atlas-tip-cat') || '';
    const polity = tipHost.getAttribute('data-atlas-tip-polity') || '';
    const prosperity = tipHost.getAttribute('data-atlas-tip-prosperity') || '';

    const conciseScale = translateProsperityTokensZh(cat || '');
    const concisePolity = translateProsperityTokensZh(polity || '');
    const conciseStatus = translateProsperityTokensZh(
      (prosperity || '').replace(/\s*\([^)]*\)/g, '').replace(/（[^）]*）/g, '')
    );
    tipEl.innerHTML = `
      <div class="aft-head">
        <strong>${esc(title)}</strong>
      </div>
      <div class="aft-badges">
        ${conciseScale ? `<span class="aft-tag is-scale">${esc(conciseScale)}</span>` : ''}
        ${concisePolity ? `<span class="aft-tag">${esc(concisePolity)}</span>` : ''}
        ${conciseStatus ? `<span class="aft-tag">${esc(conciseStatus)}</span>` : ''}
      </div>
    `;
    const rect = frame.getBoundingClientRect();
    const relX = clampNum(ev.clientX - rect.left + 14, 10, Math.max(20, rect.width - 255));
    const relY = clampNum(ev.clientY - rect.top - 12, 10, Math.max(20, rect.height - 125));
    tipEl.style.left = `${relX}px`;
    tipEl.style.top = `${relY}px`;
    tipEl.classList.add('is-visible');
  };

  document.addEventListener('pointermove', updateHoverTip, { passive: true });
}

function buildDefaultAtlasSagaPointLookup(atlasContext = {}) {
  const lookup = new Map();
  const registerPt = (id, pt, kind = 'settlement', labelZh = '') => {
    if (!id || !pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) return;
    lookup.set(String(id), {
      id: String(id),
      x: Number(pt.x),
      y: Number(pt.y),
      kind,
      labelZh: String(labelZh || id)
    });
  };

  for (const c of CANONICAL_EIGHTEEN_SETTLEMENT_COORDS) {
    registerPt(c.id, projectWorldToAtlas(c), 'settlement', c.shortName || c.name);
  }
  for (const p of CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS) {
    registerPt(p.id, projectWorldToAtlas(p), 'settlement', p.shortName || p.name);
  }
  for (const isl of CANONICAL_FOURTEEN_FLOATING_ISLANDS) {
    registerPt(isl.id, projectWorldToAtlas(isl), 'sky_island', isl.shortName || isl.nameZh);
  }
  for (const ne of CANONICAL_SIX_NEUTRAL_ENCLAVES) {
    registerPt(ne.id, projectWorldToAtlas(ne), 'neutral_enclave', ne.shortLabelZh || ne.factionNameZh);
  }
  const surfList = resolveLabyrinthSurfaceEntrancesForAtlas(atlasContext);
  for (const ent of surfList) {
    const pt = projectWorldToAtlas(ent);
    registerPt(ent.id, pt, 'labyrinth_gate', ent.shortName || ent.nameZh);
    if (ent.pairedGateId) {
      registerPt(ent.pairedGateId, pt, 'labyrinth_gate', ent.shortName || ent.nameZh);
    }
  }
  for (const ring of CANONICAL_ISEKAI_SUMMONING_RINGS) {
    registerPt(ring.id, projectWorldToAtlas(ring), 'summoning_ring', ring.shortName || ring.nameZh);
  }

  if (Array.isArray(atlasContext.projectedRegions)) {
    for (const r of atlasContext.projectedRegions) {
      registerPt(r._id || r.id, { x: r._sx, y: r._sy }, 'settlement', r._shortLabel || r._name);
    }
  }
  if (Array.isArray(atlasContext.labyrinthSurfaceEntrances)) {
    for (const ent of atlasContext.labyrinthSurfaceEntrances) {
      const pt = projectWorldToAtlas(ent);
      registerPt(ent.id, pt, 'labyrinth_gate', ent.shortName || ent.nameZh);
      if (ent.pairedGateId) registerPt(ent.pairedGateId, pt, 'labyrinth_gate', ent.shortName || ent.nameZh);
    }
  }
  if (Array.isArray(atlasContext.isekaiSummoningRings)) {
    for (const ring of atlasContext.isekaiSummoningRings) {
      registerPt(ring.id, projectWorldToAtlas(ring), 'summoning_ring', ring.shortName || ring.nameZh);
    }
  }
  if (Array.isArray(atlasContext.floatingIslands)) {
    for (const isl of atlasContext.floatingIslands) {
      registerPt(isl.id, projectWorldToAtlas(isl), 'sky_island', isl.shortName || isl.nameZh);
    }
  }
  return lookup;
}

export function buildSagaCausalGoldenThreadsSvg(threadId, atlasContext = {}) {
  const spec = resolveAtlasSagaThreadSpec(threadId);
  if (!spec) {
    return {
      active: false,
      threadId: null,
      spec: null,
      arcCount: 0,
      connectedSettlementIds: [],
      connectedLabyrinthGateIds: [],
      svgInnerMarkup: ''
    };
  }

  const lookup = buildDefaultAtlasSagaPointLookup(atlasContext);
  const settlementPts = spec.settlementStops.map((id) => lookup.get(id)).filter(Boolean);
  const gatePts = spec.labyrinthStops.map((id) => lookup.get(id)).filter(Boolean);

  const makeGracefulArcPath = (a, b, archIndex = 0) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const nx = -dy / dist;
    const ny = dx / dist;
    const sign = archIndex % 2 === 0 ? 1 : -1;
    const bend = clampNum(dist * 0.21, 18, 56) * sign;
    const cx = clampNum((a.x + b.x) * 0.5 + nx * bend, 24, MAP_W - 24);
    const cy = clampNum((a.y + b.y) * 0.5 + ny * bend, 24, MAP_H - 24);
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  const arcPairs = [];
  for (let i = 0; i + 1 < settlementPts.length; i++) {
    arcPairs.push({ from: settlementPts[i], to: settlementPts[i + 1], isToLabyrinth: false });
  }
  if (gatePts.length > 0 && settlementPts.length > 0) {
    arcPairs.push({ from: settlementPts[0], to: gatePts[0], isToLabyrinth: true });
    if (settlementPts.length > 1) {
      arcPairs.push({
        from: settlementPts[settlementPts.length - 1],
        to: gatePts[gatePts.length - 1],
        isToLabyrinth: true
      });
    }
    for (let g = 1; g < gatePts.length; g++) {
      arcPairs.push({ from: gatePts[g - 1], to: gatePts[g], isToLabyrinth: true });
    }
  }

  const arcSvgParts = arcPairs.map((pair, idx) => {
    const d = makeGracefulArcPath(pair.from, pair.to, idx + spec.index);
    const dashPattern = pair.isToLabyrinth ? '7 4 2.2 4' : '8 4.5';
    const mainStroke = pair.isToLabyrinth ? 'url(#atlasSagaGoldThreadGrad)' : '#fde047';
    return `
      <path class="atlas-saga-gold-arc-halo" d="${d}" fill="none" stroke="rgba(245, 158, 11, 0.28)" stroke-width="4.6" stroke-linecap="round" />
      <path class="atlas-saga-gold-arc" data-saga-thread="${esc(spec.id)}" data-saga-from="${esc(pair.from.id)}" data-saga-to="${esc(pair.to.id)}" d="${d}" fill="none" stroke="${mainStroke}" stroke-width="2.05" stroke-dasharray="${dashPattern}" stroke-linecap="round" />
    `;
  });

  const pinHalosSvg = [
    ...settlementPts.map(
      (pt) => `
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="15.8" fill="rgba(250, 204, 21, 0.10)" stroke="#fde047" stroke-width="1.4" stroke-dasharray="4 3" />
      `
    ),
    ...gatePts.map(
      (pt) => `
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="17.2" fill="rgba(45, 212, 191, 0.14)" stroke="#2dd4bf" stroke-width="1.5" stroke-dasharray="5 3" />
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="12.6" fill="none" stroke="#fde047" stroke-width="1.25" />
      `
    )
  ];

  return {
    active: true,
    threadId: spec.id,
    shortCode: spec.shortCode,
    spec,
    arcCount: arcPairs.length,
    connectedSettlementIds: settlementPts.map((p) => p.id),
    connectedLabyrinthGateIds: gatePts.map((p) => p.id),
    svgInnerMarkup: `${arcSvgParts.join('')}${pinHalosSvg.join('')}`
  };
}

export function highlightSagaThreadOnAtlas(threadId, options = {}) {
  const built = buildSagaCausalGoldenThreadsSvg(threadId, options.atlasContext || {});
  _activeHighlightedSagaThreadId = built.active ? built.threadId : null;

  let domUpdated = false;
  const roots = [];
  if (options.containerEl && typeof options.containerEl.querySelector === 'function') {
    roots.push(options.containerEl);
  } else if (typeof document !== 'undefined' && typeof document.querySelectorAll === 'function') {
    document.querySelectorAll('.atlas-grand-layout').forEach((el) => roots.push(el));
  }

  for (const root of roots) {
    root.setAttribute('data-highlighted-saga', built.threadId || '');
    const layerGroup = root.querySelector('[data-hook="atlasSagaCausalThreadsLayer"]');
    if (layerGroup) {
      layerGroup.setAttribute('data-highlighted-saga', built.threadId || '');
      layerGroup.innerHTML = built.svgInnerMarkup;
      domUpdated = true;
    }
    root.querySelectorAll('[data-atlas-saga-filter]').forEach((btn) => {
      const btnVal = btn.getAttribute('data-atlas-saga-filter') || 'none';
      const isMatch = built.active
        ? resolveAtlasSagaThreadSpec(btnVal)?.id === built.threadId
        : btnVal === 'none';
      btn.classList.toggle('is-active', isMatch);
      btn.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
  }

  return {
    ok: true,
    active: built.active,
    threadId: built.threadId,
    shortCode: built.shortCode || null,
    titleZh: built.spec?.titleZh || '',
    pillZh: built.spec?.pillZh || '',
    targetStratumFloor: built.spec?.targetStratumFloor || null,
    subterraneanHouseZh: built.spec?.subterraneanHouseZh || '',
    arcCount: built.arcCount,
    connectedSettlementIds: built.connectedSettlementIds,
    connectedLabyrinthGateIds: built.connectedLabyrinthGateIds,
    svgMarkup: `<g class="atlas-saga-causal-threads-layer" data-hook="atlasSagaCausalThreadsLayer" data-highlighted-saga="${esc(built.threadId || '')}" pointer-events="none" aria-hidden="true">${built.svgInnerMarkup}</g>`,
    domUpdated
  };
}

installAtlasDelegatedInteractions();

export const ATLAS_V19_FILTER_LAYERS = Object.freeze([
  Object.freeze({ id: 'all', label: '全部地标' }),
  Object.freeze({ id: 'cities_and_coaching_roads', label: '城邦驿路' }),
  Object.freeze({ id: 'maritime_harbors_and_islands', label: '航海群岛' }),
  Object.freeze({ id: 'mineral_belts_and_artisans', label: '矿脉百工' }),
  Object.freeze({ id: 'leased_homes_and_pets', label: '租屋萌宠' }),
  Object.freeze({ id: 'subterranean_realms', label: '地下秘境' })
]);

export function normalizeAtlasLayerFilterId(rawMode = 'all') {
  const m = String(rawMode || 'all').trim();
  if (m === 'cities_and_towns') return 'cities_and_coaching_roads';
  if (m === 'ports_and_pelagic_islands') return 'maritime_harbors_and_islands';
  if (m === 'leased_and_for_rent') return 'leased_homes_and_pets';
  if (m === 'subterranean_sparse_enclaves') return 'subterranean_realms';
  return m;
}

export function doesLabelMatchAtlasLayerFilter(item, activeLayer = 'all') {
  const mode = normalizeAtlasLayerFilterId(activeLayer);
  const lc = String(item?.layerClass || '');
  const kd = String(item?.kind || '');
  const itemId = String(item?.id || '');
  if (mode === 'all') {
    return !item?.domainDetailOnly;
  }
  if (mode === 'cities_and_coaching_roads') {
    return (
      lc === 'core' ||
      lc === 'kingdoms' ||
      lc === 'neutral_enclaves' ||
      lc === 'coaching_network' ||
      kd === 'guild_hall' ||
      kd === 'coaching_inn' ||
      kd === 'coaching_relay_post'
    );
  }
  if (mode === 'maritime_harbors_and_islands') {
    return (
      lc === 'ports_and_pelagic_islands' ||
      kd === 'coastal_harbor_port' ||
      kd === 'offshore_pelagic_island' ||
      kd === 'coastal_lighthouse'
    );
  }
  if (mode === 'mineral_belts_and_artisans') {
    return (
      lc === 'mineral_belts_and_artisans' ||
      kd === 'mineral_belt' ||
      itemId === 'capital_copperanvil_ironvein' ||
      itemId === 'town_redcopper_foothill_mine' ||
      itemId === 'anchor_dwarven_forge'
    );
  }
  if (mode === 'leased_homes_and_pets') {
    return (
      lc === 'leased_and_for_rent' ||
      lc === 'leased_homes_and_pets' ||
      kd === 'leased_premises' ||
      kd === 'pet_emporium' ||
      kd === 'homestead'
    );
  }
  if (mode === 'subterranean_realms') {
    return (
      lc === 'subterranean_sparse_enclaves' ||
      lc === 'subterranean_realms' ||
      kd === 'subterranean_faction_enclave' ||
      kd === 'labyrinth_surface_entrance'
    );
  }
  return lc === mode;
}

function renderSolvedLabelPillGroupSvg(id, shortNm, lx, ly, pillLeft, pillTop, pillW, pillH, bgFill, borderCol, textFill, fontSize = 8.1) {
  return `
      <g
        class="atlas-solved-label-pill"
        data-label-id="${esc(id)}"
        data-label-left="${pillLeft}"
        data-label-top="${pillTop}"
        data-label-right="${(pillLeft + pillW).toFixed(1)}"
        data-label-bottom="${(pillTop + pillH).toFixed(1)}"
      >
        <rect x="${pillLeft}" y="${pillTop}" width="${pillW}" height="${pillH}" rx="2.0" fill="${bgFill}" stroke="${borderCol}" stroke-width="0.92"/>
        <text x="${lx}" y="${(ly + 2.9).toFixed(1)}" text-anchor="middle" fill="${textFill}" font-size="${fontSize}" font-weight="800">${esc(shortNm)}</text>
      </g>`;
}

function buildPelagicNauticalChartAndSeaLanesSvg(harborPorts = [], offshoreIslands = []) {
  const westHub = { x: 64, y: 238 };
  const southHub = { x: 392, y: 444 };
  const bearingLines = [];
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    bearingLines.push(
      `<line x1="${westHub.x}" y1="${westHub.y}" x2="${(westHub.x + Math.cos(ang) * 420).toFixed(1)}" y2="${(westHub.y + Math.sin(ang) * 420).toFixed(1)}" stroke="#e0f2fe" stroke-width="0.42" stroke-opacity="0.22" stroke-dasharray="6 4"/>`,
      `<line x1="${southHub.x}" y1="${southHub.y}" x2="${(southHub.x + Math.cos(ang) * 460).toFixed(1)}" y2="${(southHub.y + Math.sin(ang) * 460).toFixed(1)}" stroke="#fde68a" stroke-width="0.42" stroke-opacity="0.20" stroke-dasharray="5 5"/>`
    );
  }

  const byId = new Map();
  for (const h of harborPorts) byId.set(h.id, projectWorldToAtlas(h));
  for (const isl of offshoreIslands) byId.set(isl.id, projectWorldToAtlas(isl));

  const lanePaths = PELAGIC_SEA_LANE_EDGES
    .map((edge, idx) => {
      const a = byId.get(edge.fromId);
      const b = byId.get(edge.toId);
      if (!a || !b) return '';
      const mx = (a.x + b.x) * 0.5 + (idx % 2 === 0 ? 7.5 : -7.5);
      const my = (a.y + b.y) * 0.5 + 5.5;
      const isCabotage = edge.fromId.startsWith('harbor_') && edge.toId.startsWith('harbor_');
      const strokeCol = isCabotage ? '#fde68a' : '#bae6fd';
      return `<path class="atlas-ocean-current-lane" data-sea-lane-id="${esc(edge.id)}" d="M ${a.x} ${a.y} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b.x} ${b.y}" fill="none" stroke="${strokeCol}" stroke-width="${isCabotage ? '1.1' : '1.3'}" stroke-dasharray="${isCabotage ? '3.6 2.8' : '5.2 3.2'}" stroke-opacity="0.82" stroke-linecap="round"/>`;
    })
    .join('');

  return `
    <g class="atlas-pelagic-nautical-chart-layer" aria-hidden="true">
      ${bearingLines.join('')}
      <circle cx="${westHub.x}" cy="${westHub.y}" r="11" fill="none" stroke="#bae6fd" stroke-width="0.75" stroke-opacity="0.55" stroke-dasharray="2 2"/>
      <circle cx="${southHub.x}" cy="${southHub.y}" r="13" fill="none" stroke="#fde68a" stroke-width="0.75" stroke-opacity="0.52" stroke-dasharray="2.5 2"/>
      ${lanePaths}
    </g>
  `;
}

function buildStagecoachTrunkNetworkLayerSvg(extraRelays = [], solvedById = new Map()) {
  const stationPtById = new Map();
  for (const st of COACHING_POST_STAGECOACH_STATIONS_24) {
    stationPtById.set(st.id, projectWorldToAtlas({ worldX: st.x, worldZ: st.z }));
  }

  const trunkLinesSvg = COACHING_POST_STAGECOACH_EDGES
    .map((edge) => {
      const a = stationPtById.get(edge.fromId);
      const b = stationPtById.get(edge.toId);
      if (!a || !b) return '';
      const mx = ((a.x + b.x) * 0.5).toFixed(1);
      const my = ((a.y + b.y) * 0.5 - 3.2).toFixed(1);
      return `<path class="atlas-stagecoach-trunk-line" data-stagecoach-edge="${esc(edge.id)}" d="M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}" fill="none" stroke="#d97706" stroke-width="1.35" stroke-dasharray="4.5 2.5" stroke-opacity="0.72" pointer-events="none"/>`;
    })
    .join('');

  const relayPinsSvg = extraRelays
    .map((rl) => {
      const pt = projectWorldToAtlas(rl);
      const solvedLabel = solvedById.get(rl.id);
      const shortNm = solvedLabel ? solvedLabel.text : (rl.shortName || '官道驿站');
      const leaderSvg =
        solvedLabel && solvedLabel.displaced
          ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#deb062" stroke-width="0.82" stroke-dasharray="2 1.4" stroke-opacity="0.82"/>`
          : '';
      const pillSvg = solvedLabel
        ? renderSolvedLabelPillGroupSvg(
            rl.id,
            shortNm,
            solvedLabel.x,
            solvedLabel.y,
            solvedLabel.left,
            solvedLabel.top,
            solvedLabel.width,
            solvedLabel.height,
            'rgba(62,36,20,0.95)',
            '#deb062',
            '#fbead0'
          )
        : '';
      return `
        <g
          class="atlas-coaching-relay-pin atlas-interactive-poi"
          data-atlas-poi-kind="coaching_relay_post"
          data-atlas-poi-scale="coaching_inn"
          data-atlas-poi-id="${esc(rl.id)}"
          data-atlas-poi-title="${esc(rl.nameZh)}"
          data-atlas-poi-cat="官道四轮车马大驿"
          data-atlas-poi-desc="${esc(rl.coreSummaryZh)}"
          data-atlas-poi-voxel-icon="furn_caravan_covered_wagon"
          data-atlas-poi-tag1="官道大驿"
          data-atlas-poi-tag2="四轮驿车"
          data-atlas-poi-wx="${Number(rl.worldX).toFixed(1)}"
          data-atlas-poi-wy="${Number(rl.worldY ?? 8.0).toFixed(1)}"
          data-atlas-poi-wz="${Number(rl.worldZ).toFixed(1)}"
          data-atlas-tip-title="${esc(rl.nameZh)}"
          data-atlas-tip-cat="官道四轮车马大驿"
          data-atlas-tip-coords="${Math.round(rl.worldX)}m, ${Math.round(rl.worldZ)}m"
        >
          <title>${esc(rl.nameZh)}</title>
          ${leaderSvg}
          <g transform="translate(${pt.x},${pt.y})">
            <circle cx="0" cy="0" r="7.8" fill="#3d2414" stroke="#deb062" stroke-width="1.25"/>
            ${renderAtlasVoxelImageTagSvg('furn_caravan_covered_wagon', 11.6)}
          </g>
          ${pillSvg}
        </g>
      `;
    })
    .join('');

  return `<g class="atlas-stagecoach-network-layer">${trunkLinesSvg}${relayPinsSvg}</g>`;
}

function buildMineralBeltZonesLayerSvg(mineralBelts = [], solvedById = new Map()) {
  const pins = mineralBelts
    .map((bz) => {
      const pt = projectWorldToAtlas(bz);
      const solvedLabel = solvedById.get(bz.id);
      const shortNm = solvedLabel ? solvedLabel.text : (bz.shortName || '地质富矿带');
      const accent = bz.minPickaxeRank >= 3 ? '#38bdf8' : bz.minPickaxeRank === 2 ? '#fbbf24' : '#d97706';
      const iconId = bz.voxelIconId || 'tool_iron_pickaxe';
      const leaderSvg =
        solvedLabel && solvedLabel.displaced
          ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${accent}" stroke-width="0.82" stroke-dasharray="2 1.4" stroke-opacity="0.84"/>`
          : '';
      const pillSvg = solvedLabel
        ? renderSolvedLabelPillGroupSvg(
            bz.id,
            shortNm,
            solvedLabel.x,
            solvedLabel.y,
            solvedLabel.left,
            solvedLabel.top,
            solvedLabel.width,
            solvedLabel.height,
            'rgba(46,31,18,0.95)',
            accent,
            '#fde68a'
          )
        : '';
      return `
        <g
          class="atlas-mineral-belt-pin atlas-interactive-poi"
          data-atlas-poi-kind="mineral_belt"
          data-atlas-poi-scale="mineral_belt"
          data-atlas-poi-id="${esc(bz.id)}"
          data-atlas-poi-title="${esc(bz.nameZh)}"
          data-atlas-poi-cat="地质富集矿脉带"
          data-atlas-poi-desc="${esc(bz.rumorHintZh)}"
          data-atlas-poi-ore="${esc(bz.oreNameZh)}"
          data-atlas-poi-pick-rank="${Number(bz.minPickaxeRank || 1)}"
          data-atlas-poi-voxel-icon="${esc(iconId)}"
          data-atlas-poi-tag1="${Number(bz.minPickaxeRank || 1)}阶矿脉"
          data-atlas-poi-tag2="${esc(String(bz.oreNameZh || '富矿').slice(0, 4))}"
          data-atlas-poi-wx="${Number(bz.worldX).toFixed(1)}"
          data-atlas-poi-wy="${Number(bz.worldY ?? 12.0).toFixed(1)}"
          data-atlas-poi-wz="${Number(bz.worldZ).toFixed(1)}"
          data-atlas-tip-title="${esc(bz.nameZh)}"
          data-atlas-tip-cat="地质富集矿脉带"
          data-atlas-tip-prosperity="${esc(bz.oreNameZh)}"
          data-atlas-tip-coords="${Math.round(bz.worldX)}m, ${Math.round(bz.worldZ)}m"
        >
          <title>${esc(bz.nameZh)}（${esc(bz.oreNameZh)}）</title>
          <circle cx="${pt.x}" cy="${pt.y}" r="12.5" fill="rgba(217,119,6,0.10)" stroke="${accent}" stroke-width="0.75" stroke-dasharray="2.6 2.0" pointer-events="none"/>
          ${leaderSvg}
          <g transform="translate(${pt.x},${pt.y})">
            <circle cx="0" cy="0" r="7.6" fill="#2e1f12" stroke="${accent}" stroke-width="1.25"/>
            ${renderAtlasVoxelImageTagSvg(iconId, 11.4)}
          </g>
          ${pillSvg}
        </g>
      `;
    })
    .join('');

  return `<g class="atlas-mineral-belts-layer">${pins}</g>`;
}

function buildCompanionPetEmporiumsLayerSvg(petEmporiums = [], solvedById = new Map()) {
  const pins = petEmporiums
    .map((pe) => {
      const pt = projectWorldToAtlas(pe);
      const solvedLabel = solvedById.get(pe.id);
      const shortNm = solvedLabel ? solvedLabel.text : (pe.shortName || '萌宠兽舍');
      const iconId = pe.voxelIconId || 'pet_hound_dog';
      const leaderSvg =
        solvedLabel && solvedLabel.displaced
          ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#34d399" stroke-width="0.82" stroke-dasharray="2 1.4" stroke-opacity="0.84"/>`
          : '';
      const pillSvg = solvedLabel
        ? renderSolvedLabelPillGroupSvg(
            pe.id,
            shortNm,
            solvedLabel.x,
            solvedLabel.y,
            solvedLabel.left,
            solvedLabel.top,
            solvedLabel.width,
            solvedLabel.height,
            'rgba(22,51,41,0.95)',
            '#34d399',
            '#d1fae5'
          )
        : '';
      return `
        <g
          class="atlas-pet-emporium-pin atlas-interactive-poi"
          data-atlas-poi-kind="pet_emporium"
          data-atlas-poi-scale="pet_emporium"
          data-atlas-poi-id="${esc(pe.id)}"
          data-atlas-poi-title="${esc(pe.nameZh)}"
          data-atlas-poi-cat="萌宠伴兽与口粮坊"
          data-atlas-poi-desc="${esc(pe.coreSummaryZh)}"
          data-atlas-poi-voxel-icon="${esc(iconId)}"
          data-atlas-poi-tag1="${esc(pe.qualTagsZh?.[0] || '伴宠兽舍')}"
          data-atlas-poi-tag2="${esc(pe.qualTagsZh?.[1] || '伴宠口粮')}"
          data-atlas-poi-wx="${Number(pe.worldX).toFixed(1)}"
          data-atlas-poi-wy="${Number(pe.worldY ?? 6.5).toFixed(1)}"
          data-atlas-poi-wz="${Number(pe.worldZ).toFixed(1)}"
          data-atlas-tip-title="${esc(pe.nameZh)}"
          data-atlas-tip-cat="萌宠伴兽与口粮坊"
          data-atlas-tip-coords="${Math.round(pe.worldX)}m, ${Math.round(pe.worldZ)}m"
        >
          <title>${esc(pe.nameZh)}</title>
          ${leaderSvg}
          <g transform="translate(${pt.x},${pt.y})">
            <circle cx="0" cy="0" r="7.4" fill="#163329" stroke="#34d399" stroke-width="1.25"/>
            ${renderAtlasVoxelImageTagSvg(iconId, 11.2)}
          </g>
          ${pillSvg}
        </g>
      `;
    })
    .join('');

  return `<g class="atlas-pet-emporiums-layer">${pins}</g>`;
}

function buildCoastalHarborPortAtlasPinSvg(port, solvedLabel) {
  const pt = projectWorldToAtlas(port);
  const shortNm = solvedLabel ? solvedLabel.text : (port.shortName || '沿海商港');
  const iconId = port.voxelIconId || 'ship_iron_anchor';
  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#38bdf8" stroke-width="0.85" stroke-dasharray="2.2 1.4" stroke-opacity="0.84"/>`
      : '';
  const pillSvg = solvedLabel
    ? renderSolvedLabelPillGroupSvg(
        port.id,
        shortNm,
        solvedLabel.x,
        solvedLabel.y,
        solvedLabel.left,
        solvedLabel.top,
        solvedLabel.width,
        solvedLabel.height,
        'rgba(15,41,66,0.95)',
        '#f59e0b',
        '#fef08a'
      )
    : '';

  return `
    <g
      class="atlas-harbor-port-pin atlas-interactive-poi"
      data-atlas-poi-kind="coastal_harbor_port"
      data-atlas-poi-scale="coastal_harbor_port"
      data-atlas-poi-id="${esc(port.id)}"
      data-atlas-poi-title="${esc(port.nameZh)}"
      data-atlas-poi-cat="沿海商港码头"
      data-atlas-poi-desc="${esc(port.coreSummaryZh)}"
      data-atlas-poi-memo="${esc(port.visitedMarketMemoZh || '')}"
      data-atlas-poi-voxel-icon="${esc(iconId)}"
      data-atlas-poi-tag1="${esc(port.qualTagsZh?.[0] || '沿海商港')}"
      data-atlas-poi-tag2="${esc(port.qualTagsZh?.[1] || '远洋启航')}"
      data-atlas-poi-wx="${Number(port.worldX).toFixed(1)}"
      data-atlas-poi-wy="${Number(port.worldY ?? 2.2).toFixed(1)}"
      data-atlas-poi-wz="${Number(port.worldZ).toFixed(1)}"
      data-atlas-tip-title="${esc(port.nameZh)}"
      data-atlas-tip-cat="沿海商港码头"
      data-atlas-tip-coords="${Math.round(port.worldX)}m, ${Math.round(port.worldZ)}m"
    >
      <title>${esc(port.nameZh)}</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <circle cx="0" cy="0" r="8.6" fill="#0f2942" stroke="#fbbf24" stroke-width="1.35"/>
        ${renderAtlasVoxelImageTagSvg(iconId, 12.8)}
      </g>
      ${pillSvg}
    </g>
  `;
}

function buildOffshorePelagicIslandAtlasPinSvg(isl, solvedLabel) {
  const pt = projectWorldToAtlas(isl);
  const shortNm = solvedLabel ? solvedLabel.text : (isl.shortName || '远洋海岛');
  const iconId = isl.voxelIconId || (isl.motif === 'lighthouse' ? 'ship_harbor_lighthouse' : isl.motif === 'shipwreck_reef' ? 'furn_ironbound_treasure_chest' : 'ship_lateen_sloop');
  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="#7dd3fc" stroke-width="0.85" stroke-dasharray="2.2 1.4" stroke-opacity="0.84"/>`
      : '';
  const pillSvg = solvedLabel
    ? renderSolvedLabelPillGroupSvg(
        isl.id,
        shortNm,
        solvedLabel.x,
        solvedLabel.y,
        solvedLabel.left,
        solvedLabel.top,
        solvedLabel.width,
        solvedLabel.height,
        'rgba(12,53,71,0.95)',
        '#38bdf8',
        '#e0f2fe'
      )
    : '';

  return `
    <g
      class="atlas-offshore-island-pin atlas-interactive-poi"
      data-atlas-poi-kind="offshore_pelagic_island"
      data-atlas-poi-scale="offshore_pelagic_island"
      data-atlas-poi-id="${esc(isl.id)}"
      data-atlas-poi-title="${esc(isl.nameZh)}"
      data-atlas-poi-cat="远洋海岛与潜礁"
      data-atlas-poi-desc="${esc(isl.coreSummaryZh)}"
      data-atlas-poi-memo="${esc(isl.visitedMarketMemoZh || '')}"
      data-atlas-poi-voxel-icon="${esc(iconId)}"
      data-atlas-poi-tag1="${esc(isl.qualTagsZh?.[0] || '远洋海岛')}"
      data-atlas-poi-tag2="${esc(isl.qualTagsZh?.[1] || '外海地标')}"
      data-atlas-poi-wx="${Number(isl.worldX).toFixed(1)}"
      data-atlas-poi-wy="${Number(isl.worldY ?? 2.5).toFixed(1)}"
      data-atlas-poi-wz="${Number(isl.worldZ).toFixed(1)}"
      data-atlas-tip-title="${esc(isl.nameZh)}"
      data-atlas-tip-cat="远洋海岛与潜礁"
      data-atlas-tip-coords="${Math.round(isl.worldX)}m, ${Math.round(isl.worldZ)}m"
    >
      <title>${esc(isl.nameZh)}</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <path d="${svgEllipseArcPath(0, 1.4, 9.2, 5.8)}" fill="rgba(12,53,71,0.78)" stroke="#bae6fd" stroke-width="0.9" stroke-dasharray="2.4 1.6"/>
        <circle cx="0" cy="0" r="7.8" fill="#0c3547" stroke="#38bdf8" stroke-width="1.25"/>
        ${renderAtlasVoxelImageTagSvg(iconId, 11.8)}
      </g>
      ${pillSvg}
    </g>
  `;
}

function buildLeasablePremisesAtlasPinSvg(prem, solvedLabel) {
  const pt = projectWorldToAtlas(prem);
  const shortNm = solvedLabel ? solvedLabel.text : (prem.shortName || '招租店铺');
  const isOwned = Boolean(prem.isLeasedByPlayer);
  const strokeCol = isOwned ? '#4ade80' : '#fbbf24';
  const iconId = prem.voxelIconId || 'furn_for_rent_wooden_sign';
  const leaderSvg =
    solvedLabel && solvedLabel.displaced
      ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${strokeCol}" stroke-width="0.82" stroke-dasharray="2 1.4" stroke-opacity="0.82"/>`
      : '';
  const pillSvg = solvedLabel
    ? renderSolvedLabelPillGroupSvg(
        prem.id,
        shortNm,
        solvedLabel.x,
        solvedLabel.y,
        solvedLabel.left,
        solvedLabel.top,
        solvedLabel.width,
        solvedLabel.height,
        'rgba(59,35,18,0.94)',
        strokeCol,
        '#fde68a'
      )
    : '';

  return `
    <g
      class="atlas-leased-premises-pin atlas-interactive-poi"
      data-atlas-poi-kind="leased_premises"
      data-atlas-poi-scale="leased_premises"
      data-atlas-poi-id="${esc(prem.id)}"
      data-atlas-poi-owned="${isOwned ? '1' : '0'}"
      data-atlas-poi-title="${esc(prem.nameZh)}"
      data-atlas-poi-cat="${isOwned ? '我的租屋商铺' : '招租屋舍店铺'}"
      data-atlas-poi-desc="${esc(prem.coreSummaryZh)}"
      data-atlas-poi-memo="${esc(prem.visitedMarketMemoZh || '')}"
      data-atlas-poi-voxel-icon="${esc(iconId)}"
      data-atlas-poi-tag1="${esc(prem.qualTagsZh?.[0] || '街市铺面')}"
      data-atlas-poi-tag2="${esc(prem.qualTagsZh?.[1] || '有空铺招租')}"
      data-atlas-poi-wx="${Number(prem.worldX).toFixed(1)}"
      data-atlas-poi-wy="${Number(prem.worldY ?? 6.2).toFixed(1)}"
      data-atlas-poi-wz="${Number(prem.worldZ).toFixed(1)}"
      data-atlas-tip-title="${esc(prem.nameZh)}"
      data-atlas-tip-cat="${isOwned ? '我的租产' : '有空铺招租'}"
      data-atlas-tip-coords="${Math.round(prem.worldX)}m, ${Math.round(prem.worldZ)}m"
    >
      <title>${esc(prem.nameZh)}</title>
      ${leaderSvg}
      <g transform="translate(${pt.x},${pt.y})">
        <circle cx="0" cy="0" r="7.6" fill="#3b2312" stroke="${strokeCol}" stroke-width="1.25"/>
        ${renderAtlasVoxelImageTagSvg(iconId, 11.4)}
      </g>
      ${pillSvg}
    </g>
  `;
}

function buildSubterraneanFactionEnclavesLayerSvg(enclaves = [], solvedById = new Map()) {
  const darkRiverVeinsD = projectWorldPolylineSvg([
    [-620, -210], [-410, -520], [-65, -610], [165, -215], [-145, 185], [92, 118], [430, -120], [520, -460]
  ], false);

  const enclaveById = new Map(enclaves.map((e) => [e.id, projectWorldToAtlas(e)]));
  const portalFissureLines = SUBTERRANEAN_ENCLAVE_PORTALS
    .map((ptSpec) => {
      const surfPt = projectWorldToAtlas({ worldX: ptSpec.x, worldZ: ptSpec.z });
      const targetPt = enclaveById.get(ptSpec.connectedSubterraneanEnclaveId);
      if (!targetPt) return '';
      return `<line class="atlas-subterranean-portal-link" x1="${surfPt.x}" y1="${surfPt.y}" x2="${targetPt.x}" y2="${targetPt.y}" stroke="#c084fc" stroke-width="0.9" stroke-dasharray="3 3.5" stroke-opacity="0.34" pointer-events="none"/>`;
    })
    .join('');

  const pins = enclaves
    .map((enc) => {
      const pt = projectWorldToAtlas(enc);
      const solvedLabel = solvedById.get(enc.id);
      const shortNm = solvedLabel ? solvedLabel.text : (enc.shortName || '地下飞地');
      const accent = enc.accentHex || '#a855f7';
      const iconId = enc.voxelIconId || 'hud_labyrinth_stone_gate';
      const leaderSvg =
        solvedLabel && solvedLabel.displaced
          ? `<line class="atlas-label-leader" x1="${pt.x}" y1="${pt.y}" x2="${solvedLabel.anchorEdgeX}" y2="${solvedLabel.anchorEdgeY}" stroke="${accent}" stroke-width="0.85" stroke-dasharray="2.2 1.5" stroke-opacity="0.85"/>`
          : '';
      const pillSvg = solvedLabel
        ? renderSolvedLabelPillGroupSvg(
            enc.id,
            shortNm,
            solvedLabel.x,
            solvedLabel.y,
            solvedLabel.left,
            solvedLabel.top,
            solvedLabel.width,
            solvedLabel.height,
            'rgba(27,20,41,0.95)',
            accent,
            '#f3e8ff'
          )
        : '';

      return `
        <g
          class="atlas-subterranean-enclave-pin atlas-interactive-poi"
          data-atlas-poi-kind="subterranean_faction_enclave"
          data-atlas-poi-scale="subterranean_faction_enclave"
          data-atlas-poi-id="${esc(enc.id)}"
          data-atlas-poi-title="${esc(enc.nameZh)}"
          data-atlas-poi-cat="${esc(enc.factionNameZh)}"
          data-atlas-poi-desc="${esc(enc.coreSummaryZh)}"
          data-atlas-poi-memo="${esc(enc.visitedMarketMemoZh || '')}"
          data-atlas-poi-voxel-icon="${esc(iconId)}"
          data-atlas-poi-tag1="${esc(enc.qualTagsZh?.[0] || '地下飞地')}"
          data-atlas-poi-tag2="${esc(enc.qualTagsZh?.[1] || '四势力聚落')}"
          data-atlas-poi-stratum-floor="${Number(enc.targetStratumFloor || 2)}"
          data-atlas-poi-wx="${Number(enc.worldX).toFixed(1)}"
          data-atlas-poi-wy="${Number(enc.worldY ?? -24.0).toFixed(1)}"
          data-atlas-poi-wz="${Number(enc.worldZ).toFixed(1)}"
          data-atlas-tip-title="${esc(enc.nameZh)}"
          data-atlas-tip-cat="${esc(enc.factionNameZh)}"
          data-atlas-tip-coords="${Math.round(enc.worldX)}m, ${Math.round(enc.worldZ)}m"
        >
          <title>${esc(enc.nameZh)}（${esc(enc.factionNameZh)}）</title>
          ${leaderSvg}
          <g transform="translate(${pt.x},${pt.y})">
            <path d="M 0 -8.2 L 7.6 0 L 0 8.2 L -7.6 0 Z" fill="#1b1429" stroke="${accent}" stroke-width="1.35"/>
            ${renderAtlasVoxelImageTagSvg(iconId, 11.4)}
          </g>
          ${pillSvg}
        </g>
      `;
    })
    .join('');

  return `
    <g class="atlas-subterranean-enclaves-layer">
      <path class="atlas-subterranean-vein-line" d="${darkRiverVeinsD}" fill="none" stroke="#a855f7" stroke-width="1.3" stroke-dasharray="6 6" stroke-opacity="0.38" pointer-events="none"/>
      ${portalFissureLines}
      ${pins}
    </g>
  `;
}

export function buildGrandCartographicAtlasTabHtml(data = {}, selectedRegionId = null, fallbackSettlements = [], fallbackFactions = []) {
  if (data && typeof data === 'object' && data.forceOverworldAtlas !== true) {
    const activeDomainKey = normalizeMapDomainKey(data);
    if (activeDomainKey !== 'overworld') {
      const domainModel = MapDomainResolver.resolve(data);
      return buildResolvedDomainGrandMapHtml(domainModel, data);
    }
  }
  installAtlasDelegatedInteractions();

  const appLive = getLiveAppSafe();
  const liveKingdomDir = data.kingdomDirector || appLive?.worldDirector?.kingdomDirector || null;
  const liveProceduralList = Array.isArray(liveKingdomDir?.settlements) && liveKingdomDir.settlements.length > 0
    ? liveKingdomDir.settlements
    : CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS;

  const proceduralMetaById = new Map();
  for (const cp of CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS) {
    proceduralMetaById.set(cp.id, cp);
  }
  for (const lp of liveProceduralList) {
    if (!lp || !lp.id) continue;
    const prev = proceduralMetaById.get(lp.id) || {};
    const wp = lp.worldPos || lp.position || lp;
    proceduralMetaById.set(lp.id, {
      ...prev,
      ...lp,
      id: lp.id,
      name: lp.nameZh || lp.name || prev.name,
      shortName: prev.shortName || lp.nameZh || lp.name,
      morphologyId: lp.morphologyId || lp.layout?.morphologyId || prev.morphologyId,
      morphologyName: lp.morphologyName || lp.layout?.morphologyName || prev.morphologyName,
      planningTier: lp.planningTier || lp.layout?.planningTier || prev.planningTier,
      roadConstructionTierZh: lp.roadConstructionTierZh || prev.roadConstructionTierZh,
      footprintRadius: Number(lp.footprintRadius ?? prev.footprintRadius ?? 42),
      worldX: Number(wp.x ?? lp.worldX ?? prev.worldX ?? 0),
      worldY: Number(wp.y ?? lp.worldY ?? prev.worldY ?? 6.0),
      worldZ: Number(wp.z ?? lp.worldZ ?? prev.worldZ ?? 0)
    });
  }

  const currentRegion = data.currentRegionId ?? Number(data.currentRegionIdx ?? 0);
  const hasExplicitRegions =
    (Array.isArray(data.regions) && data.regions.length > 0) ||
    (Array.isArray(data.settlements) && data.settlements.length > 0);

  const baseRegions = hasExplicitRegions
    ? Array.isArray(data.regions) && data.regions.length > 0
      ? data.regions
      : data.settlements
    : fallbackSettlements.length > 0
      ? fallbackSettlements
      : CANONICAL_EIGHTEEN_SETTLEMENT_COORDS;

  const hasProceduralInBase = baseRegions.some((r) => {
    const rid = String(r?.id || '');
    return (
      proceduralMetaById.has(rid) ||
      rid.startsWith('capital_') ||
      rid.startsWith('town_') ||
      rid.startsWith('village_') ||
      rid.startsWith('v11_settlement_') ||
      r?.settlementType === 'grand_city' ||
      r?.settlementType === 'royal_capital'
    );
  });

  const supplementaryProcedural = Array.from(proceduralMetaById.values());
  const rawRegions = !hasProceduralInBase
    ? [
        ...baseRegions,
        ...supplementaryProcedural.map((p, idx) => ({
          ...p,
          idx: baseRegions.length + idx
        }))
      ]
    : baseRegions;

  const rawFactions =
    Array.isArray(data.factions) && data.factions.length > 0 ? data.factions : fallbackFactions;

  const factionLookup = new Map();
  rawFactions.forEach((f) => {
    const gaz = FACTION_GAZETTEER[f.id] || {};
    factionLookup.set(f.id, {
      id: f.id,
      name: translateProsperityTokensZh(f.name || gaz.name || f.id),
      short: translateProsperityTokensZh(gaz.short || (f.name || '').slice(0, 5)),
      color: gaz.color || '#a5834b',
      standing: Number(f.standing ?? f.rep ?? 10)
    });
  });

  const canonicalIds = new Set(CANONICAL_EIGHTEEN_SETTLEMENT_COORDS.map((c) => c.id));

  const projectedRegions = rawRegions.slice(0, 42).map((rawItem, i) => {
    const id = String(rawItem.id ?? rawItem.idx ?? i);
    const enrichedMeta = proceduralMetaById.get(id) || null;
    const wp = rawItem.worldPos || rawItem.position || null;
    const mergedWx = Number(
      rawItem.worldX ?? wp?.x ?? (typeof rawItem.x === 'number' && rawItem.z !== undefined ? rawItem.x : undefined) ?? enrichedMeta?.worldX ?? 0
    );
    const mergedWy = Number(
      rawItem.worldY ?? wp?.y ?? rawItem.y ?? enrichedMeta?.worldY ?? NaN
    );
    const mergedWz = Number(
      rawItem.worldZ ?? wp?.z ?? rawItem.z ?? enrichedMeta?.worldZ ?? 0
    );
    const r = {
      ...(enrichedMeta || {}),
      ...rawItem,
      morphologyId: rawItem.morphologyId || rawItem.layout?.morphologyId || enrichedMeta?.morphologyId,
      morphologyName: rawItem.morphologyName || rawItem.layout?.morphologyName || enrichedMeta?.morphologyName,
      planningTier: rawItem.planningTier || rawItem.layout?.planningTier || enrichedMeta?.planningTier,
      roadConstructionTierZh: rawItem.roadConstructionTierZh || enrichedMeta?.roadConstructionTierZh,
      footprintRadius: Number(rawItem.footprintRadius ?? enrichedMeta?.footprintRadius ?? rawItem.radius ?? 36),
      worldX: Number.isFinite(mergedWx) ? mergedWx : (enrichedMeta?.worldX ?? 0),
      worldY: Number.isFinite(mergedWy) ? mergedWy : enrichedMeta?.worldY,
      worldZ: Number.isFinite(mergedWz) ? mergedWz : (enrichedMeta?.worldZ ?? 0)
    };
    const pt = projectWorldToAtlas(r);
    const cleanRawFull = translateProsperityTokensZh(r.shortName || r.nameZh || r.name || r.title || `边疆聚落${i + 1}`)
      .replace(/（[^）]*）?/g, '')
      .replace(/\([^)]*\)?/g, '')
      .trim();
    const conciseLabel = extractConciseAtlasLabelZh(r.name || r.nameZh || r.title, id, r.shortName);
    const isCoreAnchor =
      canonicalIds.has(id) ||
      id.startsWith('anchor_') ||
      id.startsWith('settlement_') ||
      id.startsWith('dungeon_');

    const node = {
      ...r,
      _idx: r.idx ?? i,
      _id: id,
      _name: cleanRawFull || conciseLabel,
      _fullName: cleanRawFull || conciseLabel,
      _shortLabel: conciseLabel,
      _isCoreAnchor: isCoreAnchor,
      _sx: pt.x,
      _sy: pt.y,
      _unlocked: data.unlockedAll ? true : r.unlocked !== false
    };
    node._kingdom = resolveNodeKingdomMeta(node);
    node._meta = resolveSettlementMeta(node, i);
    node._scale = resolveSettlementScaleMeta(node);
    node._prosperity = resolveNodeProsperityMeta(node, data.settlementProsperity || null);
    return node;
  });

  const activeNode =
    projectedRegions.find(
      (r, i) => r._id === currentRegion || r._idx === currentRegion || i === currentRegion
    ) || projectedRegions[0];

  const inspectedNode =
    (selectedRegionId &&
      projectedRegions.find(
        (r) => r._id === selectedRegionId || String(r._idx) === String(selectedRegionId)
      )) ||
    activeNode;

  const rawHomesteads =
    Array.isArray(data.homesteadSites) && data.homesteadSites.length > 0
      ? data.homesteadSites
      : CANONICAL_HOMESTEAD_COORDS;
  const rawGates =
    Array.isArray(data.labyrinthEntrances) && data.labyrinthEntrances.length > 0
      ? data.labyrinthEntrances
      : CANONICAL_TWELVE_LABYRINTH_GATES;
  const rawEncounters =
    Array.isArray(data.activeEncounters) && data.activeEncounters.length > 0
      ? data.activeEncounters
      : CANONICAL_ENCOUNTER_BEACONS;

  for (const r of projectedRegions) {
    r._planning = resolveSettlementUrbanPlanningMeta(r);
  }

  const appRef = getLiveAppSafe();
  const macroWorldRef =
    data.macroWorld || data.macroGraph || appRef?.macroGraph || appRef?.worldDirector?.macroGraph || null;

  const landmarkLayers = resolveAtlasLandmarkLayers(data);
  const {
    guildHalls,
    bossBattlegrounds,
    floatingIslands,
    hostileDomains,
    neutralEnclaves,
    coastalLighthouses,
    hydrologyLandmarks,
    grandWaystations,
    patrolAndSkirmishes,
    labyrinthSurfaceEntrances,
    isekaiSummoningRings,
    coastalHarborPorts,
    offshorePelagicIslands,
    leasablePremises,
    subterraneanFactionEnclaves,
    mineralBeltZones,
    companionPetEmporiums,
    extraCoachingRelayPosts
  } = landmarkLayers;

  const matchedLabyrinthInspect =
    selectedRegionId
      ? labyrinthSurfaceEntrances.find((le) => le.id === selectedRegionId || le.pairedGateId === selectedRegionId) ||
        isekaiSummoningRings.find((sr) => sr.id === selectedRegionId)
      : null;
  const matchedNeutralInspect =
    !matchedLabyrinthInspect && selectedRegionId
      ? neutralEnclaves.find((ne) => ne.id === selectedRegionId || ne.factionId === selectedRegionId)
      : null;
  const matchedV19DirectPoi =
    !matchedLabyrinthInspect && !matchedNeutralInspect && selectedRegionId
      ? coastalHarborPorts.find((p) => p.id === selectedRegionId) ||
        offshorePelagicIslands.find((p) => p.id === selectedRegionId) ||
        leasablePremises.find((p) => p.id === selectedRegionId) ||
        subterraneanFactionEnclaves.find((p) => p.id === selectedRegionId) ||
        mineralBeltZones.find((p) => p.id === selectedRegionId) ||
        companionPetEmporiums.find((p) => p.id === selectedRegionId) ||
        extraCoachingRelayPosts.find((p) => p.id === selectedRegionId)
      : null;
  const finalInspectedNode = matchedNeutralInspect
    ? {
        ...matchedNeutralInspect,
        _id: matchedNeutralInspect.id,
        _idx: -1,
        _name: `${matchedNeutralInspect.factionNameZh}（${matchedNeutralInspect.enclaveNameZh}）`,
        _fullName: `${matchedNeutralInspect.factionNameZh}（${matchedNeutralInspect.enclaveNameZh}）`,
        _unlocked: true,
        _isDirectPoi: true,
        settlementType: 'neutral_enclave',
        category: 'neutral_enclave',
        description: matchedNeutralInspect.descZh,
        rumor: matchedNeutralInspect.rumorZh,
        _meta: {
          category: 'neutral_enclave',
          categoryLabel: `中立盟邦｜${matchedNeutralInspect.crestLabelZh}`,
          factionId: matchedNeutralInspect.factionId,
          dangerTier: 1,
          danger: '停战互市飞地',
          terrain: matchedNeutralInspect.descZh,
          rumor: matchedNeutralInspect.rumorZh
        }
      }
    : inspectedNode;
  let resolvedInspectedNode = finalInspectedNode;
  if (matchedNeutralInspect) {
    resolvedInspectedNode._scale = resolveSettlementScaleMeta(resolvedInspectedNode);
    resolvedInspectedNode._planning = resolveSettlementUrbanPlanningMeta(resolvedInspectedNode);
  } else if (matchedV19DirectPoi) {
    const v19Scale = matchedV19DirectPoi.id.startsWith('harbor_')
      ? 'coastal_harbor_port'
      : matchedV19DirectPoi.id.startsWith('island_')
        ? 'offshore_pelagic_island'
        : matchedV19DirectPoi.id.startsWith('sub_enclave_')
          ? 'subterranean_faction_enclave'
          : matchedV19DirectPoi.id.startsWith('belt_')
            ? 'mineral_belt'
            : matchedV19DirectPoi.id.startsWith('pet_emporium_')
              ? 'pet_emporium'
              : matchedV19DirectPoi.id.startsWith('coach_')
                ? 'coaching_inn'
                : 'leased_premises';
    resolvedInspectedNode = {
      ...matchedV19DirectPoi,
      _id: matchedV19DirectPoi.id,
      _idx: -1,
      _name: matchedV19DirectPoi.nameZh,
      _fullName: matchedV19DirectPoi.nameZh,
      _unlocked: true,
      _isDirectPoi: true,
      settlementType: v19Scale,
      category: v19Scale
    };
    resolvedInspectedNode._scale = resolveSettlementScaleMeta(resolvedInspectedNode);
    resolvedInspectedNode._planning = resolveSettlementUrbanPlanningMeta(resolvedInspectedNode);
  } else if (matchedLabyrinthInspect) {
    const isRing = String(matchedLabyrinthInspect.id || '').startsWith('isekai_ring_');
    const scType = isRing ? 'isekai_summon_ring' : 'labyrinth_surface_entrance';
    resolvedInspectedNode = {
      ...matchedLabyrinthInspect,
      _id: matchedLabyrinthInspect.id,
      _idx: -1,
      _name: matchedLabyrinthInspect.nameZh,
      _fullName: matchedLabyrinthInspect.nameZh,
      _unlocked: true,
      _isDirectPoi: true,
      settlementType: scType,
      category: scType,
      description: matchedLabyrinthInspect.descZh,
      rumor: matchedLabyrinthInspect.rumorZh,
      _meta: {
        category: scType,
        categoryLabel: isRing ? '异界六芒召唤古环' : `地表迷宫入口（F${matchedLabyrinthInspect.targetStratumFloor || 1}）`,
        factionId: 'wayfarer_guild',
        dangerTier: Number(matchedLabyrinthInspect.targetStratumFloor || 2),
        danger: matchedLabyrinthInspect.stratumLabelZh,
        terrain: matchedLabyrinthInspect.descZh,
        rumor: matchedLabyrinthInspect.rumorZh
      }
    };
    resolvedInspectedNode._scale = resolveSettlementScaleMeta(resolvedInspectedNode);
    resolvedInspectedNode._planning = resolveSettlementUrbanPlanningMeta(resolvedInspectedNode);
  }

  const fixedCartographicObstacles = [
    { id: 'cartouche_box', left: 14, top: 422, right: 162, bottom: 476 },
    { id: 'compass_rose', left: 724, top: 388, right: 800, bottom: 472 }
  ];

  const labelRequests = [
    ...projectedRegions.map((r) => {
      const isHere = Boolean(activeNode && r._id === activeNode._id && r._idx === activeNode._idx);
      const isSelected = Boolean(inspectedNode && r._id === inspectedNode._id && r._idx === inspectedNode._idx);
      return {
        id: r._id,
        kind: 'settlement',
        layerClass: r._isCoreAnchor ? 'core' : 'kingdoms',
        text: r._shortLabel,
        pinX: r._sx,
        pinY: r._sy,
        pinRadius: r._scale?.pinRadius || 11.2,
        isHere,
        isSelected,
        priority: (r._scale?.priority || 1) + (r._isCoreAnchor ? 1 : 0)
      };
    }),
    ...guildHalls.map((gh) => {
      const pt = projectWorldToAtlas(gh);
      return {
        id: gh.id,
        kind: 'guild_hall',
        layerClass: 'guild_boss',
        text: gh.shortName || extractConciseAtlasLabelZh(gh.nameZh, gh.id, '灰星公会堂'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: gh.isHeadquarters ? 13.0 : 11.4,
        priority: gh.isHeadquarters ? 5 : 4
      };
    }),
    ...bossBattlegrounds.map((ar) => {
      const pt = projectWorldToAtlas(ar);
      return {
        id: ar.id,
        kind: 'boss_arena',
        layerClass: 'guild_boss',
        text: ar.shortName || extractConciseAtlasLabelZh(ar.nameZh, ar.id, '巨神古战场'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 12.8,
        priority: 4
      };
    }),
    ...floatingIslands.map((isl) => {
      const pt = projectWorldToAtlas(isl);
      return {
        id: isl.id,
        kind: 'sky_island',
        layerClass: 'sky_islands',
        text: isl.shortName || extractConciseAtlasLabelZh(isl.nameZh, isl.id, '云端浮空岛'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: isl.isMainPantheon ? 14.2 : 10.6,
        priority: isl.isMainPantheon ? 5 : 3
      };
    }),
    ...hostileDomains.map((dom) => {
      const pt = projectWorldToAtlas({ worldX: dom.centerX, worldZ: dom.centerZ });
      return {
        id: dom.id,
        kind: 'hostile_domain',
        layerClass: 'hostile_domains',
        text: dom.shortLabelZh || extractConciseAtlasLabelZh(dom.factionNameZh, dom.id, '敌对暗堡'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 12.4,
        priority: 4
      };
    }),
    ...neutralEnclaves.map((ne) => {
      const pt = projectWorldToAtlas(ne);
      return {
        id: ne.id,
        kind: 'neutral_enclave',
        layerClass: 'neutral_enclaves',
        text: ne.shortLabelZh || extractConciseAtlasLabelZh(ne.factionNameZh, ne.id, '中立盟邦'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 11.8,
        isSelected: Boolean(matchedNeutralInspect && matchedNeutralInspect.id === ne.id),
        priority: 4
      };
    }),
    ...rawHomesteads.map((hs, hIdx) => {
      const pt = projectWorldToAtlas(hs);
      const hid = String(hs.id || `homestead_${hIdx}`);
      return {
        id: hid,
        kind: 'homestead',
        layerClass: 'homestead_encounters',
        text: extractConciseAtlasLabelZh(hs.name || hs.nameZh, hid, hs.shortName),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.2,
        priority: 3
      };
    }),
    ...hydrologyLandmarks.map((hl) => {
      const pt = projectWorldToAtlas(hl);
      return {
        id: hl.id,
        kind: 'hydrology_landmark',
        layerClass: 'hydrology_waystations',
        text: hl.shortName || extractConciseAtlasLabelZh(hl.nameZh, hl.id, '水文奇观'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.4,
        priority: 3
      };
    }),
    ...grandWaystations.map((ws) => {
      const pt = projectWorldToAtlas(ws);
      return {
        id: ws.id,
        kind: ws.waystationKind === 'coastal_lighthouse' ? 'coastal_lighthouse' : 'coaching_inn',
        layerClass: 'hydrology_waystations',
        text: ws.shortName || extractConciseAtlasLabelZh(ws.nameZh, ws.id, '车马大驿'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.6,
        priority: 3
      };
    }),
    ...patrolAndSkirmishes.map((ps) => {
      const pt = projectWorldToAtlas(ps);
      return {
        id: ps.id,
        kind: 'patrol_skirmish',
        layerClass: 'patrol_skirmishes',
        text: ps.shortName || extractConciseAtlasLabelZh(ps.nameZh, ps.id, '巡逻交锋'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: ps.isSkirmish ? 10.6 : 9.6,
        priority: ps.isSkirmish ? 4 : 3
      };
    }),
    ...labyrinthSurfaceEntrances.map((ent) => {
      const pt = projectWorldToAtlas(ent);
      return {
        id: ent.id,
        kind: 'labyrinth_surface_entrance',
        layerClass: 'labyrinth',
        text: ent.shortName || extractConciseAtlasLabelZh(ent.nameZh, ent.id, '迷宫古井'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 10.4,
        isSelected: Boolean(matchedLabyrinthInspect && matchedLabyrinthInspect.id === ent.id),
        priority: 4
      };
    }),
    ...isekaiSummoningRings.map((ring) => {
      const pt = projectWorldToAtlas(ring);
      return {
        id: ring.id,
        kind: 'isekai_summon_ring',
        layerClass: 'labyrinth',
        text: ring.shortName || extractConciseAtlasLabelZh(ring.nameZh, ring.id, '异界六芒环'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.8,
        isSelected: Boolean(matchedLabyrinthInspect && matchedLabyrinthInspect.id === ring.id),
        priority: 3
      };
    }),
    ...coastalHarborPorts.map((port) => {
      const pt = projectWorldToAtlas(port);
      return {
        id: port.id,
        kind: 'coastal_harbor_port',
        layerClass: 'ports_and_pelagic_islands',
        text: port.shortName || extractConciseAtlasLabelZh(port.nameZh, port.id, '沿海商港'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.2,
        priority: 5
      };
    }),
    ...offshorePelagicIslands.map((isl) => {
      const pt = projectWorldToAtlas(isl);
      return {
        id: isl.id,
        kind: 'offshore_pelagic_island',
        layerClass: 'ports_and_pelagic_islands',
        text: isl.shortName || extractConciseAtlasLabelZh(isl.nameZh, isl.id, '远洋海岛'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 9.2,
        priority: 5
      };
    }),
    ...leasablePremises.map((prem) => {
      const pt = projectWorldToAtlas(prem);
      return {
        id: prem.id,
        kind: 'leased_premises',
        layerClass: 'leased_and_for_rent',
        text: prem.shortName || extractConciseAtlasLabelZh(prem.nameZh, prem.id, '招租小铺'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 8.2,
        priority: 4
      };
    }),
    ...subterraneanFactionEnclaves.map((enc) => {
      const pt = projectWorldToAtlas(enc);
      return {
        id: enc.id,
        kind: 'subterranean_faction_enclave',
        layerClass: 'subterranean_sparse_enclaves',
        text: enc.shortName || extractConciseAtlasLabelZh(enc.nameZh, enc.id, '地下飞地'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 8.8,
        priority: 4
      };
    }),
    ...mineralBeltZones.map((bz) => {
      const pt = projectWorldToAtlas(bz);
      return {
        id: bz.id,
        kind: 'mineral_belt',
        layerClass: 'mineral_belts_and_artisans',
        domainDetailOnly: true,
        text: bz.shortName || extractConciseAtlasLabelZh(bz.nameZh, bz.id, '富矿带'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 8.2,
        priority: 4
      };
    }),
    ...companionPetEmporiums.map((pe) => {
      const pt = projectWorldToAtlas(pe);
      return {
        id: pe.id,
        kind: 'pet_emporium',
        layerClass: 'leased_homes_and_pets',
        domainDetailOnly: true,
        text: pe.shortName || extractConciseAtlasLabelZh(pe.nameZh, pe.id, '萌宠舍'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 8.0,
        priority: 4
      };
    }),
    ...extraCoachingRelayPosts.map((rl) => {
      const pt = projectWorldToAtlas(rl);
      return {
        id: rl.id,
        kind: 'coaching_relay_post',
        layerClass: 'coaching_network',
        domainDetailOnly: true,
        text: rl.shortName || extractConciseAtlasLabelZh(rl.nameZh, rl.id, '官道大驿'),
        pinX: pt.x,
        pinY: pt.y,
        pinRadius: 8.2,
        priority: 3
      };
    })
  ];

  const rawLayerMode = String(data.activeAtlasLayer || 'all');
  const activeLayerMode = normalizeAtlasLayerFilterId(rawLayerMode);
  const solverOpts = {
    mapW: MAP_W,
    mapH: MAP_H,
    safePad: ATLAS_SAFE_PADDING_PX,
    viewportWidth: Number(data.viewportWidth) || 1440,
    viewportHeight: Number(data.viewportHeight) || 900
  };
  const overviewRequests = labelRequests.filter((req) => !req.domainDetailOnly);
  const fullLabelLayout = solveAtlas2DLabelLayout(overviewRequests, fixedCartographicObstacles, solverOpts);
  const activeFilteredRequests =
    activeLayerMode === 'all'
      ? overviewRequests
      : labelRequests.filter((req) => doesLabelMatchAtlasLayerFilter(req, activeLayerMode));
  const labelLayout =
    activeLayerMode === 'all'
      ? fullLabelLayout
      : solveAtlas2DLabelLayout(activeFilteredRequests, fixedCartographicObstacles, solverOpts);
  const solvedById = new Map(labelLayout.map((item) => [item.id, item]));

  const rawTerritories =
    Array.isArray(data.territoryCircles) && data.territoryCircles.length > 0
      ? data.territoryCircles
      : projectedRegions.slice(0, 8).map((r) => {
          const fid = r.faction || r._meta.factionId || 'wayfarer_guild';
          const gaz = FACTION_GAZETTEER[fid] || {};
          return {
            factionId: fid,
            worldX: r.worldX ?? 0,
            worldZ: r.worldZ ?? 0,
            svgX: r.worldX === undefined ? r._sx : undefined,
            svgY: r.worldZ === undefined ? r._sy : undefined,
            radiusM: 88,
            color: gaz.color || '#a5834b'
          };
        });

  const territorySvg = rawTerritories
    .slice(0, 10)
    .map((tc) => {
      const pt = projectWorldToAtlas(tc);
      const gaz = FACTION_GAZETTEER[tc.factionId] || {};
      const col = stripEmojiSafe(tc.color || gaz.color || '#a5834b');
      const rWorld = Number(tc.radiusM ?? tc.radius ?? 88);
      const rProj = projectWorldRadiusToAtlasPx(Number(tc.worldX || 0), Number(tc.worldZ || 0), rWorld);
      const rPx = typeof tc.r === 'number' ? tc.r : clampNum(rProj.rAvg, 22, 54);
      return `
        <g class="atlas-territory-wash" aria-hidden="true">
          <circle cx="${pt.x}" cy="${pt.y}" r="${rPx.toFixed(1)}" fill="${esc(col)}" fill-opacity="0.055" stroke="${esc(col)}" stroke-opacity="0.22" stroke-width="0.85" stroke-dasharray="5 4" />
        </g>
      `;
    })
    .join('');

  const outskirtsAurasSvg = buildTerritoryOutskirtsAuraSvg(projectedRegions, neutralEnclaves);
  const roadsSvg = buildFourTierRoadNetworkSvg(macroWorldRef, projectedRegions, coastalLighthouses);
  const hostileDomainsBuilt = buildHostileDarkDomainsSvg(hostileDomains, solvedById);
  const neutralEnclavesSvg = buildNeutralEnclavesAtlasSvg(neutralEnclaves, solvedById);

  const rawLivePatrols = Array.isArray(data.patrolDots) ? data.patrolDots : [];
  const mergedCaravans = [];
  for (let i = 0; i < 14; i++) {
    const live = rawLivePatrols[i];
    const fallbackCv = CANONICAL_FOURTEEN_CARAVANS[i];
    const src = live || fallbackCv;
    if (!src) continue;
    const pt = projectWorldToAtlas(src);
    const gaz = FACTION_GAZETTEER[src.factionId || fallbackCv?.factionId] || {};
    mergedCaravans.push({
      x: pt.x,
      y: pt.y,
      label: translateProsperityTokensZh(src.label || src.name || fallbackCv?.label || `边疆商队 ${i + 1}`),
      color: stripEmojiSafe(src.color || gaz.color || '#e5c172')
    });
  }

  const degreeTicks = [];
  for (let x = 30; x < MAP_W - 30; x += 38) {
    const dark = Math.floor(x / 38) % 2 === 0;
    degreeTicks.push(
      `<rect x="${x}" y="8" width="38" height="4.2" fill="${dark ? '#3d2b19' : '#efe1c1'}" stroke="#3d2b19" stroke-width="0.55"/>`,
      `<rect x="${x}" y="${MAP_H - 12.2}" width="38" height="4.2" fill="${dark ? '#efe1c1' : '#3d2b19'}" stroke="#3d2b19" stroke-width="0.55"/>`
    );
  }

  const nodesSvg = projectedRegions
    .map((r, i) => {
      const isHere = Boolean(activeNode && r._id === activeNode._id && r._idx === activeNode._idx);
      const isSelected = Boolean(inspectedNode && r._id === inspectedNode._id && r._idx === inspectedNode._idx);
      const fId = r.faction || r._meta.factionId;
      const fInfo = factionLookup.get(fId) || FACTION_GAZETTEER[fId] || null;
      const fCol = fInfo?.color || '#c98a3b';
      return buildSettlementWaxSealSvg(r, i, isHere, isSelected, fCol, solvedById.get(r._id), fInfo);
    })
    .join('');

  const guildHallsSvg = guildHalls
    .map((gh) => buildGuildHallAtlasPinSvg(gh, solvedById.get(gh.id)))
    .join('');

  const bossArenasSvg = bossBattlegrounds
    .map((ar) => buildColossalBossArenaAtlasPinSvg(ar, solvedById.get(ar.id)))
    .join('');

  const floatingIslandsSvg = floatingIslands
    .map((isl) => buildFloatingSkyIslandAtlasPinSvg(isl, solvedById.get(isl.id)))
    .join('');

  const homesteadsSvg = rawHomesteads
    .map((hs, idx) => buildHomesteadAtlasSvg(hs, solvedById.get(String(hs.id || `homestead_${idx}`))))
    .join('');

  const hydrologyLandmarksSvg = hydrologyLandmarks
    .map((hl) => buildHydrologyLandmarkAtlasPinSvg(hl, solvedById.get(hl.id)))
    .join('');

  const grandWaystationsSvg = grandWaystations
    .map((ws) => buildGrandWaystationAtlasPinSvg(ws, solvedById.get(ws.id)))
    .join('');

  const patrolSkirmishesSvg = patrolAndSkirmishes
    .map((ps) => buildRoyalPatrolAndSkirmishAtlasPinSvg(ps, solvedById.get(ps.id)))
    .join('');

  const surfaceLabyrinthEntrancesSvg = [
    ...labyrinthSurfaceEntrances.map((ent) => buildSurfaceLabyrinthEntranceAtlasPinSvg(ent, solvedById.get(ent.id))),
    ...isekaiSummoningRings.map((ring) => buildIsekaiSummoningRingAtlasPinSvg(ring, solvedById.get(ring.id)))
  ].join('');

  const pelagicChartAndLanesSvg = buildPelagicNauticalChartAndSeaLanesSvg(coastalHarborPorts, offshorePelagicIslands);
  const stagecoachTrunkNetworkSvg = buildStagecoachTrunkNetworkLayerSvg(extraCoachingRelayPosts, solvedById);
  const mineralBeltZonesSvg = buildMineralBeltZonesLayerSvg(mineralBeltZones, solvedById);
  const companionPetEmporiumsSvg = buildCompanionPetEmporiumsLayerSvg(companionPetEmporiums, solvedById);
  const maritimeHarborsAndIslandsSvg = [
    ...coastalHarborPorts.map((port) => buildCoastalHarborPortAtlasPinSvg(port, solvedById.get(port.id))),
    ...offshorePelagicIslands.map((isl) => buildOffshorePelagicIslandAtlasPinSvg(isl, solvedById.get(isl.id)))
  ].join('');
  const leasablePremisesSvg = leasablePremises
    .map((prem) => buildLeasablePremisesAtlasPinSvg(prem, solvedById.get(prem.id)))
    .join('');
  const subterraneanEnclavesLayerSvg = buildSubterraneanFactionEnclavesLayerSvg(
    subterraneanFactionEnclaves,
    solvedById
  );

  const activeLayer = activeLayerMode;
  const layerDefs = ATLAS_V19_FILTER_LAYERS;

  const layerToggleBarHtml = layerDefs
    .map((ld) => {
      const active = ld.id === activeLayer;
      return `<button type="button" class="atlas-layer-filter-btn ${active ? 'is-active' : ''}" data-atlas-layer-toggle="${ld.id}" aria-pressed="${active ? 'true' : 'false'}">${esc(ld.label)}</button>`;
    })
    .join('');

  const dossierHtml = buildSettlementDossierHtml(resolvedInspectedNode, activeNode, factionLookup);

  const pickCapitalForKingdom = (polityId, preferredHint, pillDisplayName, fallbackSpec) => {
    const capitals = projectedRegions.filter(
      (r) => r._scale?.scaleKey === 'royal_capital' && r._kingdom?.id === polityId
    );
    const matched =
      capitals.find((c) => c._id === 'capital_morningstar_dawncrest') ||
      (preferredHint && capitals.find((c) => c._fullName.includes(preferredHint))) ||
      capitals[0] ||
      null;
    if (matched) {
      return {
        id: matched._id,
        scaleKey: 'royal_capital',
        pillName: pillDisplayName,
        fullTitle: matched._fullName,
        wx: Number(matched.worldX ?? matched.x ?? 247),
        wy: Number.isFinite(Number(matched.worldY)) ? Number(matched.worldY) : 6.0,
        wz: Number(matched.worldZ ?? matched.z ?? 435),
        camDist: 72.0,
        camPitch: 0.60
      };
    }
    return {
      id: fallbackSpec.id,
      scaleKey: 'royal_capital',
      pillName: pillDisplayName,
      fullTitle: fallbackSpec.name,
      wx: fallbackSpec.worldX,
      wy: fallbackSpec.worldY ?? 6.0,
      wz: fallbackSpec.worldZ,
      camDist: 72.0,
      camPitch: 0.60
    };
  };

  const gorgeGuildHall =
    guildHalls.find((g) => g.branchId === 'anchor_mill_gorge' || g.id === 'guild_hall_mill_gorge_branch') ||
    guildHalls[0] ||
    CANONICAL_ATLAS_GUILD_HALLS[0];

  const canalHarborNode =
    projectedRegions.find((r) => r._id === 'town_seagull_estuary_harbor') ||
    projectedRegions.find((r) => !r._isCoreAnchor && (r.morphologyId === 'canal_harbor_quayside' || r._planning?.morphologyLabelZh?.includes('水乡运河'))) ||
    CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS.find((s) => s.id === 'town_seagull_estuary_harbor') ||
    CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS[4];

  const mudRoadVillageNode =
    projectedRegions.find((r) => r._id === 'village_wheatwind_mill') ||
    projectedRegions.find((r) => !r._isCoreAnchor && (r.morphologyId === 'unplanned_organic_hamlet' || r._planning?.morphologyLabelZh === '无规划自由边村')) ||
    CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS.find((s) => s.id === 'village_wheatwind_mill') ||
    CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS[10];

  const coastalLighthouseTarget =
    coastalLighthouses[0] ||
    CANONICAL_COASTAL_LIGHTHOUSES[0];

  const volcanoDarkDomainTarget =
    hostileDomains.find((d) => d.factionId === 'cinder_crown_cult') ||
    hostileDomains[0] ||
    CANONICAL_FIVE_HOSTILE_DOMAINS[0];

  const pantheonSkyIsle =
    floatingIslands.find((s) => s.isMainPantheon || s.id === 'island_colossal_sky_dragon_pantheon_arena') ||
    floatingIslands[0] ||
    CANONICAL_FOURTEEN_FLOATING_ISLANDS[0];

  const quickTourTargets = [
    {
      id: gorgeGuildHall.id,
      scaleKey: 'guild_hall',
      pillName: '公会峡谷分堂',
      fullTitle: gorgeGuildHall.nameZh,
      wx: Number(gorgeGuildHall.worldX ?? 26.0),
      wy: Number(gorgeGuildHall.worldY ?? 6.5),
      wz: Number(gorgeGuildHall.worldZ ?? 25.0),
      camDist: 20.5,
      camPitch: 0.44
    },
    pickCapitalForKingdom('kingdom_morningstar', '晨辉', '晨辉中轴王都', CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS[0]),
    {
      id: canalHarborNode._id || canalHarborNode.id,
      scaleKey: 'market_town',
      pillName: '水乡运河海港',
      fullTitle: canalHarborNode._fullName || canalHarborNode.name || '白鸥海湾港镇',
      wx: Number(canalHarborNode.worldX ?? canalHarborNode.x ?? 403.0),
      wy: Number.isFinite(Number(canalHarborNode.worldY)) ? Number(canalHarborNode.worldY) : 13.8,
      wz: Number(canalHarborNode.worldZ ?? canalHarborNode.z ?? 705.0),
      camDist: 46.0,
      camPitch: 0.56
    },
    {
      id: mudRoadVillageNode._id || mudRoadVillageNode.id,
      scaleKey: 'village',
      pillName: t('place.village', null, '泥路边村'),
      fullTitle: mudRoadVillageNode._fullName || mudRoadVillageNode.name || '麦风磨坊村',
      wx: Number(mudRoadVillageNode.worldX ?? mudRoadVillageNode.x ?? 408.0),
      wy: Number.isFinite(Number(mudRoadVillageNode.worldY)) ? Number(mudRoadVillageNode.worldY) : 6.0,
      wz: Number(mudRoadVillageNode.worldZ ?? mudRoadVillageNode.z ?? 459.0),
      camDist: 32.0,
      camPitch: 0.53
    },
    (() => {
      const nomadTarget =
        neutralEnclaves.find((n) => n.factionId === 'neutral_steppe_nomad_khanate') ||
        neutralEnclaves[0] ||
        CANONICAL_SIX_NEUTRAL_ENCLAVES[0];
      return {
        id: nomadTarget.id,
        scaleKey: 'neutral_enclave',
        pillName: '敕勒游牧金帐',
        fullTitle: `${nomadTarget.factionNameZh}（${nomadTarget.enclaveNameZh}）`,
        wx: Number(nomadTarget.worldX ?? -469.1),
        wy: Number(nomadTarget.worldY ?? 14.7),
        wz: Number(nomadTarget.worldZ ?? 418.9),
        camDist: 38.0,
        camPitch: 0.52
      };
    })(),
    {
      id: coastalLighthouseTarget.id,
      scaleKey: 'coastal_lighthouse',
      pillName: '南洋灯塔海湾',
      fullTitle: coastalLighthouseTarget.nameZh,
      wx: Number(coastalLighthouseTarget.worldX ?? 128.0),
      wy: Number(coastalLighthouseTarget.worldY ?? 10.6),
      wz: Number(coastalLighthouseTarget.worldZ ?? 718.0),
      camDist: 36.0,
      camPitch: 0.47
    },
    {
      id: volcanoDarkDomainTarget.id,
      scaleKey: 'hostile_domain',
      pillName: '烬冠活火山暗堡',
      fullTitle: `${volcanoDarkDomainTarget.domainTitleZh}（${volcanoDarkDomainTarget.strongholdNameZh}）`,
      wx: Number(volcanoDarkDomainTarget.centerX ?? 865.0),
      wy: Number(volcanoDarkDomainTarget.worldY ?? 32.5),
      wz: Number(volcanoDarkDomainTarget.centerZ ?? -594.0),
      camDist: 52.0,
      camPitch: 0.56
    },
    {
      id: pantheonSkyIsle.id,
      scaleKey: 'sky_island',
      pillName: '云端天龙万神殿',
      fullTitle: pantheonSkyIsle.nameZh,
      wx: Number(pantheonSkyIsle.worldX ?? 95.0),
      wy: Number(pantheonSkyIsle.deckY ?? 61.5),
      wz: Number(pantheonSkyIsle.worldZ ?? -529.5),
      camDist: 58.0,
      camPitch: 0.47
    },
    (() => {
      const kd = data.kingdomDirector || appRef?.worldDirector?.kingdomDirector || null;
      const capObj = Array.isArray(kd?.settlements)
        ? kd.settlements.find((s) => s && s.id === 'capital_morningstar_dawncrest')
        : null;
      const skyLot = Array.isArray(capObj?.layout?.lots)
        ? capObj.layout.lots.find((l) => l && l.role === 'cross_street_skybridge_arcade')
        : null;
      const wx = capObj && skyLot ? Number(capObj.worldPos.x) + Number(skyLot.centerX || 10.2) : 248.2;
      const wy = capObj ? Number(capObj.worldPos.y || 6.8) : 6.8;
      const wz = capObj && skyLot ? Number(capObj.worldPos.z) + Number(skyLot.centerZ || -49.5) : 346.5;
      return {
        id: 'tour_royal_skybridge_workshop',
        scaleKey: 'royal_capital',
        pillName: '王都跨街飞廊工坊',
        fullTitle: '晨辉圣冠王都（跨街双层飞廊百工坊街）',
        wx,
        wy,
        wz,
        camDist: 26.0,
        camPitch: 0.44
      };
    })(),
    (() => {
      const sd = data.scenicArchitectureDirector || appRef?.worldDirector?.scenicArchitectureDirector || null;
      const sawmill = Array.isArray(sd?.placements)
        ? sd.placements.find((p) => p && p.archetypeId === 'creekside_water_powered_sawmill')
        : null;
      return {
        id: 'tour_alpine_waterfall_sawmill',
        scaleKey: 'hydrology_landmark',
        pillName: '高山瀑布水力锯木坊',
        fullTitle: sawmill?.nameZh || '高山跌水飞瀑与溪畔水力锯木磨坊',
        wx: Number(sawmill?.x ?? -673.0),
        wy: Number(sawmill?.y ?? 28.6),
        wz: Number(sawmill?.z ?? -37.0),
        camDist: 30.0,
        camPitch: 0.48
      };
    })(),
    (() => {
      const tollSkirmish =
        patrolAndSkirmishes.find((p) => p.id === 'skirmish_tollgate_copperanvil_frostbone') ||
        patrolAndSkirmishes.find((p) => p.isSkirmish) ||
        CANONICAL_ROYAL_PATROLS_AND_SKIRMISHES[3];
      return {
        id: 'tour_tollgate_patrol_skirmish',
        scaleKey: 'patrol_skirmish',
        pillName: '官道税卡巡逻战',
        fullTitle: tollSkirmish.nameZh,
        wx: Number(tollSkirmish.worldX ?? -313.0),
        wy: Number(tollSkirmish.worldY ?? 17.8),
        wz: Number(tollSkirmish.worldZ ?? -480.0),
        camDist: 32.0,
        camPitch: 0.50
      };
    })(),
    (() => {
      const goldenWell =
        labyrinthSurfaceEntrances.find((e) => e.id === 'labyrinth_09_faulted_plateau_golden_ancient_well') ||
        labyrinthSurfaceEntrances[0];
      return {
        id: goldenWell.id,
        scaleKey: 'labyrinth_surface_entrance',
        pillName: '高原黄金古井',
        fullTitle: `${goldenWell.nameZh}（${goldenWell.stratumLabelZh}）`,
        wx: Number(goldenWell.worldX ?? -505.0),
        wy: Number(goldenWell.worldY ?? 26.75),
        wz: Number(goldenWell.worldZ ?? -290.0),
        camDist: 25.0,
        camPitch: 0.50
      };
    })(),
    (() => {
      const hd = data.hostileDomainDirector || appRef?.worldDirector?.hostileDomainDirector || null;
      const primeCitadel = hd?.siteMap?.get?.('site_cinder_citadel_prime') || null;
      return {
        id: 'tour_microvoxel_obsidian_citadel',
        scaleKey: 'hostile_domain',
        pillName: '微体素黑曜攻城主堡',
        fullTitle: '烬冠黑曜四尖塔深渊攻城主堡（0.32m微体素飞扶壁）',
        wx: Number(primeCitadel?.x ?? volcanoDarkDomainTarget.centerX ?? 893.0),
        wy: Number(primeCitadel?.y ?? volcanoDarkDomainTarget.worldY ?? 33.8),
        wz: Number(primeCitadel?.z ?? volcanoDarkDomainTarget.centerZ ?? -627.0),
        camDist: 48.0,
        camPitch: 0.52
      };
    })()
  ];

  const quickTourBarHtml = quickTourTargets
    .map((qt) => {
      const yAttr = Number.isFinite(qt.wy) ? ` data-atlas-focus-y="${qt.wy.toFixed(1)}"` : '';
      const distAttr = Number.isFinite(qt.camDist) ? ` data-atlas-distance="${qt.camDist.toFixed(1)}"` : '';
      const pitchAttr = Number.isFinite(qt.camPitch) ? ` data-atlas-pitch="${qt.camPitch.toFixed(2)}"` : '';
      return `
        <button
          type="button"
          class="atlas-quick-tour-pill is-scale-${esc(qt.scaleKey)}"
          data-atlas-camera-pan="1"
          data-atlas-scale="${esc(qt.scaleKey)}"
          data-atlas-focus-x="${qt.wx.toFixed(1)}"${yAttr}
          data-atlas-focus-z="${qt.wz.toFixed(1)}"${distAttr}${pitchAttr}
          data-region-id="${esc(qt.id)}"
          data-focus-title="${esc(qt.fullTitle)}"
          title="一键飞往巡览：${esc(qt.fullTitle)} (${Math.round(qt.wx)}m, ${Math.round(qt.wz)}m)"
        >
          ${renderScaleTierMiniIconSvg(qt.scaleKey, 13)}
          <strong class="aqt-label">${esc(qt.pillName)}</strong>
        </button>
      `;
    })
    .join('');

  const requestedSagaHighlight =
    data.highlightedSagaThreadId !== undefined
      ? data.highlightedSagaThreadId
      : _activeHighlightedSagaThreadId;
  const sagaThreadOverlay = buildSagaCausalGoldenThreadsSvg(requestedSagaHighlight, {
    projectedRegions,
    labyrinthSurfaceEntrances,
    isekaiSummoningRings,
    floatingIslands
  });

  const sagaFilterPillsHtml = CANONICAL_TWELVE_SAGA_ATLAS_THREADS.map((th) => {
    const isAct = sagaThreadOverlay.active && sagaThreadOverlay.threadId === th.id;
    return `<button type="button" class="atlas-saga-filter-pill ${isAct ? 'is-active' : ''}" data-atlas-saga-filter="${esc(th.id)}" aria-pressed="${isAct ? 'true' : 'false'}" title="高亮跨大陆因果金丝：${esc(th.titleZh)}">${esc(th.pillZh)}</button>`;
  }).join('');

  const scaleLegendHtml = `
    <div class="atlas-scale-legend-strip" aria-label="多尺度建筑与奇观图例">
      <span class="asl-chip is-guild">${renderScaleTierMiniIconSvg('guild_hall', 12)}<span>公会大楼</span></span>
      <span class="asl-chip is-capital">${renderScaleTierMiniIconSvg('royal_capital', 12)}<span>王都巨城</span></span>
      <span class="asl-chip is-neutral">${renderScaleTierMiniIconSvg('neutral_enclave', 12)}<span>中立盟邦</span></span>
      <span class="asl-chip is-hostile">${renderScaleTierMiniIconSvg('hostile_domain', 12)}<span>敌对暗域</span></span>
      <span class="asl-chip is-hydro">${renderScaleTierMiniIconSvg('hydrology_landmark', 12)}<span>水文奇观</span></span>
      <span class="asl-chip is-inn">${renderScaleTierMiniIconSvg('coaching_inn', 12)}<span>大驿灯塔</span></span>
      <span class="asl-chip is-patrol">${renderScaleTierMiniIconSvg('patrol_skirmish', 12)}<span>巡逻交锋</span></span>
      <span class="asl-chip is-sky">${renderScaleTierMiniIconSvg('sky_island', 12)}<span>云端浮空岛</span></span>
      <span class="asl-chip is-labyrinth" style="background:rgba(13,42,48,0.94);border-color:#2dd4bf;color:#ccfbf1;">${renderScaleTierMiniIconSvg('labyrinth_surface_entrance', 12)}<span>迷宫入口</span></span>
    </div>
  `;

  return {
    projectedRegions,
    guildHalls,
    bossBattlegrounds,
    floatingIslands,
    hostileDomains,
    neutralEnclaves,
    coastalLighthouses,
    hydrologyLandmarks,
    grandWaystations,
    patrolAndSkirmishes,
    activeNode,
    inspectedNode: resolvedInspectedNode,
    labyrinthSurfaceEntrances,
    isekaiSummoningRings,
    coastalHarborPorts,
    offshorePelagicIslands,
    leasablePremises,
    subterraneanFactionEnclaves,
    mineralBeltZones,
    companionPetEmporiums,
    extraCoachingRelayPosts,
    stagecoachNetwork: COACHING_POST_STAGECOACH_NETWORK,
    pelagicSeaLaneEdges: PELAGIC_SEA_LANE_EDGES,
    subterraneanEnclavePortals: SUBTERRANEAN_ENCLAVE_PORTALS,
    fullLabelLayout,
    filterLayers: ATLAS_V19_FILTER_LAYERS,
    factionLookup,
    labelLayout,
    quickTourTargets,
    highlightedSagaThreadId: sagaThreadOverlay.threadId,
    sagaThreadOverlay,
    html: `
      <div class="atlas-grand-layout" data-atlas-layer="${esc(activeLayer)}" data-highlighted-saga="${esc(sagaThreadOverlay.threadId || '')}">
        <style>
          .atlas-single-topbar {
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-wrap: wrap;
            gap: 10px;
            padding: 0 2px 9px;
            border-bottom: 1px solid rgba(118, 88, 50, 0.34);
          }
          .atlas-topbar-title {
            margin: 0;
            font-size: 17.5px;
            font-weight: 800;
            letter-spacing: 0.08em;
            color: #6e1c1a;
            white-space: nowrap;
          }
          .atlas-layer-btn-group {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 6px;
          }
          .atlas-layer-filter-btn {
            appearance: none;
            padding: 4px 10px;
            font-family: inherit;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 0.03em;
            color: #3a2715;
            background: rgba(248, 238, 216, 0.76);
            border: 1px solid rgba(118, 88, 50, 0.52);
            border-radius: 3px;
            cursor: pointer;
            transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
          }
          .atlas-layer-filter-btn:hover {
            background: #fbf2dc;
            border-color: #8c221e;
          }
          .atlas-layer-filter-btn.is-active {
            background: #6e1c1a;
            color: #f9e8be;
            border-color: #c9a05b;
          }
          .cartography-svg-frame {
            position: relative;
            flex: 1;
            min-height: 412px;
          }
          .atlas-topbar-left {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 10px;
          }
          .atlas-scale-legend-strip {
            display: inline-flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 6px;
          }
          .asl-chip {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            padding: 2px 6.5px;
            font-size: 11px;
            font-weight: 700;
            color: #46301b;
            background: rgba(246, 235, 209, 0.82);
            border: 1px solid rgba(128, 96, 54, 0.42);
            border-radius: 2px;
            white-space: nowrap;
          }
          .asl-chip.is-capital {
            background: rgba(46, 26, 13, 0.92);
            border-color: #d99b26;
            color: #fef08a;
          }
          .asl-chip.is-guild {
            background: rgba(38, 56, 74, 0.94);
            border-color: #d6b265;
            color: #f7e6b7;
          }
          .asl-chip.is-neutral {
            background: rgba(58, 42, 24, 0.94);
            border-color: #c99449;
            color: #f7e6bf;
          }
          .asl-chip.is-boss {
            background: rgba(54, 20, 18, 0.92);
            border-color: #c46854;
            color: #f7dfb9;
          }
          .asl-chip.is-sky {
            background: rgba(24, 52, 72, 0.92);
            border-color: #74a4bf;
            color: #e4f1f7;
          }
          .asl-chip.is-hostile {
            background: rgba(34, 19, 22, 0.94);
            border-color: #b85442;
            color: #f2d0c4;
          }
          .asl-chip.is-hydro {
            background: rgba(22, 54, 72, 0.94);
            border-color: #6ec1e4;
            color: #e3f4fc;
          }
          .asl-chip.is-inn {
            background: rgba(62, 36, 20, 0.94);
            border-color: #deb062;
            color: #fbead0;
          }
          .asl-chip.is-patrol {
            background: rgba(64, 22, 18, 0.94);
            border-color: #e88b5a;
            color: #fde68a;
          }
          .atlas-quick-tour-pill.is-scale-hydrology_landmark {
            background: rgba(22, 54, 72, 0.95);
            border-color: #7ec8e8;
            color: #e6f6fc;
          }
          .atlas-quick-tour-pill.is-scale-patrol_skirmish {
            background: rgba(64, 22, 18, 0.95);
            border-color: #e88b5a;
            color: #fde68a;
          }
          .atlas-quick-tour-pill.is-scale-coaching_inn {
            background: rgba(62, 36, 20, 0.95);
            border-color: #deb062;
            color: #fbead0;
          }
          .atlas-quick-tour-pill.is-scale-neutral_enclave {
            background: rgba(58, 42, 24, 0.95);
            border-color: #d4a659;
            color: #f7e6bf;
          }
          .atlas-quick-tour-pill.is-scale-hostile_domain {
            background: rgba(34, 19, 22, 0.95);
            border-color: #b85442;
            color: #f2d0c4;
          }
          .atlas-quick-tour-pill.is-scale-coastal_lighthouse {
            background: rgba(16, 42, 67, 0.94);
            border-color: #7dd3fc;
            color: #fef08a;
          }
          .dossier-planning-kv {
            display: flex;
            flex-direction: column;
            gap: 6px;
            margin-top: 4px;
            padding: 8px 10px;
            background: rgba(54, 38, 22, 0.09);
            border: 1px solid rgba(118, 88, 50, 0.36);
            border-radius: 3px;
          }
          .dossier-planning-row {
            display: flex;
            align-items: baseline;
            justify-content: space-between;
            gap: 8px;
            font-size: 12px;
            line-height: 1.4;
          }
          .dossier-planning-row .dp-label {
            color: #6b4c2b;
            font-weight: 700;
            white-space: nowrap;
          }
          .dossier-planning-row .dp-val {
            color: #2b1a0c;
            font-weight: 800;
            text-align: right;
          }
          .dossier-scale-pill {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 9px;
            font-size: 12px;
            font-weight: 800;
            letter-spacing: 0.06em;
            border: 1px solid #d97706;
            border-radius: 2px;
          }
          .dossier-urban-footprint {
            font-size: 12.5px;
            font-weight: 700;
            color: #5c4023;
            letter-spacing: 0.04em;
          }
          .atlas-quick-tour-bar {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 4px;
            padding: 5px 8px;
            background: rgba(244, 232, 204, 0.82);
            border: 1px solid rgba(118, 88, 50, 0.48);
            border-radius: 3px;
          }
          .atlas-quick-tour-bar::-webkit-scrollbar {
            display: none;
          }
          .atlas-quick-tour-kicker {
            font-size: 11.5px;
            font-weight: 800;
            letter-spacing: 0.06em;
            color: #6e1c1a;
            margin-right: 2px;
            white-space: nowrap;
            flex-shrink: 0;
          }
          .atlas-quick-tour-pill {
            appearance: none;
            display: inline-flex;
            align-items: center;
            flex-shrink: 0;
            gap: 3.5px;
            padding: 3.5px 7px;
            font-family: inherit;
            font-size: 11px;
            color: #2f1f10;
            background: rgba(252, 245, 228, 0.95);
            border: 1px solid rgba(124, 90, 48, 0.56);
            border-radius: 999px;
            white-space: nowrap;
            cursor: pointer;
            transition: transform 0.14s ease, border-color 0.14s ease, background 0.14s ease;
          }
          .atlas-quick-tour-pill.is-scale-royal_capital {
            background: rgba(40, 22, 12, 0.94);
            border-color: #d99b26;
            color: #fef08a;
          }
          .atlas-quick-tour-pill.is-scale-guild_hall {
            background: rgba(23, 37, 84, 0.94);
            border-color: #fbbf24;
            color: #fef08a;
          }
          .atlas-quick-tour-pill.is-scale-boss_arena {
            background: rgba(59, 10, 10, 0.94);
            border-color: #f87171;
            color: #fde68a;
          }
          .atlas-quick-tour-pill.is-scale-sky_island {
            background: rgba(12, 45, 72, 0.95);
            border-color: #38bdf8;
            color: #e0f2fe;
          }
          .atlas-quick-tour-pill:hover {
            transform: translateY(-1px);
            border-color: #fde047;
          }
          .atlas-quick-tour-pill .aqt-label {
            font-weight: 800;
            letter-spacing: 0.02em;
          }
          .atlas-saga-thread-bar {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 4px;
            margin-top: 5px;
            padding: 5px 8px;
            background: linear-gradient(180deg, rgba(38, 27, 15, 0.94) 0%, rgba(24, 17, 10, 0.96) 100%);
            border: 1px solid rgba(212, 168, 84, 0.56);
            border-radius: 3px;
          }
          .atlas-saga-thread-bar .atlas-quick-tour-kicker {
            color: #fde68a;
          }
          .atlas-saga-filter-pill {
            appearance: none;
            display: inline-flex;
            align-items: center;
            padding: 3px 7px;
            font-family: inherit;
            font-size: 10.8px;
            font-weight: 700;
            color: #ebd8b5;
            background: rgba(20, 14, 9, 0.92);
            border: 1px solid rgba(182, 138, 68, 0.45);
            border-radius: 999px;
            white-space: nowrap;
            cursor: pointer;
            transition: border-color 0.14s ease, background 0.14s ease, color 0.14s ease;
          }
          .atlas-saga-filter-pill:hover {
            border-color: #fde047;
            color: #fef9c3;
          }
          .atlas-saga-filter-pill.is-active {
            background: linear-gradient(180deg, rgba(113, 63, 18, 0.96) 0%, rgba(56, 32, 10, 0.98) 100%);
            border-color: #fde047;
            color: #fef08a;
            box-shadow: inset 0 0 0 1px rgba(253, 224, 71, 0.35);
          }
          .atlas-floating-tooltip .aft-tag.is-scale {
            background: rgba(234, 179, 8, 0.22);
            border-color: rgba(250, 204, 21, 0.65);
            color: #fef08a;
          }
          .atlas-interactive-poi,
          .map-node-group {
            cursor: pointer;
          }
          .atlas-floating-tooltip {
            position: absolute;
            z-index: 24;
            min-width: 196px;
            max-width: 248px;
            padding: 10px 12px;
            background: rgba(24, 17, 11, 0.96);
            border: 1px solid #c9a05b;
            box-shadow: 0 8px 22px rgba(10, 6, 3, 0.52);
            color: #f5e6c4;
            font-size: 12px;
            line-height: 1.5;
            pointer-events: none;
            opacity: 0;
            visibility: hidden;
            transition: opacity 0.14s ease;
          }
          .atlas-floating-tooltip.is-visible {
            opacity: 1;
            visibility: visible;
          }
          .atlas-floating-tooltip .aft-head {
            margin-bottom: 6px;
            padding-bottom: 5px;
            border-bottom: 1px solid rgba(215, 180, 114, 0.28);
            color: #fde68a;
            font-size: 13.5px;
          }
          .atlas-floating-tooltip .aft-badges {
            display: flex;
            flex-wrap: wrap;
            gap: 6px;
          }
          .atlas-floating-tooltip .aft-tag {
            padding: 2px 7px;
            background: rgba(215, 180, 114, 0.15);
            border: 1px solid rgba(215, 180, 114, 0.38);
            font-size: 12px;
            color: #f7e2b2;
          }
          /* Layer Visibility Filtering */
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-node-kingdom,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-encounters-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-caravans-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-hostile-domain-zone path {
            stroke-opacity: 0.95;
          }
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-node-core {
            opacity: 0.24;
          }
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-caravans-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-four-kingdoms-layer path {
            fill-opacity: 0.14;
            stroke-opacity: 0.65;
          }
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-caravans-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-caravans-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-caravans-layer {
            opacity: 0.12;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-caravans-layer {
            opacity: 0.12;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-neutral-enclaves-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-encounters-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .is-kingdom-aura {
            opacity: 0.18;
          }
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .is-neutral-aura path {
            stroke-opacity: 0.85;
          }
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="core"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="kingdoms"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="neutral_enclaves"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="hostile_domains"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="guild_boss"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="sky_islands"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="labyrinth"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="homestead_encounters"] .atlas-patrol-skirmishes-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="hydrology_waystations"] .atlas-caravans-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-encounters-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="patrol_skirmishes"] .atlas-waystations-lighthouses-layer {
            opacity: 0.10;
            pointer-events: none;
          }
          .atlas-layer-filter-btn {
            border-radius: 999px;
            padding: 4px 11px;
          }
          .dossier-v19-hero-row {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .dossier-v19-voxel-badge {
            width: 48px;
            height: 48px;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
            background: rgba(34, 24, 15, 0.92);
            border: 1px solid #c9a05b;
            border-radius: 4px;
          }
          .dossier-voxel-landmark-icon {
            display: block;
            image-rendering: pixelated;
          }
          .dossier-v19-title-col {
            min-width: 0;
            flex: 1;
          }
          .dossier-slim-body {
            display: flex;
            flex-direction: column;
            gap: 10px;
            padding-top: 6px;
          }
          .dossier-core-summary {
            margin: 0;
            font-size: 13px;
            line-height: 1.55;
            color: #2c1c0e;
            font-weight: 600;
          }
          .dossier-market-memo-card {
            padding: 8px 10px;
            background: rgba(246, 235, 209, 0.88);
            border: 1px dashed rgba(118, 88, 50, 0.62);
            border-radius: 3px;
            display: flex;
            flex-direction: column;
            gap: 4px;
          }
          .dossier-market-memo-line {
            font-size: 12px;
            font-weight: 800;
            color: #5b3716;
          }
          .dossier-onsite-trade-rule {
            font-size: 11.2px;
            font-weight: 700;
            color: #7c2d12;
          }
          /* V19 5-Domain Low-Density Refreshing Layer Filters */
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-mineral-belts-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-pet-emporiums-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_coaching_roads"] .atlas-patrol-skirmishes-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-stagecoach-network-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-mineral-belts-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-pet-emporiums-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="maritime_harbors_and_islands"] .atlas-hydrology-landmarks-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-stagecoach-network-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-pet-emporiums-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="mineral_belts_and_artisans"] .atlas-waystations-lighthouses-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-stagecoach-network-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-mineral-belts-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="leased_homes_and_pets"] .atlas-waystations-lighthouses-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-stagecoach-network-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-mineral-belts-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-pet-emporiums-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-caravans-layer {
            opacity: 0.06;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-subterranean-vein-line,
          .atlas-grand-layout[data-atlas-layer="subterranean_realms"] .atlas-subterranean-portal-link {
            stroke-opacity: 0.86;
          }
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="cities_and_towns"] .atlas-patrol-skirmishes-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="ports_and_pelagic_islands"] .atlas-hydrology-landmarks-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-subterranean-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-labyrinth-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="leased_and_for_rent"] .atlas-waystations-lighthouses-layer {
            opacity: 0.08;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-settlements-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-maritime-ports-islands-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-leased-premises-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-guild-halls-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-boss-arenas-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-sky-islands-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-hostile-domains-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-neutral-enclaves-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-homestead-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-patrol-skirmishes-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-hydrology-landmarks-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-waystations-lighthouses-layer,
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-caravans-layer {
            opacity: 0.06;
            pointer-events: none;
          }
          .atlas-grand-layout[data-atlas-layer="subterranean_sparse_enclaves"] .atlas-subterranean-vein-line {
            stroke-opacity: 0.86;
          }
        </style>

        <div class="atlas-left-column">
          <header class="atlas-single-topbar">
            <div class="atlas-topbar-left">
              <h3 class="forge-title atlas-topbar-title">${esc(t('hud.world_map', null, t('map.domain.overworld', null, `${resolveTerm('region.four_realms')}山河舆图`)))}</h3>
              ${scaleLegendHtml}
            </div>
            <div class="atlas-layer-btn-group" role="toolbar" aria-label="舆图图层筛选">
              ${layerToggleBarHtml}
            </div>
          </header>

          <div class="cartography-svg-frame">
            <svg class="cartography-svg" viewBox="0 0 ${MAP_W} ${MAP_H}" preserveAspectRatio="xMidYMid meet">
              <defs>
                <radialGradient id="atlasParchmentGrad" cx="48%" cy="46%" r="68%">
                  <stop offset="0%" stop-color="#f7edd6" />
                  <stop offset="62%" stop-color="#e5d1a8" />
                  <stop offset="100%" stop-color="#c2a472" />
                </radialGradient>
                <radialGradient id="atlasVignetteGrad" cx="50%" cy="50%" r="72%">
                  <stop offset="70%" stop-color="rgba(62,40,18,0)" />
                  <stop offset="100%" stop-color="rgba(46,28,12,0.34)" />
                </radialGradient>
                <linearGradient id="atlasRiverWaterGrad" x1="0%" y1="0%" x2="12%" y2="100%">
                  <stop offset="0%" stop-color="#87bdd9" />
                  <stop offset="52%" stop-color="#5d96b8" />
                  <stop offset="100%" stop-color="#3b7396" />
                </linearGradient>
                <linearGradient id="atlasBayWaterGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="rgba(82, 134, 168, 0.34)" />
                  <stop offset="100%" stop-color="rgba(46, 88, 122, 0.52)" />
                </linearGradient>
                <linearGradient id="atlasPelagicOceanGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stop-color="rgba(64, 146, 188, 0.62)" />
                  <stop offset="38%" stop-color="rgba(38, 102, 148, 0.76)" />
                  <stop offset="100%" stop-color="rgba(20, 62, 102, 0.88)" />
                </linearGradient>
                <radialGradient id="atlasMirrorLakeGrad" cx="44%" cy="40%" r="65%">
                  <stop offset="0%" stop-color="#9bd4ec" />
                  <stop offset="68%" stop-color="#5897ba" />
                  <stop offset="100%" stop-color="#356c8f" />
                </radialGradient>
                <pattern id="atlasDarkDomainHatch" width="7" height="7" patternTransform="rotate(42)" patternUnits="userSpaceOnUse">
                  <rect width="7" height="7" fill="rgba(16, 10, 14, 0.14)" />
                  <line x1="0" y1="0" x2="0" y2="7" stroke="rgba(28, 12, 18, 0.44)" stroke-width="1.35" />
                </pattern>
                <radialGradient id="atlasAuraWheatGold" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="rgba(196, 152, 64, 0.26)" />
                  <stop offset="62%" stop-color="rgba(184, 138, 52, 0.13)" />
                  <stop offset="100%" stop-color="rgba(184, 138, 52, 0)" />
                </radialGradient>
                <radialGradient id="atlasAuraIronUmber" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="rgba(146, 82, 54, 0.25)" />
                  <stop offset="62%" stop-color="rgba(128, 70, 46, 0.12)" />
                  <stop offset="100%" stop-color="rgba(128, 70, 46, 0)" />
                </radialGradient>
                <radialGradient id="atlasAuraEmeraldMoss" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="rgba(72, 124, 88, 0.25)" />
                  <stop offset="62%" stop-color="rgba(64, 112, 78, 0.12)" />
                  <stop offset="100%" stop-color="rgba(64, 112, 78, 0)" />
                </radialGradient>
                <radialGradient id="atlasAuraNomadAmber" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="rgba(188, 132, 58, 0.27)" />
                  <stop offset="62%" stop-color="rgba(168, 116, 48, 0.13)" />
                  <stop offset="100%" stop-color="rgba(168, 116, 48, 0)" />
                </radialGradient>
                <radialGradient id="atlasAuraSlateAstral" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="rgba(84, 108, 126, 0.24)" />
                  <stop offset="62%" stop-color="rgba(74, 96, 114, 0.11)" />
                  <stop offset="100%" stop-color="rgba(74, 96, 114, 0)" />
                </radialGradient>
                <linearGradient id="atlasSagaGoldThreadGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stop-color="#fef08a" />
                  <stop offset="52%" stop-color="#f59e0b" />
                  <stop offset="100%" stop-color="#5eead4" />
                </linearGradient>
              </defs>

              <rect x="0" y="0" width="${MAP_W}" height="${MAP_H}" fill="url(#atlasParchmentGrad)" />
              <g stroke="#6b5130" stroke-opacity="0.12" stroke-width="0.55" aria-hidden="true">
                <line x1="164" y1="14" x2="164" y2="${MAP_H - 14}" />
                <line x1="328" y1="14" x2="328" y2="${MAP_H - 14}" />
                <line x1="492" y1="14" x2="492" y2="${MAP_H - 14}" />
                <line x1="656" y1="14" x2="656" y2="${MAP_H - 14}" />
                <line x1="14" y1="122" x2="${MAP_W - 14}" y2="122" />
                <line x1="14" y1="245" x2="${MAP_W - 14}" y2="245" />
                <line x1="14" y1="368" x2="${MAP_W - 14}" y2="368" />
              </g>

              ${buildCompassRoseAndRhumbLinesSvg()}
              ${buildTopographyAndHydrologySvg(macroWorldRef)}
              ${pelagicChartAndLanesSvg}
              ${buildFourKingdomBordersSvg()}
              ${outskirtsAurasSvg}
              ${territorySvg}
              ${hostileDomainsBuilt.washesSvg}
              ${buildMountainRangeSvg(macroWorldRef)}
              ${buildForestsAndMarshesSvg()}

              <g class="atlas-roads-layer">${roadsSvg}</g>
              <g class="atlas-hydrology-landmarks-layer">${hydrologyLandmarksSvg}</g>
              <g class="atlas-waystations-lighthouses-layer">${grandWaystationsSvg}</g>
              <g class="atlas-caravans-layer">${mergedCaravans.map(buildCaravanWheelSvg).join('')}</g>
              <g class="atlas-patrol-skirmishes-layer">${patrolSkirmishesSvg}</g>
              <g class="atlas-labyrinth-layer">${surfaceLabyrinthEntrancesSvg}</g>
              <g class="atlas-encounters-layer">${rawEncounters.map(buildEncounterBeaconAtlasSvg).join('')}</g>
              ${hostileDomainsBuilt.pinsSvg}
              <g class="atlas-boss-arenas-layer">${bossArenasSvg}</g>
              <g class="atlas-settlements-layer">${nodesSvg}</g>
              ${neutralEnclavesSvg}
              <g class="atlas-homestead-layer">${homesteadsSvg}</g>
              <g class="atlas-guild-halls-layer">${guildHallsSvg}</g>
              <g class="atlas-sky-islands-layer">${floatingIslandsSvg}</g>
              ${stagecoachTrunkNetworkSvg}
              ${mineralBeltZonesSvg}
              <g class="atlas-leased-premises-layer">${leasablePremisesSvg}</g>
              ${companionPetEmporiumsSvg}
              <g class="atlas-maritime-ports-islands-layer">${maritimeHarborsAndIslandsSvg}</g>
              ${subterraneanEnclavesLayerSvg}
              <g class="atlas-saga-causal-threads-layer" data-hook="atlasSagaCausalThreadsLayer" data-highlighted-saga="${esc(sagaThreadOverlay.threadId || '')}" pointer-events="none" aria-hidden="true">${sagaThreadOverlay.svgInnerMarkup}</g>

              <g class="atlas-title-cartouche" transform="translate(16, 424)" aria-hidden="true">
                <rect x="0" y="0" width="144" height="46" rx="2" fill="rgba(245,234,209,0.94)" stroke="#4d371f" stroke-width="1.2" />
                <rect x="2.5" y="2.5" width="139" height="41" fill="none" stroke="#8c6b3f" stroke-width="0.65" />
                <text x="72" y="16" text-anchor="middle" fill="#6e1c1a" font-size="9.6" font-weight="800" letter-spacing="1.4">${esc(t('map.domain.overworld', null, `${resolveTerm('region.four_realms')}山海大舆图`))}</text>
                <text x="72" y="28" text-anchor="middle" fill="#4a351f" font-size="7.6" font-weight="700">九大地形与四级路网总览</text>
                <line x1="18" y1="33.5" x2="126" y2="33.5" stroke="#4d371f" stroke-width="0.8" />
                <text x="72" y="41" text-anchor="middle" fill="#59432b" font-size="6.8">全域方圆二千八百米实测</text>
              </g>

              <rect x="0" y="0" width="${MAP_W}" height="${MAP_H}" fill="url(#atlasVignetteGrad)" pointer-events="none" />
              <rect x="7.5" y="7.5" width="${MAP_W - 15}" height="${MAP_H - 15}" fill="none" stroke="#3b2917" stroke-width="1.55" pointer-events="none" />
              <rect x="13" y="13" width="${MAP_W - 26}" height="${MAP_H - 26}" fill="none" stroke="#614729" stroke-width="0.85" pointer-events="none" />
              <g pointer-events="none">${degreeTicks.join('')}</g>
            </svg>
            <div class="atlas-floating-tooltip" data-hook="atlasFloatingTooltip" aria-hidden="true"></div>
          </div>

          <nav class="atlas-quick-tour-bar" aria-label="一键镜头巡览直达">
            <span class="atlas-quick-tour-kicker">巡览直达</span>
            ${quickTourBarHtml}
          </nav>
          <nav class="atlas-saga-thread-bar" data-hook="atlasSagaThreadBar" aria-label="群像长歌跨大陆因果金丝连线筛选">
            <span class="atlas-quick-tour-kicker">因果金丝</span>
            <button type="button" class="atlas-saga-filter-pill ${!sagaThreadOverlay.active ? 'is-active' : ''}" data-atlas-saga-filter="none" aria-pressed="${!sagaThreadOverlay.active ? 'true' : 'false'}">收起金丝</button>
            ${sagaFilterPillsHtml}
          </nav>
        </div>

        <aside class="atlas-dossier-sidebar" data-hook="atlasDossierSidebar" aria-label="聚落卷宗">
          ${dossierHtml}
        </aside>
      </div>
    `
  };
}

export function auditAtlasMultiResolutionZeroOverlap(
  baseData = {},
  resolutions = [
    [1280, 720],
    [1440, 900],
    [1920, 1080]
  ]
) {
  const layerIds = ATLAS_V19_FILTER_LAYERS.map((l) => l.id);
  const reports = [];
  let maxOverlapPx2 = 0;

  for (const [vw, vh] of resolutions) {
    for (const layerId of layerIds) {
      const built = buildGrandCartographicAtlasTabHtml({
        ...baseData,
        activeAtlasLayer: layerId,
        viewportWidth: vw,
        viewportHeight: vh
      });
      const labels = built.labelLayout || [];
      let svgOverlapPx2 = 0;
      let screenOverlapPx2 = 0;
      for (let i = 0; i < labels.length; i++) {
        const a = labels[i];
        for (let j = i + 1; j < labels.length; j++) {
          const b = labels[j];
          const ox = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
          const oy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
          svgOverlapPx2 += ox * oy;

          const sox = Math.max(0, Math.min(a.screenRight, b.screenRight) - Math.max(a.screenLeft, b.screenLeft));
          const soy = Math.max(0, Math.min(a.screenBottom, b.screenBottom) - Math.max(a.screenTop, b.screenTop));
          screenOverlapPx2 += sox * soy;
        }
      }
      svgOverlapPx2 = Number(svgOverlapPx2.toFixed(4));
      screenOverlapPx2 = Number(screenOverlapPx2.toFixed(4));
      if (svgOverlapPx2 > maxOverlapPx2) maxOverlapPx2 = svgOverlapPx2;
      if (screenOverlapPx2 > maxOverlapPx2) maxOverlapPx2 = screenOverlapPx2;
      reports.push({
        resolution: `${vw}x${vh}`,
        viewportWidth: vw,
        viewportHeight: vh,
        layerId,
        labelCount: labels.length,
        svgOverlapPx2,
        screenOverlapPx2
      });
    }
  }

  return {
    allZeroOverlap: maxOverlapPx2 === 0,
    maxOverlapPx2,
    reports
  };
}

/* ============================================================================
 * PART D: V12 48-PORTRAIT BANANA3 IMPASTO OIL ROUTER &
 *         148x148 OFFSCREEN ALGORITHMIC OIL-PORTRAIT VARIANT COMPOSITOR
 *         Zero Geometric Paper-Doll Faces | Pre-Decoded WebP Cache | LRU Map
 * ============================================================================ */

const PORTRAIT_LRU_LIMIT = 384;
const PORTRAIT_CACHE = new Map();
const DECODED_OIL_IMAGE_CACHE = new Map();
let _prewarmScheduled = false;
let _sharedOffscreenCanvas = null;
let _sharedOffscreenCtx = null;

function parseHexRgb(hex) {
  const clean = String(hex || '#888888').replace('#', '').trim();
  const full = clean.length === 3
    ? clean.split('').map((ch) => ch + ch).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16) || 0;
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function fnv1aHash32(str) {
  let h = 0x811c9dc5;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function smoothstep01(edge0, edge1, x) {
  const t = clampNum((x - edge0) / Math.max(1e-5, edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function lruGetPortrait(key) {
  if (!PORTRAIT_CACHE.has(key)) return null;
  const val = PORTRAIT_CACHE.get(key);
  PORTRAIT_CACHE.delete(key);
  PORTRAIT_CACHE.set(key, val);
  return val;
}

function lruSetPortrait(key, val) {
  if (PORTRAIT_CACHE.has(key)) {
    PORTRAIT_CACHE.delete(key);
  } else if (PORTRAIT_CACHE.size >= PORTRAIT_LRU_LIMIT) {
    const oldestKey = PORTRAIT_CACHE.keys().next().value;
    if (oldestKey !== undefined) PORTRAIT_CACHE.delete(oldestKey);
  }
  PORTRAIT_CACHE.set(key, val);
  return val;
}

const KINGDOM_CHROMATIC_PALETTES = Object.freeze({
  kingdom_morningstar: {
    garmentRgb: [46, 98, 196],
    accentRgb: [242, 192, 78],
    rimHex: '#ffd57a',
    ambientHex: '#2563eb',
    motif: 'lapel_seal'
  },
  commonwealth_copperanvil: {
    garmentRgb: [176, 86, 36],
    accentRgb: [251, 191, 36],
    rimHex: '#ff9e44',
    ambientHex: '#b45309',
    motif: 'forge_sparks'
  },
  concord_emerald_bough: {
    garmentRgb: [34, 126, 72],
    accentRgb: [167, 243, 208],
    rimHex: '#86efac',
    ambientHex: '#15803d',
    motif: 'sylvan_motes'
  },
  marches_ironthorn: {
    garmentRgb: [138, 28, 62],
    accentRgb: [192, 132, 252],
    rimHex: '#fda4af',
    ambientHex: '#7e22ce',
    motif: 'veteran_patina'
  },
  hostile_abyss: {
    garmentRgb: [126, 22, 42],
    accentRgb: [192, 72, 255],
    rimHex: '#ff5c77',
    ambientHex: '#6b21a8',
    motif: 'forge_sparks'
  }
});

function inferKingdomKeyFromSubject(subject = {}, hay = '', isHostile = false) {
  const kRaw = `${subject.kingdomId || ''} ${subject.polityId || ''} ${subject.factionId || ''} ${subject.faction || ''} ${subject.settlementId || ''} ${hay}`.toLowerCase();
  if (kRaw.includes('copper') || kRaw.includes('dwarf') || kRaw.includes('deepvein') || kRaw.includes('铜砧') || kRaw.includes('矮人') || kRaw.includes('深脉')) {
    return 'commonwealth_copperanvil';
  }
  if (kRaw.includes('emerald') || kRaw.includes('druid') || kRaw.includes('thorn_wardens') || kRaw.includes('myconid') || kRaw.includes('翠环') || kRaw.includes('古橡') || kRaw.includes('圣林')) {
    return 'concord_emerald_bough';
  }
  if (kRaw.includes('ironthorn') || kRaw.includes('inquisition') || kRaw.includes('black_iron') || kRaw.includes('cinder') || kRaw.includes('blackwake') || kRaw.includes('铁荆') || kRaw.includes('铁棘') || kRaw.includes('审判') || kRaw.includes('裂冠')) {
    return 'marches_ironthorn';
  }
  if (isHostile) return 'hostile_abyss';
  return 'kingdom_morningstar';
}

function inferGenderFromSubject(subject = {}, hay = '') {
  const g = String(subject.gender || subject.sex || '').toLowerCase();
  if (g === 'female' || g === 'f' || g.includes('女')) return 'female';
  if (g === 'male' || g === 'm' || g.includes('男')) return 'male';
  if (
    hay.includes('女') ||
    hay.includes('母') ||
    hay.includes('妇') ||
    hay.includes('姬') ||
    hay.includes('艾莉西亚') ||
    hay.includes('瑟琳娜') ||
    hay.includes('莱拉') ||
    hay.includes('薇尔娜') ||
    hay.includes('奥萝拉') ||
    hay.includes('妮克丝') ||
    hay.includes('瑟拉菲娜') ||
    hay.includes('sorceress') ||
    hay.includes('valkyrie')
  ) {
    return 'female';
  }
  return 'male';
}

/**
 * Resolves any hero, companion, 12x12 creator combo, Guild NPC, procedural kingdom NPC,
 * 18 Aincrad Boss, 35+ wilderness foe, mount, or homestead livestock to its optimal
 * Banana3 oil base portrait + deterministic algorithmic compositor parameters.
 */
export function resolvePortraitSpec(rawSubject = {}) {
  const subject =
    typeof rawSubject === 'string'
      ? { id: rawSubject, name: rawSubject }
      : rawSubject || {};

  const hasCustomMorphOrEquipped = Boolean(
    subject.appearanceMorph ||
    subject.v19Appearance ||
    subject.equipped ||
    subject.fashionLoadout ||
    subject.primaryDyeId ||
    subject.accentDyeId ||
    subject.headgear
  );
  const directKey = String(subject.portraitKey || subject.bakedKey || subject.id || '').trim();
  if (BAKED_OIL_PORTRAITS[directKey] && !subject.seed && !subject.armorTint && !subject.kingdomId && !hasCustomMorphOrEquipped) {
    const meta = BAKED_OIL_PORTRAIT_META[directKey] || {};
    return {
      cacheKey: `oil_v12_exact_${directKey}`,
      baseKey: directKey,
      baseUri: BAKED_OIL_PORTRAITS[directKey],
      isCanonicalExact: true,
      isCreatureTint: false,
      seedHash: fnv1aHash32(directKey),
      race: meta.race || 'human',
      gender: meta.gender || 'male',
      cls: meta.role || 'fighter',
      sub: '',
      occupation: meta.role || '',
      kingdomId: 'kingdom_morningstar',
      monster: directKey.startsWith('foe_') ? directKey : '',
      specialNpc: directKey.startsWith('npc_') ? directKey : '',
      v11Portrait: directKey.startsWith('boss_') || directKey.startsWith('mount_') ? directKey : '',
      isHostile: directKey.startsWith('foe_') || directKey.startsWith('boss_'),
      variantProfile: null
    };
  }

  const id = String(subject.id || subject.variantId || subject.npcId || subject.speciesId || '').toLowerCase();
  const name = String(subject.name || subject.nameZh || subject.heroName || '');
  const rawRace = String(
    subject.raceId || subject.originId || subject.subraceId || subject.raceName || subject.raceNameZh || subject.race || ''
  ).toLowerCase();
  const rawClass = String(
    subject.classId || subject.archetype || subject.archetypeKey || subject.role || subject.className || ''
  ).toLowerCase();
  const rawSub = String(subject.subclassId || subject.subraceId || subject.portraitKey || '').toLowerCase();
  const rawOcc = String(subject.occupationId || subject.occupationNameZh || subject.occupation || subject.title || '').toLowerCase();
  const isHostile = Boolean(
    subject.isEnemy || subject.hostile || subject.isHostile || subject.faction === 'hostile' || subject.team === 'enemy'
  );

  const hay = `${id} ${name} ${rawRace} ${rawClass} ${rawSub} ${rawOcc}`.toLowerCase();
  const gender = inferGenderFromSubject(subject, hay);
  const kingdomId = inferKingdomKeyFromSubject(subject, hay, isHostile);

  let baseKey = '';
  let isCanonicalExact = false;
  let isCreatureTint = false;
  let customTintRgb = null;
  let race = 'human';
  let cls = 'fighter';
  let monster = '';
  let specialNpc = '';
  let v11Portrait = '';

  // 1. V11 18 Aincrad Labyrinth Floor Bosses
  if (id === 'boss_md_kobold_sentinel_ilfang' || hay.includes('ilfang') || hay.includes('伊尔方')) {
    baseKey = 'boss_kobold_ilfang';
    v11Portrait = 'boss_md_kobold_sentinel_ilfang';
    isCanonicalExact = true;
  } else if (id === 'boss_sm_shadow_kobold_fang' || hay.includes('shadow_kobold_fang') || hay.includes('夜牙')) {
    baseKey = 'boss_kobold_ilfang';
    v11Portrait = 'boss_sm_shadow_kobold_fang';
    isCreatureTint = true;
    customTintRgb = [124, 58, 237];
  } else if (id === 'boss_lg_gleam_eyes_archdemon' || hay.includes('gleam_eyes') || hay.includes('glassray') || hay.includes(resolveTerm('boss.glassray')) || hay.includes('苍瞳魔神')) {
    baseKey = 'boss_gleam_eyes';
    v11Portrait = 'boss_lg_gleam_eyes_archdemon';
    isCanonicalExact = true;
  } else if (id === 'boss_lg_abyssal_elder_brain' || hay.includes('elder_brain') || hay.includes('奥姆尼乌斯') || hay.includes('主脑')) {
    baseKey = 'boss_gleam_eyes';
    v11Portrait = 'boss_lg_abyssal_elder_brain';
    isCreatureTint = true;
    customTintRgb = [192, 38, 211];
  } else if (id === 'boss_lg_skull_reaper_centipede' || hay.includes('skull_reaper') || hay.includes('百足巨镰') || hay.includes('冥骸死神')) {
    baseKey = 'boss_skull_reaper';
    v11Portrait = 'boss_lg_skull_reaper_centipede';
    isCanonicalExact = true;
  } else if (id === 'boss_md_crystal_scorpion_king' || hay.includes('crystal_scorpion') || hay.includes('斯卡纳克') || hay.includes('魔蝎')) {
    baseKey = 'boss_skull_reaper';
    v11Portrait = 'boss_md_crystal_scorpion_king';
    isCreatureTint = true;
    customTintRgb = [139, 92, 246];
  } else if (id === 'boss_md_twin_headed_ogre' || hay.includes('twin_headed_ogre') || hay.includes('戈尔玛格') || hay.includes('双头熔岩食人魔')) {
    baseKey = 'boss_magma_ogre';
    v11Portrait = 'boss_md_twin_headed_ogre';
    isCanonicalExact = true;
  } else if (id === 'boss_lg_magma_colossus_titan' || hay.includes('magma_colossus') || hay.includes('伊格尼尔') || hay.includes('熔核黑曜泰坦')) {
    baseKey = 'boss_magma_ogre';
    v11Portrait = 'boss_lg_magma_colossus_titan';
    isCreatureTint = true;
    customTintRgb = [234, 88, 12];
  } else if (id === 'boss_sm_clockwork_valkyrie' || hay.includes('clockwork_valkyrie') || hay.includes('艾丝特蕾雅') || hay.includes('发条剑姬') || hay.includes('发条女武神')) {
    baseKey = 'boss_clockwork_valkyrie';
    v11Portrait = 'boss_sm_clockwork_valkyrie';
    isCanonicalExact = true;
  } else if (id === 'boss_md_six_armed_guardian' || hay.includes('six_armed_guardian') || hay.includes('阿修罗像') || hay.includes('六臂青铜')) {
    baseKey = 'boss_clockwork_valkyrie';
    v11Portrait = 'boss_md_six_armed_guardian';
    isCreatureTint = true;
    customTintRgb = [180, 83, 9];
  } else if (id === 'boss_lg_seraphim_arbiter' || hay.includes('seraphim_arbiter') || hay.includes('梅塔特隆') || hay.includes('审判神机')) {
    baseKey = 'boss_clockwork_valkyrie';
    v11Portrait = 'boss_lg_seraphim_arbiter';
    isCreatureTint = true;
    customTintRgb = [250, 204, 21];
  } else if (id === 'boss_sm_crimson_vampire_duelist' || hay.includes('vampire') || hay.includes('瓦伦丁') || hay.includes('血族')) {
    baseKey = 'boss_vampire_lord';
    v11Portrait = 'boss_sm_crimson_vampire_duelist';
    isCanonicalExact = true;
  } else if (id === 'boss_md_harpy_storm_queen' || hay.includes('harpy_storm_queen') || hay.includes('风暴鹰身')) {
    baseKey = 'hero_human_sorceress';
    v11Portrait = 'boss_md_harpy_storm_queen';
    customTintRgb = [56, 189, 248];
  } else if (id === 'boss_sm_lich_archmage' || hay.includes('lich_archmage') || hay.includes('莫德凯') || hay.includes('巫妖')) {
    baseKey = 'boss_lich_archmage';
    v11Portrait = 'boss_sm_lich_archmage';
    isCanonicalExact = true;
  } else if (id === 'boss_sm_myconid_plague_lord' || hay.includes('myconid_plague_lord') || hay.includes('孢冕') || hay.includes('蕈人祭司')) {
    baseKey = 'boss_lich_archmage';
    v11Portrait = 'boss_sm_myconid_plague_lord';
    isCreatureTint = true;
    customTintRgb = [45, 212, 191];
  } else if (id === 'boss_md_headless_dullahan' || id === 'npc_dullahan_caius' || hay.includes('dullahan') || hay.includes('caius') || hay.includes('杜拉汉') || hay.includes('凯乌斯') || hay.includes('无头骑士')) {
    baseKey = 'npc_dullahan_caius';
    v11Portrait = 'boss_md_headless_dullahan';
    isCanonicalExact = true;
  } else if (id === 'boss_sm_frost_goblin_king' || hay.includes('frost_goblin_king') || hay.includes('雪牙') || hay.includes('哥布林游侠王')) {
    baseKey = 'foe_goblin_raider';
    v11Portrait = 'boss_sm_frost_goblin_king';
    isCreatureTint = true;
    customTintRgb = [56, 189, 248];
  } else if (id === 'boss_lg_frostcrown_wyrm' || hay.includes('frostcrown_wyrm') || hay.includes('frost_wyrm') || hay.includes('维尔戈斯') || hay.includes('冰晶巨龙') || hay.includes('冰龙')) {
    baseKey = 'boss_frost_wyrm';
    v11Portrait = 'boss_lg_frostcrown_wyrm';
    isCanonicalExact = true;
  }

  // 2. Signature Guild NPCs, 6 Named Mercenaries & Canonical Protagonists
  if (!baseKey) {
    const matchedCastKey = resolveIsekaiCastPortraitKey(subject);
    if (matchedCastKey && BAKED_OIL_PORTRAITS[matchedCastKey]) {
      baseKey = matchedCastKey;
      specialNpc = matchedCastKey;
      const cMeta = ISEKAI_CAST_PORTRAIT_META[matchedCastKey] || {};
      race = cMeta.race || 'human';
      cls = cMeta.role || 'fighter';
      isCanonicalExact = true;
    } else if (hay.includes('alicia') || hay.includes('艾莉西亚') || hay.includes('receptionist_cerulean')) {
      baseKey = 'npc_guild_alicia';
      specialNpc = 'alicia_starfeather';
      race = 'half_elf';
      cls = 'bard';
      isCanonicalExact = true;
    } else if (hay.includes('reinhardt') || hay.includes('雷恩哈特') || hay.includes('guildmaster_greatsword')) {
      baseKey = 'npc_guildmaster_reinhardt';
      specialNpc = 'guildmaster_reinhardt';
      race = 'human';
      cls = 'fighter';
      isCanonicalExact = true;
    } else if (hay.includes('balto') || hay.includes('巴尔托') || hay.includes('monster_chef')) {
      baseKey = 'npc_chef_balto';
      specialNpc = 'chef_balto';
      race = 'dwarf';
      cls = 'fighter';
      isCanonicalExact = true;
    } else if (hay.includes('艾尔文') || hay.includes('elwin')) {
      const explicitOtherRace = rawRace && !rawRace.includes('elf') && !rawRace.includes('精灵');
      const explicitOtherClass = rawClass && !rawClass.includes('wizard') && !rawClass.includes('法师');
      if (!explicitOtherRace && !explicitOtherClass) {
        baseKey = 'hero_high_elf_wizard';
        race = 'high_elf';
        cls = 'wizard';
        isCanonicalExact = true;
      }
    } else if (hay.includes('merc_nyx') || hay.includes('妮克丝') || hay.includes('felis')) {
      baseKey = 'hero_tabaxi_scout';
      specialNpc = 'merc_nyx_felis';
      race = 'tabaxi';
      cls = 'rogue';
      isCanonicalExact = true;
    } else if (hay.includes('merc_thorgrim') || hay.includes('索尔格林')) {
      baseKey = 'hero_dwarf_ranger';
      specialNpc = 'merc_thorgrim_runeshield';
      race = 'dwarf';
      cls = 'paladin';
      customTintRgb = [212, 175, 55];
    } else if (hay.includes('merc_lyra_windharp') || hay.includes('风琴')) {
      baseKey = 'hero_halfelf_duelist';
      specialNpc = 'merc_lyra_windharp';
      race = 'half_elf';
      cls = 'bard';
      isCanonicalExact = true;
    } else if (hay.includes('merc_kaelen') || hay.includes('凯伦') || hay.includes('astralon')) {
      baseKey = 'hero_dragonborn_fighter';
      specialNpc = 'merc_kaelen_astralon';
      race = 'dragonborn_silver';
      cls = 'wizard';
      customTintRgb = [96, 165, 250];
    } else if (hay.includes('merc_seraphina') || hay.includes('瑟拉菲娜')) {
      baseKey = 'hero_aasimar_cleric';
      specialNpc = 'merc_seraphina_dawn';
      race = 'aasimar';
      cls = 'cleric';
      isCanonicalExact = true;
    } else if (hay.includes('merc_garruk') || hay.includes('加鲁克') || hay.includes('霜牙')) {
      baseKey = 'hero_human_mercenary';
      specialNpc = 'merc_garruk_wildfang';
      race = 'human';
      cls = 'ranger';
      isCanonicalExact = true;
    } else if (hay.includes('kallen') || hay.includes('凯兰')) {
      baseKey = 'hero_human_paladin';
      race = 'human';
      cls = 'paladin';
      isCanonicalExact = true;
    } else if (hay.includes('serina') || hay.includes('瑟琳娜')) {
      baseKey = 'hero_human_sorceress';
      race = 'high_elf';
      cls = 'wizard';
      isCanonicalExact = true;
    } else if (hay.includes('thorin') || hay.includes('索林')) {
      baseKey = 'hero_dwarf_ranger';
      race = 'dwarf';
      cls = 'ranger';
      isCanonicalExact = true;
    } else if (hay.includes('lyra') || hay.includes('莱拉')) {
      baseKey = 'hero_aasimar_cleric';
      race = 'aasimar';
      cls = 'cleric';
      isCanonicalExact = true;
    } else if (hay.includes('velna') || hay.includes('薇尔娜')) {
      baseKey = 'hero_drow_rogue';
      race = 'drow';
      cls = 'rogue';
      isCanonicalExact = true;
    } else if (hay.includes('balthazar') || hay.includes('巴尔萨泽')) {
      baseKey = 'hero_dragonborn_fighter';
      race = 'dragonborn_brass';
      cls = 'fighter';
      isCanonicalExact = true;
    } else if (hay.includes('zeth') || hay.includes('泽斯')) {
      baseKey = 'hero_tiefling_warlock';
      race = 'tiefling';
      cls = 'warlock';
      isCanonicalExact = true;
    } else if (hay.includes('aurora') || hay.includes('奥萝拉')) {
      baseKey = 'hero_woodelf_druid';
      race = 'wood_elf';
      cls = 'druid';
      isCanonicalExact = true;
    }
  }

  // 3. 8 Mounts, 8 Homestead Livestock & Wilderness Fauna / Monsters
  if (!baseKey) {
    if (hay.includes('royal_sky_griffon') || hay.includes('griffon') || hay.includes('狮鹫')) {
      baseKey = 'mount_royal_griffon';
      v11Portrait = 'mount_royal_sky_griffon';
      isCanonicalExact = !subject.seed;
    } else if (hay.includes('golden_chocobo') || hay.includes('chocobo') || hay.includes('reedhorn') || hay.includes(resolveTerm('mount.reedhorn'))) {
      baseKey = 'mount_golden_chocobo';
      v11Portrait = 'mount_golden_chocobo_strider';
      isCanonicalExact = true;
    } else if (hay.includes('crimson_cinder_wyvern') || hay.includes('wyvern') || hay.includes('双足飞龙')) {
      baseKey = 'mount_crimson_wyvern';
      v11Portrait = 'mount_crimson_cinder_wyvern';
      isCanonicalExact = !isHostile;
    } else if (hay.includes('emerald_cloud_drake') || hay.includes('云游幼龙') || hay.includes('翠玉幼龙')) {
      baseKey = 'mount_crimson_wyvern';
      v11Portrait = 'mount_emerald_cloud_drake';
      isCreatureTint = true;
      customTintRgb = [16, 185, 129];
    } else if (hay.includes('astral_pegasus') || hay.includes('pegasus') || hay.includes('天马')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'mount_astral_pegasus';
      isCreatureTint = true;
      customTintRgb = [125, 211, 252];
    } else if (hay.includes('morningstar_warhorse') || hay.includes('warhorse') || hay.includes('披甲战马') || hay.includes('战马')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'mount_morningstar_warhorse';
      isCanonicalExact = true;
    } else if (hay.includes('frostridge_direwolf') || hay.includes('frost_winter_wolf') || hay.includes('战狼') || hay.includes('冬狼') || hay.includes('霜狼')) {
      baseKey = 'mount_royal_griffon';
      v11Portrait = 'mount_frostridge_direwolf';
      isCreatureTint = true;
      customTintRgb = [148, 163, 184];
    } else if (hay.includes('battle_ram') || hay.includes('盘角战羊') || hay.includes('highland_ibex') || hay.includes('岩羊')) {
      baseKey = 'fauna_pasture_sheep';
      v11Portrait = 'mount_copperanvil_battle_ram';
      isCreatureTint = true;
      customTintRgb = [180, 118, 56];
    } else if (hay.includes('metal_king_slime') || hay.includes('coinclam') || hay.includes(resolveTerm('fauna.coinclam')) || hay.includes('金属王')) {
      baseKey = 'foe_metal_king_slime';
      monster = 'metal_king_slime';
      isCanonicalExact = true;
    } else if (hay.includes('ruby_flame_slime') || (hay.includes('slime') && (hay.includes('ruby') || hay.includes('flame'))) || hay.includes('熔岩史莱姆') || hay.includes('赤炎史莱姆')) {
      baseKey = 'foe_emerald_slime';
      monster = 'ruby_flame_slime';
      isCreatureTint = true;
      customTintRgb = [244, 63, 94];
    } else if (hay.includes('sapphire_frost_slime') || (hay.includes('slime') && (hay.includes('sapphire') || hay.includes('frost'))) || hay.includes('寒霜史莱姆') || hay.includes('冰晶史莱姆')) {
      baseKey = 'foe_emerald_slime';
      monster = 'sapphire_frost_slime';
      isCreatureTint = true;
      customTintRgb = [56, 189, 248];
    } else if (hay.includes('slime') || hay.includes('史莱姆')) {
      baseKey = 'foe_emerald_slime';
      monster = 'emerald_slime';
      isCanonicalExact = true;
    } else if (hay.includes('mimic') || hay.includes('宝箱怪') || hay.includes('拟身怪')) {
      baseKey = 'foe_treasure_mimic';
      monster = 'treasure_mimic';
      isCanonicalExact = true;
    } else if (hay.includes('giant_river_crab') || hay.includes('crab') || hay.includes('巨蟹') || hay.includes('河蟹') || hay.includes('岩蟹') || hay.includes('tortoise') || hay.includes('古龟')) {
      baseKey = 'foe_giant_crab';
      monster = 'giant_river_crab';
      isCanonicalExact = !hay.includes('tortoise');
    } else if (hay.includes('dairy_cow') || hay.includes('奶牛') || hay.includes('truffle_piglet') || hay.includes('松露猪') || hay.includes('wild_boar') || hay.includes('野猪')) {
      baseKey = 'fauna_dairy_cow';
      v11Portrait = hay.includes('cow') || hay.includes('奶牛') ? 'livestock_spotted_dairy_cow' : 'livestock_truffle_piglet';
      isCanonicalExact = v11Portrait === 'livestock_spotted_dairy_cow';
      if (!isCanonicalExact) {
        isCreatureTint = true;
        customTintRgb = [194, 112, 92];
      }
    } else if (hay.includes('fluffy_sheep') || hay.includes('白绒羊') || hay.includes('绵羊') || hay.includes('alpaca') || hay.includes('羊驼') || hay.includes('beehive') || hay.includes('蜂箱')) {
      baseKey = 'fauna_pasture_sheep';
      v11Portrait = 'livestock_fluffy_sheep';
      isCanonicalExact = hay.includes('sheep') || hay.includes('羊');
      if (hay.includes('beehive') || hay.includes('蜂')) {
        isCreatureTint = true;
        customTintRgb = [234, 179, 8];
      }
    } else if (hay.includes('pack_donkey') || hay.includes('毛驴') || hay.includes('驮驴')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'livestock_pack_donkey';
      isCreatureTint = true;
      customTintRgb = [156, 144, 130];
    } else if (hay.includes('caravan_mule') || hay.includes('驮骡') || hay.includes('商队骡')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'mount_caravan_mule';
      isCreatureTint = true;
      customTintRgb = [176, 118, 72];
    } else if (hay.includes('travel_horse') || hay.includes('行旅骏马') || hay.includes('骏马')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'mount_travel_horse';
      isCreatureTint = true;
      customTintRgb = [194, 112, 58];
    } else if (hay.includes('cinder_hellsteed') || hay.includes('黑曜战驹') || hay.includes('余烬战驹')) {
      baseKey = 'mount_armored_warhorse';
      v11Portrait = 'mount_cinder_hellsteed';
      isCreatureTint = true;
      customTintRgb = [220, 58, 38];
    } else if (hay.includes('highland_draft_yak_ox') || hay.includes('牦牛') || hay.includes('挽重耕牛')) {
      baseKey = 'fauna_dairy_cow';
      v11Portrait = 'mount_highland_draft_yak_ox';
      isCreatureTint = true;
      customTintRgb = [118, 92, 68];
    } else if (hay.includes('alpine_riding_stag') || hay.includes('巡林牡鹿') || hay.includes('巨角牡鹿')) {
      baseKey = 'fauna_red_stag';
      v11Portrait = 'mount_alpine_riding_stag';
      isCanonicalExact = true;
    } else if (hay.includes('golden_hen') || hay.includes('母鸡') || hay.includes('mallard') || hay.includes('heron') || hay.includes('pheasant') || hay.includes('白鹭')) {
      baseKey = 'mount_golden_chocobo';
      v11Portrait = 'livestock_golden_hen';
      isCanonicalExact = false;
      customTintRgb = [245, 158, 11];
    } else if (hay.includes('red_stag') || hay.includes('forest_doe') || hay.includes('雄鹿') || hay.includes('赤鹿') || hay.includes('母鹿') || hay.includes('梅花鹿') || hay.includes('red_fox') || hay.includes('赤狐') || hay.includes('雪兔')) {
      baseKey = 'fauna_red_stag';
      monster = 'red_stag';
      isCanonicalExact = hay.includes('red_stag') || hay.includes('赤鹿') || hay.includes('雄鹿');
    } else if (hay.includes('quicksilver_golem') || hay.includes('iron_golem') || hay.includes('construct') || hay.includes('golem') || hay.includes('魔像') || hay.includes('构装')) {
      baseKey = 'boss_clockwork_valkyrie';
      monster = 'quicksilver_golem';
      isCreatureTint = true;
      customTintRgb = [125, 211, 252];
    } else if (hay.includes('vesario') || hay.includes('维萨里奥') || hay.includes('obsidian_avatar') || hay.includes('灾厄') || (isHostile && hay.includes('大祭司'))) {
      baseKey = 'boss_lich_archmage';
      monster = 'abyss_priest';
      customTintRgb = [225, 29, 72];
    } else if (hay.includes('necromancer') || hay.includes('死灵法师')) {
      baseKey = 'boss_lich_archmage';
      monster = 'necromancer';
    } else if (hay.includes('wight') || hay.includes('skeleton') || hay.includes('undead') || hay.includes('尸妖') || hay.includes('骷髅') || hay.includes('死亡骑士') || hay.includes('亡灵')) {
      baseKey = 'foe_undead_wight';
      monster = 'undead_wight';
      isCanonicalExact = !subject.seed && !hay.includes('soulbow') && !hay.includes('death_knight');
    } else if (hay.includes('myconid') || hay.includes('spore') || hay.includes('蕈') || hay.includes('孢子')) {
      baseKey = 'boss_lich_archmage';
      monster = 'myconid';
      isCreatureTint = true;
      customTintRgb = [45, 212, 191];
    } else if (hay.includes('hobgoblin') || hay.includes('大地精')) {
      baseKey = 'foe_hobgoblin_warlord';
      monster = 'hobgoblin_warlord';
      isCanonicalExact = !subject.seed && hay.includes('warlord');
    } else if (hay.includes('bugbear') || hay.includes('熊地精') || hay.includes('troll') || hay.includes('巨魔') || hay.includes('owlbear') || hay.includes('枭熊') || hay.includes('gnoll') || hay.includes('豺狼人')) {
      baseKey = 'foe_bugbear_brute';
      monster = 'bugbear_brute';
      if (hay.includes('frost') || hay.includes('troll') || hay.includes('霜')) {
        isCreatureTint = true;
        customTintRgb = [96, 165, 250];
      } else {
        isCanonicalExact = !subject.seed && hay.includes('bugbear_brute');
      }
    } else if (hay.includes('goblin') || hay.includes('地精') || hay.includes('劫铁')) {
      baseKey = 'foe_goblin_raider';
      monster = 'goblin_raider';
      isCanonicalExact = !subject.seed && (id === 'goblin_raider' || id === 'goblin_iron_raider');
    } else if (hay.includes('kobold') || hay.includes('狗头人')) {
      baseKey = 'boss_kobold_ilfang';
      monster = 'kobold_sapper';
      customTintRgb = [217, 119, 6];
    } else if (isHostile && (hay.includes('orc_') || hay.includes('兽人'))) {
      baseKey = 'hero_halforc_barbarian';
      monster = 'orc_berserker';
      customTintRgb = [185, 28, 28];
    } else if (hay.includes('false_seal_pikeman') || (isHostile && (hay.includes('pikeman') || hay.includes('哨卫') || hay.includes('铁卫')))) {
      baseKey = 'npc_city_guard';
      monster = 'false_seal_pikeman';
      customTintRgb = [159, 18, 57];
    } else if (hay.includes('cult') || hay.includes('acolyte') || hay.includes('邪教') || hay.includes('狂信') || hay.includes('侍僧') || hay.includes('猎巫') || hay.includes('bandit') || hay.includes('pirate') || hay.includes('海盗') || hay.includes('强盗') || hay.includes('黑帆')) {
      baseKey = hay.includes('bandit') || hay.includes('pirate') || hay.includes('海盗') || hay.includes('强盗')
        ? 'hero_human_mercenary'
        : 'foe_abyss_cultist';
      monster = 'cult_fanatic';
      isCanonicalExact = baseKey === 'foe_abyss_cultist' && !subject.seed && !hay.includes('acolyte');
    }
  }

  // 4. 12 Playable Races x 12 Classes + 4-Kingdom Procedural Settlement NPCs
  if (!baseKey) {
    if (rawRace.includes('drow') || hay.includes('卓尔')) race = 'drow';
    else if (rawRace.includes('tiefling') || hay.includes('提夫林')) race = 'tiefling';
    else if (rawRace.includes('dragon') || hay.includes('龙裔')) {
      race = rawSub.includes('silver') || hay.includes('银') || hay.includes('霜') ? 'dragonborn_silver' : 'dragonborn_brass';
    } else if (rawRace.includes('half_orc') || rawRace.includes('halforc') || hay.includes('半兽人')) race = 'half_orc';
    else if (rawRace.includes('dwarf') || rawRace.includes('duergar') || hay.includes('矮人')) race = 'dwarf';
    else if (rawRace.includes('tabaxi') || hay.includes('猫人') || hay.includes('猫族')) race = 'tabaxi';
    else if (rawRace.includes('goliath') || hay.includes('歌利亚')) race = 'goliath';
    else if (rawRace.includes('gith') || hay.includes('吉斯')) race = 'githyanki';
    else if (rawRace.includes('aasimar') || hay.includes('阿斯莫')) race = 'aasimar';
    else if (rawRace.includes('gnome') || hay.includes('侏儒')) race = 'gnome';
    else if (rawRace.includes('halfling') || hay.includes('半身人')) race = 'halfling';
    else if (rawRace.includes('half_elf') || rawRace.includes('halfelf') || hay.includes('半精灵')) race = 'half_elf';
    else if (rawRace.includes('elf') || hay.includes('精灵')) {
      race = rawSub.includes('wood') || hay.includes('木') ? 'wood_elf' : 'high_elf';
    } else {
      race = 'human';
    }

    if (rawClass.includes('wizard') || hay.includes('法师')) cls = 'wizard';
    else if (rawClass.includes('paladin') || hay.includes('圣武士')) cls = 'paladin';
    else if (rawClass.includes('ranger') || hay.includes('游侠')) cls = 'ranger';
    else if (rawClass.includes('cleric') || hay.includes('牧师') || hay.includes('神官')) cls = 'cleric';
    else if (rawClass.includes('rogue') || hay.includes('游荡者') || hay.includes('盗贼') || hay.includes('刺客')) cls = 'rogue';
    else if (rawClass.includes('warlock') || hay.includes('邪术师')) cls = 'warlock';
    else if (rawClass.includes('barbarian') || hay.includes('野蛮人')) cls = 'barbarian';
    else if (rawClass.includes('bard') || hay.includes('诗人')) cls = 'bard';
    else if (rawClass.includes('druid') || hay.includes('德鲁伊')) cls = 'druid';
    else if (rawClass.includes('monk') || hay.includes('武僧')) cls = 'monk';
    else if (rawClass.includes('sorcerer') || hay.includes('术士')) cls = 'sorcerer';
    else if (rawClass.includes('artificer') || hay.includes('奇械')) cls = 'artificer';
    else cls = 'fighter';

    const isNpcSubject = Boolean(
      id.startsWith('npc_') ||
      subject.occupationId ||
      subject.settlementId ||
      subject.socialClass ||
      rawOcc
    );

    if (race === 'dragonborn_brass' || race === 'dragonborn_silver') {
      baseKey = 'hero_dragonborn_fighter';
      if (race === 'dragonborn_silver') customTintRgb = [125, 211, 252];
    } else if (race === 'tiefling') {
      baseKey = 'hero_tiefling_warlock';
    } else if (race === 'drow') {
      baseKey = 'hero_drow_rogue';
    } else if (race === 'half_orc') {
      baseKey = 'hero_halforc_barbarian';
    } else if (race === 'tabaxi') {
      baseKey = 'hero_tabaxi_scout';
    } else if (race === 'goliath' || race === 'githyanki') {
      baseKey = 'hero_goliath_monk';
      if (race === 'githyanki') customTintRgb = [163, 177, 108];
    } else if (race === 'dwarf') {
      baseKey =
        rawOcc.includes('厨') || rawOcc.includes('酒') || rawOcc.includes('inn') || rawOcc.includes('brew')
          ? 'npc_chef_balto'
          : 'hero_dwarf_ranger';
    } else if (race === 'gnome') {
      baseKey = 'hero_gnome_artificer';
    } else if (race === 'halfling') {
      baseKey = gender === 'female' && isNpcSubject ? 'npc_homestead_farmer' : 'hero_halfling_bard';
    } else if (race === 'aasimar') {
      baseKey = 'hero_aasimar_cleric';
    } else if (race === 'wood_elf') {
      baseKey = gender === 'male' && (cls === 'wizard' || cls === 'sorcerer') ? 'hero_high_elf_wizard' : 'hero_woodelf_druid';
    } else if (race === 'high_elf') {
      if (gender === 'female') {
        baseKey = cls === 'druid' || cls === 'ranger' ? 'hero_woodelf_druid' : 'hero_human_sorceress';
      } else {
        baseKey = cls === 'rogue' || cls === 'bard' || cls === 'ranger' ? 'hero_halfelf_duelist' : 'hero_high_elf_wizard';
      }
    } else if (race === 'half_elf') {
      if (gender === 'female') {
        baseKey = cls === 'druid' ? 'hero_woodelf_druid' : cls === 'sorcerer' || cls === 'warlock' || cls === 'wizard' ? 'hero_human_sorceress' : 'npc_guild_alicia';
      } else {
        baseKey = cls === 'wizard' ? 'hero_high_elf_wizard' : 'hero_halfelf_duelist';
      }
    } else {
      if (isNpcSubject) {
        if (gender === 'female') {
          if (rawOcc.includes('贵') || rawOcc.includes('法') || rawOcc.includes('术') || rawOcc.includes('商') || rawOcc.includes('noble') || rawOcc.includes('mage')) {
            baseKey = 'hero_human_sorceress';
          } else if (rawOcc.includes('牧') || rawOcc.includes('修') || rawOcc.includes('祭司') || rawOcc.includes('cleric') || rawOcc.includes('priest')) {
            baseKey = 'hero_aasimar_cleric';
          } else if (rawOcc.includes('记') || rawOcc.includes('公会') || rawOcc.includes('旅店') || rawOcc.includes('吟游')) {
            baseKey = 'npc_guild_alicia';
          } else {
            baseKey = 'npc_homestead_farmer';
          }
        } else if (rawOcc.includes('铁匠') || rawOcc.includes('锻') || rawOcc.includes('矿') || rawOcc.includes('工') || rawOcc.includes('smith') || rawOcc.includes('miner') || hay.includes('杜尔甘')) {
          baseKey = 'npc_blacksmith';
        } else if (rawOcc.includes('卫') || rawOcc.includes('军') || rawOcc.includes('哨') || rawOcc.includes('骑') || rawOcc.includes('兵') || rawOcc.includes('guard') || rawOcc.includes('soldier') || hay.includes('瓦伦斯')) {
          baseKey = 'npc_city_guard';
        } else if (rawOcc.includes('学') || rawOcc.includes('录事') || rawOcc.includes('修道') || rawOcc.includes('祭司') || rawOcc.includes('药') || rawOcc.includes('scholar') || rawOcc.includes('scribe') || rawOcc.includes('priest')) {
          baseKey = 'npc_abbey_scholar';
        } else if (rawOcc.includes('商') || rawOcc.includes('管事') || rawOcc.includes('执政') || rawOcc.includes('领主') || rawOcc.includes('掌柜') || rawOcc.includes('merchant') || rawOcc.includes('lord')) {
          baseKey = 'npc_merchant_lord';
        } else if (rawOcc.includes('佣兵') || rawOcc.includes('猎') || rawOcc.includes('斥候') || rawOcc.includes('摆渡')) {
          baseKey = 'hero_human_mercenary';
        } else {
          const pool = ['npc_merchant_lord', 'npc_blacksmith', 'npc_city_guard', 'npc_abbey_scholar', 'hero_human_mercenary'];
          baseKey = pool[fnv1aHash32(`${id}|${name}|${rawOcc}`) % pool.length];
        }
      } else {
        if (gender === 'female') {
          baseKey = cls === 'cleric' || cls === 'paladin' ? 'hero_aasimar_cleric' : cls === 'rogue' ? 'hero_drow_rogue' : cls === 'druid' ? 'hero_woodelf_druid' : 'hero_human_sorceress';
        } else if (cls === 'paladin') baseKey = 'hero_human_paladin';
        else if (cls === 'wizard') baseKey = 'hero_high_elf_wizard';
        else if (cls === 'sorcerer' || cls === 'warlock' || cls === 'bard' || cls === 'rogue') baseKey = 'hero_halfelf_duelist';
        else if (cls === 'cleric') baseKey = 'npc_abbey_scholar';
        else if (cls === 'monk') baseKey = 'hero_goliath_monk';
        else if (cls === 'barbarian') baseKey = 'hero_human_mercenary';
        else baseKey = cls === 'ranger' ? 'hero_human_mercenary' : 'hero_human_paladin';
      }
    }

    if (!baseKey && isHostile) {
      baseKey = 'foe_goblin_raider';
      monster = 'goblin_raider';
    }

    const hasProceduralNpcSignals = Boolean(
      subject.seed ||
      id.startsWith('npc_') ||
      subject.settlementId ||
      subject.occupationId ||
      subject.armorTint ||
      subject.hairColor ||
      subject.kingdomId ||
      subject.polityId
    );
    const meta = BAKED_OIL_PORTRAIT_META[baseKey] || {};
    if (!hasProceduralNpcSignals && !hasCustomMorphOrEquipped && !customTintRgb && meta.role === cls) {
      isCanonicalExact = true;
    }
  }
  if (hasCustomMorphOrEquipped) {
    isCanonicalExact = false;
  }

  if (!BAKED_OIL_PORTRAITS[baseKey]) {
    baseKey = isHostile ? 'foe_goblin_raider' : 'hero_human_paladin';
  }

  const morphObj = subject.appearanceMorph || subject.v19Appearance || {};
  const eqObj = subject.equipped || subject.fashionLoadout || {};
  const morphAndEquipSig = hasCustomMorphOrEquipped
    ? JSON.stringify([
        morphObj.morphHash || '',
        morphObj.faceShapeId || '',
        morphObj.hairstyleId || '',
        morphObj.hairColorId || '',
        morphObj.skinToneId || '',
        morphObj.bodyBuildId || '',
        eqObj.headwear_hat || subject.headgear || '',
        eqObj.face_accessory || '',
        eqObj.upper_outfit || eqObj.armor || '',
        eqObj.cloak_backpiece || '',
        subject.primaryDyeId || '',
        subject.accentDyeId || ''
      ])
    : '';
  const seedSource = `${subject.seed || ''}|${id}|${name}|${race}|${rawSub}|${cls}|${rawOcc}|${kingdomId}|${subject.armorTint || ''}|${subject.hairColor || ''}|${morphAndEquipSig}|${isHostile ? 'H' : 'A'}`;
  const seedHash = fnv1aHash32(seedSource);

  const kPal = KINGDOM_CHROMATIC_PALETTES[kingdomId] || KINGDOM_CHROMATIC_PALETTES.kingdom_morningstar;
  const primaryGarmentRgb = customTintRgb
    ? customTintRgb
    : subject.armorTint
      ? parseHexRgb(subject.armorTint)
      : kPal.garmentRgb;
  const hairTintRgb = subject.hairColor ? parseHexRgb(subject.hairColor) : null;

  const canFlip =
    !isCanonicalExact &&
    baseKey !== 'npc_guildmaster_reinhardt' &&
    ((seedHash >>> 3) & 1) === 1;

  const zoom = 1.02 + ((seedHash & 0xff) / 255) * 0.055;
  const panX = ((((seedHash >>> 8) & 0xff) / 255) - 0.5) * 5.0;
  const panY = ((((seedHash >>> 16) & 0xff) / 255) - 0.5) * 3.6;
  const rimFromRight = ((seedHash >>> 4) & 1) === 1;
  const chromaStrength = isCreatureTint ? 0.68 : 0.44 + (((seedHash >>> 20) & 0x0f) / 15) * 0.16;

  const motifPool = ['lapel_seal', 'forge_sparks', 'sylvan_motes', 'veteran_patina'];
  const motif =
    cls === 'wizard' || cls === 'sorcerer' || cls === 'warlock' || cls === 'cleric' || cls === 'druid'
      ? 'sylvan_motes'
      : kPal.motif || motifPool[(seedHash >>> 24) % motifPool.length];

  const variantProfile = isCanonicalExact
    ? null
    : {
        flipX: canFlip,
        zoom,
        panX,
        panY,
        rimFromRight,
        garmentRgb: primaryGarmentRgb,
        accentRgb: kPal.accentRgb,
        hairTintRgb,
        rimHex: kPal.rimHex,
        ambientHex: kPal.ambientHex,
        chromaStrength,
        motif
      };

  const cacheKey = isCanonicalExact
    ? `oil_v12_exact_${baseKey}`
    : `oil_v12_var_${baseKey}_${seedHash.toString(36)}`;

  return {
    cacheKey,
    baseKey,
    baseUri: BAKED_OIL_PORTRAITS[baseKey],
    isCanonicalExact,
    isCreatureTint,
    seedHash,
    race,
    gender,
    cls,
    sub: rawSub,
    occupation: rawOcc,
    kingdomId,
    monster,
    specialNpc,
    v11Portrait,
    isHostile: v11Portrait.startsWith('boss_') ? true : isHostile,
    variantProfile
  };
}

function ensureDecodedOilPortraitImage(baseKey) {
  if (typeof Image === 'undefined' || typeof document === 'undefined') return null;
  const uri = BAKED_OIL_PORTRAITS[baseKey];
  if (!uri) return null;

  let entry = DECODED_OIL_IMAGE_CACHE.get(baseKey);
  if (entry) return entry;

  const img = new Image();
  entry = {
    img,
    ready: false,
    waiters: new Set()
  };
  DECODED_OIL_IMAGE_CACHE.set(baseKey, entry);

  img.onload = () => {
    entry.ready = true;
    const pending = Array.from(entry.waiters);
    entry.waiters.clear();
    for (const fn of pending) {
      try {
        fn(img);
      } catch (_err) {
        // Ignore isolated canvas context errors
      }
    }
  };
  img.onerror = () => {
    entry.waiters.clear();
  };
  img.src = uri;

  if (img.complete && img.naturalWidth > 0) {
    entry.ready = true;
  }
  return entry;
}

function schedulePrewarmAllOilPortraits() {
  if (_prewarmScheduled || typeof Image === 'undefined' || typeof document === 'undefined') return;
  _prewarmScheduled = true;
  const runner = () => {
    for (const key of Object.keys(BAKED_OIL_PORTRAITS)) {
      ensureDecodedOilPortraitImage(key);
    }
  };
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(runner, { timeout: 600 });
  } else {
    setTimeout(runner, 16);
  }
}

function refreshLivePortraitDomNodes(cacheKey, upgradedDataUri) {
  if (typeof document === 'undefined' || !cacheKey || !upgradedDataUri) return;
  const nodes = document.querySelectorAll('img[data-portrait-seed]');
  for (let i = 0; i < nodes.length; i++) {
    const el = nodes[i];
    if (el.getAttribute('data-portrait-seed') === cacheKey && el.src !== upgradedDataUri) {
      el.src = upgradedDataUri;
    }
  }
}

/**
 * True 148x148 Offscreen Canvas2D Algorithmic Oil-Portrait Variant Compositor:
 * 1) Selective luminance-preserving garment/armor (y > 0.58*H) & outer aura chromatic remapping
 *    with elliptical facial skin-tone protection so faces remain warm & naturally oil-painted;
 * 2) Directional chiaroscuro soft-light rim lighting, subtle framing pan/zoom & horizontal mirror;
 * 3) Painterly oil-blended corner patina / arcane ember motes / faction wax-seal emboss + dark-gold bevel.
 */
function compositeOilPortraitVariant148(baseImg, spec) {
  if (typeof document === 'undefined') return spec.baseUri;
  const W = 148;
  const H = 148;

  if (!_sharedOffscreenCanvas) {
    _sharedOffscreenCanvas = document.createElement('canvas');
    _sharedOffscreenCanvas.width = W;
    _sharedOffscreenCanvas.height = H;
    _sharedOffscreenCtx = _sharedOffscreenCanvas.getContext('2d', { willReadFrequently: true });
  }
  const canvas = _sharedOffscreenCanvas;
  const ctx = _sharedOffscreenCtx;
  if (!ctx) return spec.baseUri;

  const vp = spec.variantProfile;
  if (!vp) return spec.baseUri;

  ctx.save();
  ctx.clearRect(0, 0, W, H);
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';

  ctx.save();
  ctx.translate(W * 0.5 + vp.panX, H * 0.5 + vp.panY);
  ctx.scale(vp.flipX ? -vp.zoom : vp.zoom, vp.zoom);
  ctx.drawImage(baseImg, -W * 0.5, -H * 0.5, W, H);
  ctx.restore();

  // Stage 1: Selective Clothes/Armor & Outer Aura Luminance-Preserving Chromatic Shift
  try {
    const imgData = ctx.getImageData(0, 0, W, H);
    const data = imgData.data;
    const [tr, tg, tb] = vp.garmentRgb;
    const tLum = Math.max(18, 0.299 * tr + 0.587 * tg + 0.114 * tb);
    const hr = vp.hairTintRgb ? vp.hairTintRgb[0] : 0;
    const hg = vp.hairTintRgb ? vp.hairTintRgb[1] : 0;
    const hb = vp.hairTintRgb ? vp.hairTintRgb[2] : 0;
    const hLum = vp.hairTintRgb ? Math.max(18, 0.299 * hr + 0.587 * hg + 0.114 * hb) : 1;

    for (let y = 0; y < H; y++) {
      const ny = y / H;
      const wGarment = smoothstep01(0.54, 0.69, ny);
      const dyFace = (ny - 0.40) / 0.28;
      const rowOff = y * W * 4;

      for (let x = 0; x < W; x++) {
        const idx = rowOff + x * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (spec.isCreatureTint) {
          const k = vp.chromaStrength * smoothstep01(10, 48, lum);
          const sr = clampNum((lum / tLum) * tr, 0, 255);
          const sg = clampNum((lum / tLum) * tg, 0, 255);
          const sb = clampNum((lum / tLum) * tb, 0, 255);
          data[idx] = Math.round(r + (sr - r) * k);
          data[idx + 1] = Math.round(g + (sg - g) * k);
          data[idx + 2] = Math.round(b + (sb - b) * k);
          continue;
        }

        const nx = x / W;
        const dxFace = (nx - 0.50) / 0.29;
        const faceDistSq = dxFace * dxFace + dyFace * dyFace;
        const wOuterAura = smoothstep01(1.05, 1.72, faceDistSq) * 0.42;

        const isWarmSkin = r > g && g >= b * 0.80 && (r - b) > 20 && lum > 42 && lum < 232;
        const skinGuard = isWarmSkin && faceDistSq < 1.35 ? 0.08 : isWarmSkin ? 0.32 : 1.0;

        const wTotal = clampNum((wGarment + wOuterAura * (1 - wGarment)) * vp.chromaStrength * skinGuard, 0, 0.78);
        if (wTotal > 0.01 && lum > 12) {
          const lumScale = lum / tLum;
          const sr = clampNum(tr * lumScale * 0.85 + lum * 0.15, 0, 255);
          const sg = clampNum(tg * lumScale * 0.85 + lum * 0.15, 0, 255);
          const sb = clampNum(tb * lumScale * 0.85 + lum * 0.15, 0, 255);
          data[idx] = Math.round(r + (sr - r) * wTotal);
          data[idx + 1] = Math.round(g + (sg - g) * wTotal);
          data[idx + 2] = Math.round(b + (sb - b) * wTotal);
        } else if (vp.hairTintRgb && ny < 0.55 && faceDistSq >= 0.52 && faceDistSq <= 1.45 && !isWarmSkin && lum > 18 && lum < 175) {
          const wh = 0.26 * smoothstep01(0.52, 0.92, faceDistSq);
          const hScale = lum / hLum;
          data[idx] = clampNum(Math.round(r + (hr * hScale - r) * wh), 0, 255);
          data[idx + 1] = clampNum(Math.round(g + (hg * hScale - g) * wh), 0, 255);
          data[idx + 2] = clampNum(Math.round(b + (hb * hScale - b) * wh), 0, 255);
        }
      }
    }
    ctx.putImageData(imgData, 0, 0);
  } catch (_pxErr) {
    // Fallback if canvas pixel read is restricted
  }

  // Stage 2: Directional Chiaroscuro Rim Light & Ambient Oil Glaze
  const rimX = vp.rimFromRight ? W * 0.94 : W * 0.06;
  const oppX = vp.rimFromRight ? W * 0.05 : W * 0.95;

  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  const rimGrad = ctx.createRadialGradient(rimX, H * 0.10, 4, rimX, H * 0.18, W * 0.88);
  rimGrad.addColorStop(0, vp.rimHex);
  rimGrad.addColorStop(0.52, 'rgba(255,255,255,0)');
  rimGrad.addColorStop(1, 'rgba(0,0,0,0.45)');
  ctx.fillStyle = rimGrad;
  ctx.fillRect(0, 0, W, H);

  const ambGrad = ctx.createLinearGradient(oppX, H, rimX, 0);
  ambGrad.addColorStop(0, vp.ambientHex);
  ambGrad.addColorStop(0.6, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.34;
  ctx.fillStyle = ambGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  const vig = ctx.createRadialGradient(W * 0.5, H * 0.43, W * 0.29, W * 0.5, H * 0.5, W * 0.74);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.72, 'rgba(5,6,11,0.18)');
  vig.addColorStop(1, 'rgba(4,5,9,0.62)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // Stage 3: Subtle Oil-Blended Atmospheric Motes / Veteran Patina / Lapel Seal & Dark-Gold Frame
  const [ar, ag, ab] = vp.accentRgb;
  ctx.save();
  if (vp.motif === 'sylvan_motes' || vp.motif === 'forge_sparks') {
    for (let i = 0; i < 4; i++) {
      const hSub = fnv1aHash32(`${spec.seedHash}_mote_${i}`);
      const sideX = (hSub & 1) === 0 ? 12 + (hSub % 24) : W - 12 - (hSub % 24);
      const my = 16 + ((hSub >>> 6) % 96);
      const mr = 3.5 + ((hSub >>> 12) % 5);
      const mg = ctx.createRadialGradient(sideX, my, 0, sideX, my, mr);
      mg.addColorStop(0, `rgba(${ar},${ag},${ab},0.46)`);
      mg.addColorStop(1, `rgba(${ar},${ag},${ab},0)`);
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(sideX, my, mr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (vp.motif === 'veteran_patina') {
    ctx.strokeStyle = `rgba(${ar},${ag},${ab},0.16)`;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(16, H - 34);
    ctx.lineTo(40, H - 14);
    ctx.moveTo(W - 38, H - 28);
    ctx.lineTo(W - 16, H - 12);
    ctx.stroke();
  } else if (vp.motif === 'lapel_seal') {
    const sx = vp.rimFromRight ? 20 : W - 20;
    const sy = H - 20;
    ctx.strokeStyle = `rgba(${ar},${ag},${ab},0.26)`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(sx, sy, 8.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(sx, sy - 5);
    ctx.lineTo(sx + 4.5, sy);
    ctx.lineTo(sx, sy + 5);
    ctx.lineTo(sx - 4.5, sy);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = 'rgba(218, 178, 106, 0.38)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(2.2, 2.2, W - 4.4, H - 4.4);
  ctx.strokeStyle = 'rgba(255, 244, 206, 0.28)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(5, 3.2);
  ctx.lineTo(W - 5, 3.2);
  ctx.stroke();

  ctx.restore();

  let outUri = '';
  try {
    outUri = canvas.toDataURL('image/webp', 0.88);
    if (!outUri.startsWith('data:image/webp')) {
      outUri = canvas.toDataURL('image/png');
    }
  } catch (_encErr) {
    outUri = spec.baseUri;
  }
  return outUri || spec.baseUri;
}

export function getPortraitDataUrl(subject = {}) {
  const spec = resolvePortraitSpec(subject);
  const cached = lruGetPortrait(spec.cacheKey);
  if (cached) return cached;

  if (spec.isCanonicalExact || typeof document === 'undefined') {
    return lruSetPortrait(spec.cacheKey, spec.baseUri);
  }

  // Lazy single-portrait decode only: strictly 0 cold-start batch pre-rendering of all portraits
  const decodedEntry = ensureDecodedOilPortraitImage(spec.baseKey);
  if (!decodedEntry) {
    return lruSetPortrait(spec.cacheKey, spec.baseUri);
  }

  if (decodedEntry.ready && decodedEntry.img.naturalWidth > 0) {
    const composited = compositeOilPortraitVariant148(decodedEntry.img, spec);
    return lruSetPortrait(spec.cacheKey, composited);
  }

  decodedEntry.waiters.add((readyImg) => {
    const upgraded = compositeOilPortraitVariant148(readyImg, spec);
    lruSetPortrait(spec.cacheKey, upgraded);
    refreshLivePortraitDomNodes(spec.cacheKey, upgraded);
  });
  return spec.baseUri;
}

export function getUnitPortraitDataUrl(unitLike = {}) {
  return getPortraitDataUrl(unitLike);
}

export const ISEKAI_CHARACTER_PORTRAIT_ALIASES = Object.freeze({
  npc_senshi_rockhearth: 'npc_senshi_rockhearth',
  senshi_rockhearth: 'npc_senshi_rockhearth',
  senshi: 'npc_senshi_rockhearth',
  [resolveTerm('npc.fran_maret')]: 'npc_senshi_rockhearth',
  '森西': 'npc_senshi_rockhearth',

  npc_laios_ironpot: 'npc_laios_ironpot',
  laios_ironpot: 'npc_laios_ironpot',
  laios: 'npc_laios_ironpot',
  '莱奥·铁釜': 'npc_laios_ironpot',
  '莱奥': 'npc_laios_ironpot',
  [resolveTerm('npc.otto_renn')]: 'npc_laios_ironpot',

  npc_marcil_starleaf: 'npc_marcil_starleaf',
  marcil_starleaf: 'npc_marcil_starleaf',
  marcil: 'npc_marcil_starleaf',
  marcille: 'npc_marcil_starleaf',
  [resolveTerm('npc.ruda_pell')]: 'npc_marcil_starleaf',
  '玛露': 'npc_marcil_starleaf',
  '玛露希尔': 'npc_marcil_starleaf',

  npc_chil_copperlock: 'npc_chil_copperlock',
  chil_copperlock: 'npc_chil_copperlock',
  chil: 'npc_chil_copperlock',
  chilchuck: 'npc_chil_copperlock',
  [resolveTerm('npc.penn_alder')]: 'npc_chil_copperlock',
  '奇尔': 'npc_chil_copperlock',
  '奇尔查克': 'npc_chil_copperlock',

  npc_hoshino_chronicler: 'npc_hoshino_chronicler',
  hoshino_chronicler: 'npc_hoshino_chronicler',
  hoshino: 'npc_hoshino_chronicler',
  '星野·观星司': 'npc_hoshino_chronicler',
  '星野': 'npc_hoshino_chronicler',
  '星野诚一': 'npc_hoshino_chronicler',

  npc_dullahan_caius: 'npc_dullahan_caius',
  boss_md_headless_dullahan: 'npc_dullahan_caius',
  demon_general_dullahan: 'npc_dullahan_caius',
  dullahan: 'npc_dullahan_caius',
  caius: 'npc_dullahan_caius',
  '无头骑士杜拉汉': 'npc_dullahan_caius',
  '杜拉汉': 'npc_dullahan_caius',
  '凯乌斯': 'npc_dullahan_caius',

  npc_lorelei_wandering_diva: 'npc_lorelei_wandering_diva',
  lorelei_wandering_diva: 'npc_lorelei_wandering_diva',
  lorelei: 'npc_lorelei_wandering_diva',
  '游吟歌姬罗蕾莱': 'npc_lorelei_wandering_diva',
  '罗蕾莱': 'npc_lorelei_wandering_diva',

  npc_cid_nightowl_peddler: 'npc_cid_nightowl_peddler',
  cid_nightowl_peddler: 'npc_cid_nightowl_peddler',
  cid_nightowl: 'npc_cid_nightowl_peddler',
  cid: 'npc_cid_nightowl_peddler',
  '夜枭席德': 'npc_cid_nightowl_peddler',
  '席德': 'npc_cid_nightowl_peddler',

  npc_grum_herb_orc: 'npc_grum_herb_orc',
  grum_herb_orc: 'npc_grum_herb_orc',
  grum: 'npc_grum_herb_orc',
  '格鲁姆·野椒': 'npc_grum_herb_orc',
  '友善半兽人厨师格鲁姆': 'npc_grum_herb_orc',
  '格鲁姆': 'npc_grum_herb_orc',

  npc_witch_verbena_earmuff: 'npc_witch_verbena_earmuff',
  witch_verbena_earmuff: 'npc_witch_verbena_earmuff',
  witch_vivian: 'npc_witch_verbena_earmuff',
  vivian: 'npc_witch_verbena_earmuff',
  verbena: 'npc_witch_verbena_earmuff',
  '迷雾药师薇薇安': 'npc_witch_verbena_earmuff',
  '迷雾女巫薇薇安': 'npc_witch_verbena_earmuff',
  '薇薇安': 'npc_witch_verbena_earmuff'
});

export function resolveIsekaiCastPortraitKey(actorOrId) {
  if (!actorOrId) return null;
  const candidates =
    typeof actorOrId === 'string'
      ? [actorOrId]
      : [actorOrId.actorId, actorOrId.npcId, actorOrId.id, actorOrId.portraitKey, actorOrId.nameZh, actorOrId.name];
  for (const raw of candidates) {
    if (!raw) continue;
    const clean = String(raw).trim();
    const lower = clean.toLowerCase();
    if (ISEKAI_CAST_PORTRAIT_SVGS[clean]) return clean;
    if (ISEKAI_CAST_PORTRAIT_SVGS[lower]) return lower;
    if (ISEKAI_CHARACTER_PORTRAIT_ALIASES[clean]) return ISEKAI_CHARACTER_PORTRAIT_ALIASES[clean];
    if (ISEKAI_CHARACTER_PORTRAIT_ALIASES[lower]) return ISEKAI_CHARACTER_PORTRAIT_ALIASES[lower];
  }
  const hay = candidates.filter(Boolean).join(' ').toLowerCase();
  if (hay.includes('森西') || hay.includes(resolveTerm('npc.fran_maret')) || hay.includes('senshi')) return 'npc_senshi_rockhearth';
  if (hay.includes('莱奥') || hay.includes(resolveTerm('npc.otto_renn')) || hay.includes('laios')) return 'npc_laios_ironpot';
  if (hay.includes('玛露') || hay.includes(resolveTerm('npc.ruda_pell')) || hay.includes('marcil')) return 'npc_marcil_starleaf';
  if (hay.includes('奇尔') || hay.includes(resolveTerm('npc.penn_alder')) || hay.includes('copperlock') || hay.includes('chilchuck')) return 'npc_chil_copperlock';
  if (hay.includes('星野') || hay.includes('hoshino')) return 'npc_hoshino_chronicler';
  if (hay.includes('杜拉汉') || hay.includes('凯乌斯') || hay.includes('dullahan')) return 'npc_dullahan_caius';
  if (hay.includes('罗蕾莱') || hay.includes('lorelei')) return 'npc_lorelei_wandering_diva';
  if (hay.includes('席德') || hay.includes('nightowl')) return 'npc_cid_nightowl_peddler';
  if (hay.includes('格鲁姆') || hay.includes('grum')) return 'npc_grum_herb_orc';
  if (hay.includes('薇薇安') || hay.includes('verbena') || hay.includes('vivian')) return 'npc_witch_verbena_earmuff';
  return null;
}

/**
 * Unified Multi-Layer Vector Portrait Query Interface (getCharacterPortraitSvg(actorId)):
 * - Returns hand-crafted multi-layer vector <svg> directly for all 10 signature Isekai & Dungeon-Meshi cast NPCs;
 * - Gracefully wraps any other protagonist, companion, guild NPC, mount, or monster portrait into a framed <svg>
 *   so every actorId in the game resolves to valid, non-empty <svg> markup.
 */
export function getCharacterPortraitSvg(actorId, options = {}) {
  const size = Math.max(24, Number(options.size) || 128);
  const castKey = resolveIsekaiCastPortraitKey(actorId);
  if (castKey && ISEKAI_CAST_PORTRAIT_SVGS[castKey]) {
    let rawSvg = ISEKAI_CAST_PORTRAIT_SVGS[castKey];
    if (size !== 128) {
      rawSvg = rawSvg
        .replace('width="128"', `width="${size}"`)
        .replace('height="128"', `height="${size}"`);
    }
    return rawSvg;
  }
  const subject = typeof actorId === 'string' ? { id: actorId, name: actorId } : (actorId || {});
  const dataUri = getPortraitDataUrl(subject);
  const safeId = esc(String(subject.id || subject.name || 'actor'));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="${size}" height="${size}" class="crpg-character-portrait-svg" data-actor-portrait="${safeId}" role="img" aria-label="${safeId}"><clipPath id="clip_port_${safeId}"><rect x="3" y="3" width="122" height="122" rx="9"/></clipPath><image href="${dataUri}" x="3" y="3" width="122" height="122" preserveAspectRatio="xMidYMid slice" clip-path="url(#clip_port_${safeId})"/><rect x="2.5" y="2.5" width="123" height="123" rx="9.5" fill="none" stroke="#c89643" stroke-width="2.4"/></svg>`;
}

export { ISEKAI_CAST_PORTRAIT_SVGS };

export function renderPortraitImgHtml(subject = {}, extraClass = '', altText = '') {
  const spec = resolvePortraitSpec(subject);
  const src = getPortraitDataUrl(subject);
  const cls = extraClass ? `crpg-portrait-bust ${extraClass}` : 'crpg-portrait-bust';
  const label = altText || (typeof subject === 'object' ? subject?.name || subject?.nameZh || '' : '');
  return `<img src="${src}" data-portrait-seed="${esc(spec.cacheKey)}" data-portrait-base="${esc(spec.baseKey)}" class="${cls}" alt="${esc(label)}" draggable="false" />`;
}


const CANONICAL_GUILD_POST_COORDS = [
  { id: 'guild_hall_mill_gorge_branch', name: '灰星公会·峡谷分堂大楼', worldX: 26.0, worldZ: 25.0, is3DHall: true },
  { id: 'guild_mill_gorge_booth', name: '灰星公会·桥头联络站', worldX: 13.5, worldZ: 2.5, is3DHall: false },
  { id: 'guild_hall_ravencrown_grand_hq', name: '灰星公会·鸦冠城邦总堂', worldX: 168.2, worldZ: -117.8, is3DHall: true },
  { id: 'guild_hall_silverwatch_citadel_branch', name: '灰星公会·白银高地分堂', worldX: 190.0, worldZ: 144.0, is3DHall: true },
  { id: 'guild_hall_morningstar_royal_hq', name: '灰星公会·晨辉王都总堂', worldX: 421.0, worldZ: 44.0, is3DHall: true },
  { id: 'guild_hall_copperanvil_royal_hq', name: '灰星公会·铁脉王都总堂', worldX: -563.0, worldZ: -460.0, is3DHall: true },
  { id: 'guild_hall_silvermoon_royal_hq', name: '灰星公会·银月王都总堂', worldX: 714.0, worldZ: 92.0, is3DHall: true },
  { id: 'guild_hall_shattersteel_royal_hq', name: '灰星公会·断钢王都总堂', worldX: -76.0, worldZ: -608.0, is3DHall: true },
  { id: 'guild_hall_brassgate_town', name: '灰星公会·黄铜集镇分堂', worldX: -592.0, worldZ: -38.0, is3DHall: true },
  { id: 'guild_greyhaven', name: '灰星公会·灰港海事联络站', worldX: -88.0, worldZ: 252.0, is3DHall: false }
];

const CANONICAL_URBAN_SMITHY_FORGE_COORDS = [
  { id: 'forge_mill_gorge', name: '碎石水车冷铁锻坊', worldX: -15.5, worldZ: -5.5 },
  { id: 'forge_ravencrown_town', name: '鸦冠边城军械锻炉', worldX: 158.0, worldZ: -88.0 },
  { id: 'forge_copperanvil_hold', name: '铜砧山堡地热主炉', worldX: -244.0, worldZ: -160.0 },
  { id: 'forge_morningstar_capital', name: '晨辉王都皇家铁匠坊', worldX: 394.0, worldZ: 24.0 },
  { id: 'forge_ironvein_capital', name: '铁脉王都赤铜重锻坊', worldX: -588.0, worldZ: -482.0 },
  { id: 'forge_brassgate_town', name: '黄铜集镇矮人铁匠铺', worldX: -610.0, worldZ: -51.0 },
  { id: 'forge_shattersteel_capital', name: '断钢王都破魔军械坊', worldX: -101.0, worldZ: -628.0 }
];

const CANONICAL_URBAN_TRADE_WAREHOUSE_COORDS = [
  { id: 'trade_mill_gorge_inn', name: '峡谷行商货栈与旅店', worldX: 18.5, worldZ: -2.0 },
  { id: 'trade_ravencrown_market', name: '鸦冠条纹棚总商栈', worldX: 176.0, worldZ: -92.0 },
  { id: 'trade_greyhaven_wharf', name: '灰港迷雾码头货栈', worldX: -82.0, worldZ: 262.0 },
  { id: 'trade_morningstar_bazaar', name: '晨辉王都织金大货栈', worldX: 412.0, worldZ: 18.0 },
  { id: 'trade_ironvein_depot', name: '铁脉王都秘银矿业栈', worldX: -570.0, worldZ: -486.0 },
  { id: 'trade_brassgate_bazaar', name: '黄铜集镇驼铃商贸栈', worldX: -596.0, worldZ: -54.0 },
  { id: 'trade_silvermoon_bazaar', name: '银月王都灵草百货栈', worldX: 694.0, worldZ: 74.0 }
];

const CANONICAL_FISHING_DOCK_COORDS = [
  { id: 'spot_mill_arch_pool', name: '石拱桥下游碧潭', worldX: -4.2, worldZ: 10.6 },
  { id: 'spot_mill_plunge_foam', name: '水车跌水白沫潭', worldX: -4.4, worldZ: -6.8 },
  { id: 'spot_greyhaven_estuary_pier', name: '灰港入海口栈桥', worldX: -252.0, worldZ: 52.0 },
  { id: 'spot_sunken_abbey_lily_pond', name: '沉钟睡莲古池', worldX: -166.5, worldZ: 118.5 },
  { id: 'spot_emerald_grove_moonwell', name: '翠环月影泉', worldX: -231.0, worldZ: 24.0 },
  { id: 'spot_goblin_watch_gorge_bend', name: '断桥急流湾', worldX: -114.0, worldZ: -78.0 },
  { id: 'spot_ravencrown_moat_weir', name: '鸦冠护城河水堰', worldX: 154.0, worldZ: -84.0 },
  { id: 'spot_copperanvil_thermal_pool', name: '铜砧地热暗河', worldX: -242.0, worldZ: -156.0 },
  { id: 'spot_frostpine_ice_hole', name: '霜松冰窟垂钓口', worldX: 48.0, worldZ: -170.0 },
  { id: 'spot_myconid_spore_lake', name: '幽暗荧光地下湖', worldX: -158.0, worldZ: -230.0 },
  { id: 'spot_blackwake_reef_jetty', name: '黑帆暗礁栈桥', worldX: 52.0, worldZ: 268.0 },
  { id: 'spot_starfall_cliff_spring', name: '星陨断崖天池', worldX: 238.0, worldZ: -204.0 },
  { id: 'spot_silver_keep_canal', name: '白银军塞护城渠', worldX: 138.0, worldZ: 142.0 },
  { id: 'spot_quicksilver_sluice_basin', name: '银汞沉淀暗池', worldX: -208.0, worldZ: 206.0 },
  { id: 'spot_ironthorn_ford', name: '铁棘浅滩渡口', worldX: 224.0, worldZ: 20.0 },
  { id: 'spot_abyss_cinder_rift_pool', name: '裂冠余烬冥潭', worldX: 14.0, worldZ: -286.0 }
];

const CANONICAL_COOKING_CAULDRON_COORDS = [
  { id: 'cauldron_mill_inn_courtyard', name: '橡木桶旅店庭院炖锅', worldX: 14.2, worldZ: 1.6 },
  { id: 'cauldron_mill_bridge_campfire', name: '河畔行商营火铁锅', worldX: -12.6, worldZ: 10.8 },
  { id: 'cauldron_crowncrag_guild_canteen', name: '公会大食堂铁锅', worldX: 148.5, worldZ: -86.5 },
  { id: 'cauldron_greyhaven_pier_tavern', name: '灰港栈桥渔夫汤锅', worldX: -239.0, worldZ: 48.0 },
  { id: 'cauldron_copperanvil_hearth', name: '铜砧熔炉火塘锅', worldX: -245.0, worldZ: -161.0 },
  { id: 'cauldron_emerald_druid_hearth', name: '翠环圣林草药釜', worldX: -233.0, worldZ: 15.0 },
  { id: 'cauldron_sunken_abbey_pilgrim', name: '沉钟修院苦修粥锅', worldX: -149.0, worldZ: 121.0 },
  { id: 'cauldron_silver_keep_mess', name: '白银军塞军粮大锅', worldX: 143.0, worldZ: 133.0 },
  { id: 'cauldron_frostpine_watchfire', name: '霜松烽火热汤锅', worldX: 51.0, worldZ: -175.0 },
  { id: 'cauldron_starfall_study_brazier', name: '观星台秘茶铜釜', worldX: 243.0, worldZ: -209.0 },
  { id: 'cauldron_myconid_spore_pot', name: '蕈窟菌汤石釜', worldX: -161.0, worldZ: -235.0 },
  { id: 'cauldron_blackwake_galley', name: '黑帆私港船厨铁锅', worldX: 43.0, worldZ: 271.0 }
];


/* ============================================================================
 * PART E: LIVE OPEN-WORLD TOPOGRAPHIC RADAR MINIMAP WIDGET (220m x 220m)
 *         Includes 3D Guild Hall Buildings, Blacksmith Forges, Trade Warehouses,
 *         Colossal Boss Battlefields & Distant Horizons Quad-Ring LOD Indicator
 * ============================================================================ */

function smoothstepMinimap(e0, e1, x) {
  if (e1 <= e0) return x >= e1 ? 1 : 0;
  const t = clampNum((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

function sampleFallbackShattergorgeMacro(wx, wz) {
  const meander = Math.sin(wz * 0.015) * 14.0 * clampNum((Math.abs(wz) - 16.0) / 54.0, 0, 1);
  const riverAxisX = meander;
  const halfRiverW = 4.2 + clampNum((wz - 32.0) * 0.035, 0, 3.8);
  const dRiver = Math.abs(wx - riverAxisX);
  const isWater = dRiver < halfRiverW;
  const isWaterfall = isWater && (Math.abs(wz + 11.0) < 1.8 || Math.abs(wz + 21.0) < 1.8);

  const onMainBridge = isWater && Math.abs(wz - 4.5) <= 2.7;
  const onUpperBridge = isWater && Math.abs(wz + 11.5) <= 1.7;
  const bridgeY = onMainBridge ? 5.5 : onUpperBridge ? 8.5 : null;

  const dEastRoad = Math.abs((wz - 4.5) + wx * 0.46);
  const dWestRoad = Math.abs((wz - 4.5) - wx * 0.52);
  const dNorthTrail = wx < 4 ? Math.abs((wx + 12.0) - (wz + 8.0) * 0.62) : 999;
  const dPlaza = Math.hypot(wx, wz - 4.5);
  const dRoad = Math.min(dEastRoad, dWestRoad, dNorthTrail);
  const roadFactor = clampNum(Math.max(1 - dRoad / 5.2, dPlaza < 14.0 && !isWater ? 0.52 : 0), 0, 1);

  const northRise = clampNum((-wz + 24.0) / 140.0, -0.2, 1.2) * 3.8;
  const ridgeA = Math.sin(wx * 0.036 + 0.4) * Math.cos(wz * 0.032 - 0.3) * 2.6;
  const ridgeB = Math.sin((wx - wz) * 0.058) * 1.35;
  const bankLift = smoothstepMinimap(halfRiverW, halfRiverW + 10.5, dRiver) * 4.2;
  const height = isWater
    ? (wz < -21 ? 8.2 : wz < -11 ? 4.8 : 1.5)
    : 2.2 + bankLift + northRise + ridgeA + ridgeB;

  const cliffiness = !isWater && dRiver >= halfRiverW && dRiver <= halfRiverW + 6.4 ? 0.78 : Math.abs(ridgeB) > 1.05 ? 0.56 : 0.14;
  const anchorBlend = Math.hypot(wx, wz) < 40.0 ? 0.68 : 0.0;
  const treeDensity =
    !isWater && dRiver > halfRiverW + 7.5 && roadFactor < 0.25 && anchorBlend < 0.5
      ? clampNum(0.38 + 0.34 * Math.sin(wx * 0.075 + wz * 0.065), 0, 0.85)
      : 0.0;

  return {
    height,
    isWater,
    isWaterfall,
    riverFactor: clampNum(1 - dRiver / (halfRiverW + 10.5), 0, 1),
    roadFactor,
    treeDensity,
    cliffiness,
    anchorBlend,
    bridgeY,
    biome: wz < -75 ? 'alpine_pine_ridge' : ((Math.round(wx + wz) & 3) === 0 ? 'autumn_oak_wood' : 'river_gorge')
  };
}

function paintParchmentTopographicBuffer(imgData, heightBuf, N, radarSpanM, px, pz, macroGraph) {
  if (!imgData || !heightBuf) return;
  const half = radarSpanM * 0.5;
  const step = radarSpanM / Math.max(1, N - 1);
  const data = imgData.data;
  const samples = new Array(N * N);
  const hasLiveMacro = Boolean(macroGraph && typeof macroGraph.sampleMacro === 'function');

  for (let gz = 0; gz < N; gz++) {
    const wz = pz - half + gz * step;
    const row = gz * N;
    for (let gx = 0; gx < N; gx++) {
      const wx = px - half + gx * step;
      const s = hasLiveMacro ? macroGraph.sampleMacro(wx, wz) : sampleFallbackShattergorgeMacro(wx, wz);
      samples[row + gx] = s;
      heightBuf[row + gx] = Number(s.height ?? 6.0);
    }
  }

  for (let gz = 0; gz < N; gz++) {
    const row = gz * N;
    const zPrev = Math.max(0, gz - 1) * N;
    const zNext = Math.min(N - 1, gz + 1) * N;
    for (let gx = 0; gx < N; gx++) {
      const idx = row + gx;
      const s = samples[idx];
      const h = heightBuf[idx];
      const dhx = heightBuf[row + Math.min(N - 1, gx + 1)] - heightBuf[row + Math.max(0, gx - 1)];
      const dhz = heightBuf[zNext + gx] - heightBuf[zPrev + gx];
      const shade = clampNum(1.0 + (-dhx * 0.135 - dhz * 0.135), 0.72, 1.24);
      const grain = (((gx * 73 + gz * 37 + ((gx * gz) & 7)) & 7) - 3.5) * 1.4;

      const biome = String(s.biome || '');
      let r;
      let g;
      let b;

      if (s.isLava || Number(s.lavaFactor || 0) > 0.35) {
        r = 218; g = 74; b = 34;
      } else if (biome.includes('volcan') || biome.includes('caldera') || biome.includes('basalt')) {
        r = 86; g = 68; b = 64;
      } else if (biome.includes('snow') || biome.includes('glacier') || h > 26.0) {
        r = 232; g = 238; b = 244;
      } else if (biome.includes('plateau') || biome.includes('mesa')) {
        r = 186; g = 152; b = 114;
      } else if (biome.includes('alpine') || h > 14.0) {
        r = 198; g = 190; b = 164;
      } else if (biome.includes('walled') || Number(s.anchorBlend || 0) > 0.45) {
        r = 186; g = 170; b = 136;
      } else if (biome.includes('abyss') || biome.includes('blight')) {
        r = 112; g = 96; b = 98;
      } else if (biome.includes('marsh')) {
        r = 134; g = 148; b = 116;
      } else {
        const elevT = clampNum((h - 2.0) / 11.0, 0, 1);
        r = Math.round(150 + elevT * 54);
        g = Math.round(152 + elevT * 36);
        b = Math.round(112 + elevT * 34);
      }

      r = clampNum(Math.round(r + grain), 0, 255);
      g = clampNum(Math.round(g + grain * 0.9), 0, 255);
      b = clampNum(Math.round(b + grain * 0.7), 0, 255);

      if (Number(s.treeDensity || 0) > 0.22 && !s.isWater) {
        const canopy = clampNum((s.treeDensity - 0.18) * 1.05, 0, 0.76);
        const isAutumn = biome.includes('autumn') && ((gx * 7 + gz * 13) % 4 === 0);
        const fr = isAutumn ? 174 : 88;
        const fg = isAutumn ? 124 : 128;
        const fb = isAutumn ? 62 : 74;
        r = Math.round(r * (1 - canopy) + fr * canopy);
        g = Math.round(g * (1 - canopy) + fg * canopy);
        b = Math.round(b * (1 - canopy) + fb * canopy);
      }

      const isBridge = s.bridgeY !== null && s.bridgeY !== undefined;
      const isWaterCell = Boolean(s.isWater || Number(s.riverFactor || 0) > 0.48);

      if (isBridge) {
        r = 216; g = 196; b = 158;
      } else if (s.isWaterfall) {
        r = 204; g = 244; b = 254;
      } else if (isWaterCell) {
        const depthT = clampNum((Number(s.riverFactor || 0.55) - 0.46) * 1.85, 0, 1);
        const ripple = ((gx + gz) & 1) ? 5 : -3;
        r = clampNum(Math.round(52 - depthT * 26 + ripple), 0, 255);
        g = clampNum(Math.round(154 - depthT * 34 + ripple), 0, 255);
        b = clampNum(Math.round(204 - depthT * 22 + ripple), 0, 255);
      } else if (Number(s.riverFactor || 0) > 0.26) {
        const bankInk = clampNum((Number(s.riverFactor) - 0.26) / 0.22, 0, 1);
        r = Math.round(r * (1 - bankInk * 0.42) + 52 * bankInk * 0.42);
        g = Math.round(g * (1 - bankInk * 0.28) + 108 * bankInk * 0.28);
        b = Math.round(b * (1 - bankInk * 0.18) + 124 * bankInk * 0.18);
      }

      if (Number(s.roadFactor || 0) > 0.22 && !isWaterCell) {
        const rt = clampNum((s.roadFactor - 0.20) * 1.45, 0, 0.92);
        r = Math.round(r * (1 - rt) + 214 * rt);
        g = Math.round(g * (1 - rt) + 182 * rt);
        b = Math.round(b * (1 - rt) + 132 * rt);
      }

      const bandMinor = Math.floor(h / 1.8);
      const bandMinorR = Math.floor(heightBuf[row + Math.min(N - 1, gx + 1)] / 1.8);
      const bandMinorD = Math.floor(heightBuf[zNext + gx] / 1.8);
      const isMinorContour = !isWaterCell && !isBridge && (bandMinor !== bandMinorR || bandMinor !== bandMinorD);

      const bandMajor = Math.floor(h / 5.4);
      const bandMajorR = Math.floor(heightBuf[row + Math.min(N - 1, gx + 1)] / 5.4);
      const bandMajorD = Math.floor(heightBuf[zNext + gx] / 5.4);
      const isMajorContour = !isWaterCell && !isBridge && (bandMajor !== bandMajorR || bandMajor !== bandMajorD);

      if (!isWaterCell && !s.isWaterfall) {
        r = clampNum(Math.round(r * shade), 0, 255);
        g = clampNum(Math.round(g * shade), 0, 255);
        b = clampNum(Math.round(b * shade), 0, 255);
      }

      if (Number(s.cliffiness || 0) > 0.52 && !isWaterCell && !isBridge) {
        r = Math.round(r * 0.62 + 44);
        g = Math.round(g * 0.58 + 34);
        b = Math.round(b * 0.54 + 24);
      } else if (isMajorContour) {
        r = Math.round(r * 0.56);
        g = Math.round(g * 0.50);
        b = Math.round(b * 0.42);
      } else if (isMinorContour) {
        r = Math.round(r * 0.74);
        g = Math.round(g * 0.69);
        b = Math.round(b * 0.60);
      }

      const p = idx * 4;
      data[p] = clampNum(r, 0, 255);
      data[p + 1] = clampNum(g, 0, 255);
      data[p + 2] = clampNum(b, 0, 255);
      data[p + 3] = 255;
    }
  }
}

const GORGE_ARCHITECTURAL_FOOTPRINTS = [
  { id: 'fp_stone_arch_bridge', kind: 'stone_bridge', wx: 0.0, wz: 4.5, wM: 13.5, dM: 5.4, fill: '#dfd2bc', stroke: '#4a3520' },
  { id: 'fp_upper_plank_bridge', kind: 'plank_bridge', wx: 0.0, wz: -11.5, wM: 12.4, dM: 3.4, fill: '#b88958', stroke: '#3d2614' },
  { id: 'fp_mill_and_forge', kind: 'building', wx: -15.5, wz: -5.5, wM: 11.5, dM: 9.5, fill: '#9c6b49', stroke: '#362112' },
  { id: 'fp_bronze_waterwheel', kind: 'waterwheel', wx: -5.2, wz: -5.5, wM: 2.6, dM: 6.2, fill: '#c89648', stroke: '#3b250e' },
  { id: 'fp_oak_barrel_inn', kind: 'building', wx: 18.5, wz: -2.0, wM: 12.8, dM: 10.4, fill: '#8c5f41', stroke: '#331f11' },
  { id: 'fp_guild_pavilion', kind: 'building', wx: 13.5, wz: 3.2, wM: 6.8, dM: 5.8, fill: '#a97c50', stroke: '#3a2413' },
  { id: 'fp_gorge_guild_hall_3d', kind: 'guild_hall_3d', wx: 26.0, wz: 25.0, wM: 13.2, dM: 10.8, fill: '#2c4a86', stroke: '#fde047' },
  { id: 'fp_north_watch_ruin', kind: 'ruin', wx: -16.5, wz: -19.5, wM: 7.4, dM: 7.0, fill: '#a79b88', stroke: '#463b2e' },
  { id: 'fp_riverbend_homestead', kind: 'homestead', wx: -24.5, wz: 14.5, wM: 15.8, dM: 10.4, fill: 'rgba(138, 102, 58, 0.55)', stroke: '#523418' }
];

function drawShattergorgeArchitecturalOutlines(ctx, px, pz, halfS, radiusPx, scalePxPerM) {
  if (Math.hypot(px, pz) > 165) return;
  ctx.save();
  for (const fp of GORGE_ARCHITECTURAL_FOOTPRINTS) {
    const cx = halfS + (fp.wx - px) * scalePxPerM;
    const cz = halfS + (fp.wz - pz) * scalePxPerM;
    if (Math.hypot(cx - halfS, cz - halfS) > radiusPx + 8) continue;
    const wPx = Math.max(3.2, fp.wM * scalePxPerM);
    const dPx = Math.max(2.6, fp.dM * scalePxPerM);
    const x0 = cx - wPx * 0.5;
    const z0 = cz - dPx * 0.5;

    ctx.fillStyle = fp.fill;
    ctx.strokeStyle = fp.stroke;
    ctx.lineWidth = fp.kind === 'stone_bridge' || fp.kind === 'guild_hall_3d' ? 1.35 : 1.05;
    ctx.fillRect(x0, z0, wPx, dPx);
    ctx.strokeRect(x0, z0, wPx, dPx);

    if (fp.kind === 'stone_bridge') {
      ctx.strokeStyle = '#6b5135';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(x0, z0 + 1.1);
      ctx.lineTo(x0 + wPx, z0 + 1.1);
      ctx.moveTo(x0, z0 + dPx - 1.1);
      ctx.lineTo(x0 + wPx, z0 + dPx - 1.1);
      ctx.stroke();
    } else if (fp.kind === 'building' || fp.kind === 'guild_hall_3d') {
      ctx.strokeStyle = fp.kind === 'guild_hall_3d' ? 'rgba(254, 240, 138, 0.65)' : 'rgba(250, 232, 198, 0.45)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(x0 + 1.2, cz);
      ctx.lineTo(x0 + wPx - 1.2, cz);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Draws Distant Horizons Quad-Ring Stepped Voxel LOD Indicator Rings on the Circular Topographic Radar:
 * - Inner 52m Brass Micro-Voxel Detail Ring
 * - Outer 92m Segmented Distant Horizons LOD1..LOD4 Horizon Ring with 8 Azimuth Degree Ticks
 */
function drawFourTierRoadCurvesOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state = {}) {
  const app = getLiveAppSafe();
  const mg = state.macroGraph || app?.macroGraph || app?.worldDirector?.macroGraph || null;
  let rg = state.roadNetworkGraph || null;
  if (!rg && mg && typeof mg.getRoadNetworkGraph === 'function') {
    if (!mg.__cachedMinimapRoadGraph) {
      mg.__cachedMinimapRoadGraph = mg.getRoadNetworkGraph();
    }
    rg = mg.__cachedMinimapRoadGraph;
  }

  const reachM = radarSpanM * 0.72;
  ctx.save();

  if (rg && Array.isArray(rg.edges) && rg.edges.length > 0) {
    const tierOrder = ['wild_footpath', 'country_lane', 'wagon_road', 'imperial_highway'];
    for (const tier of tierOrder) {
      const list = rg.tiers?.[tier] || rg.edges.filter((e) => (e.roadTier || e.tier) === tier);
      if (!Array.isArray(list)) continue;
      for (const edge of list) {
        const pts = edge?.points;
        if (!Array.isArray(pts) || pts.length < 2) continue;
        let anyNear = false;
        for (let i = 0; i < pts.length; i += 4) {
          const wx = Number(pts[i].x ?? pts[i][0] ?? 0);
          const wz = Number(pts[i].z ?? pts[i][1] ?? 0);
          if (Math.abs(wx - px) <= reachM && Math.abs(wz - pz) <= reachM) {
            anyNear = true;
            break;
          }
        }
        if (!anyNear) continue;

        const drawPolyline = () => {
          ctx.beginPath();
          for (let i = 0; i < pts.length; i++) {
            const wx = Number(pts[i].x ?? pts[i][0] ?? 0);
            const wz = Number(pts[i].z ?? pts[i][1] ?? 0);
            const sx = halfS + (wx - px) * scalePxPerM;
            const sz = halfS + (wz - pz) * scalePxPerM;
            if (i === 0) ctx.moveTo(sx, sz);
            else ctx.lineTo(sx, sz);
          }
          ctx.stroke();
        };

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (tier === 'imperial_highway') {
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(46, 32, 18, 0.88)';
          ctx.lineWidth = Math.max(3.2, 5.4 * scalePxPerM);
          drawPolyline();
          ctx.strokeStyle = 'rgba(238, 228, 206, 0.94)';
          ctx.lineWidth = Math.max(1.6, 2.7 * scalePxPerM);
          drawPolyline();
        } else if (tier === 'wagon_road') {
          ctx.setLineDash([]);
          ctx.strokeStyle = 'rgba(42, 26, 12, 0.55)';
          ctx.lineWidth = Math.max(2.2, 3.6 * scalePxPerM);
          drawPolyline();
          ctx.strokeStyle = 'rgba(176, 116, 62, 0.90)';
          ctx.lineWidth = Math.max(1.25, 2.0 * scalePxPerM);
          drawPolyline();
        } else if (tier === 'country_lane') {
          ctx.setLineDash([4.2, 2.6]);
          ctx.strokeStyle = 'rgba(132, 86, 44, 0.82)';
          ctx.lineWidth = Math.max(1.05, 1.5 * scalePxPerM);
          drawPolyline();
        } else {
          ctx.setLineDash([1.8, 2.6]);
          ctx.strokeStyle = 'rgba(92, 66, 38, 0.76)';
          ctx.lineWidth = Math.max(0.9, 1.1 * scalePxPerM);
          drawPolyline();
        }
      }
    }
  } else if (Math.hypot(px, pz) < 220) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(46, 32, 18, 0.84)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(halfS + (-90 - px) * scalePxPerM, halfS + (52 - pz) * scalePxPerM);
    ctx.quadraticCurveTo(halfS + (0 - px) * scalePxPerM, halfS + (4.5 - pz) * scalePxPerM, halfS + (95 - px) * scalePxPerM, halfS + (-39 - pz) * scalePxPerM);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(238, 228, 206, 0.92)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawTerritoryOutskirtsAurasOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state = {}) {
  const mg = state.macroGraph || null;
  const neutralEnclaves = resolveNeutralFactionEnclavesForAtlas(state, mg);
  const reachM = radarSpanM * 0.85;
  ctx.save();

  // 1. Kingdom Capitals & Towns Outskirts Aura + Cultivation/Mineral Texture Lines
  const settlements = [...CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS, ...CANONICAL_EIGHTEEN_SETTLEMENT_COORDS.slice(0, 6)];
  for (const st of settlements) {
    const wx = Number(st.worldX ?? st.x);
    const wz = Number(st.worldZ ?? st.z);
    if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
    const baseR = Number(st.footprintRadius || 38);
    const outerR = baseR + (baseR >= 60 ? 64 : 46);
    const distM = Math.hypot(wx - px, wz - pz);
    if (distM > outerR + reachM) continue;

    const cx = halfS + (wx - px) * scalePxPerM;
    const cz = halfS + (wz - pz) * scalePxPerM;
    const outerPx = Math.max(10, outerR * scalePxPerM);
    const pid = String(st.polityId || st.factionId || '').toLowerCase();
    const rgb = pid.includes('copper')
      ? '146, 82, 54'
      : pid.includes('emerald')
        ? '70, 118, 86'
        : pid.includes('iron')
          ? '96, 82, 88'
          : '192, 148, 62';

    const grad = ctx.createRadialGradient(cx, cz, outerPx * 0.18, cx, cz, outerPx);
    grad.addColorStop(0, `rgba(${rgb}, 0.20)`);
    grad.addColorStop(0.68, `rgba(${rgb}, 0.09)`);
    grad.addColorStop(1, `rgba(${rgb}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cz, outerPx, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(${rgb}, 0.34)`;
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.arc(cx, cz, outerPx * 0.88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 2. Neutral Faction Enclaves Outskirts Aura & Low-Saturation Enclave Micro-Crest
  for (const ne of neutralEnclaves) {
    const sites = Array.isArray(ne.branchSites) && ne.branchSites.length > 0 ? ne.branchSites : [ne];
    for (const site of sites) {
      const wx = Number(site.worldX ?? site.x);
      const wz = Number(site.worldZ ?? site.z);
      if (!Number.isFinite(wx) || !Number.isFinite(wz)) continue;
      const outerR = Number(site.outskirtsRadiusM || 52);
      const distM = Math.hypot(wx - px, wz - pz);
      if (distM > outerR + reachM) continue;

      const cx = halfS + (wx - px) * scalePxPerM;
      const cz = halfS + (wz - pz) * scalePxPerM;
      const outerPx = Math.max(12, outerR * scalePxPerM);
      const grad = ctx.createRadialGradient(cx, cz, outerPx * 0.15, cx, cz, outerPx);
      grad.addColorStop(0, 'rgba(188, 138, 68, 0.22)');
      grad.addColorStop(0.7, 'rgba(164, 118, 56, 0.09)');
      grad.addColorStop(1, 'rgba(164, 118, 56, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cz, outerPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = ne.accentColorHex || '#c48b3f';
      ctx.lineWidth = 0.95;
      ctx.setLineDash([3.5, 2.5]);
      ctx.beginPath();
      ctx.arc(cx, cz, outerPx * 0.86, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (Math.hypot(cx - halfS, cz - halfS) <= radiusPx - 6) {
        ctx.fillStyle = ne.fillColorHex || '#4a3319';
        ctx.strokeStyle = ne.accentColorHex || '#d4a659';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(cx, cz, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#efe4cc';
        ctx.beginPath();
        ctx.moveTo(cx - 2.6, cz + 1.8);
        ctx.lineTo(cx, cz - 2.4);
        ctx.lineTo(cx + 2.6, cz + 1.8);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawHostileDomainWarningRingsOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state = {}) {
  const mg = state.macroGraph || null;
  const domains = resolveHostileDarkDomainsForAtlas(state, mg);
  ctx.save();
  for (const dom of domains) {
    const dxM = dom.centerX - px;
    const dzM = dom.centerZ - pz;
    const distM = Math.hypot(dxM, dzM);
    const outerR = Number(dom.outerRadiusM || 250);
    const coreR = Number(dom.coreRadiusM || 114);

    if (distM <= outerR + radarSpanM * 0.65) {
      const cx = halfS + dxM * scalePxPerM;
      const cz = halfS + dzM * scalePxPerM;
      const outerPx = outerR * scalePxPerM;
      const corePx = coreR * scalePxPerM;

      ctx.fillStyle = 'rgba(24, 10, 14, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cz, outerPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = dom.accentColorHex || '#ef4444';
      ctx.lineWidth = 1.35;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.arc(cx, cz, outerPx, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(254, 202, 202, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([2.5, 2.5]);
      ctx.beginPath();
      ctx.arc(cx, cz, corePx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (Math.hypot(cx - halfS, cz - halfS) <= radiusPx - 5) {
        ctx.fillStyle = '#180d12';
        ctx.strokeStyle = dom.accentColorHex || '#ef4444';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(cx, cz - 5.2);
        ctx.lineTo(cx + 4.5, cz);
        ctx.lineTo(cx, cz + 5.2);
        ctx.lineTo(cx - 4.5, cz);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (distM <= outerR + 65) {
        const ang = Math.atan2(dzM, dxM);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(halfS, halfS, radiusPx - 3.6, ang - 0.36, ang + 0.36);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

function drawPackDonkeyCompanionOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, playerHeading, state = {}) {
  const app = getLiveAppSafe();
  const mountCtrl = state.mountController || app?.mountController || null;
  const packSnap =
    state.packCompanion ||
    mountCtrl?.getHudSnapshot?.()?.packCompanion ||
    (mountCtrl?.packCompanionEnabled
      ? {
          enabled: true,
          beastId: mountCtrl.packCompanionBeastId || 'pack_donkey',
          position: mountCtrl.packCompanionPosition
        }
      : null);

  const isEnabled = Boolean(
    packSnap?.enabled ||
    state.packBeastEnabled ||
    state.activePackBeastId
  );
  if (!isEnabled) return;

  const livePos = packSnap?.position || state.packCompanionPos || mountCtrl?.packCompanionPosition || null;
  let sx;
  let sz;
  if (livePos && Number.isFinite(Number(livePos.x)) && Number.isFinite(Number(livePos.z))) {
    sx = halfS + (Number(livePos.x) - px) * scalePxPerM;
    sz = halfS + (Number(livePos.z) - pz) * scalePxPerM;
  } else {
    const trailAng = Number.isFinite(playerHeading) ? playerHeading + Math.PI * 0.78 : Math.PI * 0.25;
    sx = halfS + Math.cos(trailAng) * 7.8;
    sz = halfS + Math.sin(trailAng) * 7.8;
  }

  if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 4) return;

  ctx.save();
  ctx.translate(sx, sz);
  ctx.fillStyle = '#8c7a6b';
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0.6, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 1.15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1.4, -1.6);
  ctx.lineTo(-2.5, -4.4);
  ctx.moveTo(1.4, -1.6);
  ctx.lineTo(2.5, -4.4);
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 1.0, 1.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawDistantHorizonsRangeRingsOnRadar(ctx, halfS, radiusPx, scalePxPerM, state = {}) {
  const app = getLiveAppSafe();
  const dhCfg =
    state.distantHorizons ||
    app?.worldDirector?.distantHorizons?._dhConfig ||
    app?.worldDirector?.horizonSkirt?._dhConfig ||
    null;
  const dhEnabled =
    state.distantHorizonsEnabled !== undefined
      ? Boolean(state.distantHorizonsEnabled)
      : dhCfg?.enabled !== undefined
        ? Boolean(dhCfg.enabled)
        : app?.graphicsSettings?.distantHorizonsEnabled !== undefined
          ? Boolean(app.graphicsSettings.distantHorizonsEnabled)
          : true;

  ctx.save();
  // 1. Inner 52m Full Micro-Voxel Diorama Ring
  ctx.strokeStyle = 'rgba(78, 54, 26, 0.30)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.arc(halfS, halfS, 52 * scalePxPerM, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Outer 92m Distant Horizons LOD Transition Horizon Ring + 8 Engraved Azimuth Ticks
  const dhRingR = Math.min(radiusPx - 5.2, 94 * scalePxPerM);
  ctx.strokeStyle = dhEnabled ? 'rgba(20, 118, 152, 0.48)' : 'rgba(78, 54, 26, 0.25)';
  ctx.lineWidth = dhEnabled ? 1.05 : 0.85;
  ctx.setLineDash(dhEnabled ? [5, 2.5, 1.5, 2.5] : [3, 3]);
  ctx.beginPath();
  ctx.arc(halfS, halfS, dhRingR, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  if (dhEnabled) {
    // Subtle outer quad-ring horizon bezel arc & 8 cardinal/intercardinal calibration notches
    const rimHorizonR = radiusPx - 2.6;
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
    ctx.lineWidth = 0.9;
    ctx.setLineDash([8, 4]);
    ctx.beginPath();
    ctx.arc(halfS, halfS, rimHorizonR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(14, 116, 144, 0.62)';
    ctx.lineWidth = 1.0;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const r0 = dhRingR - 2.2;
      const r1 = dhRingR + 2.2;
      ctx.beginPath();
      ctx.moveTo(halfS + Math.cos(a) * r0, halfS + Math.sin(a) * r0);
      ctx.lineTo(halfS + Math.cos(a) * r1, halfS + Math.sin(a) * r1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/**
 * Dynamically extracts nearby 60-building Procedural Settlement footprints AND the 4 Hero Urban/Battlefield
 * Landmark Micro-Emblems (3D Guild Hall Building, Blacksmith Forge, Merchant Warehouse, Colossal Boss Battlefield).
 */
function resolveNearbyUrbanBuildingsAndArenas(px, pz, radarSpanM, state = {}) {
  const app = getLiveAppSafe();
  const kd = state.kingdomDirector || app?.worldDirector?.kingdomDirector || null;
  const guildSys = state.guildSystem || app?.adventurersGuildSystem || app?.guildSystem || null;
  const macroGraph = state.macroGraph || app?.macroGraph || app?.worldDirector?.macroGraph || null;

  const footprints = [];
  const guildHallBuildings = [];
  const smithyForges = [];
  const tradeWarehouses = [];
  const bossArenas = [];
  const reachM = radarSpanM * 0.85;

  const addUniqueWithin = (arr, item, minDistM = 12.0) => {
    if (!Number.isFinite(item.x) || !Number.isFinite(item.z)) return;
    if (arr.some((e) => Math.hypot(e.x - item.x, e.z - item.z) < minDistM)) return;
    arr.push(item);
  };

  // A. Inspect nearby Procedural Kingdom Settlements (60-building Royal Capitals, Market Towns, Villages)
  const candidateSpecs = [];
  if (kd?.loadedInstances && typeof kd.loadedInstances.values === 'function') {
    for (const inst of kd.loadedInstances.values()) {
      if (inst?.spec) candidateSpecs.push(inst.spec);
    }
  }
  if (Array.isArray(kd?.settlements)) {
    for (const sp of kd.settlements) {
      if (!sp?.worldPos) continue;
      if (Math.hypot(sp.worldPos.x - px, sp.worldPos.z - pz) <= reachM + (sp.footprintRadius || 52)) {
        if (!candidateSpecs.some((c) => c.id === sp.id)) candidateSpecs.push(sp);
      }
    }
  }

  for (const sp of candidateSpecs) {
    const ox = Number(sp.worldPos?.x || 0);
    const oz = Number(sp.worldPos?.z || 0);
    if (Math.hypot(ox - px, oz - pz) > reachM + (sp.footprintRadius || 55)) continue;

    // 1. Guild Halls inside this settlement
    if (Array.isArray(sp.guildHalls)) {
      for (const gh of sp.guildHalls) {
        const gx = Number(gh.position?.x ?? gh.worldPos?.x);
        const gz = Number(gh.position?.z ?? gh.worldPos?.z);
        addUniqueWithin(guildHallBuildings, { x: gx, z: gz, isHq: Boolean(gh.isRoyalHeadquarters) }, 10.0);
      }
    }

    // 2. Lot footprints + Blacksmith Forges + Clustered Market Warehouses
    const lots = Array.isArray(sp.layout?.lots) ? sp.layout.lots : [];
    let marketSumX = 0;
    let marketSumZ = 0;
    let marketCount = 0;

    for (let i = 0; i < lots.length; i++) {
      const lot = lots[i];
      if (!lot) continue;
      const wx = ox + Number(lot.centerX || 0);
      const wz = oz + Number(lot.centerZ || 0);
      const role = String(lot.role || '');
      if (Math.hypot(wx - px, wz - pz) <= radarSpanM * 0.54) {
        footprints.push({
          wx,
          wz,
          wM: Number(lot.width || (role === 'guild_hall' ? 12.5 : 7.5)),
          dM: Number(lot.depth || (role === 'guild_hall' ? 10.2 : 6.8)),
          role
        });
      }
      if (role === 'guild_hall' || role === 'guild_pavilion') {
        addUniqueWithin(guildHallBuildings, { x: wx, z: wz, isHq: sp.settlementType === 'grand_city' }, 10.0);
      } else if (role === 'smithy_forge') {
        addUniqueWithin(smithyForges, { x: wx, z: wz }, 15.0);
      } else if (role === 'market_stall' || role === 'tavern_inn') {
        if (role === 'market_stall') {
          marketSumX += wx;
          marketSumZ += wz;
          marketCount++;
        } else {
          addUniqueWithin(tradeWarehouses, { x: wx, z: wz }, 18.0);
        }
      }
    }

    if (marketCount > 0) {
      addUniqueWithin(
        tradeWarehouses,
        { x: marketSumX / marketCount, z: marketSumZ / marketCount },
        14.0
      );
    }
  }

  // B. Explicit / Live 3D Guild Halls from guildSystem, state.urbanBuildings & canonical 3D Guild Halls
  if (typeof guildSys?.getGuildHallBuildings === 'function') {
    for (const gh of guildSys.getGuildHallBuildings() || []) {
      const pos = gh.worldPos || gh.position || gh;
      addUniqueWithin(
        guildHallBuildings,
        { x: Number(pos.x), z: Number(pos.z), isHq: gh.branchId === 'anchor_high_town' },
        10.0
      );
    }
  }
  if (Array.isArray(state.urbanBuildings)) {
    for (const ub of state.urbanBuildings) {
      if (!ub) continue;
      const ux = Number(ub.worldX ?? ub.x);
      const uz = Number(ub.worldZ ?? ub.z);
      const kind = String(ub.kind || ub.role || '').toLowerCase();
      if (kind.includes('guild')) addUniqueWithin(guildHallBuildings, { x: ux, z: uz, isHq: Boolean(ub.isHq) }, 8.0);
      else if (kind.includes('forge') || kind.includes('smith')) addUniqueWithin(smithyForges, { x: ux, z: uz }, 10.0);
      else if (kind.includes('trade') || kind.includes('market') || kind.includes('warehouse')) {
        addUniqueWithin(tradeWarehouses, { x: ux, z: uz }, 10.0);
      }
    }
  }

  for (const cg of CANONICAL_GUILD_POST_COORDS) {
    if (cg.is3DHall) {
      addUniqueWithin(guildHallBuildings, { x: cg.worldX, z: cg.worldZ, isHq: cg.id.includes('hq') }, 18.0);
    }
  }
  for (const cf of CANONICAL_URBAN_SMITHY_FORGE_COORDS) {
    addUniqueWithin(smithyForges, { x: cf.worldX, z: cf.worldZ }, 18.0);
  }
  for (const cw of CANONICAL_URBAN_TRADE_WAREHOUSE_COORDS) {
    addUniqueWithin(tradeWarehouses, { x: cw.worldX, z: cw.worldZ }, 18.0);
  }

  // C. Colossal World Boss Ancient Battlegrounds & Live Boss Entities
  const liveArenas =
    (Array.isArray(state.bossBattlegrounds) && state.bossBattlegrounds) ||
    (typeof macroGraph?.getMacroGrandArenaSites === 'function' ? macroGraph.getMacroGrandArenaSites() : null) ||
    CANONICAL_COLOSSAL_BOSS_BATTLEGROUNDS;

  for (const ar of liveArenas) {
    if (!ar || ar.suitableForColossalBoss === false) continue;
    const ax = Number(ar.x ?? ar.worldX);
    const az = Number(ar.z ?? ar.worldZ);
    const diam = Number(ar.diameterM || 110);
    addUniqueWithin(bossArenas, { x: ax, z: az, radiusM: diam * 0.5 }, 30.0);
  }

  if (Array.isArray(state.entities)) {
    for (const ent of state.entities) {
      if (!ent || ent.removed) continue;
      const pos = ent.position || ent.mesh?.position || ent.unit?.position;
      if (!pos) continue;
      const isBossEnt = Boolean(
        ent.isBoss ||
        ent.unit?.isBoss ||
        String(ent.id || '').includes('boss_') ||
        Number(ent.unit?.maxHp || 0) >= 260
      );
      if (isBossEnt && Number(ent.unit?.hp ?? 1) > 0) {
        addUniqueWithin(bossArenas, { x: Number(pos.x), z: Number(pos.z), radiusM: 28.0 }, 24.0);
      }
    }
  }

  return {
    footprints,
    guildHallBuildings,
    smithyForges,
    tradeWarehouses,
    bossArenas
  };
}

function drawMinimapGuildHallMicroCrest(ctx, sx, sz, showTag = true) {
  ctx.save();
  // Golden recognition halo so 3D Guild Hall stands out immediately among 60 city buildings
  ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.78)';
  ctx.lineWidth = 1.0;
  ctx.beginPath();
  ctx.arc(sx, sz, 7.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sapphire-blue shield body + gilded border
  ctx.fillStyle = '#2d445c';
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.45;
  ctx.beginPath();
  ctx.moveTo(sx, sz - 5.8);
  ctx.lineTo(sx + 5.0, sz - 3.8);
  ctx.lineTo(sx + 5.0, sz + 1.0);
  ctx.quadraticCurveTo(sx + 4.4, sz + 4.8, sx, sz + 6.4);
  ctx.quadraticCurveTo(sx - 4.4, sz + 4.8, sx - 5.0, sz + 1.0);
  ctx.lineTo(sx - 5.0, sz - 3.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crossed twin blades
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(sx - 3.1, sz + 2.8);
  ctx.lineTo(sx + 3.1, sz - 3.2);
  ctx.moveTo(sx + 3.1, sz + 2.8);
  ctx.lineTo(sx - 3.1, sz - 3.2);
  ctx.stroke();

  // Radiant 4-point Grey-Starburst center
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(sx, sz - 3.4);
  ctx.lineTo(sx + 1.0, sz - 1.0);
  ctx.lineTo(sx + 3.4, sz);
  ctx.lineTo(sx + 1.0, sz + 1.0);
  ctx.lineTo(sx, sz + 3.4);
  ctx.lineTo(sx - 1.0, sz + 1.0);
  ctx.lineTo(sx - 3.4, sz);
  ctx.lineTo(sx - 1.0, sz - 1.0);
  ctx.closePath();
  ctx.fill();

  if (showTag) {
    ctx.font = 'bold 8.5px "Songti SC", "Noto Serif SC", serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.95)';
    ctx.lineWidth = 2.4;
    ctx.strokeText('公会', sx, sz - 8.2);
    ctx.fillStyle = '#fef08a';
    ctx.fillText('公会', sx, sz - 8.2);
  }
  ctx.restore();
}

function drawMinimapSmithyForgeMicroCrest(ctx, sx, sz) {
  ctx.save();
  ctx.fillStyle = '#271912';
  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(sx, sz, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Minimalist high-contrast Anvil silhouette
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.moveTo(sx - 3.2, sz - 1.6);
  ctx.lineTo(sx + 2.2, sz - 1.6);
  ctx.lineTo(sx + 3.4, sz - 0.6);
  ctx.lineTo(sx + 1.5, sz + 0.4);
  ctx.lineTo(sx + 2.4, sz + 2.4);
  ctx.lineTo(sx - 2.4, sz + 2.4);
  ctx.lineTo(sx - 1.4, sz + 0.4);
  ctx.lineTo(sx - 3.2, sz - 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMinimapTradeWarehouseMicroCrest(ctx, sx, sz) {
  ctx.save();
  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#fcd34d';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(sx, sz - 5.0);
  ctx.lineTo(sx + 5.0, sz);
  ctx.lineTo(sx, sz + 5.0);
  ctx.lineTo(sx - 5.0, sz);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Minimalist golden balance-beam & coin pillar
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(sx - 2.6, sz - 1.0);
  ctx.lineTo(sx + 2.6, sz - 1.0);
  ctx.moveTo(sx, sz - 2.4);
  ctx.lineTo(sx, sz + 2.4);
  ctx.moveTo(sx - 1.8, sz + 2.3);
  ctx.lineTo(sx + 1.8, sz + 2.3);
  ctx.stroke();
  ctx.restore();
}

function drawMinimapBossArenaMicroCrest(ctx, sx, sz, arenaRadiusPx) {
  ctx.save();
  if (arenaRadiusPx > 9) {
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.56)';
    ctx.fillStyle = 'rgba(153, 27, 27, 0.10)';
    ctx.lineWidth = 1.15;
    ctx.setLineDash([4, 2.5]);
    ctx.beginPath();
    ctx.arc(sx, sz, arenaRadiusPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.fillStyle = '#3b0a0a';
  ctx.strokeStyle = '#f87171';
  ctx.lineWidth = 1.35;
  ctx.beginPath();
  ctx.arc(sx, sz, 5.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Shattered golden crown & dragon horns glyph
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(sx - 3.4, sz + 2.2);
  ctx.lineTo(sx - 4.0, sz - 2.6);
  ctx.lineTo(sx - 1.4, sz - 0.5);
  ctx.lineTo(sx, sz - 3.6);
  ctx.lineTo(sx + 1.4, sz - 0.5);
  ctx.lineTo(sx + 4.0, sz - 2.6);
  ctx.lineTo(sx + 3.4, sz + 2.2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawUrbanBuildingsAndBossArenasOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state = {}) {
  const urban = resolveNearbyUrbanBuildingsAndArenas(px, pz, radarSpanM, state);

  // 1. Subtle architectural block footprints for 60-building procedural cities
  if (urban.footprints.length > 0) {
    ctx.save();
    for (const fp of urban.footprints) {
      const cx = halfS + (fp.wx - px) * scalePxPerM;
      const cz = halfS + (fp.wz - pz) * scalePxPerM;
      if (Math.hypot(cx - halfS, cz - halfS) > radiusPx + 6) continue;
      const wPx = Math.max(2.6, fp.wM * scalePxPerM);
      const dPx = Math.max(2.4, fp.dM * scalePxPerM);
      const isGuild = fp.role === 'guild_hall' || fp.role === 'guild_pavilion';
      ctx.fillStyle = isGuild ? 'rgba(30, 58, 138, 0.78)' : 'rgba(142, 98, 64, 0.68)';
      ctx.strokeStyle = isGuild ? '#fde047' : 'rgba(56, 34, 18, 0.78)';
      ctx.lineWidth = isGuild ? 1.25 : 0.8;
      ctx.fillRect(cx - wPx * 0.5, cz - dPx * 0.5, wPx, dPx);
      ctx.strokeRect(cx - wPx * 0.5, cz - dPx * 0.5, wPx, dPx);
    }
    ctx.restore();
  }

  // 2. Colossal World Boss Ancient Battlegrounds
  for (const ba of urban.bossArenas) {
    const dx = ba.x - px;
    const dz = ba.z - pz;
    const distM = Math.hypot(dx, dz);
    if (distM > radarSpanM * 0.5 + (ba.radiusM || 45)) continue;
    const sx = halfS + dx * scalePxPerM;
    const sz = halfS + dz * scalePxPerM;
    const clampedDist = Math.hypot(sx - halfS, sz - halfS);
    if (clampedDist <= radiusPx - 5) {
      drawMinimapBossArenaMicroCrest(ctx, sx, sz, (ba.radiusM || 45) * scalePxPerM);
    }
  }

  // 3. Urban Trade Warehouses & Bazaars
  for (const tw of urban.tradeWarehouses) {
    const sx = halfS + (tw.x - px) * scalePxPerM;
    const sz = halfS + (tw.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 6) continue;
    drawMinimapTradeWarehouseMicroCrest(ctx, sx, sz);
  }

  // 4. Urban Blacksmith Forges
  for (const sf of urban.smithyForges) {
    const sx = halfS + (sf.x - px) * scalePxPerM;
    const sz = halfS + (sf.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 6) continue;
    drawMinimapSmithyForgeMicroCrest(ctx, sx, sz);
  }

  // 5. 3D Adventurers Guild Hall Buildings (Highest Priority Urban Beacon + City Rim Guide Needle)
  let nearestOffscreenGuild = null;
  let nearestOffscreenDist = Infinity;
  for (const gh of urban.guildHallBuildings) {
    const dx = gh.x - px;
    const dz = gh.z - pz;
    const distM = Math.hypot(dx, dz);
    const sx = halfS + dx * scalePxPerM;
    const sz = halfS + dz * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) <= radiusPx - 6) {
      drawMinimapGuildHallMicroCrest(ctx, sx, sz, true);
    } else if (distM <= 190 && distM < nearestOffscreenDist) {
      nearestOffscreenDist = distM;
      nearestOffscreenGuild = { ang: Math.atan2(dz, dx) };
    }
  }

  if (nearestOffscreenGuild) {
    const ang = nearestOffscreenGuild.ang;
    const pinR = radiusPx - 8.5;
    const gx = halfS + Math.cos(ang) * pinR;
    const gz = halfS + Math.sin(ang) * pinR;
    drawMinimapGuildHallMicroCrest(ctx, gx, gz, false);
  }
}

function drawV10WorldPoiMarkersOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state = {}) {
  const extract = (obj) => {
    if (!obj) return null;
    if (Array.isArray(obj)) return { x: Number(obj[0] || 0), z: Number(obj[2] ?? obj[1] ?? 0) };
    const src = obj.worldPos || obj.position || obj.mesh?.position || obj;
    const x = Number(src.x ?? src.worldX ?? src.centerX);
    const z = Number(src.z ?? src.worldZ ?? src.centerZ);
    return Number.isFinite(x) && Number.isFinite(z) ? { x, z } : null;
  };

  const mf = state.minimapFeatures || {};
  const pickNonEmpty = (...lists) => {
    for (const list of lists) {
      if (Array.isArray(list) && list.length > 0) return list;
    }
    return null;
  };

  // 0. 60-Building Urban Footprints, Blacksmith Forges, Trade Warehouses, Boss Battlefields & 3D Guild Halls
  drawUrbanBuildingsAndBossArenasOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state);

  // 1. Cooking Cauldrons (Warm Hearth-Orange Pot Emblem)
  const cauldrons =
    pickNonEmpty(state.cookingCauldrons, state.cookingStations, mf.cookingStations, mf.cookingCauldrons) ||
    CANONICAL_COOKING_CAULDRON_COORDS;
  for (const c of cauldrons) {
    const pt = extract(c);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.05;
    ctx.beginPath();
    ctx.arc(sx, sz, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 2. Fishing Docks (Cyan Concentric Ripple + Crimson/White Bobber)
  const spots =
    pickNonEmpty(state.fishingSpots, mf.fishingSpots) ||
    CANONICAL_FISHING_DOCK_COORDS;
  for (const sp of spots) {
    const pt = extract(sp);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.92)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(sx, sz, 4.2, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(sx, sz, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 3. Grey-Star Liaison Booths (Auxiliary non-building posts)
  const guildPosts =
    pickNonEmpty(state.guildPosts, state.guildBranches, mf.guildBranches, mf.guildPosts) ||
    CANONICAL_GUILD_POST_COORDS.filter((g) => !g.is3DHall);
  for (const gp of guildPosts) {
    const pt = extract(gp);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;

    ctx.fillStyle = '#334d66';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(sx, sz, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 3B. Twelve Aincrad Labyrinth Rift Stone Gates
  const labGates =
    pickNonEmpty(state.labyrinthEntrances, state.labyrinthGates, mf.labyrinthGates, mf.labyrinthEntrances) ||
    CANONICAL_TWELVE_LABYRINTH_GATES;
  for (const lg of labGates) {
    const pt = extract(lg);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.arc(sx, sz - 0.5, 4.3, Math.PI, 0);
    ctx.lineTo(sx + 4.3, sz + 3.8);
    ctx.lineTo(sx - 4.3, sz + 3.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(sx - 1.5, sz - 1.8, 3.0, 4.4);
  }

  // 3C. Homestead Farm & Livestock Manors
  const homesteads =
    pickNonEmpty(state.homesteadSites, state.homesteads, mf.homesteads, mf.homesteadSites) ||
    CANONICAL_HOMESTEAD_COORDS;
  for (const hs of homesteads) {
    const pt = extract(hs);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
    ctx.beginPath();
    ctx.arc(sx, sz + 0.3, 6.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#b91c1c';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(sx, sz - 4.8);
    ctx.lineTo(sx + 4.6, sz - 0.8);
    ctx.lineTo(sx + 3.5, sz + 4.1);
    ctx.lineTo(sx - 3.5, sz + 4.1);
    ctx.lineTo(sx - 4.6, sz - 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3D. Active World Encounter Beacons
  const encBeacons =
    pickNonEmpty(state.activeEncounters, state.encounters, mf.activeEncounters, mf.encounters) ||
    CANONICAL_ENCOUNTER_BEACONS;
  for (const eb of encBeacons) {
    const pt = extract(eb);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.fillStyle = 'rgba(22, 12, 6, 0.68)';
    ctx.beginPath();
    ctx.arc(sx, sz, 5.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#7f1d1d';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.moveTo(sx, sz - 4.6);
    ctx.lineTo(sx + 1.5, sz - 1.5);
    ctx.lineTo(sx + 4.6, sz);
    ctx.lineTo(sx + 1.5, sz + 1.5);
    ctx.lineTo(sx, sz + 4.6);
    ctx.lineTo(sx - 1.5, sz + 1.5);
    ctx.lineTo(sx - 4.6, sz);
    ctx.lineTo(sx - 1.5, sz - 1.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3E. Cloud Floating Sky Islands Overhead Shadow & Astral Wing Ring on Radar
  const skyIslands = pickNonEmpty(state.floatingIslands, state.skyIslands) || CANONICAL_TEN_FLOATING_ISLANDS;
  for (const isl of skyIslands) {
    const pt = extract(isl);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 6) continue;
    ctx.save();
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
    ctx.fillStyle = 'rgba(12, 45, 72, 0.55)';
    ctx.lineWidth = 1.15;
    ctx.beginPath();
    ctx.arc(sx, sz, isl.isMainPantheon ? 6.2 : 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    ctx.ellipse(sx, sz, isl.isMainPantheon ? 7.2 : 5.4, 2.1, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 3F. Aerial Flight Altitude Ring around Player Center when Airborne
  const altAgl = Number(state.altitudeAgl ?? state.mountAltitudeAgl ?? 0);
  if (altAgl > 0.8) {
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.82)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([4, 2]);
    ctx.beginPath();
    ctx.arc(halfS, halfS, clampNum(10 + altAgl * 0.55, 10, 30), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // 3G. V17 Hydrology Micro-Landforms (Alpine Waterfalls, Braided Deltas, Sea-Stack Reef Bays)
  const hydroSites =
    pickNonEmpty(state.hydrologyLandmarks, mf.hydrologyLandmarks) ||
    CANONICAL_HYDROLOGY_MICRO_LANDMARKS;
  for (const hl of hydroSites) {
    const pt = extract(hl);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.save();
    const isWf = hl.hydrologyKind === 'upstream_waterfall_terrace';
    const isDl = hl.hydrologyKind === 'estuary_sandbar_delta';
    ctx.fillStyle = isDl ? '#3d301c' : '#16384c';
    ctx.strokeStyle = isDl ? '#dec07c' : '#7ec8e8';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(sx, sz, 4.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (isWf) {
      ctx.strokeStyle = '#effaff';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(sx - 1.6, sz - 2.2);
      ctx.lineTo(sx - 1.6, sz + 2.2);
      ctx.moveTo(sx, sz - 2.4);
      ctx.lineTo(sx, sz + 2.4);
      ctx.moveTo(sx + 1.6, sz - 2.2);
      ctx.lineTo(sx + 1.6, sz + 2.2);
      ctx.stroke();
    } else if (isDl) {
      ctx.fillStyle = '#e5cb90';
      ctx.beginPath();
      ctx.moveTo(sx, sz - 2.6);
      ctx.lineTo(sx + 2.6, sz + 2.2);
      ctx.lineTo(sx - 2.6, sz + 2.2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#d4c6ad';
      ctx.beginPath();
      ctx.moveTo(sx - 2.1, sz + 2.1);
      ctx.lineTo(sx - 0.9, sz - 2.5);
      ctx.lineTo(sx + 0.3, sz + 2.1);
      ctx.moveTo(sx + 0.4, sz + 2.1);
      ctx.lineTo(sx + 1.6, sz - 1.8);
      ctx.lineTo(sx + 2.6, sz + 2.1);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3H. V17 Grand Roadside Coaching Inns & Coastal Beacon Lighthouses
  const waystations =
    pickNonEmpty(state.grandWaystations, mf.grandWaystations) ||
    CANONICAL_GRAND_COACHING_INNS_AND_BEACONS;
  for (const ws of waystations) {
    const pt = extract(ws);
    if (!pt) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
    ctx.save();
    if (ws.waystationKind === 'coastal_lighthouse') {
      ctx.fillStyle = '#132e46';
      ctx.strokeStyle = '#84cbe8';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(sx, sz, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(sx, sz - 1.6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx - 1.1, sz - 0.3, 2.2, 3.4);
    } else {
      ctx.fillStyle = '#3d2414';
      ctx.strokeStyle = '#deb062';
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.arc(sx, sz, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#f5b841';
      ctx.beginPath();
      ctx.moveTo(sx, sz - 2.8);
      ctx.lineTo(sx + 3.0, sz - 0.2);
      ctx.lineTo(sx + 2.2, sz + 2.6);
      ctx.lineTo(sx - 2.2, sz + 2.6);
      ctx.lineTo(sx - 3.0, sz - 0.2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // 3I. V17 Inter-City Royal / Neutral Patrol Squads & Road Skirmish Crossed-Blades Badges
  const patrolBadges =
    pickNonEmpty(state.patrolAndSkirmishes, state.royalPatrolSquads, mf.patrolAndSkirmishes) ||
    CANONICAL_ROYAL_PATROLS_AND_SKIRMISHES;
  for (const ps of patrolBadges) {
    const pt = extract(ps);
    if (!pt) continue;
    const dx = pt.x - px;
    const dz = pt.z - pz;
    const distM = Math.hypot(dx, dz);
    const sx = halfS + dx * scalePxPerM;
    const sz = halfS + dz * scalePxPerM;
    const inDisc = Math.hypot(sx - halfS, sz - halfS) <= radiusPx - 5;
    if (inDisc) {
      ctx.save();
      if (ps.isSkirmish) {
        ctx.fillStyle = '#471614';
        ctx.strokeStyle = '#f0b35e';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(sx, sz, 4.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = '#fff5e4';
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.moveTo(sx - 2.7, sz + 2.7);
        ctx.lineTo(sx + 2.7, sz - 2.7);
        ctx.moveTo(sx + 2.7, sz + 2.7);
        ctx.lineTo(sx - 2.7, sz - 2.7);
        ctx.stroke();
      } else {
        const isNeu = ps.patrolKind === 'neutral_patrol';
        ctx.fillStyle = isNeu ? '#52381a' : '#1d3857';
        ctx.strokeStyle = isNeu ? '#e0ae5e' : '#93c2e8';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(sx, sz - 4.4);
        ctx.lineTo(sx + 3.8, sz - 2.2);
        ctx.lineTo(sx + 3.2, sz + 2.2);
        ctx.lineTo(sx, sz + 4.5);
        ctx.lineTo(sx - 3.2, sz + 2.2);
        ctx.lineTo(sx - 3.8, sz - 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    } else if (ps.isSkirmish && distM <= 260) {
      const ang = Math.atan2(dz, dx);
      const rx = halfS + Math.cos(ang) * (radiusPx - 7.5);
      const rz = halfS + Math.sin(ang) * (radiusPx - 7.5);
      ctx.save();
      ctx.fillStyle = '#b83c28';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.arc(rx, rz, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // 4. Nearby Wilderness Fauna / Passive Wildlife Micro-Pips
  const wildlife = pickNonEmpty(state.wildlife, state.fauna, mf.fauna, mf.wildlife) || [];
  for (const wf of wildlife) {
    if (!wf || wf.removed || wf.dead) continue;
    const pt = extract(wf);
    if (!pt) continue;
    const distM = Math.hypot(pt.x - px, pt.z - pz);
    if (distM > radarSpanM * 0.46) continue;
    const sx = halfS + (pt.x - px) * scalePxPerM;
    const sz = halfS + (pt.z - pz) * scalePxPerM;
    ctx.fillStyle = '#65a30d';
    ctx.strokeStyle = '#1a2e05';
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.arc(sx, sz, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function resolveSafeMinimapIntervalMs(optsOrInterval, fallbackMs = 100) {
  const safeFallback = Number.isFinite(Number(fallbackMs)) && Number(fallbackMs) >= 0 ? Number(fallbackMs) : 100;
  if (typeof optsOrInterval === 'number') {
    return Number.isFinite(optsOrInterval) && optsOrInterval >= 0 ? optsOrInterval : safeFallback;
  }
  if (optsOrInterval && typeof optsOrInterval === 'object') {
    const raw = optsOrInterval.minFrameIntervalMs ?? optsOrInterval.frameIntervalMs ?? optsOrInterval.intervalMs;
    if (raw !== undefined && raw !== null && raw !== '') {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 0) {
        return parsed;
      }
    }
  }
  return safeFallback;
}

export class LiveWorldMinimapWidget {
  constructor(parentOrOptions = {}, maybeOptions = {}) {
    const isDomArg =
      typeof HTMLElement !== 'undefined' && parentOrOptions instanceof HTMLElement;
    const opts = isDomArg ? maybeOptions || {} : parentOrOptions || {};
    const explicitParent = isDomArg
      ? parentOrOptions
      : opts.parent || opts.container || opts.mountTarget || null;

    this.radarSpanM = Number(opts.radarSpanM) || 220;
    this.canvasSize = Math.max(128, Number(opts.canvasSize) || 176);
    this.minFrameIntervalMs = resolveSafeMinimapIntervalMs(opts, 100);
    this.onOpenAtlas = opts.onOpenAtlas || opts.onOpenMap || opts.onClick || null;
    this._nowFn = typeof opts.now === 'function' ? opts.now : null;
    this._domainResolver =
      opts.domainResolver instanceof MapDomainResolver
        ? opts.domainResolver
        : new MapDomainResolver();

    this._lastPaintMs = -1e9;
    this._paintCount = 0;
    this._lastDomainKey = 'overworld';
    this._lastFloorIndex = 0;
    this._lastDomainModel = null;
    this._terrainCenter = { x: NaN, z: NaN };
    this._terrainSeed = '';
    this._terrainMacroRef = null;
    this._terrainBitmapReady = false;
    this._hasPaintedOnce = false;
    this._hasPaintedWithMacro = false;
    this._hasPaintedVisibleFrame = false;
    this._isVisible = true;
    this._justBecameVisible = true;
    this._lastState = opts.initialState ? { ...opts.initialState } : {};
    this._playerHeading = -Math.PI * 0.5;
    this._prevPlayerPos = null;
    this._lastLabelText = '';
    this._lastCoordText = '';

    this._terrainSamples = 88;
    this._heightBuf = new Float32Array(this._terrainSamples * this._terrainSamples);

    this.el = opts.el || null;
    this.element = this.el;
    this.domElement = this.el;
    this.rootEl = this.el;
    this.canvas = opts.canvas || null;
    this.ctx = opts.ctx || (this.canvas && typeof this.canvas.getContext === 'function' ? this.canvas.getContext('2d') : null);
    this.regionEl = opts.regionEl || null;
    this.coordsEl = opts.coordsEl || null;

    if (typeof document !== 'undefined' && !opts.headless) {
      this._buildDom();
      const targetParent =
        explicitParent ||
        (opts.autoMount !== false
          ? document.getElementById('crpg-ui-layer') || document.body
          : null);
      if (targetParent) {
        this.mount(targetParent);
      }
      this.render({ ...(this._lastState || {}), force: true });
    } else if (this.ctx && !this.el) {
      this.el = { classList: { contains: () => !this._isVisible, add: () => {}, remove: () => {}, toggle: () => {} } };
      this.element = this.el;
      this.domElement = this.el;
      this.rootEl = this.el;
    }
  }

  getPaintCount() {
    return this._paintCount;
  }

  getLastDomainModel() {
    return this._lastDomainModel;
  }

  getDomainResolver() {
    return this._domainResolver;
  }

  _buildDom() {
    const existing = document.getElementById('crpg-live-minimap');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }

    const root = document.createElement('aside');
    root.id = 'crpg-live-minimap';
    root.className = 'crpg-live-minimap';
    root.setAttribute('aria-label', '实时广域地形雷达小地图');
    root.title = '广域地形雷达（220m × 220m｜四环远景视距｜含实体公会大楼、铁匠锻坊、商贸货栈与古战场），点击展开山河大舆图 [M]';

    root.innerHTML = `
      <div class="minimap-compass-bezel">
        <span class="minimap-cardinal mc-n">北</span>
        <span class="minimap-cardinal mc-e">东</span>
        <span class="minimap-cardinal mc-s">南</span>
        <span class="minimap-cardinal mc-w">西</span>
        <div class="minimap-viewport-disc">
          <canvas class="minimap-radar-canvas" width="${this.canvasSize}" height="${this.canvasSize}"></canvas>
        </div>
      </div>
      <div class="minimap-plaque">
        <span class="minimap-region-name" data-hook="minimapRegion">碎石水车峡谷</span>
        <span class="minimap-coord-readout tabular-nums" data-hook="minimapCoords">0, 0 [M]</span>
      </div>
    `;

    this.canvas = root.querySelector('.minimap-radar-canvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.regionEl = root.querySelector('[data-hook="minimapRegion"]');
    this.coordsEl = root.querySelector('[data-hook="minimapCoords"]');

    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = this._terrainSamples;
    this.terrainCanvas.height = this._terrainSamples;
    this.terrainCtx = this.terrainCanvas.getContext('2d');
    this.terrainImgData = this.terrainCtx
      ? this.terrainCtx.createImageData(this._terrainSamples, this._terrainSamples)
      : null;

    this._onClickHandler = (e) => {
      e.stopPropagation();
      if (typeof this.onOpenAtlas === 'function') {
        this.onOpenAtlas();
        return;
      }
      const mapBtn = document.querySelector('[data-codex-trigger="map"]');
      if (mapBtn && typeof mapBtn.click === 'function') {
        mapBtn.click();
      }
    };
    root.addEventListener('click', this._onClickHandler);

    this.el = root;
    this.element = root;
    this.domElement = root;
    this.rootEl = root;
  }

  _ensureCanvasBuffers() {
    const targetSize = Math.max(128, Number(this.canvasSize) || 176);
    this.canvasSize = targetSize;
    if (this.canvas) {
      if (this.canvas.width !== targetSize || this.canvas.height !== targetSize) {
        this.canvas.width = targetSize;
        this.canvas.height = targetSize;
        this._hasPaintedOnce = false;
      }
      if (!this.ctx) {
        this.ctx = this.canvas.getContext('2d');
      }
    }
    if (!this.terrainCanvas && typeof document !== 'undefined') {
      this.terrainCanvas = document.createElement('canvas');
    }
    if (this.terrainCanvas) {
      if (
        this.terrainCanvas.width !== this._terrainSamples ||
        this.terrainCanvas.height !== this._terrainSamples
      ) {
        this.terrainCanvas.width = this._terrainSamples;
        this.terrainCanvas.height = this._terrainSamples;
        this._terrainBitmapReady = false;
      }
      if (!this.terrainCtx) {
        this.terrainCtx = this.terrainCanvas.getContext('2d');
      }
      if (this.terrainCtx && !this.terrainImgData) {
        this.terrainImgData = this.terrainCtx.createImageData(
          this._terrainSamples,
          this._terrainSamples
        );
      }
    }
  }

  _isCanvasBlank() {
    if (!this._hasPaintedOnce) return true;
    if (this._lastDomainKey === 'overworld' && this.terrainCtx && !this._terrainBitmapReady) return true;
    if (this.canvas && (this.canvas.width <= 0 || this.canvas.height <= 0)) return true;
    return false;
  }

  mount(parentEl) {
    if (!this.el || !parentEl) return this;
    parentEl.appendChild(this.el);
    if (this._isCanvasBlank()) {
      this.render({ ...(this._lastState || {}), force: true });
    }
    return this;
  }

  setVisible(visible) {
    if (!this.el) return;
    const nextVisible = Boolean(visible);
    const wasHidden = !this._isVisible || this.el.classList.contains('is-hidden');
    this._isVisible = nextVisible;
    this.el.classList.toggle('is-hidden', !nextVisible);
    if (nextVisible && (wasHidden || !this._hasPaintedVisibleFrame || this._isCanvasBlank())) {
      this._justBecameVisible = true;
      this._hasPaintedVisibleFrame = true;
      this.render({ ...(this._lastState || {}), force: true });
    }
  }

  render(state = {}) {
    this.update({ ...(this._lastState || {}), ...(state || {}), force: true });
    return this;
  }

  destroy() {
    if (this.el && this._onClickHandler) {
      this.el.removeEventListener('click', this._onClickHandler);
    }
    if (this.el && this.el.parentNode) {
      this.el.parentNode.removeChild(this.el);
    }
  }

  dispose() {
    this.destroy();
  }

  _extractXZ(obj) {
    if (!obj) return null;
    if (Array.isArray(obj)) {
      return { x: Number(obj[0] || 0), z: Number(obj[2] ?? obj[1] ?? 0) };
    }
    const src = obj.position || obj.mesh?.position || obj.unit?.position || obj.worldPos || obj;
    const x = Number(src.x ?? src.worldX ?? src.centerX);
    const z = Number(src.z ?? src.worldZ ?? src.centerZ);
    if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
    return { x, z };
  }

  _resolveEighteenSettlements(locations, macroGraph) {
    const mapById = new Map();
    for (const c of CANONICAL_EIGHTEEN_SETTLEMENT_COORDS) {
      mapById.set(c.id, { ...c });
    }
    for (const p of CANONICAL_TWENTY_PROCEDURAL_SETTLEMENTS) {
      if (!mapById.has(p.id)) {
        mapById.set(p.id, { ...p });
      }
    }
    if (macroGraph && typeof macroGraph.getAnchors === 'function') {
      for (const a of macroGraph.getAnchors(true) || []) {
        const pt = this._extractXZ(a);
        if (!pt) continue;
        const prev = mapById.get(a.id) || {};
        const nm = translateProsperityTokensZh(a.nameZh || a.name || prev.name || a.id);
        mapById.set(a.id, {
          ...prev,
          id: a.id,
          name: nm,
          shortName: prev.shortName || extractConciseAtlasLabelZh(nm, a.id, ''),
          worldX: pt.x,
          worldZ: pt.z
        });
      }
    }
    if (Array.isArray(locations)) {
      for (const loc of locations) {
        const pt = this._extractXZ(loc);
        if (!pt) continue;
        const id = String(loc.id || loc.nameZh || loc.name || '');
        const prev = mapById.get(id) || {};
        const nm = translateProsperityTokensZh(loc.nameZh || loc.name || loc.title || prev.name || '边疆聚落');
        mapById.set(id || `${pt.x}_${pt.z}`, {
          ...prev,
          id: id || `${pt.x}_${pt.z}`,
          name: nm,
          shortName: prev.shortName || extractConciseAtlasLabelZh(nm, id, ''),
          worldX: pt.x,
          worldZ: pt.z,
          factionId: loc.faction || loc.factionId || prev.factionId
        });
      }
    }
    return Array.from(mapById.values());
  }

  _rebuildTerrainBitmap(px, pz, macroGraph) {
    this._ensureCanvasBuffers();
    if (!this.terrainCtx || !this.terrainImgData) return;
    paintParchmentTopographicBuffer(
      this.terrainImgData,
      this._heightBuf,
      this._terrainSamples,
      this.radarSpanM,
      px,
      pz,
      macroGraph
    );
    this.terrainCtx.putImageData(this.terrainImgData, 0, 0);
    this._terrainCenter = { x: px, z: pz };
    this._terrainMacroRef = macroGraph || null;
    this._terrainBitmapReady = true;
    if (macroGraph && typeof macroGraph.sampleMacro === 'function') {
      this._hasPaintedWithMacro = true;
    }
  }

  update(state = {}, optsOrInterval = undefined) {
    this._ensureCanvasBuffers();
    if (!this.ctx || !this.el) return false;

    const extraOpts =
      optsOrInterval && typeof optsOrInterval === 'object' ? optsOrInterval : {};
    const effectiveIntervalMs = resolveSafeMinimapIntervalMs(
      optsOrInterval,
      resolveSafeMinimapIntervalMs(state, resolveSafeMinimapIntervalMs({ minFrameIntervalMs: this.minFrameIntervalMs }, 100))
    );
    this.minFrameIntervalMs = effectiveIntervalMs;

    const combinedInput = {
      ...(state && typeof state === 'object' ? state : {}),
      ...extraOpts,
    };

    if (combinedInput && typeof combinedInput === 'object') {
      const {
        force: _ignoreForce,
        nowMs: _ignoreNowMs,
        now: _ignoreNow,
        minFrameIntervalMs: _ignoreInterval,
        ...persistFields
      } = combinedInput;
      if (Object.keys(persistFields).length > 0) {
        this._lastState = { ...(this._lastState || {}), ...persistFields };
      }
    }
    const effState = { ...(this._lastState || {}), ...combinedInput };

    const uiLayer = typeof document !== 'undefined' ? document.getElementById('crpg-ui-layer') : null;
    let hiddenOnTitle = false;
    if (uiLayer && this.el.parentElement && this.el.parentElement !== uiLayer) {
      hiddenOnTitle = uiLayer.classList.contains('mode-title');
      if (hiddenOnTitle) {
        this.el.classList.add('is-hidden');
        this._isVisible = false;
      } else {
        if (this.el.classList.contains('is-hidden')) {
          this._justBecameVisible = true;
        }
        this.el.classList.remove('is-hidden');
        this._isVisible = true;
      }
    }

    const nextDomainKey = normalizeMapDomainKey(effState);
    const nextFloorIdx = Math.trunc(
      Number(effState.floorIndex ?? effState.dungeonFloor ?? effState.floorId ?? 0)
    ) || 0;
    const domainOrFloorChanged =
      this._hasPaintedOnce &&
      (nextDomainKey !== this._lastDomainKey || nextFloorIdx !== this._lastFloorIndex);

    const canvasBlank = this._isCanvasBlank();
    const needsTerrainReady = nextDomainKey === 'overworld' && Boolean(this.terrainCtx) && !this._terrainBitmapReady;
    const needsMacroUpgrade = nextDomainKey === 'overworld' && Boolean(effState.macroGraph) && !this._hasPaintedWithMacro;
    const mustForceImmediate =
      Boolean(combinedInput.force) ||
      domainOrFloorChanged ||
      this._justBecameVisible ||
      !this._hasPaintedOnce ||
      needsTerrainReady ||
      needsMacroUpgrade ||
      canvasBlank;

    if (hiddenOnTitle && !mustForceImmediate) {
      return false;
    }

    const explicitNow = combinedInput.nowMs ?? (typeof combinedInput.now === 'number' ? combinedInput.now : undefined);
    const now = Number.isFinite(Number(explicitNow))
      ? Number(explicitNow)
      : this._nowFn
        ? Number(this._nowFn())
        : (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (!mustForceImmediate && now - this._lastPaintMs < effectiveIntervalMs) {
      return false;
    }
    this._lastPaintMs = now;
    this._justBecameVisible = false;
    this._lastDomainKey = nextDomainKey;
    this._lastFloorIndex = nextFloorIdx;

    const pPos = this._extractXZ(effState.playerPos) || { x: 0, z: 4.5 };
    const px = pPos.x;
    const pz = pPos.z;
    const cameraYaw = Number(effState.cameraYaw ?? 0.54);
    const seedStr = String(effState.seed || '');

    if (this._prevPlayerPos) {
      const mvX = px - this._prevPlayerPos.x;
      const mvZ = pz - this._prevPlayerPos.z;
      if (Math.hypot(mvX, mvZ) > 0.14) {
        this._playerHeading = Math.atan2(mvZ, mvX);
      }
    } else {
      this._playerHeading = Math.atan2(-Math.cos(cameraYaw), -Math.sin(cameraYaw));
    }
    this._prevPlayerPos = { x: px, z: pz };

    // Non-overworld spatial domains (subterranean, interior, maritime, floating_island) route cleanly
    // through MapDomainResolver with zero overworld river/settlement bleed
    if (nextDomainKey !== 'overworld') {
      const domainModel = this._domainResolver.resolve({
        ...effState,
        playerPos: { x: px, y: Number(effState.playerPos?.y ?? 0), z: pz },
      });
      this._lastDomainModel = domainModel;
      const S = this.canvasSize;
      const halfS = S * 0.5;
      const radiusPx = halfS - 1.5;
      const pAng = Number.isFinite(effState.playerYaw) ? effState.playerYaw : this._playerHeading;
      paintResolvedDomainMinimapCanvas(
        this.ctx,
        { S, halfS, radiusPx, px, pz, pAng },
        domainModel,
        effState
      );
      this._hasPaintedOnce = true;
      this._paintCount += 1;

      if (this.regionEl && domainModel.plaqueRegionLabelZh !== this._lastLabelText) {
        this._lastLabelText = domainModel.plaqueRegionLabelZh;
        this.regionEl.textContent = domainModel.plaqueRegionLabelZh;
      }
      if (this.coordsEl && domainModel.plaqueCoordLabelZh !== this._lastCoordText) {
        this._lastCoordText = domainModel.plaqueCoordLabelZh;
        this.coordsEl.textContent = domainModel.plaqueCoordLabelZh;
      }
      return true;
    }

    this._lastDomainModel = this._domainResolver.resolve({
      ...effState,
      domainId: 'overworld',
      playerPos: { x: px, y: Number(effState.playerPos?.y ?? 0), z: pz },
    });

    const movedDist = Math.hypot(px - this._terrainCenter.x, pz - this._terrainCenter.z);
    if (
      this.terrainCtx &&
      (!this._terrainBitmapReady ||
        !Number.isFinite(movedDist) ||
        movedDist >= 2.5 ||
        seedStr !== this._terrainSeed ||
        (effState.macroGraph && effState.macroGraph !== this._terrainMacroRef))
    ) {
      this._terrainSeed = seedStr;
      this._rebuildTerrainBitmap(px, pz, effState.macroGraph);
    }

    const S = this.canvasSize;
    const halfS = S * 0.5;
    const radiusPx = halfS - 1.5;
    const scalePxPerM = S / this.radarSpanM;
    const ctx = this.ctx;

    ctx.clearRect(0, 0, S, S);
    ctx.save();
    ctx.beginPath();
    ctx.arc(halfS, halfS, radiusPx, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#b9ad86';
    ctx.fillRect(0, 0, S, S);

    const shiftX = (px - this._terrainCenter.x) * scalePxPerM;
    const shiftZ = (pz - this._terrainCenter.z) * scalePxPerM;
    ctx.imageSmoothingEnabled = true;
    if (this.terrainCanvas) { ctx.drawImage(this.terrainCanvas, -shiftX, -shiftZ, S, S); }

    drawTerritoryOutskirtsAurasOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, this.radarSpanM, effState);
    drawFourTierRoadCurvesOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, this.radarSpanM, effState);
    drawHostileDomainWarningRingsOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, this.radarSpanM, effState);

    // Architectural footprints for Shattergorge bridges, waterwheel, forge, inn & 3D Guild Hall
    drawShattergorgeArchitecturalOutlines(ctx, px, pz, halfS, radiusPx, scalePxPerM);

    // Distant Horizons Quad-Ring Stepped Voxel LOD Horizon Rings & Azimuth Calibration Ticks
    drawDistantHorizonsRangeRingsOnRadar(ctx, halfS, radiusPx, scalePxPerM, effState);

    // Camera Viewing Frustum Cone
    const lookAngle = Math.atan2(-Math.cos(cameraYaw), -Math.sin(cameraYaw));
    const halfFov = 0.56;
    const coneR = radiusPx * 0.78;
    const coneG = ctx.createRadialGradient(halfS, halfS, 3, halfS, halfS, coneR);
    coneG.addColorStop(0, 'rgba(255, 242, 194, 0.42)');
    coneG.addColorStop(0.65, 'rgba(236, 196, 112, 0.16)');
    coneG.addColorStop(1, 'rgba(215, 175, 95, 0)');
    ctx.fillStyle = coneG;
    ctx.beginPath();
    ctx.moveTo(halfS, halfS);
    ctx.arc(halfS, halfS, coneR, lookAngle - halfFov, lookAngle + halfFov);
    ctx.closePath();
    ctx.fill();

    // World POI, 60-Building Urban Micro-Crests (3D Guild Hall, Forge, Trade Warehouse), Boss Arenas & Fauna
    drawV10WorldPoiMarkersOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, this.radarSpanM, effState);

    // Road Caravans / Moving Patrols
    const rawPatrols =
      Array.isArray(effState.patrols) && effState.patrols.length > 0
        ? effState.patrols
        : CANONICAL_FOURTEEN_CARAVANS;
    for (const cv of rawPatrols) {
      const pt = this._extractXZ(cv);
      if (!pt) continue;
      const sx = halfS + (pt.x - px) * scalePxPerM;
      const sz = halfS + (pt.z - pz) * scalePxPerM;
      if (Math.hypot(sx - halfS, sz - halfS) > radiusPx - 5) continue;
      ctx.fillStyle = '#f5cb69';
      ctx.strokeStyle = '#1f1408';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(sx, sz, 3.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // World Entities
    const entities = Array.isArray(effState.entities) ? effState.entities : [];
    for (const ent of entities) {
      if (!ent || ent.removed) continue;
      if (ent.unit && Number(ent.unit.hp ?? 1) <= 0) continue;
      const pt = this._extractXZ(ent);
      if (!pt) continue;
      const dxM = pt.x - px;
      const dzM = pt.z - pz;
      const distM = Math.hypot(dxM, dzM);
      if (distM > this.radarSpanM * 0.49) continue;

      const sx = halfS + dxM * scalePxPerM;
      const sz = halfS + dzM * scalePxPerM;
      const kind = String(ent.kind || ent.interactionType || '').toLowerCase();
      const isEnemy = Boolean(
        kind === 'enemy' ||
        ent.isEnemy ||
        ent.hostile ||
        ent.unit?.team === 'enemy' ||
        ent.unit?.isEnemy
      );
      const isParty = kind === 'party' || ent.unit?.team === 'player';

      if (isParty && distM < 0.75) continue;

      if (kind === 'guild_hall' || ent.is3DGuildHallBuilding || ent.isDynamicSettlementGuildHall) {
        drawMinimapGuildHallMicroCrest(ctx, sx, sz, true);
      } else if (kind.includes('guild')) {
        ctx.fillStyle = '#334d66';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.arc(sx, sz, 3.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (kind.includes('fish')) {
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(sx, sz, 4.0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (kind.includes('cook') || kind.includes('cauldron')) {
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.arc(sx, sz, 2.9, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'wildlife' || kind === 'fauna' || kind === 'passive_animal') {
        ctx.fillStyle = '#65a30d';
        ctx.beginPath();
        ctx.arc(sx, sz, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (isEnemy) {
        ctx.fillStyle = '#a83c32';
        ctx.strokeStyle = '#fff1f2';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(sx, sz - 4.0);
        ctx.lineTo(sx + 3.6, sz);
        ctx.lineTo(sx, sz + 4.0);
        ctx.lineTo(sx - 3.6, sz);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (isParty || kind === 'companion_npc') {
        ctx.fillStyle = '#16a34a';
        ctx.strokeStyle = '#fefce8';
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.moveTo(sx, sz - 3.8);
        ctx.lineTo(sx + 3.4, sz);
        ctx.lineTo(sx, sz + 3.8);
        ctx.lineTo(sx - 3.4, sz);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (
        kind === 'loot_chest' ||
        kind === 'quest_prop' ||
        kind === 'narrative_marker' ||
        kind === 'lore_book' ||
        kind === 'dungeon_mech'
      ) {
        ctx.fillStyle = '#ffbf47';
        ctx.strokeStyle = '#291a06';
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(sx, sz - 3.8);
        ctx.lineTo(sx + 1.3, sz - 1.3);
        ctx.lineTo(sx + 3.8, sz);
        ctx.lineTo(sx + 1.3, sz + 1.3);
        ctx.lineTo(sx, sz + 3.8);
        ctx.lineTo(sx - 1.3, sz + 1.3);
        ctx.lineTo(sx - 3.8, sz);
        ctx.lineTo(sx - 1.3, sz - 1.3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (kind === 'npc') {
        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.arc(sx, sz, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Settlements + Rim Needles
    const settlements = this._resolveEighteenSettlements(effState.locations, effState.macroGraph);
    let nearestLoc = settlements[0] || { name: '碎石水车峡谷', worldX: 0, worldZ: 0 };
    let nearestDist = Infinity;
    const distantNeedles = [];

    for (const loc of settlements) {
      const dx = loc.worldX - px;
      const dz = loc.worldZ - pz;
      const d = Math.hypot(dx, dz);
      if (d < nearestDist) {
        nearestDist = d;
        nearestLoc = loc;
      }

      if (d <= this.radarSpanM * 0.43) {
        const sx = halfS + dx * scalePxPerM;
        const sz = halfS + dz * scalePxPerM;
        ctx.fillStyle = '#8c1d1b';
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 1.45;
        ctx.beginPath();
        ctx.arc(sx, sz, 4.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        const titleTag = loc.shortName || loc.name.slice(0, 4);
        ctx.font = 'bold 9.2px "Songti SC", "Noto Serif SC", serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(20, 14, 8, 0.92)';
        ctx.lineWidth = 2.4;
        ctx.strokeText(titleTag, sx, sz - 7);
        ctx.fillStyle = '#fff7db';
        ctx.fillText(titleTag, sx, sz - 7);
      } else {
        distantNeedles.push({ loc, d, ang: Math.atan2(dz, dx) });
      }
    }

    distantNeedles.sort((a, b) => a.d - b.d);
    const labeledAngles = [];
    for (let i = 0; i < distantNeedles.length; i++) {
      const item = distantNeedles[i];
      const ang = item.ang;
      const isPrimary = i < 6;
      const rimR = radiusPx - 2.5;
      const tipX = halfS + Math.cos(ang) * rimR;
      const tipY = halfS + Math.sin(ang) * rimR;
      const baseR = rimR - (isPrimary ? 8.0 : 5.4);
      const spread = isPrimary ? 0.085 : 0.055;

      ctx.fillStyle = isPrimary ? '#f6d586' : 'rgba(120, 84, 34, 0.72)';
      ctx.strokeStyle = '#1b1208';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.lineTo(halfS + Math.cos(ang - spread) * baseR, halfS + Math.sin(ang - spread) * baseR);
      ctx.lineTo(halfS + Math.cos(ang + spread) * baseR, halfS + Math.sin(ang + spread) * baseR);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (labeledAngles.length < 3) {
        const tooClose = labeledAngles.some((prevA) => {
          let diff = Math.abs(ang - prevA);
          if (diff > Math.PI) diff = Math.PI * 2 - diff;
          return diff < 0.85;
        });
        if (!tooClose) {
          labeledAngles.push(ang);
          const lx = halfS + Math.cos(ang) * (rimR - 19);
          const ly = halfS + Math.sin(ang) * (rimR - 15);
          const tag = item.loc.shortName || item.loc.name.slice(0, 4);
          ctx.font = 'bold 9px "Songti SC", "Noto Serif SC", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.strokeStyle = 'rgba(18, 12, 6, 0.92)';
          ctx.lineWidth = 2.6;
          ctx.strokeText(tag, clampNum(lx, 24, S - 24), clampNum(ly, 18, S - 18));
          ctx.fillStyle = '#fff0bd';
          ctx.fillText(tag, clampNum(lx, 24, S - 24), clampNum(ly, 18, S - 18));
        }
      }
    }

    const pAng = Number.isFinite(effState.playerYaw) ? effState.playerYaw : this._playerHeading;
    drawPackDonkeyCompanionOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, pAng, effState);
    ctx.save();
    ctx.translate(halfS, halfS);
    ctx.rotate(pAng);
    ctx.fillStyle = '#fff7d6';
    ctx.strokeStyle = '#1c1206';
    ctx.lineWidth = 1.55;
    ctx.beginPath();
    ctx.moveTo(7.6, 0);
    ctx.lineTo(-5.2, 5.0);
    ctx.lineTo(-2.6, 0);
    ctx.lineTo(-5.2, -5.0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const lensVig = ctx.createRadialGradient(halfS, halfS, radiusPx * 0.76, halfS, halfS, radiusPx);
    lensVig.addColorStop(0, 'rgba(32, 22, 10, 0)');
    lensVig.addColorStop(1, 'rgba(22, 15, 8, 0.42)');
    ctx.fillStyle = lensVig;
    ctx.fillRect(0, 0, S, S);
    ctx.restore();

    this._hasPaintedOnce = true;
    this._paintCount += 1;

    const cleanNearName = translateProsperityTokensZh(nearestLoc.name || '碎石水车峡谷')
      .replace(/（[^）]*）?/g, '')
      .replace(/\([^)]*\)?/g, '')
      .trim();
    const regionLabel =
      nearestDist <= 95
        ? cleanNearName
        : `${nearestLoc.shortName || cleanNearName.slice(0, 4)}郊野`;
    const coordLabel = `${Math.round(px)}, ${Math.round(pz)} [M]`;

    if (this.regionEl && regionLabel !== this._lastLabelText) {
      this._lastLabelText = regionLabel;
      this.regionEl.textContent = regionLabel;
    }
    if (this.coordsEl && coordLabel !== this._lastCoordText) {
      this._lastCoordText = coordLabel;
      this.coordsEl.textContent = coordLabel;
    }
    return true;
  }
}

export function renderLiveMinimapCanvas(canvasOrCtx, state = {}) {
  if (!canvasOrCtx) return;
  const isCanvas = typeof canvasOrCtx.getContext === 'function';
  const canvas = isCanvas ? canvasOrCtx : canvasOrCtx.canvas;
  if (canvas && (!canvas.width || canvas.width < 64)) {
    canvas.width = 176;
    canvas.height = 176;
  }
  const ctx = isCanvas ? canvasOrCtx.getContext('2d') : canvasOrCtx;
  if (!ctx || !ctx.canvas) return;
  const S = Number(ctx.canvas.width) || 176;
  const halfS = S * 0.5;
  const radiusPx = halfS - 1.5;
  const radarSpanM = Number(state.radarSpanM) || 220;
  const scalePxPerM = S / radarSpanM;
  const pSrc = state.playerPos || { x: 0, z: 4.5 };
  const px = Number(pSrc.x ?? 0);
  const pz = Number(pSrc.z ?? 4.5);
  const cameraYaw = Number(state.cameraYaw ?? 0.54);

  const resolvedDomainKey = normalizeMapDomainKey(state);
  if (resolvedDomainKey !== 'overworld') {
    const domainModel = MapDomainResolver.resolve(state);
    const pAng = Number.isFinite(state.playerYaw)
      ? state.playerYaw
      : Math.atan2(-Math.cos(cameraYaw), -Math.sin(cameraYaw));
    return paintResolvedDomainMinimapCanvas(
      ctx,
      { S, halfS, radiusPx, px, pz, pAng },
      domainModel,
      state
    );
  }

  if (ctx.canvas) {
    ctx.canvas.__lastDomainRenderSummary = {
      domainKey: 'overworld',
      spatialDomainId: 0,
      floorIndex: 0
    };
  }

  ctx.clearRect(0, 0, S, S);
  ctx.save();
  ctx.beginPath();
  ctx.arc(halfS, halfS, radiusPx, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = '#b9ad86';
  ctx.fillRect(0, 0, S, S);

  if (typeof document !== 'undefined') {
    const off = document.createElement('canvas');
    const N = 88;
    off.width = N;
    off.height = N;
    const offCtx = off.getContext('2d');
    if (offCtx) {
      const img = offCtx.createImageData(N, N);
      const hBuf = new Float32Array(N * N);
      paintParchmentTopographicBuffer(img, hBuf, N, radarSpanM, px, pz, state.macroGraph || null);
      offCtx.putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(off, 0, 0, S, S);
    }
  }

  drawTerritoryOutskirtsAurasOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state);
  drawFourTierRoadCurvesOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state);
  drawHostileDomainWarningRingsOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state);
  drawShattergorgeArchitecturalOutlines(ctx, px, pz, halfS, radiusPx, scalePxPerM);
  drawDistantHorizonsRangeRingsOnRadar(ctx, halfS, radiusPx, scalePxPerM, state);
  drawV10WorldPoiMarkersOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, radarSpanM, state);

  const pAng = Number.isFinite(state.playerYaw)
    ? state.playerYaw
    : Math.atan2(-Math.cos(cameraYaw), -Math.sin(cameraYaw));
  drawPackDonkeyCompanionOnRadar(ctx, px, pz, halfS, radiusPx, scalePxPerM, pAng, state);
  ctx.save();
  ctx.translate(halfS, halfS);
  ctx.rotate(pAng);
  ctx.fillStyle = '#fff7d6';
  ctx.strokeStyle = '#1c1206';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(7.4, 0);
  ctx.lineTo(-5.0, 4.8);
  ctx.lineTo(-2.5, 0);
  ctx.lineTo(-5.0, -4.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function createLiveWorldMinimapWidget(options = {}) {
  return new LiveWorldMinimapWidget(options);
}

/* ============================================================================
 * PART F: CHARACTER CREATOR SIX-ABILITY & COMBAT VITALS CALCULATOR
 * ============================================================================ */

const CLASS_BASE_STAT_ARRAYS = {
  fighter: { STR: 15, DEX: 13, CON: 14, INT: 10, WIS: 12, CHA: 8, hitDie: 10, baseAc: 17, castKey: 'STR' },
  wizard: { STR: 8, DEX: 14, CON: 14, INT: 15, WIS: 12, CHA: 10, hitDie: 6, baseAc: 12, castKey: 'INT' },
  ranger: { STR: 12, DEX: 15, CON: 14, INT: 10, WIS: 14, CHA: 8, hitDie: 10, baseAc: 14, castKey: 'WIS' },
  cleric: { STR: 14, DEX: 10, CON: 14, INT: 10, WIS: 15, CHA: 12, hitDie: 8, baseAc: 16, castKey: 'WIS' },
  rogue: { STR: 10, DEX: 15, CON: 13, INT: 13, WIS: 12, CHA: 12, hitDie: 8, baseAc: 13, castKey: 'DEX' },
  warlock: { STR: 8, DEX: 14, CON: 14, INT: 12, WIS: 10, CHA: 15, hitDie: 8, baseAc: 12, castKey: 'CHA' },
  paladin: { STR: 15, DEX: 10, CON: 14, INT: 8, WIS: 12, CHA: 14, hitDie: 10, baseAc: 18, castKey: 'CHA' },
  barbarian: { STR: 15, DEX: 13, CON: 15, INT: 8, WIS: 12, CHA: 10, hitDie: 12, baseAc: 13, castKey: 'STR' },
  bard: { STR: 8, DEX: 14, CON: 13, INT: 12, WIS: 10, CHA: 15, hitDie: 8, baseAc: 12, castKey: 'CHA' },
  druid: { STR: 10, DEX: 13, CON: 14, INT: 12, WIS: 15, CHA: 10, hitDie: 8, baseAc: 14, castKey: 'WIS' },
  monk: { STR: 10, DEX: 15, CON: 14, INT: 10, WIS: 15, CHA: 8, hitDie: 8, baseAc: 10, castKey: 'WIS' },
  sorcerer: { STR: 8, DEX: 14, CON: 14, INT: 10, WIS: 12, CHA: 15, hitDie: 6, baseAc: 13, castKey: 'CHA' }
};

const FALLBACK_RACE_BONUSES = {
  human: { STR: 1, DEX: 1, CON: 1, INT: 1, WIS: 1, CHA: 1, speed: 9.0 },
  elf: { DEX: 2, INT: 1, speed: 9.0 },
  high_elf: { DEX: 2, INT: 1, speed: 9.0 },
  shield_dwarf: { CON: 2, STR: 2, speed: 7.5 },
  dwarf: { CON: 2, STR: 1, speed: 7.5 },
  tiefling: { CHA: 2, INT: 1, speed: 9.0 },
  half_elf: { CHA: 2, DEX: 1, WIS: 1, speed: 9.0 },
  halfling: { DEX: 2, CHA: 1, speed: 7.5 },
  dragonborn: { STR: 2, CHA: 1, speed: 9.0 },
  gnome: { INT: 2, CON: 1, speed: 7.5 },
  half_orc: { STR: 2, CON: 1, speed: 9.0 },
  drow: { DEX: 2, CHA: 1, speed: 9.0 },
  githyanki: { STR: 2, INT: 1, speed: 9.0 },
  aasimar: { CHA: 2, WIS: 1, speed: 9.0 }
};

export function computeCreatorPreviewSheet(originObj, subraceObj, classObj, subclassObj) {
  const cid = String(classObj?.id || 'fighter').toLowerCase();
  const oid = String(originObj?.id || 'human').toLowerCase();
  const preset = CLASS_BASE_STAT_ARRAYS[cid] || CLASS_BASE_STAT_ARRAYS.fighter;

  const explicitSubBonuses =
    subraceObj?.abilityBonuses && Object.keys(subraceObj.abilityBonuses).length > 0
      ? subraceObj.abilityBonuses
      : null;
  const explicitRaceBonuses =
    originObj?.abilityBonuses && Object.keys(originObj.abilityBonuses).length > 0
      ? originObj.abilityBonuses
      : null;
  const bonusSource = explicitSubBonuses || explicitRaceBonuses || FALLBACK_RACE_BONUSES[oid] || { STR: 1, CON: 1 };

  const keys = ['STR', 'DEX', 'CON', 'INT', 'WIS', 'CHA'];
  const labels = {
    STR: '力量 STR',
    DEX: '敏捷 DEX',
    CON: '体质 CON',
    INT: '智力 INT',
    WIS: '感知 WIS',
    CHA: '魅力 CHA'
  };

  const abilities = keys.map((k) => {
    const base = Number(preset[k] ?? 10);
    const bonus = Number(bonusSource[k] ?? 0);
    const score = Math.min(20, base + bonus);
    const mod = Math.floor((score - 10) / 2);
    return {
      key: k,
      label: labels[k],
      score,
      bonus,
      mod,
      modStr: mod >= 0 ? `+${mod}` : `${mod}`
    };
  });

  const modOf = (k) => abilities.find((a) => a.key === k)?.mod ?? 0;
  const hitDie = Number(classObj?.hitDie || preset.hitDie || 8);
  const level = 3;
  const perLv = Math.floor(hitDie / 2) + 1;
  const dwarfBonus = oid.includes('dwarf') && String(subraceObj?.id || '').includes('gold') ? level : 0;
  const draconicBonus = String(subclassObj?.id || '').includes('draconic') ? level : 0;
  const maxHp = Math.max(12, hitDie + (level - 1) * perLv + modOf('CON') * level + dwarfBonus + draconicBonus);

  let ac = preset.baseAc;
  if (cid === 'monk') ac = 10 + modOf('DEX') + modOf('WIS');
  else if (cid === 'barbarian') ac = 10 + modOf('DEX') + modOf('CON') + 1;
  else if (['wizard', 'sorcerer', 'warlock', 'bard', 'rogue'].includes(cid)) ac = preset.baseAc + modOf('DEX');
  else if (['ranger', 'druid', 'cleric'].includes(cid)) ac = preset.baseAc + Math.min(2, modOf('DEX'));

  let moveSpeed = Number(originObj?.moveSpeed || FALLBACK_RACE_BONUSES[oid]?.speed || 9.0);
  if (String(subraceObj?.id || '').includes('wood')) moveSpeed = Math.max(moveSpeed, 10.5);

  const primaryKey = classObj?.spellcastingAbility || classObj?.primaryAbility || preset.castKey || 'STR';
  const prof = 2;
  const saveDc = 8 + prof + modOf(primaryKey);
  const atkBonus = prof + modOf(primaryKey);

  return {
    level,
    hitDie,
    maxHp,
    ac,
    moveSpeed: `${moveSpeed.toFixed(1)}m`,
    saveDc,
    atkBonusStr: atkBonus >= 0 ? `+${atkBonus}` : `${atkBonus}`,
    primaryKey,
    abilities
  };
}
