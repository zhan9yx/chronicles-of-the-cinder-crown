/**
 * src/narrative/BooksRumorsAndBounties.js
 * 《烬冠之门》古籍残卷、悬赏契约与酒馆风闻低密度文学数据模块
 * 纯 ES Module，零 Unicode Emoji，零带空格中圆点。
 */

import { GLOBAL_CONTENT_REGISTRY } from '../registry/PolymorphicBaseClasses.js';
import { resolveTerm } from '../i18n/index.js';

const LEX_LONGBAY_COAST = resolveTerm('region.longbay_coast');
const LEX_FOUR_REALMS = resolveTerm('region.four_realms');
const LEX_UNDERLANDS = resolveTerm('region.underlands');
const LEX_DAWNCREST = resolveTerm('city.dawncrest');
const LEX_WHITEBIRCH = resolveTerm('city.whitebirch');
const LEX_CLIFFERRY = resolveTerm('city.clifferry');
const LEX_CLIFFERRY_FOLK = resolveTerm('race.clifferry_folk');
const LEX_DEEPWELL = resolveTerm('landmark.deepwell');
const LEX_GLASSBACK = resolveTerm('creature.glassback');
const LEX_MOSSBACK_BEAR = resolveTerm('creature.mossback_bear');
const LEX_FRAN = resolveTerm('npc.fran_maret');
const LEX_RUDA = resolveTerm('npc.ruda_pell');
const LEX_OREN = resolveTerm('npc.oren_hale');
const LEX_UNDERLAND_COOKING = resolveTerm('system.underland_cooking');
const LEX_VEINSILVER = resolveTerm('material.veinsilver');


export const BOOK_CATEGORIES = Object.freeze({
  CHRONICLE: 'chronicle',
  FORBIDDEN_LETTER: 'forbidden_letter',
  BESTIARY: 'bestiary',
  GRIMOIRE: 'grimoire',
  CIPHER_LEDGER: 'cipher_ledger',
  ARTISAN_MANUAL: 'artisan_manual'
});

export const LORE_BOOKS_AND_LETTERS = Object.freeze([
  // I. 编年古卷与圣所旧史 (1 - 8)
  {
    id: 'book_01_cinder_crown_first_concord',
    title: '《烬冠初代封魔考（上卷）》',
    author: '沉钟初代守夜司铎 埃德温',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '沉钟修道院残殿铜谱架',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -146.5, y: 5.8, z: 122.0 },
    pages: [
      '灾厄纪末冬，末代旧王妄借星界死灵延祚，铸七道生冷铁链悬金冠于北境火口。紫灰自裂冠渗出之夜，合谷井水尽化苦银，饮者髓结寒霜。白银骑士与守夜僧血战七昼夜，方将裂冠并残魂镇入黑曜底窟。',
      '司钟者切记：镇魂钟唯叩六响——敬晨曦、抚亡骨、凝冷铁、平暗河、锁星轨、闭渊门。第七响乃旧王夺舍逆律，钟鸣七声，镇链必断。地宫若闭，依“六、三、五、一”叩击钟栓可启暗龛。'
    ],
    unlocksWorldFlag: 'lore_first_concord_bell_cipher',
    grantsSpellId: null,
    revealsPuzzleHint: '地宫铜栓秘序：依“六、三、五、一”叩栓启龛，切忌触碰第七逆音栓。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 2,
      standingGain: 8,
      note: '熟稔初代“六响镇魂”铁律，可直斥院内保守修士的推诿之词。'
    },
    xpReward: 35
  },
  {
    id: 'book_02_duskwatch_mine_collapse',
    title: '《暮望矿井封坑实录》',
    author: '前灰铁行会驻矿书记官 托比亚斯',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '橡木桶旅店二楼靠窗松木桌',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 20.2, y: 9.8, z: -1.4 },
    pages: [
      '三年前深秋，暮望深井掘穿泛紫冷光的伴生水银脉。不数日，矿工指尖麻木、夜半梦游，呓语地底有泣血王冠呼唤破壁。行会欲封井停采，王都军需署却连夜遣灰蜡特使，强令昼夜倍掘。',
      '十月十七夜，灰旗卫队围井。百余染病矿工攀梯求救，督军竟斩断麻索、引爆东口火药活埋众人。唯一名青年剑士怒斩令旗，护七名学徒突围；驰援东口的奥德里克爵士全营，则惨遭友军滚石伏杀。'
    ],
    unlocksWorldFlag: 'lore_duskwatch_massacre_truth',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 2,
      standingGain: 6,
      note: '知悉暮望封井惨案始末，可获北峡老兵与断誓剑客的深切共鸣。'
    },
    xpReward: 35
  },
  {
    id: 'book_03_copperanvil_coldiron_treatise',
    title: '《北境深脉生冷铁冶金志》',
    author: '铜砧宗师铁匠 巴林·深炉',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '铜砧山城中央锻炉石案',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -216.0, y: 9.4, z: -191.5 },
    pages: [
      '生冷铁克异界邪灵，然一旦过火重熔，天然锁魔晶格即散。正统矮人锻法须以寒泉急冷百折，顺原矿纹理雕琢防护回路，方成镇压裂隙的万年锚链。',
      '器表若嵌倒钩银丝，则是阴毒“逆铭破界锻法”，专借魔网震荡由内撑裂封印。然银丝熔点远低于冷铁，施《灼热金属》催动赤热，逆铭银丝便自行融脱失效。'
    ],
    unlocksWorldFlag: 'lore_coldiron_heat_counter_known',
    grantsSpellId: 'heat_metal',
    revealsPuzzleHint: '逆铭冷铁解法：施高温或《灼热金属》融脱嵌槽银丝，可免毁铁锁基座。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 2,
      standingGain: 8,
      note: '精通深炉氏族生冷铁正统锻理，矮人长老引为知音。'
    },
    xpReward: 35
  },
  {
    id: 'book_04_starfall_solstice_ephemeris',
    title: '《冬至双星食相与魔网潮汐》',
    author: '星陨首任观星大法师 塞勒涅·银羽',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '星陨观星高塔三层黄铜星历台',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 267.5, y: 15.5, z: -208.0 },
    pages: [
      '长湾海岸北纬三十七度山脊，每逢甲子冬至子夜必现“暗日吞星”双星交食。交食一刻钟内星界帷幕薄如蝉翼，塑能烈度剧烈涨落，先贤遂筑高塔以监天变。',
      '塔顶浑天仪设三环防伪：外赤道环对“北纬三十七度”，中黄道环锁“摩羯零度冬至点”，内子午游标扣“子正三刻”。三环齐平，星棱镜即投真视准星，照破北崖幻障。'
    ],
    unlocksWorldFlag: 'lore_starfall_armillary_cipher',
    grantsSpellId: null,
    revealsPuzzleHint: '浑天仪校准刻度：外环“北纬三十七度”，中环“冬至零度”，内环“子正三刻”。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 2,
      standingGain: 8,
      note: '通晓浑天仪原始防伪刻度，观星议会愿敞开禁库星图。'
    },
    xpReward: 35
  },
  {
    id: 'book_05_emerald_elder_oak_annals',
    title: '《翠环母树千年年轮纪》',
    author: '翠环初代荒野守林人 艾拉瑞尔',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '翠环林间圣所古树石龛',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: 237.5, y: 6.8, z: 33.0 },
    pages: [
      '秋橡母树深根百丈，贯通河谷沸泉与暗河菌网。每逢深渊秽气上涌，母树便汲重金属毒质锁入外层枯皮，宁自身凋敝，亦不教毒水污及下游麦田。',
      '若见母树淌下银灰毒泪，切忌挥斧断根。当引清冷月华直照树心创口，辅高钙沸泉封堵毒源。卷末铭古环《月华之光》真言，鬼婆、影刺与水银幻体沐辉即现本相。'
    ],
    unlocksWorldFlag: 'lore_emerald_moonbeam_rite',
    grantsSpellId: 'moonbeam',
    revealsPuzzleHint: '古树净毒法：引月华银辉配高钙沸泉中和毒泪，切忌斩断主根。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'emerald_circle_druids',
      negotiationBonus: 2,
      standingGain: 8,
      note: '领悟初代守林人护根真意，可平息结社荆棘派争端。'
    },
    xpReward: 35
  },
  {
    id: 'book_06_greyhaven_tide_and_bells',
    title: '《灰港沉船志与旧铸钟谱》',
    author: '灰港领航司老司库 邓肯',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '灰港河湾渡镇领航司橡木柜',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -242.0, y: 4.0, z: 47.5 },
    pages: [
      '灰港水闸与沉钟修道院排洪暗渠同出一脉。四十年前冬夜，一艘吃水奇深的修道院驳船熄灯闯入乱礁湾沉没，院长却严封礁盘禁绝打捞，只称沉了几口废铜。',
      '老铸钟匠临终吐露：船底沉着藏碑地宫唯一的磷青铜止水蜗轮。启闸须循防卡旋法——先左旋三周卸泥压，再右旋一周咬副齿，末左旋两周半即可排空积水。'
    ],
    unlocksWorldFlag: 'lore_greyhaven_sluice_sequence',
    grantsSpellId: null,
    revealsPuzzleHint: '古泄水闸旋法：左旋三周卸压，右旋一周咬齿，再左旋两周半排空暗渠。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 1,
      standingGain: 6,
      note: '熟知灰港航道与古水闸掌故，河湾船东与账房另眼相看。'
    },
    xpReward: 35
  },
  {
    id: 'book_07_crowncrag_plague_and_tithe',
    title: '《鸦冠城灰疫年施药录》',
    author: '晨曦礼拜堂主祭 赛拉菲娜',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '鸦冠城晨曦哥特礼拜堂诵经台',
    settlementId: 'anchor_high_town',
    worldPos: { x: 184.0, y: 8.4, z: -110.0 },
    pages: [
      '所谓“北境灰疫”绝非天灾。老身查验十七名北峡垂死劳工，其牙龈尽浮铅蓝黑线、指尖震颤，分明是吸入沸腾朱砂蒸汽所致的重度汞毒！王都秘医却禁绝声张，强拉病患出城焚化。',
      '银汞入血之症，寻常草药仅缓痉挛；唯以《次级复原术》导净血圣光，方可拔除噬髓毒质。兹录祷文于祭坛夹页，愿仁心者莫向强权低头。'
    ],
    unlocksWorldFlag: 'lore_ash_plague_is_mercury_poisoning',
    grantsSpellId: 'lesser_restoration',
    revealsPuzzleHint: null,
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 2,
      standingGain: 6,
      note: '握有礼拜堂医案铁证，坐实“灰疫实为水银中毒”。'
    },
    xpReward: 35
  },
  {
    id: 'book_08_silverwatch_oath_codex',
    title: '《白银守望戍边军律原本》',
    author: '白银守望开塞元帅 凯尔文爵士',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '白银守望军塞主堡指挥台',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 152.0, y: 8.9, z: 132.5 },
    pages: [
      '白银守望戍守北疆，唯忠苍生与宪章，绝不作私党屠民之刀。凡调兵急令，火漆必掺南洋没药与蜂蜡，遇火散清苦松兰香，印底暗刻双剑微纹。',
      '火漆炙烤若冒黑烟、散松脂酸臭，或无双剑微纹者，不论来使品级，守将皆可依《戍边军律》第七条当场锁拿！正直审判骑士见此伪印，亦当倒戈讨逆。'
    ],
    unlocksWorldFlag: 'lore_silverwatch_wax_authentication',
    grantsSpellId: null,
    revealsPuzzleHint: '兵部火漆辨伪：真印掺没药清香带双剑暗纹，冒黑烟散松脂酸臭者皆伪。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'silver_dawn_inquisition',
      negotiationBonus: 3,
      standingGain: 10,
      note: '引《戍边军律》第七条火漆辨伪铁律，可令守序审判骑士当场决裂。'
    },
    xpReward: 35
  },

  // II. 违禁密信、算筹暗码与绝笔 (9 - 18)
  {
    id: 'book_09_physician_marlos_unsent_plea',
    title: '《王室副医官绝笔草稿》',
    author: '王都秘医司副官 莱昂纳德',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '废弃审判庭黑狱刑讯室铁桌',
    settlementId: 'dungeon_inquisitor_gaol',
    worldPos: { x: 258.0, y: 8.8, z: 198.5 },
    pages: [
      '吾友亲启：见字之时，我恐已遭马洛斯的银羽暗卫沉河。摄政王半年前便已髓枯气绝！今坐珠帘后批奏者，唯每七日自额孔灌注星界银汞的活人替身耳！',
      '马洛斯于裂冠深渊筛十二名形似朝圣者，焊死黄铜覆面。切记：受控替身与狂信司祭最惧额心导孔遭雷电或钝击重创，面具一松，寄宿灵体立遭反噬。'
    ],
    unlocksWorldFlag: 'lore_regent_vessel_weakness_known',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'inquisitor_justiciar',
      attackBonus: 2,
      damageBonus: 1,
      label: '识破覆面审判官额心导孔盲区：命中 +2，伤害 +1'
    },
    factionLeverage: {
      factionId: 'silver_dawn_inquisition',
      negotiationBonus: 2,
      standingGain: 8,
      note: '揭破摄政王被银汞替身取代的秘辛，动摇审判庭效忠根基。'
    },
    xpReward: 35
  },
  {
    id: 'book_10_abbot_anselm_cinnabar_receipt',
    title: '《秘仪院长致深炉密札》',
    author: '堕落钟主 安瑟伦',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '灰矮人地下熔炉哨站监工铁柜',
    settlementId: 'dungeon_duergar_foundry',
    worldPos: { x: -162.5, y: 7.9, z: -252.0 },
    pages: [
      '致灰腮总铸匠：三百斤高纯银汞已抵裂冠水门。唯排往西泉的朱砂洗炉尾水须改子夜泄放，莫教翠环德鲁伊顺藤摸到地下炉口。',
      '另附无铭官银四十锭封口。待冬至第七声钟响震开底脉，你我共分北境秘银——至于铜砧山城那群死守祖训的盾矮人，自有深渊灰潮代为荡平。'
    ],
    unlocksWorldFlag: 'lore_duergar_abbot_collusion_letter',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 3,
      standingGain: 12,
      note: '出示堕落院长勾结灰矮人覆灭山城的密札，盾矮人全族震怒参战。'
    },
    xpReward: 35
  },
  {
    id: 'book_11_valentine_blood_mint_cipher',
    title: '《军需特使黑水算筹密本》',
    author: '铁面督军 瓦伦丁·灰印',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    propSurface: '铁荆棘税关吊桥堡关长密匣',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 77.5, y: 10.2, z: -133.0 },
    pages: [
      '税关密律：凡挂灰蜡裂冠牌之铅衬车免检放行，勿入省册。每入千斤冷铁并十桶朱砂，黑炉脱模无铭军银八百两；二成雇地精豺狼人假造边衅，三成敬枢密院。',
      '税关铁栅与圣堂军械匣统改四象转轮锁，当月暗码依炼银工序排定：首轮“铅”，次轮“汞”，三轮“铁”，末轮“灰”。错拧即发毒针。'
    ],
    unlocksWorldFlag: 'lore_tollgate_four_element_cipher',
    grantsSpellId: null,
    revealsPuzzleHint: '军械匣四轮暗码：依炼银工序旋至“铅、汞、铁、灰”。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 3,
      standingGain: 12,
      note: '铁证坐实督军雇匪劫商、私铸黑银，灰铁行会愿倾力助战。'
    },
    xpReward: 35
  },
  {
    id: 'book_12_blackwake_blind_towman_log',
    title: '《黑帆暗河纤夫摸石口诀》',
    author: '黑帆老舵手 独耳芬恩',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '黑帆走私者水洞海图木桶案',
    settlementId: 'dungeon_blackwake_cove',
    worldPos: { x: -292.0, y: 3.4, z: 167.5 },
    pages: [
      '入黑水暗河守三条命规：一禁松明火把，免惊洞顶相位蛛与镜壳兽；二禁低头窥水底白尸；三摸至岩壁第三十七枚铁环即收篙贴左岸，右岸旋涡直坠无底裂渊。',
      '抵北段冷铁拦河闸切勿喧哗。铁钩叩船帮“两短、一长、两短”，待哨楼紫灯两闪后熄火滑锚，水门自升三尺，放平底船直入圣堂腹地。'
    ],
    unlocksWorldFlag: 'lore_blackwake_watergate_knock_code',
    grantsSpellId: null,
    revealsPuzzleHint: '黑水河闸暗码：铁器叩击“两短、一长、两短”并熄灯，可免战启闸。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'blackwake_syndicate',
      negotiationBonus: 3,
      standingGain: 10,
      note: '熟背暗河摸石口诀与叩闸暗码，黑帆兄弟会视你为圈内宿老。'
    },
    xpReward: 35
  },
  {
    id: 'book_13_inquisitor_gaol_cell_manifest',
    title: '《黑狱第七水笼验身簿》',
    author: '审判庭典狱官 莫德雷德',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '废弃审判庭黑狱档案室铁谱架',
    settlementId: 'dungeon_inquisitor_gaol',
    worldPos: { x: 252.0, y: 8.8, z: 192.0 },
    pages: [
      '冬月十二录：七号水笼托马斯，原银鹫戟兵孪生弟，骨相与三号模具尽合。已拓面骨，冬至前三日押赴裂冠内堂灌汞净身。余四名排异废品，今夜放水淹毙。',
      '防囚徒呼救或术者破笼，刑室四壁皆铭二环《沉默术》阵图。卷底附启闭手印，执事凭此可瞬夺丈许方圆一切音声咒言。'
    ],
    unlocksWorldFlag: 'lore_gaol_silence_sigil_learned',
    grantsSpellId: 'silence',
    revealsPuzzleHint: '黑狱破法诀：主祭吟唱高环咒文前施《沉默术》，可封死其言语成分。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'cinder_crown_cabal',
      negotiationBonus: 2,
      standingGain: 8,
      note: '握有黑狱活人替身验身簿，可逼外围畏罪执事倒戈赎罪。'
    },
    xpReward: 35
  },
  {
    id: 'book_14_goblin_silver_bounty_tally',
    title: '《灰袍雇主致碎耳部族木签信》',
    author: '裂冠外环联络官 维克多·灰指',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '断桥地精哨卡高架哨塔木箱',
    settlementId: 'anchor_goblin_watch',
    worldPos: { x: -124.0, y: 9.8, z: -100.0 },
    pages: [
      '谕碎耳头目：月底前截断峡谷至鸦冠城运铁商车。缴生冷铁一车，赏新铸十两银三锭、猛火油两罐；若贪行商铜币放跑铁车，提头来见！',
      '另：遇佩白银狮首徽或背灰蜡袋之夜行车马，立拉断桥跳板放行。敢放冷箭惊扰贵客者，全窝投进洗银毒池！'
    ],
    unlocksWorldFlag: 'lore_goblin_hireling_tally_read',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'cinder_crown_cabal',
      negotiationBonus: 2,
      standingGain: 8,
      note: '执维克多私雇地精木签，可逼其交出圣堂侧门通关令。'
    },
    xpReward: 35
  },
  {
    id: 'book_15_crowncrag_apothecary_hag_warning',
    title: '《鸦羽药剂铺禁售颠茄备忘》',
    author: '药剂大师 薇拉·鸦羽',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '鸦冠城鸦羽药剂铺配药长台',
    settlementId: 'anchor_high_town',
    worldPos: { x: 150.5, y: 7.4, z: -103.5 },
    pages: [
      '近来南泽屡有农夫捂空眼窝求购止痛酊，称在芦苇茶棚与“莫温婶婶”换了护庄符。蠢极！那绝非隐世药婆，而是盘踞泥沼百年的食人绿鬼婆！',
      '绿鬼婆擅拟态隐形，然其疣皮最畏混银镜粉的夜颠茄汁，沾之立显原形；其施咒前必以左爪摩挲腰间血发命匣，重击左肋命匣即可破其妖法。'
    ],
    unlocksWorldFlag: 'tactical_counter_swamp_hag',
    grantsSpellId: null,
    revealsPuzzleHint: '绿鬼婆破契方：夜颠茄汁混水银镜粉凝造假眼，可免献真眼反锁其喉。',
    tacticalBonus: {
      vsArchetype: 'swamp_hag',
      attackBonus: 2,
      damageBonus: 2,
      label: '洞悉绿鬼婆左肋命匣破绽：命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_16_barrow_forged_march_order',
    title: '《灰旗营东口驰援残令》',
    author: '奥德里克·灰旗爵士（绝笔批注）',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '古战场断剑冢主墓室石棺盖',
    settlementId: 'dungeon_shattered_barrow',
    worldPos: { x: 36.5, y: 5.8, z: -203.5 },
    pages: [
      '羊皮上半盖兵部朱印，下半凝指血遗言：“吾营百零八骑奉印驰援暮望东口，竟遭滚石封路、银羽毒箭齐发！火漆遇血散松脂臭——诱杀我弟兄者，正在王室军需署！”',
      '碑背刻守墓老兵小字：“爵士胸甲正中被钉入逆铭冷铁钉锁住怨魄。若与断剑冢尸妖交锋，莫砍重甲肩盾，直击左胸逆铭钉座，一击可溃其死气。”'
    ],
    unlocksWorldFlag: 'tactical_counter_wight_death_knight',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'wight_death_knight',
      attackBonus: 2,
      damageBonus: 2,
      label: '看破尸妖左胸逆铭钉座弱点：命中 +2，伤害 +2'
    },
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 2,
      standingGain: 8,
      note: '持灰旗营统领血书原件，边塞将士肃然听命。'
    },
    xpReward: 35
  },
  {
    id: 'book_17_myconid_drowned_guard_transcription',
    title: '《蕈人学者译录的脑波残章》',
    author: '流亡幽暗学者 奥尔森',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '幽暗天坑蕈人聚落荧光石台',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -73.0, y: 3.4, z: 237.0 },
    pages: [
      '余居天坑三载，蒙君主巴斯迪亚准允，笔录孢子自暗河浮尸汲取的残梦。近月尸骸愈奇：染汞矮人石匠与喉插银箭的禁卫，临终皆见倒悬黑曜王冠。',
      '蕈人不嗜杀伐，擅抚狂暴心弦。余译孢子共鸣为《安抚情绪》奥术音节；凡入天坑交涉，先息兵戈、灭明火，以澄明心念应和菌丝，必获倾力相助。'
    ],
    unlocksWorldFlag: 'lore_myconid_peace_etiquette',
    grantsSpellId: 'calm_emotions',
    revealsPuzzleHint: '蕈人共鸣礼仪：熄灭明火并平息敌意，可免受孢子防卫并开启记忆回溯。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'myconid_spore_choir',
      negotiationBonus: 3,
      standingGain: 10,
      note: '通晓孢子共鸣频率，可请巴斯迪亚于终局派遣孢雾先锋。'
    },
    xpReward: 35
  },
  {
    id: 'book_18_cabal_defector_pylon_blueprint',
    title: '《裂冠外环黑曜方尖塔导魔图》',
    author: '裂冠秘铸司离叛营造师 赫克托',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '裂冠深渊圣堂外廊残破石讲台',
    settlementId: 'anchor_abyss_cathedral',
    worldPos: { x: -21.5, y: 11.8, z: -306.0 },
    pages: [
      '圣堂外环三座黑曜方尖塔呈倒三角拱卫祭坛，塔底贯通银汞蒸汽管，为灾厄主祭与深渊化身维持不灭护盾。强攻前不断三塔回路，刀剑难伤分毫。',
      '三塔导魔存致命相位差：先断东塔“朱砂阀”，次毁西塔“冷铁锚”，末碎北塔“紫焰核”，魔能即反冲崩解化身护甲！卷末附三环《法术反制》截流印。'
    ],
    unlocksWorldFlag: 'tactical_counter_obsidian_avatar',
    grantsSpellId: 'counterspell',
    revealsPuzzleHint: '黑曜三塔破阵序：东断朱砂阀、西毁冷铁锚、北碎紫焰核，引护盾反噬。',
    tacticalBonus: {
      vsArchetype: 'obsidian_avatar',
      attackBonus: 2,
      damageBonus: 2,
      label: '掌握黑曜导魔相位死角：对深渊化身命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },

  // III. 奥术怪物图鉴与战术秘典 (19 - 28)
  {
    id: 'book_19_bestiary_quicksilver_golem',
    title: '《秘铸构装考：裂冠水银魔像弱点》',
    author: '碎石峡谷铁匠巴尔德 与 瑟琳娜批注',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '碎石水车峡谷铁砧炉坊工作台',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: -16.2, y: 6.4, z: -6.0 },
    pages: [
      '裂冠圣堂新铸“水银构装魔像”，以生冷铁为骨、内灌三百斤受诅液态银汞。刀剑劈入关节瞬间即被流汞弥合，更会反溅毒雾蚀骨。',
      '破敌枢机在胸腔“铅晶稳压核”：水银遇寒霜凝滞，遇闪电沸散。先以冷冻或闪电迟滞关节半息，再突刺第三肋缝铅晶核心，一击可令魔像溃作死砂。'
    ],
    unlocksWorldFlag: 'tactical_counter_quicksilver_golem',
    grantsSpellId: null,
    revealsPuzzleHint: '水银魔像弱点：以冷冻或闪电凝滞关节，再突刺第三肋铅晶核。',
    tacticalBonus: {
      vsArchetype: 'quicksilver_golem',
      attackBonus: 2,
      damageBonus: 2,
      label: '熟知第三肋铅晶核心弱点：对水银魔像命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_20_bestiary_spectator_beholder',
    title: `《${LEX_GLASSBACK}解剖手记》`,
    author: `星陨异界博物学者 兽医${LEX_OREN}译本`,
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '星陨观星高塔禁书回廊阅览桌',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 262.0, y: 12.0, z: -213.5 },
    pages: [
      '看守秘库的镜壳兽生硕大主眼与四根眼柄，分射魅惑、麻痹、恐惧与创伤射线。其下颌覆反射骨板，一旦豁免单体法术，便将咒文原路折返施法者！',
      '猎杀要诀有二：一用范围塑能或地面机关避其主眼折射；二抓四柄齐射后的收拢换气间隙，射击主眼上缘悬浮气囊，令其失衡坠地。'
    ],
    unlocksWorldFlag: 'tactical_counter_spectator_beholder',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'spectator_beholder',
      attackBonus: 2,
      damageBonus: 2,
      label: '掌握悬浮气囊与换气间隙：对镜壳兽命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_21_bestiary_phase_spider_alkali',
    title: '《幽暗织网猎杀录：相位巨蛛》',
    author: '幽暗天坑巡境游侠 凯兰',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '幽暗天坑上层岩架游侠行囊桌',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -78.5, y: 4.2, z: 231.0 },
    pages: [
      '幽暗相位巨蛛擅在主物质界与以太位面间瞬息折跃。猎手甫闻脑后恶风，毒鳌已穿背甲；挥剑反击时，它却化蓝白虚影遁回以太，徒耗气力。',
      '老练游侠不砍残影，先以紫磷粉或一环《妖火》勾勒甲壳——妖火附着之下，以太折跃落点必现光斑！乘其现身硬直斩击腹节步足，立断跃迁腺体。'
    ],
    unlocksWorldFlag: 'tactical_counter_giant_phase_spider',
    grantsSpellId: 'faerie_fire',
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'giant_phase_spider',
      attackBonus: 2,
      damageBonus: 2,
      label: '锁定以太跃迁现身硬直：对相位巨蛛命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_22_bestiary_frostridge_ice_troll',
    title: '《北境雪线猎魔志：霜脊寒冰巨魔》',
    author: '霜松断崖巡林卫总教习 伊格纳茨',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '霜脊巨魔冰窟外崖猎人石台',
    settlementId: 'dungeon_frostridge_crag',
    worldPos: { x: 181.5, y: 10.8, z: -281.0 },
    pages: [
      '雪线铁律：撞见寒冰巨魔，未携火油强酸即刻顺风撤离！其周身冰雾能冻裂弓弦，纵劈断脖颈，只要心口冰核未融，三息内断骨自合，暴起噬喉。',
      '唯火焰与强酸可烧死再生肉芽。首轮以《火焰箭》、炼金火或强酸灼穿左肋蓝光寒冰心室，既断再生，更令冰晶外皮脆裂如朽木。'
    ],
    unlocksWorldFlag: 'tactical_counter_ice_troll',
    grantsSpellId: null,
    revealsPuzzleHint: '寒冰巨魔克制：唯火焰或强酸可彻底封死其每回合再生。',
    tacticalBonus: {
      vsArchetype: 'ice_troll',
      attackBonus: 2,
      damageBonus: 2,
      label: '灼穿寒冰心室破除再生：对寒冰巨魔命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_23_bestiary_owlbear_mating_season',
    title: `《秋橡林图鉴：${LEX_MOSSBACK_BEAR}》`,
    author: '风车农庄老猎户 哈伦',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '风车麦浪农庄磨坊阁楼木桌',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: { x: 97.5, y: 6.4, z: 187.0 },
    pages: [
      '莫信诗人戏言——林中撞见肩高八尺、铁喙咬断橡木车轴的成年苔背熊，悍卒亦要股战。入冬前受上游汞毒刺激的苔背熊尤为狂躁，见人即扑。',
      '苔背熊视听敏锐，然颈椎受限，直线猛扑挥掌之际必闭瞬膜护眼，且畏强光与腋下穿刺。侧闪避锋后反刺前肢腋窝，最易破其厚羽重皮。'
    ],
    unlocksWorldFlag: 'tactical_counter_owlbear',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'owlbear',
      attackBonus: 2,
      damageBonus: 2,
      label: '捕捉闭膜扑击死角反刺前腋：对苔背熊命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_24_bestiary_wyrmlings_of_sword_coast',
    title: '《长湾幼龙鳞色考》',
    author: '星陨龙学执事 奥古斯都',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '星陨观星高塔底层星炉石台',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 268.0, y: 11.8, z: -212.5 },
    pages: [
      '金属龙与色彩龙切莫混同：青铜幼龙鳞泛海蓝铜绿，生性嫉恶，非受毒侵不伤无辜；北境火口的绯焰红龙幼崽则暴虐贪婪，烈焰足熔精钢。',
      '战绯焰幼龙忌聚狭道，当散阵诱其昂首蓄火——喉囊鼓胀时逆鳞微张，以寒霜或穿刺重击下颌逆鳞可令吐息炸膛。卷末附三环《召雷术》残章。'
    ],
    unlocksWorldFlag: 'tactical_counter_red_wyrmling',
    grantsSpellId: 'call_lightning',
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'red_wyrmling',
      attackBonus: 2,
      damageBonus: 2,
      label: '重击蓄火喉囊逆鳞破吐息：对绯焰幼龙命中 +2，伤害 +2'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_25_bestiary_underdark_drow_and_duergar',
    title: '《深渊暗影：灰矮人重锤与卓尔毒刃》',
    author: '铜砧深道守备官 索尔金·铁盾',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '铜砧矮人山城西哨门兵营桌',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -223.5, y: 9.3, z: -198.0 },
    pages: [
      '幽暗劲敌战法迥异：灰矮人重锤卫接敌必催《变巨术》猛砸盾墙，然变巨后重心偏高且畏强光；卓尔刺客则召《黑暗术》蔽野，借睡毒短剑背刺割喉。',
      '制敌首在夺光：以光耀法术或火炬破黑雾，卓尔即陷日照失准；对变巨灰矮人，贴地削其膝弯护胫扣，立令其轰然跪倒。'
    ],
    unlocksWorldFlag: 'tactical_counter_underdark_raiders',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'drow_shadowblade',
      attackBonus: 2,
      damageBonus: 2,
      label: '强光破影与削膝破重：对卓尔刺客与灰矮人重锤卫命中 +2，伤害 +2',
      secondaryArchetype: 'duergar_hammerer'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_26_bestiary_gnoll_and_bugbear_raiders',
    title: '《恶地匪帮战法考：豺狼人与熊地精》',
    author: '铁荆棘税关前守备长 雷诺',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '铁荆棘税关吊桥堡城垛值房',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 73.0, y: 9.5, z: -137.0 },
    pages: [
      '恶地两股凶徒各有所恃：豺狼人督军见血狂乱，有人倒地即连扑不止，唯夺高地断路可遏凶焰；熊地精酋长臂长力沉，专伏暗角发动碎颅偷袭。',
      '战熊地精忌首轮孤入窄缝，诱其晨星锤挥空后反刺无甲右肩；对豺狼人督军，绊足或推撞坠崖最为致命。'
    ],
    unlocksWorldFlag: 'tactical_counter_badlands_warlords',
    grantsSpellId: null,
    revealsPuzzleHint: null,
    tacticalBonus: {
      vsArchetype: 'gnoll_fang_lord',
      attackBonus: 2,
      damageBonus: 2,
      label: '洞悉收锤硬直与冲锋盲区：对豺狼人督军与熊地精酋长命中 +2，伤害 +2',
      secondaryArchetype: 'bugbear_chieftain'
    },
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_27_grimoire_glyphs_of_the_sunken_bell',
    title: '《沉钟退魔圣印秘典》',
    author: '沉钟第三代护印大司铎 玛蒂尔达',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '沉钟修道院地宫入口石祭坛',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -152.0, y: 3.4, z: 116.5 },
    pages: [
      '守夜地宫要害皆以银粉圣水暗绘《守卫刻纹》。无诀强闯者一步踏错，蓄藏雷鸣净火立时迸发，纵披重甲亦化飞灰。',
      '地宫石匣与裂冠副阵同循三音谐振律：首按“沉钟低律”，次按“净火中律”，末按“守夜高律”。三律和鸣即无损解印；卷末附三环《守卫刻纹》真言。'
    ],
    unlocksWorldFlag: 'lore_abbey_glyph_chord_cfa',
    grantsSpellId: 'glyph_of_warding',
    revealsPuzzleHint: '圣印石键秘序：依次按下“沉钟、净火、守夜”三律石键，无损解除刻纹。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 35
  },
  {
    id: 'book_28_grimoire_hadar_and_astral_rifts',
    title: '《星界裂隙与黯渊残篇》',
    author: '无名折跃异端术士',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '裂冠深渊圣堂西侧黑曜石壁龛',
    settlementId: 'anchor_abyss_cathedral',
    worldPos: { x: -31.0, y: 12.2, z: -318.5 },
    pages: [
      '裂冠主祭以十三枚逆铭钉强撕星界帷幕，殊不知涌入裂隙者并非只有觊觎王座的旧朝亡魂——群星间的太古虚空亦循血腥投下了贪婪触须。',
      '于裂隙畔诵《黯渊之饥渴》，可召极寒黑域吞没魔像与司祭视野。欲闭失控的星界虹吸盘，须将银钢调律片逆时针插入北侧第四星槽。'
    ],
    unlocksWorldFlag: 'lore_astral_siphon_slot_four',
    grantsSpellId: 'hunger_of_hadar',
    revealsPuzzleHint: '虹吸盘关闭法：将银钢调律片逆时针插入北侧“第四星槽”。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 35
  },

  // VI. V17 大陆博物探险手记、二十四生态兽巢、六大中立秘械与五暗域二十五兵种克制总卷 (29 - 52)
  {
    id: 'book_29_field_journal_river_beaver_and_swan_lake',
    title: '《河湾木坝与镜湖黑鹅生态勘测记》',
    author: '翠环博物行者 艾琳娜',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '碎石水车峡谷驿木栈桥头阅览匣',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 12.5, y: 4.2, z: 8.5 },
    pages: [
      '中游浅滩的河湾木水坝河狸水獭巢以剥皮桦木交错筑堰，堰底常积沉上游冲落的冷铁砂与银币；切忌毁坝惊獭，顺东侧溢流口摸石可得河底秘匣。',
      '西高原镜湖黑天鹅芦苇湾则随地下灵泉恒温不冻，黑鹅惊飞必预示沉钟提灯缚灵夜巡过境，旅人见苇荡无风自折当立伏避影。'
    ],
    unlocksWorldFlag: 'lore_den_beaver_dam_and_mirror_swan',
    grantsSpellId: null,
    revealsPuzzleHint: '河狸木水坝东侧溢流槽下暗藏防水油布包裹的过河密匣。',
    tacticalBonus: {
      vsArchetype: 'sunken_spectral_lantern_wraith',
      attackBonus: 2,
      damageBonus: 2,
      label: '识破镜湖冥灯水影折射'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_30_field_journal_eagle_eyrie_and_ibex_crag',
    title: '《绝壁金雕巢与高山羱羊岩台踏勘录》',
    author: '霜松老斥候 哈伦',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '白银守望军塞北望角楼木案',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 158.0, y: 9.4, z: 138.0 },
    pages: [
      '云岭百丈断崖上的悬崖金雕巨巢喜拾发亮金属筑窝，曾有巡林卫于巢缘寻回失落的星界银钢簧片；攀崖时须借绝壁羱羊岩台的三折风化窄阶换气。',
      '盘踞附近风口的赤牙猎头标枪手惯借逆风盲区掷枪，若先抢占羱羊岩台高差俯射，其兽皮轻盾形同虚设。'
    ],
    unlocksWorldFlag: 'lore_den_golden_eagle_and_ibex_ledge',
    grantsSpellId: null,
    revealsPuzzleHint: '悬崖金雕巨巢南侧羱羊三折窄阶可免绳索直登高台。',
    tacticalBonus: {
      vsArchetype: 'redfang_javelin_skirmisher',
      attackBonus: 2,
      damageBonus: 2,
      label: '高台逆风俯射克制猎头标枪手'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_31_field_journal_ancient_bear_and_truffle_boar',
    title: '《古树熊窟与松露野猪林采风手记》',
    author: '金穗猎户 老巴恩',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '金穗农庄磨坊晒麦廊木桌',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: { x: 118.0, y: 5.5, z: 146.0 },
    pages: [
      '秋橡深林的古树洞穴巨熊巢与古橡松露野猪拱土窝相距不过百步：巨熊冬眠前嗜食野蜂蜜，而野猪翻拱的老树根下必生紫纹黑松露，乃驯服皇家狮鹫的上佳饵食。',
      '另记深林苔背熊育雏倒木穴切莫轻易踏入，赤牙座狼突骑常驱赶幼兽冲阵，投掷松露混蜂蜡烟丸可令座狼立时嗅觉紊乱反噬骑手。'
    ],
    unlocksWorldFlag: 'lore_den_bear_cave_and_truffle_boar',
    grantsSpellId: null,
    revealsPuzzleHint: '古橡松露野猪拱土窝掘出的黑松露可免检驯服高崖狮鹫。',
    tacticalBonus: {
      vsArchetype: 'redfang_goblin_warg_lancer',
      attackBonus: 2,
      damageBonus: 2,
      label: '浓香烟丸扰乱赤牙座狼冲锋'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_32_field_journal_marmot_meadow_and_glow_stag',
    title: '《高山旱獭哨穴与幽谷萤鹿纪行》',
    author: '游方草药师 蒂娜',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '鸦冠设防边城东市茶棚书架',
    settlementId: 'anchor_high_town',
    worldPos: { x: 164.0, y: 7.0, z: -86.0 },
    pages: [
      '高原草甸的旱獭放哨洞穴群四通八达，直立长鸣三声即为狼骑逼近，短鸣一声则是晴空无险；夜行迷途者循幽谷萤火灵鹿饮泉台的淡青蹄印，必能觅得净水。',
      '荒原赤牙骨冠战鼓萨满仗血图腾催动狂暴，若以萤鹿泉畔的白石英粉撒向鼓面或击碎其骨冠鹿角叉，狂暴战歌立止。'
    ],
    unlocksWorldFlag: 'lore_den_alpine_marmot_and_glow_stag',
    grantsSpellId: null,
    revealsPuzzleHint: '旱獭三声长鸣代表百米内伏有赤牙暗哨，宜贴下风石沟潜行。',
    tacticalBonus: {
      vsArchetype: 'redfang_blood_totem_shaman',
      attackBonus: 2,
      damageBonus: 2,
      label: '精准击碎骨冠图腾断绝萨满战鼓'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_33_field_journal_sea_turtle_and_albatross_cliff',
    title: '《南海金沙滩海龟与海蚀崖信天翁志》',
    author: '灰帆老领航员 贝伦',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '灰港河湾渡镇领航司海图台',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -214.0, y: 4.5, z: 50.0 },
    pages: [
      '南海金沙海龟产卵滩每逢望月潮退便有百龟登岸，沙层三尺下常掩着旧朝沉船冲上的秘银罗盘；南端海蚀崖信天翁风巢低飞贴浪之日，外海必起海妖迷雾。',
      '黑帆海盗的跳帮弯刀水手与黑礁飞爪捕网手最喜借湿沙浅滩设伏，预先砍断捕网手腕部牛筋绳套即可令其飞爪反缠己足。'
    ],
    unlocksWorldFlag: 'lore_den_sea_turtle_and_albatross_roost',
    grantsSpellId: null,
    revealsPuzzleHint: '望月退潮时海龟产卵滩南侧礁石缝可直通黑帆私掠暗澳背侧。',
    tacticalBonus: {
      vsArchetype: 'blacksail_harpoon_netter',
      secondaryArchetype: 'blacksail_cutlass_boarder',
      attackBonus: 2,
      damageBonus: 2,
      label: '反制黑礁飞爪捕网与跳帮弯刀步法'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_34_field_journal_snow_leopard_and_musk_ox',
    title: '《极北雪豹岩窟与冻原麝牛圆阵考》',
    author: '铁荆巡雪官 托马斯',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '白银守望军塞军械库火炉旁',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 148.0, y: 8.2, z: 146.0 },
    pages: [
      '北境绝壁雪豹岩窟隐于冰瀑背风裂隙，岩窟上方的冰棱一经重击便会崩落封锁狭道；极北冻原麝牛避风圈在暴雪中首尾相连如铁桶，旅人借牛群背风侧宿营可免冻伤。',
      '霜骸部族的雪原长爪霜魇猎手与冻土圆盾维京劫掠者习惯借风雪突袭，学麝牛结紧密护卫阵并以火把照其冰蓝瞳孔，霜魇猎手便不敢扑击。'
    ],
    unlocksWorldFlag: 'lore_den_snow_leopard_and_musk_ox',
    grantsSpellId: null,
    revealsPuzzleHint: '雪豹岩窟顶部的悬垂冰钟乳可用远程钝击震落砸毁霜骸路障。',
    tacticalBonus: {
      vsArchetype: 'frostbone_wendigo_stalker',
      secondaryArchetype: 'frostbone_ice_shield_marauder',
      attackBonus: 2,
      damageBonus: 2,
      label: '烈火眩目破除雪原霜魇扑袭'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_35_field_journal_polar_bear_and_alpine_yak',
    title: '《冰川白熊浮窟与云岭雪牦牛牧记》',
    author: '云顶苦修巡山僧 觉寒',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '星陨观星高塔下层避寒石廊',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 262.0, y: 10.6, z: -206.0 },
    pages: [
      '北极冰川白熊浮冰窟下连通暖流海眼，洞壁凝结抗寒蓝冰髓；而断层高原的云岭雪牦牛石圈厚毛耐寒，其驮鞍可稳负重型浑天铜环攀越六十度雪坡。',
      '遇霜骸猛犸骨矛猎鲸勇士与极北寒霜符文女巫联手布阵时，须先以钝击震裂猛犸骨矛倒刺，再突入贴身打断寒霜女巫的暴风雪吟唱。'
    ],
    unlocksWorldFlag: 'lore_den_polar_bear_and_alpine_yak',
    grantsSpellId: null,
    revealsPuzzleHint: '云岭雪牦牛石圈东侧古栈道可绕开雪崩区直抵云顶隐修院后门。',
    tacticalBonus: {
      vsArchetype: 'frostbone_blizzard_runewitch',
      secondaryArchetype: 'frostbone_mammoth_harpooner',
      attackBonus: 2,
      damageBonus: 2,
      label: '贴身断咏破解寒霜女巫与猛犸骨矛阵'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_36_field_journal_crystal_beetle_and_mossy_treant',
    title: '《晶洞甲虫矿丘与覆苔树人古林异闻》',
    author: '铜砧地质录事 格林姆',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '铜砧矮人矿业山城勘测厅石台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -192.0, y: 8.5, z: -212.0 },
    pages: [
      '西山晶洞甲虫矿丘专啃噬富秘银石英脉，其背甲紫晶粉末正是调校发条主簧的绝佳润滑砂；东南覆苔树人古林则守护着通往浮空根脉的地表灵泉眼。',
      '烬冠教团的炼狱铸铁魔像重卫外壳虽厚，胸腹散热栅却极畏晶洞石英砂混强酸侵蚀，一击卡死活塞即可令其瘫作废铁。'
    ],
    unlocksWorldFlag: 'lore_den_crystal_beetle_and_mossy_treant',
    grantsSpellId: null,
    revealsPuzzleHint: '晶洞甲虫矿丘脱落的紫石英粉可无损开启发条遗迹锈蚀齿轮锁。',
    tacticalBonus: {
      vsArchetype: 'cinder_hellforged_construct',
      attackBonus: 2,
      damageBonus: 3,
      label: '石英砂卡塞炼狱铸铁魔像散热活塞'
    },
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_37_field_journal_marsh_salamander_and_poison_frog',
    title: '《草泽大鲵苇潭与雾沼毒箭蛙考》',
    author: '迷雾药师泽寨 薇拉司药',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '沉钟修道院外廊药庐木架',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -156.0, y: 5.6, z: 130.0 },
    pages: [
      '迷雾草泽大鲵芦苇潭的活水清涎能解百种死灵尸毒，采涎时只需投喂鲜河虾切勿伤及大鲵；南侧雾沼毒箭蛙荷叶塘色彩斑斓，蛙背金腺液可涂箭破除亡灵护甲。',
      '沉钟天灾的黑沼瘟疫铁笼尸鬼背负腐毒香炉，远距射穿铁笼底部铜扣令毒炭倾落泥水，即可废其疫云光环。'
    ],
    unlocksWorldFlag: 'lore_den_giant_salamander_and_poison_frog',
    grantsSpellId: null,
    revealsPuzzleHint: '草泽大鲵芦苇潭清涎混苦艾可免除黑沼地下墓穴的尸瘴扣血。',
    tacticalBonus: {
      vsArchetype: 'sunken_plague_censer_ghoul',
      secondaryArchetype: 'sunken_bone_tower_phalanx',
      attackBonus: 2,
      damageBonus: 2,
      label: '击落背负疫笼瓦解瘟疫尸鬼与万骨盾阵'
    },
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 2,
      standingGain: 6,
      note: '掌握草泽大鲵清涎辟瘴方，深得药师泽寨与守夜修士敬重。'
    },
    xpReward: 45
  },
  {
    id: 'book_38_field_journal_camel_oasis_and_ostrich_badlands',
    title: '《荒原野驼绿洲与红土鸵鸟沙浴滩志》',
    author: '敕勒金铃驼客 阿古达',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '铁荆棘税关堡驿马棚木牌架',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 74.0, y: 7.2, z: 70.0 },
    pages: [
      '荒原双峰野驼绿洲饮水湾乃百里戈壁唯一甘泉，双峰重驼单骑可负百零五公斤辎重连行数日不渴；西南红土荒原鸵鸟沙浴滩产巨型硬壳卵，更藏有风蚀古金砂。',
      '赤牙攻城火药工兵背负黑火药桶冲锋时步履沉重，借沙浴滩松软红土绊马索或一发火星火箭点其引信，可连炸敌军半列前锋。'
    ],
    unlocksWorldFlag: 'lore_den_bactrian_oasis_and_ostrich_hollow',
    grantsSpellId: null,
    revealsPuzzleHint: '双峰野驼绿洲西侧胡杨树根下埋着游牧商帮免税通关铜牌。',
    tacticalBonus: {
      vsArchetype: 'redfang_siege_powder_sapper',
      attackBonus: 2,
      damageBonus: 3,
      label: '远程引爆赤牙攻城工兵背负火药囊'
    },
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_39_field_journal_volcano_salamander_basilisk_firebat',
    title: '《破火山口生态探秘》',
    author: '灰矮人司火学士 莫尔格',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '灰矮人地下熔炉哨站观测台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -202.0, y: 8.8, z: -222.0 },
    pages: [
      '东北活火山外坡分布三处奇险巢穴：玄武岩火蜥气孔巢凝结高纯硫磺晶，破火山口玄武石化蜥脊遍布石雕残骸（须借打磨铜盾反光窥视），熔岩裂隙火蝠钟乳洞则产夜明火硝。',
      '烬冠火山教团的裂冠重甲熔炉戟卫与火山灰风衣重弩手常驻气孔道，引爆火蝠洞火硝粉尘可瞬间掀翻重甲戟卫的耐火铁盾。'
    ],
    unlocksWorldFlag: 'lore_den_volcano_salamander_basilisk_firebat',
    grantsSpellId: null,
    revealsPuzzleHint: '通过破火山口玄武石化蜥脊时持镜面金属盾即可免疫石化凝视陷阱。',
    tacticalBonus: {
      vsArchetype: 'cinder_magma_halberdier',
      secondaryArchetype: 'cinder_ash_arbalist',
      attackBonus: 2,
      damageBonus: 2,
      label: '气孔泄压破除裂冠熔炉戟卫重甲架势'
    },
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_40_treatise_cloudpeak_brass_astrolabe_orrery',
    title: '《云顶星穹黄铜浑天转仪构造秘解》',
    author: '云顶静默院主 玄穹',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '星陨观星高塔顶层星盘铜案',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 274.0, y: 12.0, z: -184.0 },
    pages: [
      '吾院镇山秘械《黄铜浑天转仪》共设赤道、黄道、白道三重秘银齿环，与绝壁悬钟重力锤相连。每逢群星归位，顺拨外环七齿、逆扣内环三齿，即可向高空投射折光浮空星桥。',
      '凡签署《学术与灵脉共研协定》之盟友，皆可借浑天转仪余辉稳固施法专注，看破深渊裂界伪装。'
    ],
    unlocksWorldFlag: 'lore_mechanism_cloudpeak_brass_orrery',
    grantsSpellId: null,
    revealsPuzzleHint: '黄铜浑天转仪启桥秘诀：外环顺拨七齿，内环逆扣三齿，再鸣悬钟一响。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 3,
      standingGain: 10,
      note: '通晓云顶黄铜浑天转仪重力齿序，令星穹苦修院与观星学派刮目相看。'
    },
    xpReward: 45
  },
  {
    id: 'book_41_treatise_steppe_wind_prayer_wheels',
    title: '《敕勒苍风铜转经筒与金铃驼道考》',
    author: '苍风司风萨满 乌兰',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '鸦冠设防边城西门行商公所案几',
    settlementId: 'anchor_high_town',
    worldPos: { x: 152.0, y: 6.8, z: -96.0 },
    pages: [
      '苍风帐邦于荒原八处风口立《风动铜转经筒》，筒壁镂刻敕勒净风真言。大风吹动铜筒每秒三转，其低频铜鸣既能驱散赤牙血雾，亦可为百里外的双峰重驼商队指引绿洲方位。',
      '若见转经筒停摆逆鸣，必有邪祟锁轴；以马奶酒洗净轴座青金石轴承并顺风推轮，立获草原风神庇佑。'
    ],
    unlocksWorldFlag: 'lore_mechanism_nomad_wind_prayer_wheel',
    grantsSpellId: null,
    revealsPuzzleHint: '风动铜转经筒解封法：洗净青金石底座并顺主风向连推三圈。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '熟知金铃驼道转经风标规矩，深获游牧驼帮与行商总会信赖。'
    },
    xpReward: 45
  },
  {
    id: 'book_42_treatise_clockwork_steam_winch_derrick',
    title: '《秘银发条考古团蒸汽绞盘吊机图谱》',
    author: '首席机关师 赫尔加黑铆',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    propSurface: '铜砧矮人矿业山城机巧工坊绘图台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -186.0, y: 8.4, z: -218.0 },
    pages: [
      '发条勘探团于上古泰坦深坑架设之《蒸汽绞盘吊机》，采用双压地热锅炉驱动秘银棘轮，起吊极限逾四十吨。紧急制动时须先关左路红铜进汽阀，再扳右路泄压哨。',
      '深坑底层沉睡的远古发条构装体胸口皆设六角主簧插槽，唯《秘银发条泰坦恒动主簧》可令其认主护矿。'
    ],
    unlocksWorldFlag: 'lore_mechanism_clockwork_steam_derrick',
    grantsSpellId: null,
    revealsPuzzleHint: '蒸汽绞盘吊机制动顺序：先闭左红铜进汽阀，后拉右黄铜泄压哨。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 3,
      standingGain: 10,
      note: '精通蒸汽绞盘吊机双阀规程，获矮人工程行会与发条勘探团奉为座上宾。'
    },
    xpReward: 45
  },
  {
    id: 'book_43_treatise_mistfen_steam_alembic_tower',
    title: '《迷雾草泽蒸汽炼金冷凝塔百草谱》',
    author: '泽寨初代司药 莫温娜',
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '幽暗天坑蕈人聚落草药晾晒台',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -102.0, y: 4.0, z: 206.0 },
    pages: [
      '泽寨中枢《蒸汽炼金冷凝塔》分设沸煮釜、螺旋紫铜冷管与分馏玉瓶三阶：一阶蒸苦艾驱银汞，二阶萃大鲵清涎化尸瘴，三阶凝荧光蕈孢愈神魂。',
      '炉压指针若逾赤线，须向冷却水槽投入三块寒泉硝冰，切忌直接掀釜，否则百草精气尽散。'
    ],
    unlocksWorldFlag: 'lore_mechanism_apothecary_steam_alembic',
    grantsSpellId: null,
    revealsPuzzleHint: '蒸汽炼金冷凝塔控温诀：气压逾赤线时向水槽投三块寒硝冰稳压。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'myconid_spore_choir',
      negotiationBonus: 2,
      standingGain: 8,
      note: '掌握冷凝塔三阶分馏秘术，药师泽寨与蕈人聚落皆愿倾力相助。'
    },
    xpReward: 45
  },
  {
    id: 'book_44_treatise_floating_skyroot_and_harbor_crane',
    title: '《浮空古橡锚石与灰帆海港绞盘双考》',
    author: '自由港学者 洛伦佐',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '翠环德鲁伊圣所林间石亭',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: 196.0, y: 7.2, z: -24.0 },
    pages: [
      '古橡翡翠环盟天顶的浮空石岛实赖千年母树气根吸收天风以太维持浮力，锚石四隅刻有四季月相槽，注入月华泉水即可令枯藤再生天梯。',
      '而灰帆自由港的《港口货运绞盘吊机》则借鉴矮人滑轮组，配重箱内暗藏防海盗劫掠的自锁铁销，拔出三号铜销即可锁死整座码头货吊。'
    ],
    unlocksWorldFlag: 'lore_mechanism_skyroot_and_harbor_winch',
    grantsSpellId: null,
    revealsPuzzleHint: '浮空锚石注入月华泉水可降下藤梯；灰帆货吊拔三号铜销即进入防盗自锁。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'emerald_circle_druids',
      negotiationBonus: 2,
      standingGain: 8,
      note: '洞悉浮空母树气根养护之理，获翠环长老会高度赞许。'
    },
    xpReward: 45
  },
  {
    id: 'book_45_codex_fifteen_powers_grand_treaties',
    title: '《十五方势力盟契略》',
    author: '鸦冠外务司典籍官 塞缪尔',
    category: BOOK_CATEGORIES.CHRONICLE,
    propSurface: '鸦冠设防边城政务厅长案',
    settlementId: 'anchor_high_town',
    worldPos: { x: 159.0, y: 7.4, z: -91.0 },
    pages: [
      '当今四国与长湾内陆共立十五方大势：东有鸦冠晨曦王领，西峙铜砧赤岩山国，南开灰港海湾自由邦，北戍霜脊铁荆军政领；其间更镶嵌苍风游牧、翡翠德鲁伊、云顶星穹、灰帆驿盟、迷雾药师、秘银发条六大中立盟邦。',
      '欲抗衡烬冠火山、赤牙兽人、沉钟亡灵、霜骸巨魔、黑帆私掠五大暗域，必赖三大金印盟契：一曰通商互惠降驼税启秘宝，二曰边防联防派巡骑压腐化，三曰灵脉共研通学术破诡局。'
    ],
    unlocksWorldFlag: 'lore_fifteen_powers_treaty_codex',
    grantsSpellId: null,
    revealsPuzzleHint: '签署《学术与灵脉共研协定》可降低全境高难奥术、自然与机关检定门槛。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'silver_dawn_inquisition',
      negotiationBonus: 3,
      standingGain: 10,
      note: '熟稔四国六盟纵横法度，外交折冲游刃有余。'
    },
    xpReward: 50
  },
  {
    id: 'book_46_tactical_manual_cinder_inquisitor_and_zealot',
    title: '《军鉴：烬冠审判祭司》',
    author: '白银黎明退魔教官 瓦伦',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '裂冠深渊圣堂外环侦察营石匣',
    settlementId: 'anchor_abyss_cathedral',
    worldPos: { x: -28.0, y: 11.6, z: -296.0 },
    pages: [
      '烬冠火山教团统帅级强敌黑曜铁冠审判祭司惯以熔岩锁链禁锢前排并吟唱深渊火柱，其眉心嵌冠处乃魔网回路交汇死穴，以冷铁或光耀重击可当场打断火柱并引发反噬。',
      '随行赤纹双刃狂信刺客濒死时会引爆胸口硫磺火囊同归于尽，务必在五尺外以远程或推撞术击毙！'
    ],
    unlocksWorldFlag: 'tactical_counter_cinder_inquisitor_and_zealot',
    grantsSpellId: null,
    revealsPuzzleHint: '赤纹狂信刺客濒死自爆半径五尺，宜借推撞或远程收割。',
    tacticalBonus: {
      vsArchetype: 'cinder_obsidian_inquisitor',
      secondaryArchetype: 'cinder_abyssal_cult_zealot',
      attackBonus: 2,
      damageBonus: 3,
      label: '直击眉心黑曜冠座破除烬冠审判祭司秘仪'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_47_tactical_manual_redfang_ironjaw_warlord',
    title: '《讨魔军鉴：赤牙铁颚大督军破甲策》',
    author: '霜松独眼队长 伊格纳茨',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '断桥哨卡北侧瞭望台木箱',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 80.0, y: 8.0, z: 75.0 },
    pages: [
      '赤牙兽人劫掠军团之首铁颚重甲督军巨汉身披三层铆接冷铁板甲，正面挥砍难伤分毫；然其钢铁护颚遮挡下视盲区，每次蓄力跳劈落地必有半息膝甲开缝。',
      '以《灼热金属》炙烤其铁颚，或诱其冲撞悬崖石柱卸去冲势，再集火左膝铆钉即可令这头荒原凶兽轰然跪倒。'
    ],
    unlocksWorldFlag: 'tactical_counter_redfang_ironjaw_warlord',
    grantsSpellId: null,
    revealsPuzzleHint: '铁颚重甲督军跳劈落地硬直之际，左膝护甲连接处防御最低。',
    tacticalBonus: {
      vsArchetype: 'redfang_ironjaw_warlord_brute',
      attackBonus: 2,
      damageBonus: 3,
      label: '诱劈攻膝克制赤牙铁颚重甲督军'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_48_tactical_manual_sunken_executioner_and_lich',
    title: '《军鉴：沉钟死骑巫师》',
    author: '苦艾修女 玛格达',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '沉钟修道院地宫入口石龛',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -149.0, y: 5.4, z: 126.0 },
    pages: [
      '沉钟亡灵天灾核心由断头台重装死骑与丧钟死灵巫师互为表里：巫师每敲响手中丧钟一次，死骑便获不死护盾回血。',
      '破敌铁律：切忌与断头台死骑在泥沼正面缠斗，先以沉默术或突袭打落丧钟巫师手中铜钟槌，死骑的不灭黑铠便会自行崩裂露胸！'
    ],
    unlocksWorldFlag: 'tactical_counter_sunken_executioner_and_lich',
    grantsSpellId: null,
    revealsPuzzleHint: '先断丧钟死灵巫师钟鸣，可一键剥离断头台死骑的不灭回血护盾。',
    tacticalBonus: {
      vsArchetype: 'sunken_bell_executioner_knight',
      secondaryArchetype: 'sunken_lich_bell_chanter',
      attackBonus: 2,
      damageBonus: 3,
      label: '先夺丧钟破除断头台死骑共鸣护盾'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_49_tactical_manual_frostbone_glacial_crusher',
    title: '《讨魔军鉴：霜骸冰岩碎骨者解剖录》',
    author: `${LEX_WHITEBIRCH}兽医 ${LEX_OREN}`,
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '星陨观星高塔藏书廊北架',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 280.0, y: 11.4, z: -190.0 },
    pages: [
      '霜骸雪巨魔氏族的最强战力霜骸冰岩巨魔碎骨者，背脊共生万年玄冰岩甲，寻常箭矢触之即滑，且严寒中每息自愈惊人。',
      '唯以炼金火油泼洒其腋下无冰软皮，并以雷鸣或钝击震碎其右肩冰晶血核，方可彻底封死其狂暴再生！'
    ],
    unlocksWorldFlag: 'tactical_counter_frostbone_glacial_crusher',
    grantsSpellId: null,
    revealsPuzzleHint: '霜骸冰岩巨魔碎骨者右肩冰晶核被火焰加钝击击碎后即丧失再生。',
    tacticalBonus: {
      vsArchetype: 'frostbone_glacial_troll_crusher',
      attackBonus: 2,
      damageBonus: 3,
      label: '火油灼腋封断霜骸冰岩碎骨者再生'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_50_tactical_manual_blacksail_captain_canoneer_siren',
    title: '《军鉴：黑帆私掠舰团》',
    author: '灰港水师提督 科林',
    category: BOOK_CATEGORIES.BESTIARY,
    propSurface: '黑浪暗湾瞭望栈道木桶面',
    settlementId: 'dungeon_blackwake_cove',
    worldPos: { x: -190.0, y: 3.8, z: 186.0 },
    pages: [
      '黑帆私掠舰团头目三角帽燧发枪船长善使双管破甲火铳点杀施法者，扛炮散弹重炮手则封锁扇形甲板，暗礁海妖唤潮祭司居后魅惑控场。',
      '水战秘诀：逢潮湿雨雾或泼水术可令燧发枪与散弹重炮火药受潮哑火两轮，趁隙先斩海妖祭司即可令私掠舰团不战自乱！'
    ],
    unlocksWorldFlag: 'tactical_counter_blacksail_commanders',
    grantsSpellId: null,
    revealsPuzzleHint: '潮湿水雾或冰水法术可令黑帆火铳与散弹重炮哑火卡壳。',
    tacticalBonus: {
      vsArchetype: 'blacksail_flintlock_captain',
      secondaryArchetype: 'blacksail_swivel_cannoneer',
      attackBonus: 2,
      damageBonus: 3,
      label: '湿雾废铳克制黑帆火铳船长与扛炮重炮手'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_51_journal_floating_sky_archipelago_expedition',
    title: '《上古浮空群岛残卷》',
    author: `${LEX_WHITEBIRCH}观星学会 瑟琳娜星灰批注`,
    category: BOOK_CATEGORIES.GRIMOIRE,
    propSurface: '碎石水车峡谷驿橡木桶旅店阁楼书案',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: -2.0, y: 4.8, z: -4.5 },
    pages: [
      '旧日云纪余波散尽千年后，长湾海岸内陆仍存两座未坠浮空遗迹：一为北岭云顶上空的奥术星环残岛，靠黄铜浑天转仪锁重力；二为东林翠冠上空的太古根脉浮岛，借母树以太托举。',
      '两岛石碑皆警告后人：一旦裂冠深渊火山主口喷发逆铭紫灰，浮空以太将被抽干，唯有重联地上六盟灵脉方保天穹不坠。'
    ],
    unlocksWorldFlag: 'lore_floating_archipelago_history',
    grantsSpellId: null,
    revealsPuzzleHint: '连通云顶星环与翡翠浮岛双灵脉，可在终局削弱裂冠祭坛三成深渊威压。',
    tacticalBonus: {
      vsArchetype: 'blacksail_abyssal_tide_siren',
      attackBonus: 2,
      damageBonus: 2,
      label: '高空以太清音抵御暗礁海妖魅惑'
    },
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_52_companion_chronicle_four_fates_of_gorge',
    title: '《碎石驿四陌客前尘密档》',
    author: '灰铁行会情报司 绝密卷宗',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    propSurface: '碎石水车峡谷驿行会货栈暗格',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 5.2, y: 1.5, z: -8.0 },
    pages: [
      '卷录近期滞留碎石水车峡谷驿之四名异客：灰旗断誓百夫长凯伦，背负暮望封井抗命奇冤；银月女法师瑟琳娜，追踪浮空星环与逆铭魔网；铜须游侠索林，身怀发条巨神坑祖传矿图；摘披牧师莱拉，暗携无舌铜铃欲赴迷雾泽寨救治中毒石匠。',
      '批注：此四人皆与四国六盟及五大暗域宿怨纠缠极深，若得明主解其心结，必成讨平深渊之柱石。'
    ],
    unlocksWorldFlag: 'lore_four_companions_secret_dossier',
    grantsSpellId: null,
    revealsPuzzleHint: '完成四名同伴各自的个人多阶段羁绊任务，将在终局史诗长卷解锁专属圆满命途。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 2,
      standingGain: 8,
      note: '知悉灰旗营与边防秘档始末，巡林卫将士倾心相待。'
    },
    xpReward: 50
  },

  // VIII. V18 异界迷宫地下民居遗留手记、魔物食谱与十二群像长线典籍 (53 - 80)
  {
    id: 'book_53_senshi_subterranean_mill_spice_diary',
    title: '《暗河水车屋手记》',
    author: `矮人魔物料理师 ${LEX_FRAN}`,
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_01_golden_country_chef',
    foundInSubterraneanHouseType: 'subterranean_watermill_cottage',
    propSurface: '迷宫第二层半沉暗河水车屋油亮橡木砧板旁',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 18.4, y: -12.0, z: -24.5 },
    pages: [
      '世人皆惧迷宫魔物腥秽有毒，实乃不懂放血、剔腺与火候之妙。譬如巨蝎与寄居宝箱怪，外甲虽硬如生铁，其螯足白肉却较深海雪蟹更为清甜。唯须以窄刃挑去尾节紫绿色苦胆囊，再借水车暗河活水冲净黏液，投入滚沸盐汤慢煨一刻，肉质自会如凝脂般绽开。',
      '前日有王都贬谪而来的老御厨雷蒙路过吾屋，彼竟识得我锅中晒干的岩盐鼠尾草。老御厨叹言宫廷盛宴尽是权贵鸩毒算计，反不如这地下暗河畔一锅走路菇炖蝎钳来得坦荡。彼留下一册缺页的《百味魔物本草》，言欲往第五层沉没黄金乡寻那传说中的甘露仙蔬，吾已备好精锻铁锅，不日便追随接应。',
      '切记烹饪铁律三则：其一，史莱姆胶膜晒干切丝，乃绝佳汤底增稠之物；其二，鸡蛇兽胸肉须配酸浆果同炙，可解石粉涩味；其三，凡在迷宫饿着肚子挥剑者，必败于第三道回廊。吃饱喝足、珍惜万物性命，方为地下长存之道。'
    ],
    unlocksWorldFlag: 'lore_saga01_mill_spice_diary_read',
    grantsSpellId: null,
    revealsPuzzleHint: '水车屋灶台暗格口诀：先拧开冷水阀冲净毒腺，再转大火档三圈可启藏盐地窖。',
    tacticalBonus: {
      vsArchetype: 'mimic_hermit_king',
      secondaryArchetype: 'flamecap_myconid_behemoth',
      attackBonus: 2,
      damageBonus: 3,
      label: '庖丁剔甲破绽 +2/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '向行商干事出示芙兰的魔物干粮保鲜法，深获远征驼队推崇。'
    },
    xpReward: 55
  },
  {
    id: 'book_54_golden_country_subterranean_almanac',
    title: '《黄金乡地下农耕岁时记（终章合订本）》',
    author: '前王都御厨长 雷蒙·金勺 补注',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_01_golden_country_chef',
    foundInSubterraneanHouseType: 'golden_country_farmstead',
    propSurface: '迷宫第五层沉没黄金乡石砌农舍暖炕木案',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: { x: 102.0, y: -38.5, z: 178.0 },
    pages: [
      '当吾踏入第五层穹顶荧光苔原时，方知昔日地表歌谣所传“沉没黄金乡”并非遍地金砖，而是整座古王国陷落地底后，借地脉温泉与天窗折射种出的金穗麦浪。地上无昼夜寒暑，农人遂以荧光蕈的明灭定二十四节气：蕈伞泛青为春播，孢粉如金雨垂落便是秋收。',
      '吾在王都掌勺三十年，因拒在摄政公赐予政敌的鹿肉派中掺入灰斑蛇涎，被削去银勺流放边疆。未曾想在这不见天日的地底田舍，借矮人厨友芙兰相赠的猛火铜锅，以黄金乡甜南瓜配炙烤炎鳞菇，烹出了平生最无愧于心的一席暖宴。',
      '卷末附《百味魔物本草》终章秘方：若取黄金乡甘露麦芽酿汁，佐以烈火蜥蜴尾脂文火慢熬，可化开世间大多数石化与寒毒。愿后世拾卷者莫将魔物尽视作死敌——它们亦是这大地深处循环不息的一环。'
    ],
    unlocksWorldFlag: 'lore_saga01_golden_country_almanac_read',
    grantsSpellId: null,
    revealsPuzzleHint: '黄金乡水渠闸门随荧光蕈明灭启闭：待孢光转金时拉动东闸可引温泉灌田。',
    tacticalBonus: {
      vsArchetype: 'golden_country_hydra_warden',
      attackBonus: 2,
      damageBonus: 3,
      label: '甘露净毒常识 +2/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 3,
      standingGain: 10,
      note: '献上地下耐寒金穗麦育种记录，各地农庄与粮商奉为至宝。'
    },
    xpReward: 65
  },
  {
    id: 'book_55_royal_banquet_taster_ledger',
    title: '《晨辉御膳房拒毒贬谪密账》',
    author: '御膳房副司膳 克拉拉',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    sagaThreadId: 'saga_01_golden_country_chef',
    foundInSubterraneanHouseType: 'wayside_coaching_inn_attic',
    propSurface: '鸦冠官道驿站阁楼樟木香料箱夹层',
    settlementId: 'anchor_high_town',
    worldPos: { x: 164.0, y: 8.2, z: -91.0 },
    pages: [
      '秋分夜宴前夕，内廷黑衣执事密送锡瓶一枚，命雷蒙总厨于北境老将军之熊掌羹内滴入无色苦杏蛇露。总厨当场将锡瓶倾入灶膛烈火，青烟窜起三尺，灶边试菜银针尽黑。次日晨朝，总厨便以“盗卖贡品藏红花”之莫须有罪名枷号出城。',
      '总厨临行前托驿卒捎回这本香料账册，页脚以柠檬汁密写一行小字：“地表鼎鼐已污，吾往碎石峡谷之下的古老迷宫寻真味去也。若见矮人背大铁锅者，可报吾名。”'
    ],
    unlocksWorldFlag: 'lore_saga01_royal_spice_ledger_read',
    grantsSpellId: null,
    revealsPuzzleHint: '以炉火烘烤柠檬汁密写纸页，即可显露地下磨坊入口方位。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 2,
      standingGain: 8,
      note: '洗清老御厨保护北境老将军之冤情，边防军士无不动容。'
    },
    xpReward: 45
  },
  {
    id: 'book_56_otherworlder_hoshino_return_notes',
    title: '《归乡观测手札：异界召唤阵几何残篇》',
    author: '异界观测者 星野诚（灾厄纪前二百九十八年）',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    foundInSubterraneanHouseType: 'sunken_alchemist_spire_study',
    propSurface: '迷宫第六层半沉炼金塔屋倾斜胡桃木书案',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 258.0, y: -46.0, z: -204.0 },
    pages: [
      '第三千六百五十次日落记录——如果这片地底穹顶的星辉石英还能算作日落的话。我的精工双历机械怀表在穿过那道六芒召唤裂隙时，游丝被高维以太磁暴彻底磁化，指针永远停在了东京秋叶原雨夜的十一时四十二分。召唤我的旧王朝星术师们以为唤来了毁城灭国的异界魔神，却不知我只是一名研究非欧几何与拓扑学的普通理工科讲师。',
      '经过十二年测算，我终于明白所谓“烬冠深渊裂隙”根本不是神罚，而是旧王强行将两个相位不同的世界锚定在同一条地脉断层时，因缺少第七枚共轭配重环而产生的空间剪切裂缝。若强行炸毁锚点，整座长湾峡谷都会连同迷宫被吸入虚空乱流。',
      '真正的修补之法并非毁灭，而是“相位退耦”：只需在云顶浑天星台将六芒外环顺时针偏转二十三度半，令魔网曲率自然回弹。看来我是回不去那个有热罐装咖啡与电车报站声的故乡了，谨将此拓扑方程刻于秘银铜版，留待后世通晓算学与星轨的旅人。'
    ],
    unlocksWorldFlag: 'lore_saga02_hoshino_observatory_notes_read',
    grantsSpellId: 'misty_step',
    revealsPuzzleHint: '六芒星轨锁解法：将外环顺时针偏转二十三度半（对应第三刻度槽），切勿强行击碎中央锚晶。',
    tacticalBonus: {
      vsArchetype: 'chrono_rift_hound',
      attackBonus: 3,
      damageBonus: 3,
      label: '相位拓扑预判 +3/+3'
    },
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 3,
      standingGain: 12,
      note: '星野手札中的非欧魔网方程令紫微秘术议会众大奥术师惊为天人。'
    },
    xpReward: 70
  },
  {
    id: 'book_57_guild_unidentified_pocketwatch_appraisal',
    title: '《灰星鉴定司奇物考：无魔力齿轮怀表》',
    author: '秘银发条勘探团首席技师 格尔达',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    foundInSubterraneanHouseType: 'clockwork_survey_field_tent',
    propSurface: '秘银发条考古营地黄铜放大镜检视台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -214.0, y: 18.0, z: -188.0 },
    pages: [
      '编号柒叁玖号出土奇物：扁圆精钢表壳，直径四分半，内嵌三十一粒红宝石轴承与极细合金游丝，通体竟无半分奥术符文，全凭纯粹机械擒纵与发条张力精确走时！更奇者，表盖内壁刻有并非矮人语、精灵语或古龙语之方块与弯折铭文——经云顶古语僧辨认，与三百年前那位辅佐初代守夜人修筑封魔星环的“异乡客星野”签名如出一辙。',
      '表盘背面刻有一组极细微的球面坐标，恰好指向迷宫第六层一栋随地壳塌陷整体沉入地底的旧王朝皇家炼金塔屋。若携此怀表靠近塔屋门锁，表内停摆三百年的音叉或会再度共鸣。'
    ],
    unlocksWorldFlag: 'lore_saga02_pocketwatch_appraisal_read',
    grantsSpellId: null,
    revealsPuzzleHint: '持停摆机械怀表贴近第六层炼金塔门锁孔，擒纵音叉共振即可无损启锁。',
    tacticalBonus: {
      vsArchetype: 'runaway_clockwork_arbiter',
      attackBonus: 2,
      damageBonus: 2,
      label: '擒纵轴承弱点 +2/+2'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '解明了公会库房尘封百年的异界怀表来历，发条技师倾囊相授。'
    },
    xpReward: 50
  },
  {
    id: 'book_58_living_armor_ecology_and_garrison_letter',
    title: '《活动铠甲与卫戍家书》',
    author: '迷宫生态学者欧内斯特 / 守城老兵罗兰遗墨',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    foundInSubterraneanHouseType: 'buried_garrison_barracks',
    propSurface: '迷宫第四层半塌石砌卫戍营房床头铁匣',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 141.0, y: -28.0, z: 132.0 },
    pages: [
      '【前篇：学者批注】常人误以为“活动铠甲”皆是死灵法师拘役亡魂之傀儡，实则大谬！经吾解剖十余具散落甲胄，发现驱动板甲关节开合者，乃一类酷爱阴暗铁腥、形似淡紫贻贝的群居拟态软体生物。它们沿着旧甲内衬皮革成串附着，伸缩肌束恰如人类肱二头肌，甚至会模仿甲胄生前主人的惯用剑路以驱赶掠食者。',
      '【后篇：铁匣夹层泛黄家书】吾妻玛格丽特亲启：北关地陷之日，整座三号哨所连同袍泽坠入古迷宫第四层。吾右臂折断，已无力攀回地表，唯将缺角橡叶肩章紧扣胸甲，守住这扇通往地面村落的破损铁门。若他日吾身化泥土、唯有空甲伫立廊间，愿你莫为我垂泪——门后麦田安好，我便算守完了这最后一班岗。——永远爱你的罗兰。',
      '【学者补记】奇哉！第四层东廊确有一具缺角橡叶肩章之独臂活动铠甲，凡遇迷路樵夫与采药村民皆默然让道，唯见魔物靠近便挥钝剑死战。若以艾草浓烟缓熏甲缝，可不伤甲胄而驱散软体虫群，取回甲内遗物。'
    ],
    unlocksWorldFlag: 'lore_saga03_living_armor_garrison_letter_read',
    grantsSpellId: null,
    revealsPuzzleHint: '面对第四层独臂橡叶肩章活动铠甲切勿强劈，燃艾草烟束可令寄生软体虫退散并拾回刻名婚戒。',
    tacticalBonus: {
      vsArchetype: 'living_armor_colony_queen',
      attackBonus: 2,
      damageBonus: 3,
      label: '甲缝肌束贯穿 +2/+3'
    },
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 3,
      standingGain: 10,
      note: '寻回四十年前北关陷落守军遗书，白银军塞老将肃然敬礼。'
    },
    xpReward: 60
  },
  {
    id: 'book_59_mimic_breeding_contraband_ledger',
    title: '《寄居宝箱怪饲育与税银掉包密账》',
    author: '黑浪私掠账房“算盘”吉米',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    foundInSubterraneanHouseType: 'submerged_shipwright_cellar',
    propSurface: '迷宫第三层半沉船匠窖屋空朗姆酒桶底',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -252.0, y: -19.5, z: 52.0 },
    pages: [
      '五月十二日晴：老大这招“狸猫换银箱”真是神鬼莫测！咱们把迷宫三层抓来的幼年寄居宝箱怪饿上三天，塞进按照四国关税官箱一比一打造的铁箍樟木壳里，再往箱底垫两块涂了咸鱼油的铅锭。税关老爷们贴上火漆封条锁进金库，一到半夜子时，宝箱怪闻见栈桥下咱们敲响的三声铜鱼梆子，自己就会顶开库房窗户，迈着八条毛茸茸的节肢大摇大摆爬下海崖！',
      '六月初三急报：坏事了！七号箱那头贪吃鬼把隔壁装着真金镑的晨辉王室军饷箱连箱带锁吞进了肚皮，体重暴涨两百斤，卡在铁荆税关南坡排水沟里动弹不得！更糟的是灰帆驿盟的巡路驼队已经起了疑心，喂箱子时千万记得戴厚铁手套，阿三昨天就被啃掉了半截袖子！'
    ],
    unlocksWorldFlag: 'lore_saga04_mimic_smuggling_ledger_read',
    grantsSpellId: null,
    revealsPuzzleHint: '辨识伪装关税官箱：往锁眼滴半滴咸鱼油或敲击铜梆三下，宝箱怪必伸出伪足露馅。',
    tacticalBonus: {
      vsArchetype: 'mimic_hermit_king',
      secondaryArchetype: 'hoard_scarab_broodmother',
      attackBonus: 2,
      damageBonus: 3,
      label: '木壳铰链弱点 +2/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 3,
      standingGain: 12,
      note: '破获困扰四国税关半年的“长脚逃跑银箱”悬案，商盟重金酬谢。'
    },
    xpReward: 55
  },
  {
    id: 'book_60_quicksilver_mirror_cockatrice_atelier',
    title: '《凹面镜与石化逆转考》',
    author: '盲眼银镜匠 托比亚斯·微光',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    foundInSubterraneanHouseType: 'sunken_glassblower_atelier',
    propSurface: '迷宫第三层半沉玻璃吹制坊退火砖炉台',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: 229.0, y: -21.0, z: 41.0 },
    pages: [
      '世人皆传鸡蛇兽双目蕴含死咒，凡对视者立化顽石。然吾年轻时冒死潜入石化峡谷实测，方知其并非视线诅咒，而是鸡蛇兽振翅嘶鸣时，喉囊喷射出肉眼难辨的微细灰白硅化雾滴，辅以其冠羽闪烁的偏振紫光催化，瞬息令生物表皮钙化硬结。正因如此，谷中那十二名结阵掩护樵夫撤退的守林骑士，纵成石像亦面带安详，内脏生机实则被封存于石壳假死之中！',
      '欲救石像骑士，单靠铁锤敲击必致肢体碎裂。须以吾吹制坊特炼之“秘银水银弧面盾镜”，迎着鸡蛇兽母体喷吐紫光之刹那，以四十五度仰角将催化光束逆向漫反射回石像胸口，再泼洒温热的黄金乡麦芽醋膏，石壳便会如春冰般寸寸剥落。吾双目虽因昔年试镜受灼而盲，此镜模却已留在第三层旧坊炉台之上，静待仁勇之士取用。'
    ],
    unlocksWorldFlag: 'lore_saga05_cockatrice_mirror_notes_read',
    grantsSpellId: null,
    revealsPuzzleHint: '石化峡谷解救法：持水银弧面镜盾以四十五度角折射紫光，配合温麦芽醋膏即可无伤解封骑士石像。',
    tacticalBonus: {
      vsArchetype: 'cockatrice_alpha_matriarch',
      attackBonus: 3,
      damageBonus: 2,
      label: '偏振镜盾防石化 +3/+2'
    },
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 3,
      standingGain: 12,
      note: '提供无伤解救石化守林骑士团之秘法，荒野守望奉若再生父母。'
    },
    xpReward: 60
  },
  {
    id: 'book_61_dullahan_headless_paladin_vestry_vow',
    title: '《白百合封门誓书》',
    author: '沉钟前任告解神父 约瑟夫',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    foundInSubterraneanHouseType: 'sunken_chapel_vestry',
    propSurface: '迷宫第五层沉没礼拜堂牧师更衣室暗龛',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -158.0, y: -35.0, z: 129.0 },
    pages: [
      '永叹历五百四十年霜月，深渊魔潮自第五层裂口汹涌上涌。白百合圣骑士团长凯乌斯率三十死士断后，亲手自内侧熔断青铜封门巨闸，孤身挡在万千魔军之前。彼立下至死不渝之血誓：“纵使吾颅坠地、双目不见晨星，只要外门圣剑石座尚存一息辉光，吾之躯壳亦当横剑巡守此界，不令一卒越雷池半步！”',
      '百年岁月残酷无情。深渊瘴气侵蚀了凯乌斯的无头遗躯，魔王军将其编为所谓“第七干部·无头统帅杜拉汉”，令其在断剑荒原日夜游荡。然而无人知晓，这具令盗匪闻风丧胆的无头黑甲骑士，百年来从未踏入人类村落一步，他每一次挥剑斩杀的，皆是试图自裂谷暗道爬向地表的深渊魔物！',
      '若后世旅人于断剑石座前遇此悲壮英魂，请莫以亵渎亡灵之火焚其残甲。只需自其胸甲内衬取下那枚蒙尘的银百合圣徽，轻轻归还于地表圣剑石座凹槽，并诵念“守夜已毕，晨曦归来”，这位守关百年的老骑士便可安然卸甲长眠。'
    ],
    unlocksWorldFlag: 'lore_saga06_dullahan_vestry_vow_read',
    grantsSpellId: null,
    revealsPuzzleHint: '将银百合圣徽嵌回断剑冢圣剑石座并宣告“守夜已毕”，可令无头骑士杜拉汉平息执念、赠剑安息。',
    tacticalBonus: {
      vsArchetype: 'dullahan_oathbound_commander',
      attackBonus: 2,
      damageBonus: 3,
      label: '旧日圣誓共鸣 +2/+3'
    },
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 3,
      standingGain: 12,
      note: '还白百合圣骑士团长百年忠魂以清白，沉钟修道院举院鸣钟致敬。'
    },
    xpReward: 65
  },
  {
    id: 'book_62_mandrake_acoustics_and_beeswax_earmuffs',
    title: '《根茎共鸣与蜂蜡耳罩》',
    author: '迷雾泽寨草药女巫 薇薇安',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    foundInSubterraneanHouseType: 'buried_greenhouse_conservatory',
    propSurface: '迷宫第二层半沉彩窗温室花房育苗石台',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -81.0, y: -14.5, z: 229.0 },
    pages: [
      '切莫轻信市井坊间“拴黑狗拔曼德拉草”之残忍蠢法！狗命亦是性命，况且受惊惨嚎拔出之曼德拉草，根须紧缩发苦，药效十去其八。吾在第二层半沉温室潜心观测三载，发现曼德拉草之所以在出土瞬间发出高频尖啸，实乃其颈部气囊受气压骤变挤压所致；而每逢子夜满月，成熟草群更会借地下菌丝网彼此应和，唱出令活人狂笑脱力昏厥的“午夜多声部合唱”。',
      '破解之道温和且优雅：取敕勒羊毛毡两层，中夹融化的古橡野蜂蜡与软木碎屑，缝制成紧贴耳廓的“双层蜂蜡隔音耳罩”；拔草前先以温热红茶浇灌土垄令其根须舒展微醺，再趁其打嗝吐气之际轻巧提根，所得人形灵根非但毫无怨气，煮汤更带清甜参香！'
    ],
    unlocksWorldFlag: 'lore_saga07_mandrake_earmuff_notes_read',
    grantsSpellId: null,
    revealsPuzzleHint: '采收百年曼德拉草前须佩戴蜂蜡羊毛耳罩，并以温红茶润土，即可免受尖啸震慑。',
    tacticalBonus: {
      vsArchetype: 'elder_choir_mandrake',
      attackBonus: 3,
      damageBonus: 2,
      label: '蜂蜡隔音护耳 +3/+2'
    },
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 2,
      standingGain: 8,
      note: '推广无伤采收镇魂曼德拉草之良法，药庐伤患尽获良药。'
    },
    xpReward: 50
  },
  {
    id: 'book_63_icebound_cabin_almiraj_rescue_diary',
    title: '《雪崩第七日炭笔书》',
    author: '北境测绘员 亨利克',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    foundInSubterraneanHouseType: 'icebound_trapper_cabin',
    propSurface: '迷宫第四层冰封猎人木屋熄灭壁炉石沿',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 82.0, y: -26.0, z: -141.0 },
    pages: [
      '被暴雪与冰川断层封在地下裂隙木屋的第七日，干粮仅余半块沙棘麦饼。本以为绝无生理，昨夜烟囱通风管却忽有清脆叩击——竟是一只额生螺旋金角的霜原一角兔（巴图驼头喂熟的信使兔“雪团”）顺着冰缝钻了进来！这小家伙额前金角能感知十里外气压微震与雪层空腔，从不踏入雪崩虚雪半步。',
      '我将求救坐标与剩余氧气估算写在桦树皮上塞入它颈间铜信筒，并把最后半块沙棘饼掰碎喂它。雪团三蹦两跳钻回上方冰洞去了。若巴图大叔的双峰重驼队果真循着一角兔梅花足迹赶来冰原北坡，只需在三棵枯松连线中点向下凿穿四尺薄冰，便是我们藏身的通风竖井！'
    ],
    unlocksWorldFlag: 'lore_saga08_almiraj_cabin_diary_read',
    grantsSpellId: null,
    revealsPuzzleHint: '雪山冰洞搜救点：循一角兔足迹至北坡三棵枯松连线中点，凿开四尺薄冰即可救出测绘队。',
    tacticalBonus: {
      vsArchetype: 'avalanche_frosthide_yeti',
      attackBonus: 2,
      damageBonus: 3,
      label: '雪层空腔预判 +2/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 3,
      standingGain: 10,
      note: '联手敕勒双峰驼帮与一角兔信使完成雪山绝境救援，传为北境佳话。'
    },
    xpReward: 55
  },
  {
    id: 'book_64_slime_digestive_enzyme_aqueduct_report',
    title: '《暗渠凝胶净水方案》',
    author: '市政水务见习官 莱纳斯',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    foundInSubterraneanHouseType: 'sunken_dyeworks_stonehouse',
    propSurface: '迷宫第一层半沉染坊石屋青石滤水池畔',
    settlementId: 'anchor_high_town',
    worldPos: { x: 175.0, y: -8.5, z: -88.0 },
    pages: [
      '长久以来，冒险者公会总将第一层浅迷宫的翠玉史莱姆列为最低阶清剿练手杂兵，殊不知若无这群默默吞食腐殖质、重金属染渣与病菌胞囊的胶质小生灵，王都下城区二十万居民饮用的暗河井水早已腐臭成疫！吾在这间沉入地底的旧染坊做了四十组对照水缸实验：凡投放三只温和翠玉史莱姆之浑水缸，十二时辰后水质澄澈甘冽，连顽固茜草铅毒亦被其体内晶核分解为无害白砂。',
      '唯一需警惕者，乃非法炼金作坊倾倒强酸废液催生出的“暴走黑泥聚合体”——正是那些黑泥败坏了翠玉史莱姆的名声！只要清除黑泥污染源，并在王都暗渠每隔五十步砌筑一处投喂麦麸的石格栖息槽，翠玉史莱姆便会乖巧驻留滤水，化害兽为护城功臣！'
    ],
    unlocksWorldFlag: 'lore_saga09_slime_purification_report_read',
    grantsSpellId: null,
    revealsPuzzleHint: '切勿伤害暗渠石槽内泛翠绿微光的温和净水史莱姆；投喂一把麦麸可获其吐出的纯净秘银砂。',
    tacticalBonus: {
      vsArchetype: 'corrosive_sludge_amalgam',
      attackBonus: 3,
      damageBonus: 3,
      label: '酸碱中和破核 +3/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 10,
      note: '促成王都暗渠史莱姆生态净水工程，下城区百姓拍手称快。'
    },
    xpReward: 50
  },
  {
    id: 'book_65_living_dungeon_unmovable_ashlar_blueprint',
    title: '《活体迷宫自愈砌体图》',
    author: '初代迷宫营造司总匠师 巴尔萨泽',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    foundInSubterraneanHouseType: 'buried_masons_guildhall',
    propSurface: '迷宫第五层半沉石匠行会厅巨型石制绘图桌',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -226.0, y: -34.0, z: -191.0 },
    pages: [
      '凡入吾迷宫之盗墓客，常妄想以火药炸穿承重墙走捷径，却不知每至子夜三刻，“清道夫石像群”便会自墙根暗槽涌出，分泌速凝硅质灰浆将一切破损砖块分毫不差地砌回原位——甚至连夹在墙缝里的贪婪盗贼也会一并砌成浮雕！此即营造司最高铁律：“主拱之砖，不可强移；顺脉抽楔，万门自开。”',
      '吾在每一道看似死路的坍塌回廊左壁第七列腰线处，皆留有一块刻着细微燕尾榫印的“活楔副砖”。切忌用蛮力轰击主砖，只需以木槌轻敲活楔副砖三次再向内平推半寸，清道夫魔像便会判定此处进入“官方检修规程”，非但不加攻击，反而会主动替你搬开挡路乱石、引路直达藏宝内室！'
    ],
    unlocksWorldFlag: 'lore_saga10_unmovable_brick_blueprint_read',
    grantsSpellId: null,
    revealsPuzzleHint: '坍塌回廊通行密码：寻找左壁第七列刻燕尾榫印的活楔副砖，轻敲三次内推半寸，清道夫便会主动让路。',
    tacticalBonus: {
      vsArchetype: 'rogue_cleaner_ashlar_golem',
      attackBonus: 3,
      damageBonus: 3,
      label: '燕尾榫卸力点 +3/+3'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 9,
      note: '破译古迷宫自愈石墙检修规程，秘银发条考古团免去无数塌方伤亡。'
    },
    xpReward: 60
  },
  {
    id: 'book_66_sky_island_draconic_culinary_tablet_translation',
    title: '《风化龙语石板火候考》',
    author: '白桦学院古龙语教授 艾洛温',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    foundInSubterraneanHouseType: 'sunken_astrologer_pantry',
    propSurface: '迷宫第三层半沉星象膳房青铜拓片架',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 271.0, y: -20.0, z: -215.0 },
    pages: [
      '上月自海拔八百米浮空神庙岛坠落、砸穿白桦王都金琴酒馆屋顶的那块焦黑石板，经老夫挑灯夜译七昼夜，满城奥术师原以为是远古毁世禁咒，译出真文却令老夫哭笑不得——这竟是一块上古云巅银龙族招待狮鹫天空骑士盟友的《高山薄氧蜜汁烤肉火候碑》！',
      '古龙语碑文谆谆告诫：“凡于浮空三百丈云端设宴，气压稀薄，沸点骤降，寻常炖煮必夹生难咽。须借雷羽飞龙脱落之导电尾翎引云间细雷，将火山黑曜石板预热至暗樱桃红色，刷涂岩峰野蜜与松针烈酒急炙九息，方得外焦里嫩之云巅龙飨。”老狮鹫“白雪”闻见拓片上的松针蜜香竟激动振翅长鸣，显然它还记得四十年前与主人并肩飞登浮空神庙赴宴的旧梦！'
    ],
    unlocksWorldFlag: 'lore_saga11_draconic_recipe_tablet_read',
    grantsSpellId: null,
    revealsPuzzleHint: '浮空神庙岛祭坛并非血祭台，而是古龙迎宾烤炉：置入野蜜与松针烤肉即可唤醒云端上升热气流。',
    tacticalBonus: {
      vsArchetype: 'skyisle_thunderplume_wyvern',
      attackBonus: 2,
      damageBonus: 3,
      label: '雷羽导电识破 +2/+3'
    },
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 2,
      standingGain: 8,
      note: '纠正古龙语碑文误译乌龙，促成皇家马厩与观星高塔联合高空巡航。'
    },
    xpReward: 55
  },
  {
    id: 'book_67_subterranean_inn_last_reunion_hotpot_diary',
    title: '《团圆双汤火锅手记》',
    author: '晨星先遣队书记官 米拉',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    foundInSubterraneanHouseType: 'subterranean_wayfarer_inn_kitchen',
    propSurface: '迷宫第四层半沉旅舍厨房冷灶铜汤勺旁',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: -9.5, y: -27.0, z: 14.0 },
    pages: [
      '冬至夜，我们在第四层这栋半沉入岩壁的旧驿站厨房生起果木炭火，把向阳河湾老农妇送的铸铁鸳鸯锅架上石灶。清汤格里炖着乳白鲜甜的宝箱怪蟹腿肉与脆嫩走路菇，红汤格里翻滚着铜砧山城捎来的牛油茱萸辣酱。平日里总为战术争执不休的盾卫老马修与精灵女术士伊莲，抢起最后一片吸饱高汤的冻豆腐时竟像孩童般笑出泪花。',
      '我们在迷宫深处出生入死，所求不过是让身后故土的灯火不必熄灭。明日我们便要启程封印更深层的裂隙，特将余下的秘制火锅底料封于青瓷坛内留予后来者。无论你们队伍中有人背负断誓之冤、魔网之惑、祖矿之憾抑或苦修之痛，围坐一锅热汤前把酒言欢吧——吃过同一口铁锅饭的人，便是一辈子的家人了。'
    ],
    unlocksWorldFlag: 'lore_saga12_reunion_hotpot_diary_read',
    grantsSpellId: null,
    revealsPuzzleHint: '在篝火或公会大铁锅以走路菇、巨蟹腿肉与茱萸辣酱同煮，可触发四同伴专属深夜围炉交心剧情。',
    tacticalBonus: {
      vsArchetype: 'nightmare_lute_fiend',
      attackBonus: 3,
      damageBonus: 2,
      label: '围炉羁绊定心 +3/+2'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '带回晨星先遣队平安退役前的团圆手记，冒险者公会上下倍感温暖。'
    },
    xpReward: 55
  },
  {
    id: 'book_68_walking_mushroom_and_kelpie_broth_treatise',
    title: '《魔物本草：走路菇篇》',
    author: `${LEX_FRAN} 与 雷蒙·金勺 合著`,
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_01_golden_country_chef',
    foundInSubterraneanHouseType: 'subterranean_watermill_cottage',
    propSurface: '迷宫第一层入口警卫室干燥木架',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 11.0, y: -6.0, z: -15.0 },
    pages: [
      '初入迷宫的新手常因干粮霉变而困顿，殊不知第一层潮湿砖缝间成群迈步的“走路菇”便是最天然的移动粮仓。切记从菌柄根部一刀平切，留其白色菌丝脚掌放归湿泥，不出半月又能长出新菇，切莫竭泽而渔！菌盖内侧灰褶须先拍打抖落催眠孢粉，下锅干煸至金黄微焦，鲜味胜过松茸三倍。',
      '至于地下暗湖偶见之“水马藻发”，不可生扯，待其浮出水面换气时掷入两颗烤盐栗，水马欣然嚼栗之际便会主动褪下背脊老昆布。以此昆布冷水浸泡吊汤，无需片粒味盐，自有山海至鲜。'
    ],
    unlocksWorldFlag: 'lore_saga01_mushroom_broth_treatise_read',
    grantsSpellId: null,
    revealsPuzzleHint: '保留走路菇菌丝脚掌放归湿土，迷宫安全屋食材袋每日可额外再生鲜菇。',
    tacticalBonus: {
      vsArchetype: 'flamecap_myconid_behemoth',
      attackBonus: 2,
      damageBonus: 2,
      label: '菌褶抖孢常识 +2/+2'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_69_hexagram_leyline_phase_geometry',
    title: '《六芒石环粉笔测绘考》',
    author: '星陨学徒 诺亚 摹刻',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    foundInSubterraneanHouseType: 'sunken_alchemist_spire_study',
    propSurface: '鸦冠东郊古官道六芒石环残碑座',
    settlementId: 'settlement_starfall_observatory',
    worldPos: { x: 242.0, y: 14.0, z: -175.0 },
    pages: [
      '官道三岔口那座长满青苔的六芒星石环，乡民皆传是妖精夜舞圈，唯吾师祖昔年随异界学者星野先生丈量地脉时留有摹本：石环六角各埋有一枚调谐黄铜音叉，实乃测定地下迷宫空间曲率的“基准三角网点”。',
      '星野先生曾持粉笔在石板上画出一只既死又活的箱中之猫以解释跨界叠加态，虽令众学徒满头雾水，但他留下的口诀却极简明：“怀表贴心听三响，东偏北二十三度半，虚空自成坦途。”'
    ],
    unlocksWorldFlag: 'lore_saga02_roadside_hexagram_read',
    grantsSpellId: null,
    revealsPuzzleHint: '路畔六芒石环与第六层炼金塔屋互为空间共轭点，校准刻度即可激活捷径信标。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 2,
      standingGain: 6,
      note: '补全三百年前星野先生野外三角测绘网点记录。'
    },
    xpReward: 45
  },
  {
    id: 'book_70_northgate_garrison_missing_roster',
    title: '《三号哨所抚恤存根》',
    author: '铁荆税关老军曹 哈罗德',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    foundInSubterraneanHouseType: 'buried_garrison_barracks',
    propSurface: '铁荆棘税关城垛值房旧樟木档案柜',
    settlementId: 'dungeon_ironthorn_tollgate',
    worldPos: { x: 74.0, y: 9.5, z: -131.0 },
    pages: [
      '录北关三号哨所失踪军士十二名：伍长罗兰·橡盾，年二十六，新婚三月，佩缺角橡叶铜肩章，妻玛格丽特居麦风村东篱。自那场诡异地陷吞没哨所后，军部屡遣斥候下探，皆被迷宫四层游荡的活动重甲逼退，抚恤金遂按阵亡例发讫。',
      '然玛格丽特大娘四十年来每逢立冬必挎篮来关口送新织羊毛袜，言她夜梦罗兰仍在地下替村人看门，不肯领那块阵亡铁牌。唉，若真有冒险者能入迷宫四层查明橡叶肩章下落，也算了却老军曹我半生心病。'
    ],
    unlocksWorldFlag: 'lore_saga03_northgate_roster_read',
    grantsSpellId: null,
    revealsPuzzleHint: '认出缺角橡叶铜肩章即可确认第四层独臂活动铠甲正是四十年前失踪的伍长罗兰。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 2,
      standingGain: 7,
      note: '核实北关三号哨所失踪袍泽番号，关隘老兵无不感念。'
    },
    xpReward: 40
  },
  {
    id: 'book_71_hermit_mimic_shell_molting_guide',
    title: '《拟态活箱换壳习性考》',
    author: '灰帆博物行商 达尔文·潮歌',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    foundInSubterraneanHouseType: 'submerged_shipwright_cellar',
    propSurface: '灰港潮汐鱼市二楼博物标本柜',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -241.0, y: 4.5, z: 48.0 },
    pages: [
      '宝箱怪绝非天生木箱！其幼体形如软腹寄居蟹，因腹部娇嫩畏光，遂专挑地下迷宫遗落的腐朽木箱、酒桶乃至鎏金棺椁钻入栖身，并分泌仿铜锈胶质伪装锁扣。每当其吞食过多金属硬币导致体型膨胀，便不得不在暗夜寻觅更大的新箱换壳。',
      '切记：无壳裸奔之换壳期宝箱怪最为羞愤暴躁，但若投掷一只空樟木大箱于地，它十有八九会舍弃猎物优先钻箱试穿！至于黑市传闻有人用咸鱼油驯养宝箱怪搬运赃银，老夫只能奉劝一句——莫把食肉寄居蟹当温顺驮驴，小心连账本带手指一并赔进去！'
    ],
    unlocksWorldFlag: 'lore_saga04_mimic_molting_guide_read',
    grantsSpellId: null,
    revealsPuzzleHint: '遭遇巨型宝箱怪时，击碎其箱底铁箍或投掷咸鱼饵料可诱使其缩回箱壳露出铰链破绽。',
    tacticalBonus: {
      vsArchetype: 'mimic_hermit_king',
      attackBonus: 2,
      damageBonus: 2,
      label: '换壳软腹弱点 +2/+2'
    },
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_72_petrified_knights_last_formation_log',
    title: '《翠环西谷巡逻日志：灰雾鸡鸣之晨》',
    author: '守林骑士小队长 加雷斯（绝笔）',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    foundInSubterraneanHouseType: 'sunken_glassblower_atelier',
    propSurface: '石化峡谷入口第一尊持盾石像脚下皮囊',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: 218.0, y: 11.0, z: 28.0 },
    pages: [
      '晨雾里忽闻似鸡非鸡、似蛇非蛇之嘶哑啼声，崖畔野兔瞬息化作灰白卵石滚落溪涧。死伤倒在其次，可怕的是山谷下方正有三十名麦风村采桑妇孺背篓经过！我已令全队十二骑卸下马匹驱往村口报信，吾等持塔盾结成半月铁壁堵死谷口风道。',
      '脚踝已开始泛起冰凉石纹，连握笔指节也渐僵硬。弟兄们无人后退半步，只盼日后若有高明匠师经过，莫把我们当成拦路石偶砸碎了才好——记得替我向橡木桶旅店的玛莎道声歉，欠她的两壶麦酒得晚些年再还啦。'
    ],
    unlocksWorldFlag: 'lore_saga05_petrified_knights_log_read',
    grantsSpellId: null,
    revealsPuzzleHint: '石像群面向谷口风道结阵，表明鸡蛇兽巢穴就在逆风向北五十步的灰岩洞内。',
    tacticalBonus: {
      vsArchetype: 'cockatrice_alpha_matriarch',
      attackBonus: 2,
      damageBonus: 2,
      label: '顺风避雾站位 +2/+2'
    },
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_73_broken_blade_barrow_lily_spur_chronicle',
    title: '《断剑冢守墓夜记》',
    author: '断剑冢老守墓人 约克',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    foundInSubterraneanHouseType: 'sunken_chapel_vestry',
    propSurface: '古战场断剑冢守墓石屋油灯下',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: 34.0, y: 7.0, z: -202.0 },
    pages: [
      '世人皆悬赏讨伐荒原上的“魔王军第七干部杜拉汉”，说他提着幽蓝冥火马灯索人性命。可老朽看墓五十年，亲眼见过无数回——每逢雨夜，那高大的无头黑甲骑士都会独自牵马来到白百合圣剑石座前，笨拙地用披风下摆擦去碑座上的泥污，一坐便是半宿。',
      '前夜他斩杀三头偷袭墓园的食尸鬼后策马离去，马靴上掉下一枚磨得发亮的纯银白百合马刺。老朽认得那徽记，那是百年前为封死五层魔渊而全军覆没的白百合圣骑士团长之物啊！他不是来索命的恶鬼，他是忘了自己已经战死、还在苦等换防号角的老团长！'
    ],
    unlocksWorldFlag: 'lore_saga06_barrow_keeper_note_read',
    grantsSpellId: null,
    revealsPuzzleHint: '在断剑冢石座出示白百合马刺，无头骑士不会主动进犯，反而会指向第五层沉没礼拜堂。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 2,
      standingGain: 7,
      note: '证实断剑冢无头黑骑实为护墓英魂，避免守夜修士误起干戈。'
    },
    xpReward: 45
  },
  {
    id: 'book_74_mistfen_herbalist_tea_soothing_almanac',
    title: '《草泽夜采百草禁忌：会唱歌的根茎》',
    author: '迷雾草泽老药师 柳伯',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    foundInSubterraneanHouseType: 'buried_greenhouse_conservatory',
    propSurface: '迷雾草泽架空木栈药庐晒药竹匾旁',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -72.0, y: 6.2, z: 238.0 },
    pages: [
      '近月灰港药市哄抬曼德拉草根价至五十金一株，引得大批外行佣兵夜闯地下二层废弃温室乱挖一气，结果次日清晨全横七竖八躺在花坛边傻笑抽搐，连佩剑都被走路菇顶走了！',
      '薇薇安那丫头研制的新式双层蜂蜡羊毛耳罩确实灵验，戴上后任凭百株曼德拉草齐唱《葬花咏叹调》亦只如蚊蚋轻哼。切记耳罩不可借予贪婪盗采者，须留给真正懂得“采一留三、红茶润根”的厚道旅人。'
    ],
    unlocksWorldFlag: 'lore_saga07_mistfen_taboo_read',
    grantsSpellId: null,
    revealsPuzzleHint: '向迷雾泽寨药师展示“采一留三”准则即可获赠双层蜂蜡隔音耳罩。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_75_steppe_camel_caravan_snowstorm_code',
    title: '《双峰驼帮风雪行车律》',
    author: '敕勒老驼头 巴图·金铃',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    foundInSubterraneanHouseType: 'icebound_trapper_cabin',
    propSurface: '苍风敕勒金帐大营驼马鞍具架',
    settlementId: 'neutral_enclave_concord_hub',
    worldPos: { x: -685.0, y: 22.5, z: -306.0 },
    pages: [
      '外乡人总以为骆驼只耐瀚海酷暑，殊不知咱敕勒荒原的双峰重驼披着三寸厚的绒毛，踏雪过冰垭比战马还稳当！更要紧的是脖子下那口八斤重的浑厚青铜母铃——风雪封山白茫茫一片时，高音银铃传不出三十步便被风声吞没，唯独低沉铜驼铃的嗡鸣能穿透十里雪幕，为我们驯养的霜原一角兔信使指明驼队方位。',
      '三天前北境大雪崩，亨利克那支测绘小队在四层冰裂隙上方失联，我放出了最机灵的头兔“雪团”去搜寻。只要听见雪团带着铜信筒跑回来蹭驼铃，哪怕顶着十级白毛风，咱双峰驼帮也定要把人平平安安驮回来！'
    ],
    unlocksWorldFlag: 'lore_saga08_camel_snowstorm_code_read',
    grantsSpellId: null,
    revealsPuzzleHint: '摇响双峰驮驼的低频青铜母铃，可立即召回携带求救坐标的一角兔信使“雪团”。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '深谙敕勒驼帮风雪救援规矩，草原牧民视若自家安达。'
    },
    xpReward: 45
  },
  {
    id: 'book_76_royal_sewer_slime_bounty_controversy',
    title: '《市政厅净水凝胶辩录》',
    author: '王都议事厅速记员 佩妮',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    foundInSubterraneanHouseType: 'sunken_dyeworks_stonehouse',
    propSurface: '鸦冠设防边城政务厅公开阅览架',
    settlementId: 'anchor_high_town',
    worldPos: { x: 172.0, y: 8.5, z: -98.0 },
    pages: [
      '今日市政厅吵翻了天！保守派卫队长拍桌要求拨款三百金悬赏彻底剿灭下水道所有史莱姆，理由是贵族夫人们嫌井口偶有绿色果冻状生物探头有伤风雅；而水务见习官莱纳斯竟当堂抱来两罐水——一罐是清剿史莱姆三日后腥臭发黑的贵族街渠水，另一罐则是保留翠玉史莱姆群落的下城甜井水，并当众一饮而尽！',
      '莱纳斯直言真正堵塞暗渠且腐蚀铁栅的，乃城西私设炼金坊偷排废液养出的“黑泥聚合怪”。议长已限期十日查明真相：若能剿除黑泥毒源并取回第一层沉没染坊的实验全卷，市政厅便正式颁布《翠玉净水史莱姆保护令》！'
    ],
    unlocksWorldFlag: 'lore_saga09_municipal_debate_read',
    grantsSpellId: null,
    revealsPuzzleHint: '讨伐暴走黑泥聚合体并保全翠玉史莱姆，可赢取市政厅环保功勋重奖。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_77_clockwork_surveyor_broken_ruler_memo',
    title: '《五层回廊自愈怪谈》',
    author: '秘银发条测量员 芬恩',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    foundInSubterraneanHouseType: 'buried_masons_guildhall',
    propSurface: '碎石水车峡谷驿灰星公会勘探图桌',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 24.0, y: 6.5, z: 22.0 },
    pages: [
      '见鬼了！昨日我们明明用了三桶矮人黑火药炸开了第五层西回廊的封门石墙，还用红漆在断口画了标尺；今晨折返时，整堵花岗岩墙竟严丝合缝地长了回去，连半粒碎石渣都不剩，只有我遗落在墙根的黄铜折尺被整整齐齐叠好放在壁龛里！',
      '索林前辈说古矮人典籍提过初代营造司巴尔萨泽的“清道夫石像与不可移动石砖定律”——这座迷宫根本是一座遵循建筑师密码自我维护的精密活体机关城！总图据说就锁在第五层半沉石匠行会厅的石桌上。'
    ],
    unlocksWorldFlag: 'lore_saga10_surveyor_memo_read',
    grantsSpellId: null,
    revealsPuzzleHint: '切勿再用火药硬炸第五层自愈墙，前往石匠行会厅查阅燕尾榫活楔副砖位置。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_78_grounded_griffon_knight_stable_journal',
    title: '《老狮鹫白雪饲育志》',
    author: '退役天空翼骑兵 科林',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    foundInSubterraneanHouseType: 'sunken_astrologer_pantry',
    propSurface: '晨辉王畿皇家马厩草料阁楼木箱',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 151.0, y: 7.5, z: 141.0 },
    pages: [
      '老搭档“白雪”今年满四十岁了，左翼曾替我挡下霜龙冰锥，如今虽难再披重甲冲锋，每逢晴午却总昂首望着高空那座缓缓漂移的浮空古神庙岛，喉间发出幼雏讨食般的咕噜声。年轻马夫以为它老糊涂了，只有我明白——四十年前我们迫降浮空岛避暴风时，曾尝过岛上古龙遗灶残存的松针岩蜜炙肉余香！',
      '听闻前几日有块刻满龙语的焦黑石板从浮空岛掉进白桦王都酒馆，而迷宫三层半沉的星象膳房里恰好藏着艾洛温教授的对译母本。若在我闭眼之前，能再陪白雪乘上升热气流飞上云端吃一口那道古龙蜜炙肉，此生便再无憾事！'
    ],
    unlocksWorldFlag: 'lore_saga11_griffon_stable_journal_read',
    grantsSpellId: null,
    revealsPuzzleHint: '携破译后的龙语烤肉配方乘狮鹫登临浮空岛，可令老狮鹫重焕青春并获天空骑士秘传羽徽。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_79_homestead_iron_hotpot_heirloom_note',
    title: '《双格鸳鸯铸铁锅帖》',
    author: '河湾农妇 朵拉大婶',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    foundInSubterraneanHouseType: 'subterranean_wayfarer_inn_kitchen',
    propSurface: '风车麦浪农庄聚落灶屋碗柜',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: { x: 93.0, y: 5.5, z: 182.0 },
    pages: [
      '年轻的冒险者哟，看你们队伍里北境硬汉吃不得甜、银月才女嫌牛油腻、矮人猎手无辣不欢、苦修牧师又偏好清淡菌汤，凑在一口单格行军锅里煮饭迟早要闹别扭！十年前那支讨平北峡兽潮的“晨星先遣队”路过我家农庄时也是一模一样的光景，我老伴特意替他们打了一口太极双格生铁鸳鸯锅。',
      '听说他们后来把那口鸳鸯锅留在了迷宫第四层半沉的旧旅舍厨房当传家宝。我家橱柜里还留着同模铸造的副锅与底料方子——拿去吧！在冷冰冰的地底迷宫里，没什么心结是一顿热气腾腾的火锅化不开的。'
    ],
    unlocksWorldFlag: 'lore_saga12_heirloom_hotpot_note_read',
    grantsSpellId: null,
    revealsPuzzleHint: '收集鸳鸯锅底料并在迷宫四层旧旅舍或营火烹煮魔物火锅，可大幅提升四同伴默契与好感。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 40
  },
  {
    id: 'book_80_encyclopedia_subterranean_sunken_houses',
    title: '《长湾地壳沉降考》',
    author: '秘银发条考古团团长 赫尔曼·铜镜',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    foundInSubterraneanHouseType: 'buried_masons_guildhall',
    propSurface: '六盟联合驿站中央沙盘讲台',
    settlementId: 'neutral_enclave_concord_hub',
    worldPos: { x: -212.0, y: 12.8, z: -26.0 },
    pages: [
      '初下深井地下迷宫者，莫不惊异于第二至第六层岩洞间竟嵌着半沉的水车磨坊、彩窗温室、船匠酒窖、卫戍营房乃至整座黄金乡农舍，屋中书桌茶杯犹在，墨迹宛若昨日。实则长湾大地三百年来历经三次“魔网相位沉降”，地表诸多边陲聚落并非毁于战火，而是连同地基被活体迷宫的扩张力场温柔包裹、整栋拖入地底岩层！',
      '正因如此，迷宫每一间半沉民居书桌上的残破手记，都与今日地表酒馆歌谣、驿站白发遗老的念想遥相呼应。翻开那些蒙尘日记吧——你读到的不是死去的古董，而是跨越数十年光阴等待一句回音的鲜活人生。'
    ],
    unlocksWorldFlag: 'lore_v18_subterranean_houses_origin_read',
    grantsSpellId: null,
    revealsPuzzleHint: '留意迷宫各层半沉房屋的建筑形制（水车屋、温室、酒窖、塔屋、营房），屋内书桌必藏跨地域因果线索。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'starfall_arcanists',
      negotiationBonus: 3,
      standingGain: 10,
      note: '阐明三次魔网沉降与地下民居保存机理，奠定V18异界迷宫人文考古基石。'
    },
    xpReward: 65
  },
  {
    id: 'book_81_f2_watermill_detox_scorpion_broth_notes',
    title: '《暗河磨坊脱毒手记》',
    author: `暗河老磨坊主 巴纳比·石轮（附矮人${LEX_FRAN}批注）`,
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_01_golden_country_chef',
    secondarySagaThreadIds: ['saga_09_slime_aqueduct_purification_project'],
    sagaNodeId: 'saga_01_node_3_mill_monster_chef',
    foundInSubterraneanHouseType: 'underground_stream_watermill_house',
    subterraneanHouseAliases: ['subterranean_watermill_cottage'],
    targetStratumFloor: 2,
    propSurface: '迷宫二层暗河水车磨坊屋橡木写字台',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 16.5, y: -18.0, z: -12.0 },
    pages: [
      '魔网沉降把我家磨坊连同半截石坝一并拖进迷宫二层那年，我还道这辈子再磨不成一口好麦粉，只能守着阴冷暗河等死。谁承想水轮照转不误，只是顺流撞进拦污木栅的不再是河鳟，而是挥着紫黑尾钩的迷宫大蝎与成团抱石的走路菇。头一回饿极了劈蝎入锅，苦腥麻舌险些要了老命；后来我学着借水轮落差冲刷石槽，将截去毒针的蝎尾置于活水急流下拍打三刻钟，待残余青紫色苦液尽数冲入下层滤砂池，壳下白肉竟比灰港上等海螯还要弹牙清甜。',
      '更妙的是下层滤池里不知何时聚起一窝通体澄碧的净水史莱姆，与一层青石染坊老本杰明信里夸赞的品种一般无二。它们专爱吞食蝎壳冲下的苦碱与腐叶，吐出的尾水清冽回甘，拿来吊汤连井盐都省了三分。上月有位矮人料理师芙兰借宿敝庐，与一位气度俨然的王都落难老厨师雷蒙彻夜切磋。两人把脱毒蝎壳敲碎炒出红油，下晒干的走路菇蒂、水栖马骨髓与甘蓝芯慢煨两个时辰，掀盖时那股醇厚奶白鲜香硬是把门外巡游的洞穴蝙蝠都馋得落了架。',
      '芙兰临行前替我修好了松动的铸铁水闸，又在灶角留了半罐干昆布粉，嘱咐说凡下迷宫的少年人多半饿着肚子硬撑，若有人寻到这间水车屋，不妨盛一碗热蝎汤暖胃。我把脱毒水门的启闭齿位刻在书桌右侧：顺转三格引急流洗蝎肉，逆转两格可放空副渠，露出一道通往深层旧粮道的检修铁栅。记住，切莫伤害池底那些翠玉色的史莱姆小家伙，整条二层暗河的活水甘甜全仰仗它们日夜辛劳，连碎石驿酒馆吟游诗人传唱的金勺御厨也对这泓清泉赞不绝口哩。'
    ],
    unlocksWorldFlag: 'lore_v18_house_01_watermill_scorpion_broth_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '大蝎尾节须借暗河水轮活水冲刷三刻钟剥离苦碱毒腺，蝎壳炒出红油同走路菇蒂慢熬可化作奶白鲜汤；下层滤槽栖息的翠玉净水史莱姆能彻底分解残毒。',
    mechanismOrPuzzleHint: '顺转水车屋石槽闸柄三格可引活水脱毒，逆转两格排空副渠即可开启通往深层旧粮道的检修铁栅捷径。',
    revealsPuzzleHint: '利用二层暗河水车活水冲刷大蝎毒腺，并保护滤槽内的翠玉净水史莱姆，可熬制回血蝎汤并开启暗渠铁栅。',
    tacticalBonus: {
      vsArchetype: 'dungeon_scorpion',
      secondaryArchetype: 'giant_spider',
      attackBonus: 2,
      damageBonus: 2,
      label: '熟稔节肢魔物尾节毒腺解剖位（命中+2，伤害+2）'
    },
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 8,
      note: '献上迷宫二层水力脱毒法与净水史莱姆活水饮用实录。'
    },
    xpReward: 65
  },
  {
    id: 'book_82_senshi_cast_iron_heat_and_monster_fat_care',
    title: `《${LEX_FRAN}铸铁锅养护录》`,
    author: `矮人魔物料理师 ${LEX_FRAN}`,
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    secondarySagaThreadIds: ['saga_01_golden_country_chef'],
    sagaNodeId: 'saga_12_node_3_sunken_inn_kitchen_reunion_diary',
    foundInSubterraneanHouseType: 'monster_gourmet_safe_camp_lodge',
    subterraneanHouseAliases: ['subterranean_wayfarer_inn_kitchen', 'orc_forager_timber_granary_hut'],
    targetStratumFloor: 4,
    propSurface: '迷宫四层魔物美食安全营屋胡桃木案台',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 24.0, y: -38.0, z: 18.5 },
    pages: [
      '许多初入深层迷宫的年轻冒险者舍得花上百枚金币给剑刃附魔，却任由行囊里的行军铁锅生满红锈，实在叫人痛心！须知在不见天日的地下第四层，一口养得乌亮润泽的铸铁大锅便是全队性命的压舱石。凡铸铁或精金混锻之锅，万不可用强酸史莱姆原液硬刷，那样会蚀穿铁胎好不容易蓄起的护锅油膜；正确的法子是在每次煎罢火蜥蜴腹脂或双足飞龙胸油后，趁锅壁尚有七分余温，撒入粗岩盐并以晒干的走路菇菌褶反复擦拭，令琥珀色的魔物油脂渗入铁砂微孔。',
      '前些日子我在四层半沉旧旅舍的大厨房歇脚，见石灶上架着一口十年前“晨星先遣队”留下的太极双格生铁鸳鸯锅，铸工正是金穗农庄老铁匠的手笔，可惜久无人烟，隔板焊缝已生了潮斑。我费了半宿工夫替它重新炙火开锅：红汤格以火蜥蜴尾脂爆香矮人辣椒与牛油，专涮筋道耐煮的魔物腱肉；清汤格则用二层水车屋雷蒙老哥秘制的走路菇昆布粉吊底，最宜烫食脆嫩的宝箱怪蟹钳与地热嫩笋，哪怕队伍里有人嗜辣如命、有人忌油喜淡，围坐一锅亦能各得其乐。',
      '我还发觉四层回廊夜里常有拨弦魇魔借冷雾挑动旅人乡愁与猜忌，可只要灶膛里添上两块火蜥蜴余温炭核，锅中红白双汤咕嘟翻滚、辛香蒸汽盈满屋梁，那魇魔便连门槛也不敢踏进半步。所谓伙伴默契，从来不是靠死板的军规捆出来的，而是你替我撇去浮沫、我替你留起锅底最后一片嫩肉的烟火温情。后来者若借用此营屋灶台，切记饭后烘干锅底、薄涂一层火蜥蜴净油，莫辜负了前人留下的这口好锅，待你们凯旋归来时，老夫芙兰再亲自掌勺替诸位烫一锅鲜嫩的红龙嫩肋庆功。'
    ],
    unlocksWorldFlag: 'lore_v18_house_02_senshi_cast_iron_care_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '铸铁锅切忌用强酸史莱姆液刷洗；趁热以粗岩盐与干燥走路菇菌褶擦拭火蜥蜴腹脂，可养成乌亮不粘油膜，红白鸳鸯双汤蒸汽更能宁神驱寒。',
    mechanismOrPuzzleHint: '向四层安全营屋与半沉旅舍石灶投入火蜥蜴炭核烹煮红白鸳鸯火锅，可借辛香热雾驱散拨弦魇魔的致幻冷雾。',
    revealsPuzzleHint: '遵循芙兰开锅法养护双格鸳鸯铁锅并集齐清红双汤底料，可在四层篝火夜话中破除魇魔幻象、凝聚四同伴羁绊。',
    tacticalBonus: {
      vsArchetype: 'magma_salamander',
      secondaryArchetype: 'nightmare_fiend',
      attackBonus: 2,
      damageBonus: 3,
      label: '洞悉火蜥蜴腹腔油脂隔热层与魇魔畏热弱点（命中+2，伤害+3）'
    },
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 2,
      standingGain: 8,
      note: '矮人古法铸铁厨具开锅保养秘录深得铜砧铁匠敬重。'
    },
    xpReward: 65
  },
  {
    id: 'book_83_golden_village_sun_apple_grafting_royal_letter',
    title: '《黄金乡日耀果农家书》',
    author: '黄金乡司果官 奥古斯丁·金枝',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    sagaThreadId: 'saga_01_golden_country_chef',
    secondarySagaThreadIds: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
    sagaNodeId: 'saga_01_node_5_golden_country_banquet',
    foundInSubterraneanHouseType: 'buried_golden_village_farmhouse',
    subterraneanHouseAliases: ['golden_country_farmstead', 'sunken_astrologer_pantry'],
    targetStratumFloor: 5,
    propSurface: '迷宫五层沉没黄金乡农舍花梨木书案',
    settlementId: 'neutral_enclave_concord_hub',
    worldPos: { x: -198.0, y: -52.0, z: -34.0 },
    pages: [
      '大地合拢于头顶的第三十七个年头，五层田庄的穹顶辉光苔藓依旧按古王国的白昼节律明灭，可老果园里的旧种苹果却因失了高空清风而迟迟不肯挂果。我翻出先父与天空浮空岛狮鹫骑士团互通有无时的嫁接旧谱，试着将耐阴的地热甘露野棠作砧木，把仅存的七枝“日耀金苹”穗条以蜂蜡麻布斜接其上，又引温泉支渠绕树根盘旋三匝。今秋揭开麻布，枝头竟真结出了通体澄金、切开内蕴琥珀星纹蜜心的饱满果实，酸甜清香与昔年王都秋祭时分毫不差！',
      '夹在谱册末页的，还有大沉降前夜先王亲笔赐予司果署的火漆家书。王在信中叹道：“若魔网坍缩终不可免，宁舍地上金銮冠冕，亦要护住五层地热麦田与百果母株；待百年后裂隙重开，子孙不必以刀兵向世人证我正统，只消端出一盘日耀金苹佐炙肉、一盅甘露麦酒款待远客，世人自知黄金乡仁厚家风未绝。”读至此处老泪纵横，方知当年宫廷御膳房与天空翼骑兵世代共守的龙语蜜炙古方，根子原在这片地下果园。',
      '近来果园深处那头看守泉眼的甘露九头蛇愈发躁动，幸得一位自王都流放而来的白发老御厨雷蒙携矮人挚友芙兰寻至田庄。雷蒙先生仅凭鼻端一嗅，便认出日耀苹果果胶正是软化高空飞龙与深层蛇颈韧肉的无上妙品，更按古龙语星象膳谱将鲜果捣泥、调入坠星云崖松针蜜，隔着温热石板慢炙出满园异香。我将果园地热灌溉水门的昼夜启闭刻度抄录于案角，愿后来旅人善待满园嘉木，莫折损了先王留予人间的最后一片暖阳，若有朝一日老狮鹫再掠过坠星云海，记得替老朽捎去两颗新摘的金苹。'
    ],
    unlocksWorldFlag: 'lore_v18_house_03_golden_apple_royal_letter_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '日耀苹果须嫁接于地热甘露野棠砧木并借辉光苔藓节律挂果；琥珀蜜心果泥调和云崖松针蜜，可在低温石板慢炙中彻底软化飞龙与九头蛇韧肉。',
    mechanismOrPuzzleHint: '依案角记载的昼夜温差刻度启闭五层黄金乡田庄地热水门，可恢复果园甘露活水并安抚看守泉眼的甘露九头蛇。',
    revealsPuzzleHint: '旧王家书与嫁接谱印证了黄金乡御膳房与天空岛龙语蜜炙食谱同源，日耀金苹蜜酱正是五层百味终宴的核心辅料。',
    tacticalBonus: {
      vsArchetype: 'ambrosia_hydra',
      secondaryArchetype: 'wyvern',
      attackBonus: 2,
      damageBonus: 2,
      label: '通晓甘露果园伴生九头蛇与飞龙的温差休眠习性（命中+2，伤害+2）'
    },
    factionLeverage: {
      factionId: 'high_town_nobility',
      negotiationBonus: 3,
      standingGain: 10,
      note: '先王沉降前夜亲笔恤农家书足以佐证黄金乡仁政遗脉。'
    },
    xpReward: 70
  },
  {
    id: 'book_84_geothermal_smith_hoshino_escapement_sketch',
    title: '《十九钻擒纵轮拆解图》',
    author: '地热炉匠 巴尔德·赤砧',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    secondarySagaThreadIds: ['saga_10_dungeon_cleaner_unmovable_brick_cipher'],
    sagaNodeId: 'saga_02_node_3_guild_pocketwatch',
    foundInSubterraneanHouseType: 'dwarven_geothermal_forge_hut',
    subterraneanHouseAliases: ['dwarven_geothermal_smithy_cabin', 'clockwork_survey_field_tent', 'sunken_alchemist_spire_study'],
    targetStratumFloor: 4,
    propSurface: '迷宫四层矮人地热锻炉小屋青铜绘图桌',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: 142.0, y: -41.0, z: -168.0 },
    pages: [
      '以铜砧先祖的胡须起誓，我巴尔德在四层地热火脉旁打了六十年精金齿轮，却从未见过如此违背常理又精妙绝伦的袖珍造物！上旬灰星公会的霍勒斯老友托人送来一只停摆的银壳圆怀表，说是测绘员在浅层裂隙六芒古环旁拾获的遗物。我架起三倍水晶目镜旋开底盖，里头竟无半点奥术符文或魔石碎屑，唯有一根薄如蝉翼的蓝钢游丝，牵引着十五齿叉瓦擒纵轮与十九颗针尖大小的合成红宝石轴承咬合运转！',
      '起初我以为那十九颗红宝石是某种微型火系魔核，置于地热测魔砧上试了半宿却毫无魔网波动——后来用分厘卡尺逐一测算轴尖倾角才恍然大悟：造表之人竟纯粹凭借几何切线与刚玉极滑的表面，将钢铁机芯的摩擦损耗压到了近乎为零！表盖内侧用极细钢针刻着一行异界字母“19-JEWEL SEikosha”与汉字签名“星野诚一”，字迹端方克制，倒与五层初代石匠行会蓝图角落那些用公制毫米标注的神秘辅助线如出一辙。',
      '我借地热排风道壁附生的恒温硫磺火绒藓托住表芯，用极细鲸油洗净卡在四番轮间的石英微尘，游丝重新弹动的一瞬，每秒五振的清脆滴答声竟与六层沉没观星尖塔传来的相位脉动严丝合缝！我在羊皮纸背面按十比一比例描下了全套双圆盘擒纵拆解图：若将每秒五振换算成七十二度相位步进角，恰是解开六层召唤阵逆向校验锁的钥匙。这位名叫星野的异乡学者当年定是揣着这枚故乡怀表，在幽暗地底独自丈量归途的吧，只盼后世寻获此表的旅人能替他把六层书斋里那封未寄出的家书读完。'
    ],
    unlocksWorldFlag: 'lore_v18_house_04_hoshino_escapement_sketch_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '地热锻炉排风道附生的硫磺火绒藓具备天然恒温除湿之效；异界怀表内的十九颗红宝石并非附魔晶核，而是纯粹依靠刚玉低摩擦系数实现无魔力精准走时。',
    mechanismOrPuzzleHint: '按草图将擒纵轮每秒五振节拍换算为七十二度相位偏角，可精确解锁六层观星尖塔的六芒召唤阵留音晶石。',
    revealsPuzzleHint: '拆解草图证实“星野”怀表系无魔力异界精密钟表，其每秒五振频率正是校准六层异界学者书斋相位仪的关键参数。',
    tacticalBonus: {
      vsArchetype: 'chrono_hound',
      secondaryArchetype: 'clockwork_golem',
      attackBonus: 2,
      damageBonus: 2,
      label: '掌握发条擒纵节拍与相位猎犬扑击时隙（命中+2，伤害+2）'
    },
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 3,
      standingGain: 10,
      note: '十九钻无魔力擒纵轮测绘原稿令铜砧发条工坊叹为观止。'
    },
    xpReward: 70
  },
  {
    id: 'book_85_mushroom_grotto_hermit_mandrake_barometz_notes',
    title: '《蕈窟催眠与剪绒札记》',
    author: '迷雾蕈窟隐士 塞伦·青孢',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    secondarySagaThreadIds: ['saga_03_living_armor_old_veteran'],
    sagaNodeId: 'saga_07_node_3_buried_greenhouse_earmuffs',
    foundInSubterraneanHouseType: 'hermit_alchemist_mushroom_grotto_hut',
    subterraneanHouseAliases: ['mad_alchemist_hermit_tower_house', 'buried_greenhouse_conservatory'],
    targetStratumFloor: 3,
    propSurface: '迷宫三层荧光蕈窟炼金隐士屋石蕈书台',
    settlementId: 'settlement_myconid_grotto',
    worldPos: { x: -164.0, y: -27.5, z: 144.0 },
    pages: [
      '世俗药剂师采收曼德拉草，总爱拴一条饿犬强行拔根，害得犬只毙命、草根亦因惊恐痉挛而药性大损，实乃暴殄天物的笨法子！我隐居三层荧光蕈窟与隔壁半沉玻璃花房三十载，夜夜隔窗倾听它们在子时分声部合唱。其实曼德拉草并非嗜血妖物，只是球茎气腔对湿度骤降极度敏感，一旦裸露于干冷空气便会本能震颤声膜发出高频裂魂尖啸；但若事先以温热的迷雾艾草陈茶细雾喷洒苗床，吸饱茶香暖雾的草根被捧出泥土时只会像酣睡婴孩般低声哼鸣。',
      '当然，面对花房中央那株活了百年的领唱草王，单靠艾草雾犹有三分风险，还须仰仗我后院藤架上培育的“植物羊”巴罗梅茨。这种由葫芦状种荚孕育、以翠绿脐带藤连着母土的奇妙魔植，入秋时背脊会生出厚达三寸的洁白植物绒毛，纤维中空多孔，隔音御寒之效远胜地表绵羊毛。每逢朔月我便以温盐水擦拭其蹄角，轻剪外层蓬松白绒，拌入半融野蜂蜡压制成双层护耳罩，戴上后莫说曼德拉草齐唱，便是矮人爆破队在耳畔开山亦只如蚊蚋轻吟。',
      '四十年前北关三号营房尚未沉降时，常有年轻戍卒拿干粮来我窟前换巴罗梅茨绒毛缝制冬袜内衬，其中有个叫罗兰的独臂小伙子最是厚道，每次总多留两束晒好的北坡野艾草，说是他新婚妻子玛格丽特亲手扎的。如今营房沉入四层，我年纪大了走不动陡梯，便把三副蜂蜡植物绒耳罩与剩余艾草茶砖留在花房与蕈屋案头。若有采药学徒或寻亲旅人路过，尽可取用；只求剪取巴罗梅茨白绒时切莫伤及连接母株的脐带青藤，来年它还会结出带着奶香的甘美果肉，炖汤炙烤皆宜，正是迷宫三层赐予守规矩之人的温柔馈赠呢。'
    ],
    unlocksWorldFlag: 'lore_v18_house_05_mandrake_barometz_notes_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '植物羊巴罗梅茨的中空绒毛拌入野蜂蜡可制成隔绝高频尖啸的护耳罩，不可剪断其脐带青藤；温热迷雾艾草茶雾能让拔土时的曼德拉草安然酣睡而不损药效。',
    mechanismOrPuzzleHint: '先佩戴案头的巴罗梅茨蜂蜡耳罩，再以温热艾草茶雾喷洒三层花房苗床，即可无伤采收百年曼德拉草王并保全伴生菌群。',
    revealsPuzzleHint: '札记不仅给出抵御曼德拉草午夜合唱的蜂蜡植物羊绒耳罩制法，更提及四十年前守城老兵罗兰曾用妻子扎的野艾草来此换取御寒冬袜绒衬。',
    tacticalBonus: {
      vsArchetype: 'mandrake_screamer',
      secondaryArchetype: 'myconid_spore_lord',
      attackBonus: 2,
      damageBonus: 2,
      label: '熟悉曼德拉草高频声囊结构与植物羊绒隔音法（命中+2，伤害+2）'
    },
    factionLeverage: {
      factionId: 'myconid_conclave',
      negotiationBonus: 3,
      standingGain: 10,
      note: '温雾催眠采收与巴罗梅茨无损剪毛札记赢得蕈人聚落高度信赖。'
    },
    xpReward: 65
  },
  {
    id: 'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary',
    title: '《沉没水闸共居日记》',
    author: '旧运河守闸人 托马斯·铜匙',
    category: BOOK_CATEGORIES.CHRONICLE,
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    secondarySagaThreadIds: ['saga_09_slime_aqueduct_purification_project'],
    sagaNodeId: 'saga_04_node_3_shipwright_mimic_hatchery',
    foundInSubterraneanHouseType: 'sunken_canal_lockkeeper_cabin',
    subterraneanHouseAliases: ['submerged_shipwright_cellar', 'sunken_canal_bell_chapel', 'sunken_dyeworks_stonehouse'],
    targetStratumFloor: 2,
    propSurface: '迷宫二层沉没运河水闸看守小屋航海日志桌',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -245.0, y: -19.5, z: 112.0 },
    pages: [
      '老船匠派克总笑话我孤身守着二层这处半淹的旧运河水闸发了疯，竟把几只宝箱怪当看家护院的猎犬养在船台底下。外人只当宝箱怪是巫师造出的吃人木匣，日久共居才知它们压根是长着八条扁平步足与一对巨螯的陆生寄居甲壳兽！幼体脱壳后腹肉娇嫩畏光，专挑樟木衣箱或橡木酒桶钻进去分泌胶质拟态铜锁；只要你不冒失伸手去抠它的伪装锁舌，每逢退潮丢几尾咸鱼干过去，它们甚至会乖巧地替水闸铁链夹除烦人的藤壶。',
      '真正教我起疑的是近三个月每逢朔望大潮，上游一层染坊净水渠泄下的清流刚漫过二号闸门，便有十来只背着灰港海关制式樟木税银箱的大号宝箱怪排成一列，贴着渠底青石板悄无声息地往黑水湾海蚀洞方向爬去！我趁夜用守闸长钩敲了敲领头那只木箱，左三下右一下的官仓验箱暗拍刚落，那家伙竟条件反射般掀开半寸箱缝吐出一串咸水泡泡——里头码得整整齐齐的全是铸着四国盟印的官银锭，箱底还垫着防潮油布！',
      '直到昨夜撞见灰帆走私团的水手往闸口撒风干沙丁鱼引路、又在岔道口涂抹刺鼻薄荷油驱赶宝箱怪转向，我才彻底看破这桩瞒天过海的走私奇案：派克那老小子在隔壁淹水船窖按税关官箱尺寸定制空壳，趁宝箱怪春秋换壳时诱其寄居，再借潮汐暗河把整箱官银自己“走”出灰港关卡！我偷偷扣下一只刚蜕下的巨螯试着以薄荷盐水浸去麻筋、隔水清蒸，那雪白蟹肉竟鲜甜得赛过北海帝王蟹，走私账期与潮汐闸位我也一并记在此册，倘若灰港税关的贾尔斯老巡检肯下迷宫一查，定能人赃并获、肃清海疆。'
    ],
    unlocksWorldFlag: 'lore_v18_house_06_lockkeeper_mimic_diary_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '宝箱怪实为嗜居樟木箱壳的大型寄居甲壳生物，厌恶薄荷油气味而贪食咸鱼干；蜕壳期取其大鳌以薄荷盐水浸泡去麻后清蒸，肉质雪白鲜甜宛若深海帝王蟹。',
    mechanismOrPuzzleHint: '以铁匙按“左三右一”轻叩木箱可鉴别真伪，在运河水闸岔口涂抹薄荷油即可截停灰帆走私团的运银宝箱怪队列。',
    revealsPuzzleHint: '日记揭露灰帆走私团在二层船窖定制假官银箱供宝箱怪换壳寄居，借大潮暗河与咸鱼薄荷气味诱导偷运灰港关税白银。',
    tacticalBonus: {
      vsArchetype: 'mimic',
      secondaryArchetype: 'smuggler_corsair',
      attackBonus: 3,
      damageBonus: 2,
      label: '识破宝箱怪樟木锁舌伪装与铰链换壳软肋（命中+3，伤害+2）'
    },
    factionLeverage: {
      factionId: 'greyhaven_admiralty',
      negotiationBonus: 3,
      standingGain: 10,
      note: '提供灰帆走私团利用二层沉没水闸驱使宝箱怪偷运官银的潮汐铁证。'
    },
    xpReward: 65
  },
  {
    id: 'book_87_watchman_gatehouse_veteran_ring_living_armor_warning',
    title: '《老兵婚戒与空甲警示》',
    author: '四层古门楼守夜人 康拉德·铁灯',
    category: BOOK_CATEGORIES.BESTIARY,
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    secondarySagaThreadIds: ['saga_07_mandrake_midnight_choir_earmuffs'],
    sagaNodeId: 'saga_03_node_3_sunken_barracks_letter',
    foundInSubterraneanHouseType: 'ancient_watchman_gatehouse',
    subterraneanHouseAliases: ['buried_garrison_barracks', 'sunken_royal_stone_cottage'],
    targetStratumFloor: 4,
    propSurface: '迷宫四层古守门人卫楼值班石桌',
    settlementId: 'anchor_faction_keep',
    worldPos: { x: 88.0, y: -39.0, z: -136.0 },
    pages: [
      '谨告所有踏入第四层北关沉降区的冒险者：切莫将游荡在半塌卫戍营房门廊外的活动铠甲统统视作亡灵邪祟挥锤猛砸！老夫守着这栋古门楼观察了整整二十年，早已摸清它们的底细——所谓活动铠甲，实乃数百只形如贻贝肉足的群居软体拟态魔物，顺着板甲铆钉缝隙钻入空甲壳内壁，彼此首尾扣连充当肌腱，借金属外壳抵御天敌。每当老甲壳锈蚀破损，软体群落便会分裂出幼体爬向武器架上的备用胸甲与头盔，形成看似整建制巡逻的甲胄队列。',
      '然而营房东侧廊柱下那具左臂空悬、右肩佩着缺角橡叶铜章的旧制步兵铠甲却与众不同。寻常活动铠甲见火光便举戟扑杀，唯独它每逢整点便按四十年前北关戍卫步点绕营门巡行三周，遇上迷途采药人非但不伤分毫，还会举起独臂指向安全的古门楼石阶。上月它替我挡下一块落石时铁护手微微震裂，我借提灯微光瞥见护手掌心内壁竟死死嵌着一枚磨得发亮的黄铜婚戒，戒圈内侧刻着细小字迹：“罗兰致挚爱玛格丽特，待麦熟归家”。',
      '我与寄宿营房的生态学者欧内斯特核对过军需残册，方知四十年前大沉降瞬间，独臂老兵罗兰为顶住坠落的营门铁闸力竭殉职，肉身虽早化尘土，那群钻进他遗甲的拟态软体却受铜戒上残存的强烈守护执念浸染，替老兵把这班未能换防的夜哨一守就是四十载！若有人愿替老兵送戒归乡，千万别用钝器硬砸甲壳；我向三层蕈窟隐士讨教过，只需点燃一束麦风村常见的干野艾草熏向护颈甲缝，软体群落嗅到艾烟便会温顺缩回剑鞘脱壳，保准不伤那枚婚戒分毫，也好教地表苦等了四十个寒冬的老妇人知晓，她的丈夫至死不曾后退半步。'
    ],
    unlocksWorldFlag: 'lore_v18_house_07_watchman_living_armor_warning_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '活动铠甲并非死灵，而是依附金属甲壳内壁分裂繁殖的群居软体拟态生物；其神经束极畏高浓度干野艾草烟熏，受烟后便会温和脱壳退入剑鞘休眠。',
    mechanismOrPuzzleHint: '对四层营房外佩缺角橡叶肩章的独臂活动铠甲点燃干野艾草束，可无伤取回护手内刻有“致玛格丽特”的黄铜婚戒。',
    revealsPuzzleHint: '警示录阐明独臂活动铠甲因受殉职老兵罗兰的黄铜婚戒执念牵引而守护至今，以干艾草烟熏即可和平剥离软体、奉还遗物。',
    tacticalBonus: {
      vsArchetype: 'living_armor',
      secondaryArchetype: 'animated_halberd',
      attackBonus: 2,
      damageBonus: 3,
      label: '熟知活动铠甲肘腕软体肌群铰接缝与艾烟弱点（命中+2，伤害+3）'
    },
    factionLeverage: {
      factionId: 'border_wardens',
      negotiationBonus: 3,
      standingGain: 10,
      note: '查清北关失踪守军罗兰殉职真相与和平取回婚戒之法，令边防军团肃然起敬。'
    },
    xpReward: 65
  },
  {
    id: 'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher',
    title: '《中继哨站石砖破译稿》',
    author: '灰星地下中继哨长 维克多·星盘',
    category: BOOK_CATEGORIES.CIPHER_LEDGER,
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    secondarySagaThreadIds: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
    sagaNodeId: 'saga_10_node_3_buried_masons_guildhall_blueprint',
    foundInSubterraneanHouseType: 'explorer_guild_relay_outpost',
    subterraneanHouseAliases: ['adventurer_guild_relay_outpost_house', 'buried_masons_guildhall', 'icebound_trapper_cabin'],
    targetStratumFloor: 5,
    propSurface: '迷宫五层冒险者公会地下中继哨站测绘案桌',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: 156.0, y: -51.0, z: -149.0 },
    pages: [
      '矮人爆破工头杜林在酒馆里抱怨“昨天刚炸开的近道今早又长回原样”，并非醉话，而是我们地下中继哨站测绘三年才彻底破译的活体迷宫铁律！每逢子夜人迹敛息，成千上万只背甲扁平如青砖的清道夫硅甲虫便会从踢脚线暗槽涌出，吞食碎石残渣并分泌速凝硅酸盐唾液，严格对照墙壁内嵌的“不可移动基准砖”重新砌合坍塌回廊。任何试图用火药或撬棍强拆基准砖的莽汉，都会在十息之内招来五层失控营造石魔像的雷霆镇压。',
      '幸而隔壁半沉初代石匠行会大厅的司档石偶未曾损毁，我对照玄武岩总图苦熬数月，终于读懂清道夫甲虫触角拍击基准砖的翻转密文：凡砖面阴刻双燕尾榫暗记之第七列母砖，既是迷宫自愈砌体的坐标原点，亦是历代营造师预留的检修旋门！只要不在砖缝残留火药硫味，改用敕勒双峰驼商帮赠送的防冻驼蹄脂混合粗岩盐薄涂砖缘，再以小铜锤按“三短、一顿、一长”的石匠收工节拍轻叩拱心母砖，硅甲虫群便会将其识别为最高优先级维护口，齐力翻转侧墙让出暗道。',
      '上月北境铁荆关突遭百年暴风雪，三层北坡竖井猎人木屋被雪崩封死，正是靠巴图老驼头驯养的金角一角兔“雪团”顺着这条刚破译的基准砖通风暗道钻至五层哨站报信，我们才得以将热汤、炭砖与驼毛毯及时送达受困测绘队手中！我将一至五层所有中继哨站与地面驿道的基准砖叩击坐标绘于末页，愿后来冒险者善用石匠先贤的智慧，切莫再拿蛮力与活体砖墙硬拼了，须知读懂迷宫呼吸节律之人，脚下处处皆是先辈石匠留下的坦途。'
    ],
    unlocksWorldFlag: 'lore_v18_house_08_relay_cleaner_brick_cipher_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '清道夫硅甲虫依靠吞食碎岩分泌速凝硅酸盐重塑回廊，是迷宫生态的泥瓦匠；它们对火药硫磺极具敌意，却会温和避让涂有双峰驼蹄脂与岩盐的燕尾榫母砖。',
    mechanismOrPuzzleHint: '严禁强撬阴刻双燕尾榫的第七列不可移动基准砖；涂抹驼蹄脂岩盐后以铜锤按“三短一长”叩击，即可令甲虫翻转墙砖开启跨层捷径。',
    revealsPuzzleHint: '破译稿揭示活体迷宫“不可移动基准砖定律”与“三短一长”铜锤叩击口令，并记录了借此暗道配合金角一角兔雪山救援的实绩。',
    tacticalBonus: {
      vsArchetype: 'ashlar_golem',
      secondaryArchetype: 'dungeon_cleaner_swarm',
      attackBonus: 2,
      damageBonus: 2,
      label: '通晓营造石魔像基准榫眼与清道夫甲虫避让密律（命中+2，伤害+2）'
    },
    factionLeverage: {
      factionId: 'adventurers_guild',
      negotiationBonus: 3,
      standingGain: 10,
      note: '献上跨层活体砖墙捷径密文表，令公会地下搜救效率倍增。'
    },
    xpReward: 70
  },
  {
    id: 'book_89_ruined_villa_headless_seventh_general_stele_rubbing',
    title: '《沉没别业残碑拓片》',
    author: '沉没白百合别业守园人 埃德蒙（拓印并跋）',
    category: BOOK_CATEGORIES.FORBIDDEN_LETTER,
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    secondarySagaThreadIds: ['saga_11_sky_island_dragon_recipe_griffon_knight'],
    sagaNodeId: 'saga_06_node_3_sunken_vestry_blood_vow',
    foundInSubterraneanHouseType: 'ruined_noble_courtyard_villa',
    subterraneanHouseAliases: ['ancient_seal_keeper_courtyard_manor', 'sunken_chapel_vestry'],
    targetStratumFloor: 5,
    propSurface: '迷宫五层沉没贵族庭院别业回廊碑拓书案',
    settlementId: 'anchor_sunken_abbey',
    worldPos: { x: -92.0, y: -53.5, z: 168.0 },
    pages: [
      '世人皆传魔王军第七干部“无头统帅杜拉汉”乃背弃圣光、自献头颅的嗜血叛徒，每逢秋雨夜便骑黑马在沉钟修道院外索命；唯独老朽守着五层这座随大沉降坠入地底的白百合家族庭院别业，亲眼见过那具缠满黑焰的躯壳卸甲独坐的模样。百年前深渊裂口暴走之夜，正是我家主人——白百合圣骑士团长凯乌斯大人，在别业回廊与前来助战的天空岛狮鹫骑士长饮罢最后一盏云崖蜜酒，毅然将副官与伤兵尽数推出青铜封门巨闸之外。',
      '当夜封门圣印缺了一道主锚，深渊秽瘴顺着门缝倒灌，若无人自闸门内侧以活体圣血反锁咒印，整座修道院与周边三郡百姓皆将在顷刻间化作枯骨。凯乌斯大人遂拔佩剑斩断自身受瘴气侵蚀的颅颈，将尚存清醒意志的头颅封入祭坛铅匣镇住阵眼，任由无头残躯披上吸纳黑瘴的咒铠，伪作魔王军第七干部驻守五层要冲——只为以魔王军同僚之名拦下一切企图自下而上冲开青铜巨闸的深渊魔军！',
      '每逢旧历秋分，那具无头黑铠总会循着生前习惯走进别业中庭，替枯井旁一丛吸收瘴气而生的幽冥银百合浇上净水，再静静摩挲廊下那方未及立起的家训残碑，直至破晓方提缰离去。老朽年迈体衰，恐一旦合眼便再无人知晓大人百年孤忠，特将残碑背面的封门真名血誓拓印成卷：倘若后世有持银百合马刺的正义之士寻至此处，请采集井畔银百合花露调和坠星云崖蜜涂拭黑铠锁扣，唤出“白百合凯乌斯”之名，助我家大人卸下这副背负百年的沉重铁甲，让白百合骑士团被污名掩埋的忠魂终得安眠于沉钟晨光之下吧。'
    ],
    unlocksWorldFlag: 'lore_v18_house_09_dullahan_villa_stele_rubbing_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '沉没别业枯井畔的幽冥银百合专靠吸纳深渊浊瘴凝结净魂花露；将花露与高空坠星云崖蜜按一比一调和，可温和溶解魔王军咒铠上的怨瘴烙印。',
    mechanismOrPuzzleHint: '携断剑冢银百合马刺至封门祭坛，以幽冥银百合花露擦拭咒铠并诵出真名“白百合凯乌斯”，即可在不毁英灵的前提下解除杜拉汉狂暴黑焰。',
    revealsPuzzleHint: '拓片揭晓魔王军第七干部杜拉汉实为百年前自闸门内侧断首镇印、伪装敌将以阻截深渊魔军的白百合圣骑士团长凯乌斯。',
    tacticalBonus: {
      vsArchetype: 'dullahan_knight',
      secondaryArchetype: 'abyssal_wraith',
      attackBonus: 2,
      damageBonus: 3,
      label: '洞悉无头统帅旧日圣骑剑势收招位与咒铠瘴锁节点（命中+2，伤害+3）'
    },
    factionLeverage: {
      factionId: 'sunken_bell_abbey',
      negotiationBonus: 3,
      standingGain: 12,
      note: '呈交五层沉没别业残碑原拓，彻底洗刷白百合团长凯乌斯百年冤屈。'
    },
    xpReward: 75
  },
  {
    id: 'book_90_stone_cottage_tobias_early_mercury_mirror_draft',
    title: '《盲匠地下试镜旧稿》',
    author: '青年银镜匠 托比亚斯·微光',
    category: BOOK_CATEGORIES.GRIMOIRE,
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    secondarySagaThreadIds: ['saga_08_almiraj_courier_camel_blizzard_rescue'],
    sagaNodeId: 'saga_05_node_3_sunken_glassblower_atelier',
    foundInSubterraneanHouseType: 'subterranean_stone_cottage',
    subterraneanHouseAliases: ['sunken_glassblower_atelier', 'sunken_royal_stone_cottage', 'orc_forager_timber_granary_hut'],
    targetStratumFloor: 3,
    propSurface: '迷宫三层地下青石农舍火炉旁试镜木案',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: -128.0, y: -28.0, z: -142.0 },
    pages: [
      '这是我在搬入三层玻璃吹制大工坊之前，暂居这间半沉青石农舍采炼地热辰砂时的试镜手稿。世人谈鸡蛇兽色变，以为被其灰白雾息扫中便彻底化作死石，实则大谬！上月一只额生金角的一角兔幼崽误闯裂谷，后腿遭鸡蛇兽喷中僵直坠崖，我冒险探身救它时虽不慎被母兽冠羽折射的紫芒灼伤双目，却在摸索着替幼兔敷药时意外发现：所谓石化，不过是鸡蛇兽唾腺分泌的速效角质钙化酶封死了表皮毛孔，只要百日之内脏腑微温未绝，便仍有逆转生机！',
      '双眼渐盲的日子里，我凭指尖触觉在农舍小火炉上反复蒸馏三层岩缝渗出的天然水银，终于试出“破石松脂温汞膏”的精准配比：取两钱提纯温汞蒸汽凝露、五钱翠环刺柏鲜松脂与三钱地热硫泉泥慢火搅匀，趁热厚敷于钙化关节，不消半个时辰，那只一角兔幼崽便抖落灰白石壳欢跳着钻出裂隙，临走还用金角亲昵地蹭了蹭我的手背——听说它后来被敕勒驼商巴图收养取名“雪团”，成了北境风雪道上最机敏的引路信使。',
      '至于对付盘踞石化峡谷的那头鸡蛇兽母体，盲眼之人反倒比明眼骑士更占便宜。鸡蛇兽在喷吐钙化雾息前一息，喉囊与额顶冠羽必先聚起一道高频偏振紫光；我在青石屋壁龛里留了一面镀有双层水银锡箔的三十七度球面凹镜，只要将其镶在橡木圆盾正面迎光斜举，母兽射出的偏振石化芒便会原路聚焦弹回它自身脆弱的冠羽晶核！愿后来寻至青石屋的游侠善用此镜，早日救醒翠环林地外那些持盾屹立的无声骑士，老夫虽已双目失明，亦愿在工坊炉火旁静候诸位凯旋的脚步声。'
    ],
    unlocksWorldFlag: 'lore_v18_house_10_tobias_mercury_mirror_draft_read',
    grantsSpellId: null,
    culinaryOrEcologyInsight: '鸡蛇兽石化雾息实为令表皮瞬时钙化锁水的生物酶，百日内生机未绝；以地热提纯温汞凝露调和刺柏松脂与硫泉泥热敷，可令石化肌体完好脱壳复苏。',
    mechanismOrPuzzleHint: '取青石屋壁龛内的三十七度水银锡箔凹面镜嵌于盾面，可在决战中将鸡蛇兽母体的偏振石化紫芒精准反射回其冠羽晶核。',
    revealsPuzzleHint: '旧稿详述了托比亚斯早年为救金角一角兔“雪团”致盲并研制出破石松脂温汞膏与三十七度偏振反光银镜的始末。',
    tacticalBonus: {
      vsArchetype: 'cockatrice',
      secondaryArchetype: 'basilisk',
      attackBonus: 3,
      damageBonus: 2,
      label: '掌握三十七度水银偏振折光角与鸡蛇兽冠羽蓄力征兆（命中+3，伤害+2）'
    },
    factionLeverage: {
      factionId: 'emerald_circle',
      negotiationBonus: 3,
      standingGain: 10,
      note: '献上百日内逆转石化钙化的温汞松脂方，助力翠环林地解救石化骑士团。'
    },
    xpReward: 70
  },
  // V19 R6-08: 12 薄册工坊与百业实用手札 (列表仅展示标题+26字内摘要，正文折叠于阅读抽屉)
  {
    id: 'book_91_blast_furnace_four_zone_fire_manual',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《高炉四温区观火录》',
    author: '铜砧炉主 巴尔德·赤锤',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '辨焰色掌四温区火候，防渗碳脆裂与过烧夹渣。',
    listDigestZh: '辨焰色掌四温区火候，防渗碳脆裂与过烧夹渣。',
    propSurface: '铜砧铁匠铺高炉风箱侧石台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -281.0, y: 12.4, z: -185.0 },
    pages: [
      '高炉自顶至底分预热、还原、渗碳、熔融四道温区：暗樱红宜退火软化，亮橘黄宜折叠锻打，刺白星芒则已临近过烧临界，须立即收风撤炭。',
      '凡铸长剑与船锚，必贴铁砧与风箱旁实地观焰下锤；若掺入一钱噬铁虫净铁酶液或石灰石助熔，可将焊缝黑渣尽数挤出，刃口韧而不折。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_01_blast_furnace_four_zones_read',
    grantsSpellId: null,
    revealsPuzzleHint: '亮橘黄温区最宜折叠锻接，刺白焰色前必须收风防钢材过烧脆裂。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'copperanvil_dwarves',
      negotiationBonus: 2,
      standingGain: 6,
      note: '熟稔矮人高炉四温区观火口诀，铁匠行会另眼相看。'
    },
    xpReward: 45
  },
  {
    id: 'book_92_botanical_mineral_thirty_six_dye_spectrum',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《草木矿物三十六染谱》',
    author: '白桦染师 蓼蓝阿周',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '茜草靛蓝与青金石媒染配比，固色耐晒不褪。',
    listDigestZh: '茜草靛蓝与青金石媒染配比，固色耐晒不褪。',
    propSurface: '锦绣成衣庄后院晾布架木案',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: -264.0, y: 9.2, z: 39.0 },
    pages: [
      '草木取色贵在时令：春采板蓝鲜叶酒糟建缸得霁青，秋掘三年茜草根温浸得绯红，辅以大马士革玫瑰冷露调香，可令常服兼具雅色与清芬。',
      '矿物碾粉必先水飞澄滤：落星南崖青金石与赤铁坡孔雀石细研成浆，兑入地热银矾矿卤作媒染固色，纵经海风烈日曝晒百日亦鲜亮如初。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_02_thirty_six_dyes_read',
    grantsSpellId: null,
    revealsPuzzleHint: '青金石与孔雀石色浆须水飞去砂并以明矾矿卤媒染，成衣永不掉色。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'emerald_circle',
      negotiationBonus: 2,
      standingGain: 6,
      note: '精通天然草木矿物固色工艺，深得成衣染织匠人信赖。'
    },
    xpReward: 45
  },
  {
    id: 'book_93_pelagic_beam_reach_sail_trim_essentials',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《远洋横风抢帆要诀》',
    author: '灰港老引水员 海盐巴尔克',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '识白浪阵风调斜帆倾角，横风抢航稳舵不倾覆。',
    listDigestZh: '识白浪阵风调斜帆倾角，横风抢航稳舵不倾覆。',
    propSurface: '灰港船坞领航塔海图桌',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -61.0, y: 5.4, z: 271.0 },
    pages: [
      '远洋驶船非顺风最快，实以横风偏后四十五度吃风最饱：前三角帆收紧引流，主横帆斜放三成卸去横倾力，船速反较死顶顺风快出两成。',
      '倘遇私掠快船顺风压舷，切勿直线逃窜；满舵切上横风脊线抢占斜上风位，待敌帆遮挡自乱时一击断其前支索，立可反客为主。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_03_beam_reach_sailing_read',
    grantsSpellId: null,
    revealsPuzzleHint: '横风四十五度斜放主帆三成航速最快，且能抢占私掠船上风阵位。',
    tacticalBonus: {
      vsArchetype: 'corsair',
      secondaryArchetype: 'pirate',
      attackBonus: 2,
      damageBonus: 2,
      label: '掌握远洋横风抢帆与断索阵位（对海盗命中+2，伤害+2）'
    },
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_94_four_step_nitrogen_crop_rotation_almanac',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《四步轮作固氮农书》',
    author: '金穗老农学士 亨利·麦风',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '豆科苜蓿与麦薯四步轮作，养地固氮免肥害。',
    listDigestZh: '豆科苜蓿与麦薯四步轮作，养地固氮免肥害。',
    propSurface: '风车庄谷仓木梁书匣',
    settlementId: 'settlement_goldensheaf_hamlet',
    worldPos: { x: 98.0, y: 6.5, z: 186.0 },
    pages: [
      '良田连种三季冬麦必致地力枯竭：宜按“冬麦、块根甜菜、春大麦、红三叶苜蓿”四区轮转，借豆科根瘤把天光游离氮素锁回黑土。',
      '第四季苜蓿无需拔根焚烧，留茬翻压入土兼饲耕牛挽马，来年麦穗自然粒饱秆壮，既省追肥铜钱又免盐碱板结之虞。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_04_four_step_rotation_read',
    grantsSpellId: null,
    revealsPuzzleHint: '以豆科三叶苜蓿接替麦薯四步轮作可自然固氮培肥黑土。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_95_non_lethal_honey_and_firefly_harvest_notes',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《非杀生采蜜取萤杂记》',
    author: '翠环养蜂人 老托马斯',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '留脾熏艾取蜜、竹笼引萤取粉，护群永续不竭。',
    listDigestZh: '留脾熏艾取蜜、竹笼引萤取粉，护群永续不竭。',
    propSurface: '翠环林地花房蜂箱旁矮凳',
    settlementId: 'settlement_emerald_grove',
    worldPos: { x: -266.0, y: 9.0, z: 33.0 },
    pages: [
      '野蜂崖割蜜忌毁巢绝户：先燃干艾草微烟令工蜂退聚内脾，只用热薄刀割取外侧封盖熟蜜四成，留足六成冬粮，蜂群次春必加倍繁盛。',
      '地底微光萤甲虫更不可捏杀取囊：以细篾竹笼内涂淡蜜水悬于通风壁龛，萤虫入笼饮蜜振翅，脱落笼底的夜光鳞粉足够调制矿灯且活虫尽归岩缝。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_05_nonlethal_honey_firefly_read',
    grantsSpellId: null,
    revealsPuzzleHint: '微烟留六成蜜脾、蜜水竹笼收落粉，可永续采收百花蜜与荧光粉。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'emerald_circle',
      negotiationBonus: 2,
      standingGain: 8,
      note: '奉行护群留种的非杀生采集古法，深获自然结社赞许。'
    },
    xpReward: 45
  },
  {
    id: 'book_96_coral_reef_tide_angling_and_urchin_guide',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《礁湾潮汐垂钓与拾胆谱》',
    author: '白鸥港钓师 银钩马丁',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '看半退平潮下钩海鲈，竹夹避刺撬紫海胆。',
    listDigestZh: '看半退平潮下钩海鲈，竹夹避刺撬紫海胆。',
    propSurface: '灰港渔人酒馆靠窗木桌',
    settlementId: 'settlement_greyhaven_port',
    worldPos: { x: -66.0, y: 5.2, z: 266.0 },
    pages: [
      '花海鲈喜伏于半月形礁湾浪沫交界处：逢半退潮与初涨潮之间抛投沙蚕活饵，竿尖微颤慢收两尺再顿钩，十拿九稳且不挂底礁。',
      '浅水石缝拾取紫海胆须备长柄硬竹夹与扁铁铲，贴紧礁底托起棘球放入湿海藻竹篓冰镇直送迎宾大酒楼，鲜度半日不散。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_06_reef_angling_urchin_read',
    grantsSpellId: null,
    revealsPuzzleHint: '半退潮浪沫线钓花海鲈最易中钩，湿海藻垫篓可保紫海胆鲜活。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_97_damask_rose_distillation_and_floral_keep',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《大马士革玫瑰露蒸馏手记》',
    author: '晨辉香露匠 克拉拉·晨露',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '晨露未干采瓣铜甑慢蒸，锁住玫瑰头道冷香。',
    listDigestZh: '晨露未干采瓣铜甑慢蒸，锁住玫瑰头道冷香。',
    propSurface: '高镇花店黄铜蒸馏台旁',
    settlementId: 'anchor_high_town',
    worldPos: { x: 171.0, y: 11.2, z: -94.0 },
    pages: [
      '重瓣大马士革玫瑰须在日出前露珠未散时连蒂轻掐，日晒过午则芳油散失过半；入黄铜鹅颈蒸馏甑时以一斤鲜瓣配两斤山泉隔网微沸。',
      '蛇形冷却管外须勤换井水，初凝前两刻钟滴落的头道纯露幽香最醇，既可入茶安神，亦能替锦缎成衣定香增泽。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_07_damask_rose_hydrosol_read',
    grantsSpellId: null,
    revealsPuzzleHint: '日出前采带露重瓣玫瑰隔网微沸慢蒸，勤换冷却井水可得头道纯露。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_98_spruce_soundboard_and_luthiery_bracing',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《云杉音板削梁与定弦考》',
    author: '天籁制琴师 奥菲欧·云杉',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '顺纹削云杉扇形音梁，校准鲁特琴温润共鸣。',
    listDigestZh: '顺纹削云杉扇形音梁，校准鲁特琴温润共鸣。',
    propSurface: '铜砧钟楼街乐器坊刨木台',
    settlementId: 'settlement_copperanvil_hold',
    worldPos: { x: -279.0, y: 12.2, z: -191.0 },
    pages: [
      '鲁特琴与竖琴音板必选高山背阴处自然风干三载的直纹老云杉，年轮疏密均匀方能高音清亮、低音浑厚不散。',
      '腹内粘贴七根扇形细音梁时，须边用指刨微削边以指节轻叩听音；若遇某音发闷带杂响，削薄右下副梁两厘即可豁然通透。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_08_spruce_luthiery_read',
    grantsSpellId: null,
    revealsPuzzleHint: '高山三年风干直纹云杉最宜做音板，微削右下副音梁可消除狼音发闷。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_99_leased_shopfront_accounting_and_clerk_pact',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《临街租铺掌柜分润实务》',
    author: '灰星商会总账房 格伦',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '核地段客流定月租，明算帮工日薪防亏空。',
    listDigestZh: '核地段客流定月租，明算帮工日薪防亏空。',
    propSurface: '高镇市政租赁契约柜台',
    settlementId: 'anchor_high_town',
    worldPos: { x: 166.0, y: 11.0, z: -98.0 },
    pages: [
      '租赁集镇临街吉铺切忌贪大求阔：先看桥头码头熟客动线，月租宜控制在预计毛利两成半以内，留足周转铜钱备齐当季刚需实货。',
      '邀约熟识工匠或店员驻铺帮工，须当面议定每日底薪与成单微利抽成，按旬清账不拖欠，纵使东家远航探窟数旬，铺面亦能稳健生息。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_09_leased_shopfront_pact_read',
    grantsSpellId: null,
    revealsPuzzleHint: '租铺月租宜控在毛利两成半内，雇请帮工明定日薪与微利分红最稳妥。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 6,
      note: '通晓租铺核算与雇员分润契约，商界信誉稳健。'
    },
    xpReward: 50
  },
  {
    id: 'book_100_royal_auction_paddle_appraisal_handbook',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《八角夜拍举牌与辨伪简明册》',
    author: '首席执槌官 维克多·金槌',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '验铅封款识定心理顶价，冷眼避开托价虚火。',
    listDigestZh: '验铅封款识定心理顶价，冷眼避开托价虚火。',
    propSurface: '王都皇家八角拍卖行预展阅览架',
    settlementId: 'anchor_high_town',
    worldPos: { x: 170.0, y: 11.4, z: -92.0 },
    pages: [
      '入王都八角厅竞拍，重在开槌前半刻预展：凡名匠兵器必在护手内槽打有冷钢暗记，海贸香匣必封双道官栈铅印，仅凭外表鎏金切莫盲从。',
      '举牌前先在心中划死顶价，遇生面孔连番快叫哄抬却不细看拍品者，多半是托价虚火，冷眼放过静候蒙尘真品方得实惠。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_10_royal_auction_handbook_read',
    grantsSpellId: null,
    revealsPuzzleHint: '预展先查护手内槽钢印与双道官栈铅封，设好顶价可避开托价陷阱。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 50
  },
  {
    id: 'book_101_caravan_axle_grease_and_hoof_care_notes',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《长途货车轴脂与护蹄要略》',
    author: '官道老驿丞 郭伯·铜铃',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '蜂蜡羊脂涂车轴降磨损，雨道清蹄防烂叉。',
    listDigestZh: '蜂蜡羊脂涂车轴降磨损，雨道清蹄防烂叉。',
    propSurface: '碎石峡谷车马驿站草料棚木挂板',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: 20.0, y: 4.8, z: -4.0 },
    pages: [
      '四轮重货车行石铺官道，每百里须顶起车轮涂抹三成黄蜂蜡兑七成熟羊脂的护轴膏，既防栎木轴芯干磨焦裂，又免吱呀声招惹山贼耳目。',
      '逢雨雪泥泞入驿，第一要务非喂精料，而是用弯铁钩替驮驴挽马剔净蹄叉夹石并刷涂松焦油，马蹄不伤方能日行百里不误船期。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_11_axle_grease_hoof_care_read',
    grantsSpellId: null,
    revealsPuzzleHint: '三成蜂蜡兑七成羊脂护车轴，入驿先用弯钩清马蹄夹石涂松焦油。',
    tacticalBonus: null,
    factionLeverage: null,
    xpReward: 45
  },
  {
    id: 'book_102_subterranean_canary_lamp_and_damp_vent_guide',
    isV19ArtisanCraftManual: true,
    collapseBodyInDrawer: true,
    title: '《探窟测风提灯与避瘴手札》',
    author: '铜齿探窟团 布拉姆·铜齿',
    category: BOOK_CATEGORIES.ARTISAN_MANUAL,
    summaryZh: '观灯焰青白辨闷气积水，顺微风寻活路矿脉。',
    listDigestZh: '观灯焰青白辨闷气积水，顺微风寻活路矿脉。',
    propSurface: '下沉迷宫入口前哨木屋值班桌',
    settlementId: 'anchor_mill_gorge',
    worldPos: { x: -14.0, y: 4.6, z: -14.0 },
    pages: [
      '地底各层矿脉幽深稀疏，下井切忌猛冲乱撞：随身铜网测风灯焰若忽矮发青，乃低洼死气积聚之兆，须立即退上高阶通风巷。',
      '凡见岩壁生有琥珀色微光萤甲虫或水滴声清脆有回音处，必通往主升降风井或暗河活水湾，顺风缓行总能全身而退。'
    ],
    unlocksWorldFlag: 'lore_v19_manual_12_subterranean_lamp_vent_read',
    grantsSpellId: null,
    revealsPuzzleHint: '铜网灯焰矮缩发青即退高处避死气，微光萤甲虫聚集处必通活风竖井。',
    tacticalBonus: null,
    factionLeverage: {
      factionId: 'wayfarer_guild',
      negotiationBonus: 2,
      standingGain: 6,
      note: '深谙地底测风避瘴与循萤脱困安全规程。'
    },
    xpReward: 50
  }
]);

export const V19_ARTISAN_CRAFT_MANUALS_12 = Object.freeze(
  LORE_BOOKS_AND_LETTERS.filter((b) => Boolean(b.isV19ArtisanCraftManual))
);

export const BOUNTY_TROPHY_ITEMS = Object.freeze({
  trophy_ironbeak_owlbear_plume: {
    id: 'trophy_ironbeak_owlbear_plume',
    name: '铁喙苔背熊银斑冠羽',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_shield',
    stat: '威吓检定 +2，生命上限 +4',
    baseValue: 160,
    lore: '独眼苔背熊额顶硬羽，边缘凝着洗不褪的银灰矿尘，凛然生威。'
  },
  trophy_phase_spider_spinneret: {
    id: 'trophy_phase_spider_spinneret',
    name: '以太幽蛛晶化纺器',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_misty',
    stat: '隐匿检定 +2；敌方借机攻击承受劣势',
    baseValue: 260,
    lore: '蓝琉璃般的纺丝晶核，握持时衣摆偶向以太位面虚化半寸。'
  },
  trophy_spectator_central_lens: {
    id: 'trophy_spectator_central_lens',
    name: '凝视者折法晶状体',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_eye',
    stat: '对抗法术豁免 +1，察觉检定 +2',
    baseValue: 310,
    lore: '镜壳兽主眼深处的棱镜晶核，能折射魔网涟漪、照破暗影。'
  },
  trophy_quicksilver_golem_heart: {
    id: 'trophy_quicksilver_golem_heart',
    name: '裂冠魔像铅晶稳压核',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_anvil',
    stat: '护甲等级 +1，毒素与钝击伤害各减免 2 点',
    baseValue: 380,
    lore: '水银魔像胸腔中枢铅晶球，内封一团永不止息的银色涡流。'
  },
  trophy_gnoll_fang_fetish: {
    id: 'trophy_gnoll_fang_fetish',
    name: '嗜血督军碎骨牙链',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_sword',
    stat: '近战击倒敌人时立即恢复 1d6 生命值',
    baseValue: 185,
    lore: '豺狼人督军颈间巨牙串，洗净血污仍存凶悍回气余劲。'
  },
  trophy_bugbear_morningstar_head: {
    id: 'trophy_bugbear_morningstar_head',
    name: '断崖酋长冷铁狼牙箍',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_sword',
    stat: '首轮近战伤害额外 +1d4 钝击',
    baseValue: 190,
    lore: '熊地精重锤顶端的生冷铁尖刺箍，嵌于护腕可助突袭凶力。'
  },
  trophy_wight_ashbanner_signet: {
    id: 'trophy_wight_ashbanner_signet',
    name: '不眠尸妖霜火将印',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_skull',
    stat: '获黯蚀伤害抗性，死亡豁免 +2',
    baseValue: 295,
    lore: '叛誓尸妖怀中寒铁将印，触手如冰，濒死之际可锁残魂。'
  },
  trophy_bog_hag_heartstone: {
    id: 'trophy_bog_hag_heartstone',
    name: '绿鬼婆黑柳心石',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_potion',
    stat: '对抗魅惑与诅咒豁免具优势，洞悉检定 +2',
    baseValue: 320,
    lore: '鬼婆温养百年的墨绿穿孔卵石，隔孔窥视可看穿伪善假皮。'
  },
  trophy_frostridge_troll_iceheart: {
    id: 'trophy_frostridge_troll_iceheart',
    name: '霜脊巨魔不融冰髓',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_frost',
    stat: '获寒冷抗性；回合开始生命未满半数则恢复 2 点',
    baseValue: 350,
    lore: '以炼金火封断血管取出的巨魔冰核，隔囊仍搏动极寒生机。'
  },
  trophy_stormmad_bronze_horn: {
    id: 'trophy_stormmad_bronze_horn',
    name: '雷鸣青铜褪角护符',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_lightning',
    stat: '雷电与武器攻击命中 +1，游说检定 +1',
    baseValue: 290,
    lore: '制伏狂乱青铜幼龙后脱落的额角尖，雷光温润纯粹。'
  },
  trophy_cindermaw_red_drakescale: {
    id: 'trophy_cindermaw_red_drakescale',
    name: '焦岩绯焰逆鳞胸扣',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_fireball',
    stat: '获火焰抗性，火焰法术伤害 +2',
    baseValue: 340,
    lore: '硫磺火口绯焰幼龙下颌赤鳞，寒夜之中依旧烫如烙铁。'
  },
  trophy_blackwake_mutineer_compass: {
    id: 'trophy_blackwake_mutineer_compass',
    name: '叛逃海盗黑水指北针',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_boot',
    stat: '先攻检定 +2，巧手检定 +1',
    baseValue: 165,
    lore: '黑帆叛匪的夜光骨针罗盘，永远指向地下暗河最急险滩。'
  },
  trophy_duergar_runehammer_pommel: {
    id: 'trophy_duergar_runehammer_pommel',
    name: '深炉重锤卫扩体符球',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_anvil',
    stat: '运动与推撞检定 +2，下盘稳固抗推离',
    baseValue: 210,
    lore: '灰矮人战锤尾端的黑曜圆球，灌注沉重灵能。'
  },
  trophy_drow_shadowblade_brooch: {
    id: 'trophy_drow_shadowblade_brooch',
    name: '卓尔影刃蛛网银扣',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_d20',
    stat: '幽暗处命中 +1，无视蛛网与险峻地形阻碍',
    baseValue: 285,
    lore: '流亡卓尔刺客的秘银黑蛛扣，精巧绝伦，不反半点月光。'
  },
  trophy_frostpine_alpha_wolf_pelt: {
    id: 'trophy_frostpine_alpha_wolf_pelt',
    name: '霜松银鬃头狼披肩',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_boot',
    stat: '移速 +1 米；夹击时近战命中 +1',
    baseValue: 155,
    lore: '北峡恐狼首领厚实肩皮，毛尖硬如钢针，百兽辟易。'
  },
  trophy_rogue_justiciar_iron_halo: {
    id: 'trophy_rogue_justiciar_iron_halo',
    name: '狂信审判官断棘铁冕',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_crown',
    stat: '光耀与心灵豁免 +2；近战重击附加 1d6 光耀伤害',
    baseValue: 330,
    lore: '黑狱处刑骑士头盔铁环，折去倒刺后重现凛然威仪。'
  },
  trophy_blighted_treant_amber_core: {
    id: 'trophy_blighted_treant_amber_core',
    name: '染汞古树凝珀树心',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_heal',
    stat: '体质豁免 +2，受治疗法术时额外恢复 3 点生命',
    baseValue: 345,
    lore: '自发狂古树胸腔剥离的纯净旧珀，封存着三百年前的春林晨露。'
  },
  trophy_obsidian_herald_crown_shard: {
    id: 'trophy_obsidian_herald_crown_shard',
    name: '裂冠前驱黑曜残冕',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_crown',
    stat: '法术豁免难度 +1，全攻击命中 +1，获力场伤害抗性',
    baseValue: 560,
    lore: '斩灭深渊化身投影后凝结的黑曜冠刺，隐现破界威权。'
  },
  trophy_cinder_inquisitor_obsidian_mitre: {
    id: 'trophy_cinder_inquisitor_obsidian_mitre',
    name: '黑曜审判长熔金冠徽',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_crown',
    stat: '火焰抗性，宗教与威吓检定 +2，近战或法术附加 1d4 火焰伤害',
    baseValue: 480,
    lore: '自烬冠黑曜铁冠审判祭司额前斩落的暗金冠徽，余温经年不散。'
  },
  trophy_cinder_halberdier_furnace_gorget: {
    id: 'trophy_cinder_halberdier_furnace_gorget',
    name: '裂冠熔炉戟卫护喉铁领',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_shield',
    stat: '护甲等级 +1，免疫重击额外流血，力量豁免 +2',
    baseValue: 350,
    lore: '裂冠重甲熔炉戟卫队长的冷锻黑钢护领，刻满排热火纹。'
  },
  trophy_cinder_construct_slag_piston: {
    id: 'trophy_cinder_construct_slag_piston',
    name: '炼狱铸铁魔像秘银活塞',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_anvil',
    stat: '负重上限 +30kg，推撞与冲锋伤害 +3',
    baseValue: 370,
    lore: '自失控炼狱铸铁魔像胸腔拆下的耐高温驱动活塞，沉重无比。'
  },
  trophy_redfang_ironjaw_steel_mandible: {
    id: 'trophy_redfang_ironjaw_steel_mandible',
    name: '铁颚大督军碎钢护颚',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_sword',
    stat: '近战伤害 +2，生命值低于半数时获得钝击与挥砍抗性',
    baseValue: 465,
    lore: '赤牙铁颚重甲督军巨汉标志性的铆钉钢颚，满布刀剑崩痕。'
  },
  trophy_redfang_warg_blood_totem_horn: {
    id: 'trophy_redfang_warg_blood_totem_horn',
    name: '赤牙狼骑骨冠号角',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_boot',
    stat: '全队首轮移速 +2m，坐骑冲锋检定具优势',
    baseValue: 325,
    lore: '赤牙座狼突骑统领与战鼓萨满共用的苍狼骨角，吹之群兽震栗。'
  },
  trophy_redfang_sapper_flint_detonator: {
    id: 'trophy_redfang_sapper_flint_detonator',
    name: '赤牙爆破总工燧石发火匣',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_fireball',
    stat: '火焰与爆破物伤害 +1d6，巧手拆弹检定 +2',
    baseValue: 330,
    lore: '赤牙攻城火药工兵头目的黄铜双轮燧发器，瞬息可燃引信。'
  },
  trophy_sunken_executioner_guillotine_chain: {
    id: 'trophy_sunken_executioner_guillotine_chain',
    name: '沉钟断头台死骑镇魂链环',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_skull',
    stat: '对亡灵与异界生物命中 +2，重击时令目标陷入恐慌',
    baseValue: 490,
    lore: '沉钟断头台重装死骑统帅缠臂寒铁链，经圣火洗涤后专克邪祟。'
  },
  trophy_sunken_lich_cracked_knell_clapper: {
    id: 'trophy_sunken_lich_cracked_knell_clapper',
    name: '丧钟巫妖断音青铜槌',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_scroll',
    stat: '法术豁免难度 +1，获黯蚀伤害抗性，专注豁免 +2',
    baseValue: 510,
    lore: '自丧钟死灵巫师掌中夺下的古铜钟槌，刻纹已被净火封死。'
  },
  trophy_sunken_lantern_wraith_soulglass: {
    id: 'trophy_sunken_lantern_wraith_soulglass',
    name: '幽冥引魂缚灵琉璃灯芯',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_eye',
    stat: '黑暗视觉 +18m，无视隐形与迷雾遮蔽劣势',
    baseValue: 340,
    lore: '提灯引魂缚灵灯笼内的幽蓝冷焰晶芯，可照见百步内灵体伪装。'
  },
  trophy_frostbone_crusher_permafrost_tusk: {
    id: 'trophy_frostbone_crusher_permafrost_tusk',
    name: '霜骸冰岩碎骨者万年冻牙',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_frost',
    stat: '生命上限 +10，获寒冷抗性，近战命中附带减速寒霜',
    baseValue: 485,
    lore: '霜骸冰岩巨魔碎骨者下颌长达二尺的冰晶巨齿，寒气彻骨。'
  },
  trophy_frostbone_runewitch_aurora_fetish: {
    id: 'trophy_frostbone_runewitch_aurora_fetish',
    name: '极北符文女巫极光骨牌',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_frost',
    stat: '寒冷与闪电法术伤害 +3，奥术与求生检定 +2',
    baseValue: 375,
    lore: '极北寒霜符文女巫以猛犸象牙雕琢的星辰符牌，微泛极光绿彩。'
  },
  trophy_frostbone_wendigo_antler_claw: {
    id: 'trophy_frostbone_wendigo_antler_claw',
    name: '雪原霜魇猎手裂风长爪',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_sword',
    stat: '隐匿与运动检定 +2，夹击时暴击范围扩大 1 点',
    baseValue: 360,
    lore: '雪原长爪霜魇猎手如精钢弯刀般的前爪骨，挥动无声无息。'
  },
  trophy_blacksail_captain_twin_flintlock: {
    id: 'trophy_blacksail_captain_twin_flintlock',
    name: '黑帆大船长鎏金双管燧发铳',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_d20',
    stat: '远程攻击命中 +2，首轮开火额外造成 1d8 穿刺伤害',
    baseValue: 475,
    lore: '黑帆三角帽燧发枪船长的贴身佩铳，枪机镶嵌防潮秘银火门。'
  },
  trophy_blacksail_cannoneer_brass_sight: {
    id: 'trophy_blacksail_cannoneer_brass_sight',
    name: '黑礁扛炮手黄铜测距照门',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_eye',
    stat: '范围法术与远程武器射程 +3m，忽略半身掩护',
    baseValue: 345,
    lore: '黑帆扛炮散弹重炮手校准甲板齐射的精密黄铜象限照门。'
  },
  trophy_blacksail_siren_abyssal_pearl: {
    id: 'trophy_blacksail_siren_abyssal_pearl',
    name: '暗礁唤潮海妖黑渊骊珠',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_heal',
    stat: '免疫魅惑，游说与表演检定 +3，水下呼吸自如',
    baseValue: 495,
    lore: '暗礁海妖唤潮祭司喉间孕育的墨紫海珠，握之潮音自平。'
  }
,
  trophy_mimic_hermit_royal_seal_shell: Object.freeze({
    id: 'trophy_mimic_hermit_royal_seal_shell',
    name: '寄居宝箱王吞金火漆甲壳',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_chest',
    stat: '商埠议价检定 +3，搜刮宝箱金币额外 +25%',
    baseValue: 410,
    lore: '嵌满四国关税火漆铜印的巨型寄居宝箱怪背甲，敲击犹有金镑清响。'
  }),
  trophy_cockatrice_polarized_crest_plume: Object.freeze({
    id: 'trophy_cockatrice_polarized_crest_plume',
    name: '灰冠鸡蛇兽偏振紫晶羽',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_shield',
    stat: '免疫石化状态，体质豁免检定 +2',
    baseValue: 425,
    lore: '折射紫芒的鸡蛇兽母体冠羽，配水银镜盾可逆转硅化石壳。'
  }),
  trophy_dullahan_white_lily_silver_insignia: Object.freeze({
    id: 'trophy_dullahan_white_lily_silver_insignia',
    name: '白百合圣骑士团长遗誓银徽',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_sword',
    stat: '免疫恐慌，对邪魔与亡灵攻击附加 +1d6 光耀伤害',
    baseValue: 520,
    lore: '无头统帅杜拉汉胸甲内贴身珍藏百年的银百合圣徽，犹带守夜余温。'
  }),
  trophy_elder_mandrake_soothing_amber_root: Object.freeze({
    id: 'trophy_elder_mandrake_soothing_amber_root',
    name: '百年合唱曼德拉安神琥珀参',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_heal',
    stat: '免疫音波震慑与狂笑魅惑，短休生命恢复 +6',
    baseValue: 360,
    lore: '以温红茶与蜂蜡耳罩温和采收的百年人形灵根，异香沁脾。'
  }),
  trophy_frosthide_yeti_thermal_mane_cloak: Object.freeze({
    id: 'trophy_frosthide_yeti_thermal_mane_cloak',
    name: '雪崩霜铠巨猿御寒白鬃披肩',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_shield',
    stat: '寒冷伤害减半，暴风雪与积雪地形完全免除减速',
    baseValue: 430,
    lore: '盘踞冰洞出口的霜铠雪怪厚鬃，披之严冬如沐春风。'
  }),
  trophy_sludge_amalgam_neutralized_prism: Object.freeze({
    id: 'trophy_sludge_amalgam_neutralized_prism',
    name: '净水史莱姆澄澈滤毒晶核',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_potion',
    stat: '强酸与毒素抗性，全队野炊汤品增益延长一幕',
    baseValue: 350,
    lore: '清除黑泥废液后凝结的纯净胶质晶核，置入浊水瞬息澄明。'
  }),
  trophy_cleaner_golem_dovetail_keystone: Object.freeze({
    id: 'trophy_cleaner_golem_dovetail_keystone',
    name: '初代营造司燕尾榫活楔母石',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_anvil',
    stat: '迷宫机关拆解与调查检定 +3，护甲等级 AC +1',
    baseValue: 445,
    lore: '刻有巴尔萨泽总匠师印记的活楔石芯，清道夫魔像见之自动退避。'
  }),
  trophy_living_armor_colony_pearl_hinge: Object.freeze({
    id: 'trophy_living_armor_colony_pearl_hinge',
    name: '拟态软体统御母贝紫珠扣',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_shield',
    stat: '重甲移动无声（潜行无劣势），物理钝击减伤 2',
    baseValue: 375,
    lore: '自第四层失控母虫体内取出的虹彩贝珠，可令板甲关节柔顺如丝。'
  }),
  trophy_flamecap_myconid_gourmet_truffle: Object.freeze({
    id: 'trophy_flamecap_myconid_gourmet_truffle',
    name: '黄金乡炎鳞巨蕈霜纹松露髓',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_camp',
    stat: '火焰抗性，营火烹饪出传世珍馐概率提升 +30%',
    baseValue: 420,
    lore: '芙兰与雷蒙赞不绝口的地下第五层极品菌髓，切片入汤满室生香。'
  }),
  trophy_thunderplume_wyvern_conductor_quill: Object.freeze({
    id: 'trophy_thunderplume_wyvern_conductor_quill',
    name: '云巅雷羽飞龙引雷金翎',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_lightning',
    stat: '闪电伤害 +1d4，高空狮鹫巡航冲刺速度 +12%',
    baseValue: 455,
    lore: '浮空神庙岛掠食飞龙的导电主羽，古龙族曾借其引云雷炙烤盛宴。'
  }),
  trophy_chrono_rift_hound_escapement_fang: Object.freeze({
    id: 'trophy_chrono_rift_hound_escapement_fang',
    name: '噬时魔犬退磁星银犬齿',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_eye',
    stat: '先攻检定 +4，每场战斗首回合额外获得 3m 闪避步幅',
    baseValue: 510,
    lore: '啃噬第六层时空裂隙边缘的异界魔犬晶牙，可校准停摆机械怀表。'
  }),
  trophy_hoard_scarab_gilded_elytra: Object.freeze({
    id: 'trophy_hoard_scarab_gilded_elytra',
    name: '拟态金币甲虫鎏金鞘翅',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_coin',
    stat: '察觉伪装陷阱与宝箱怪检定 +3，跨城远贸损耗归零',
    baseValue: 340,
    lore: '背负古金币花纹的地下甲虫鞘翅，在烛光下与真金镑几无二致。'
  }),
  trophy_nightmare_fiend_broken_lute_string: Object.freeze({
    id: 'trophy_nightmare_fiend_broken_lute_string',
    name: '噬梦琴魔净心银琴弦',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_scroll',
    stat: '心灵抗性，维持法术专注体质豁免 +3',
    baseValue: 415,
    lore: '斩断噩梦幻象后留下的澄澈银弦，拨之如闻故乡篝火笑语。'
  }),
  trophy_briar_chimera_evergreen_heartwood: Object.freeze({
    id: 'trophy_briar_chimera_evergreen_heartwood',
    name: '净愈荆棘奇美拉活木心芯',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_heal',
    stat: '每回合开始自然恢复 2 点生命，自然与驯兽检定 +3',
    baseValue: 435,
    lore: '拔除腐化毒刺后重焕翠绿生机的古树心木，德鲁伊环盟奉为圣物。'
  }),
  trophy_magma_salamander_everwarm_gizzard: Object.freeze({
    id: 'trophy_magma_salamander_everwarm_gizzard',
    name: '熔核火蜥蜴恒温砂囊石',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_fireball',
    stat: '无燃料随时开启篝火猛火煎炒，火焰法术伤害 +2',
    baseValue: 385,
    lore: '铜砧深坑火蜥蜴腹中蓄热奇石，置于铜煎锅下终年烈火不熄。'
  }),
  trophy_clockwork_arbiter_mithril_balance_wheel: Object.freeze({
    id: 'trophy_clockwork_arbiter_mithril_balance_wheel',
    name: '发条审判巨兵秘银摆轮',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_gear',
    stat: '暴击威胁范围扩大，重击削韧值额外 +6',
    baseValue: 465,
    lore: '失控古代构装审判官胸腔核心的高精度秘银摆轮。'
  }),
  trophy_abyssal_kraken_ink_pearl_compass: Object.freeze({
    id: 'trophy_abyssal_kraken_ink_pearl_compass',
    name: '深潜巨乌贼墨玉定潮珠',
    slot: 'relic',
    rarity: 'very_rare',
    icon: 'icon_map',
    stat: '海岸季风与暴雨天气命中无劣势，海港商埠买价优待 -8%',
    baseValue: 450,
    lore: '盘踞海窟航道的大王乌贼墨囊凝珠，船长佩之不惧暗礁狂澜。'
  }),
  trophy_golden_hydra_ambrosia_fang: Object.freeze({
    id: 'trophy_golden_hydra_ambrosia_fang',
    name: '黄金乡守门九头蛇甘露龙牙',
    slot: 'relic',
    rarity: 'legendary',
    icon: 'icon_crown',
    stat: '全属性豁免 +2，击败强敌后全队恢复 6 点生命与架势',
    baseValue: 580,
    lore: '守护地下第五层沉没黄金乡入口的九头魔蛇主牙，浸润千年地脉甘露。'
  }),
  trophy_prison_seal_01_false_coin_die: Object.freeze({
    id: 'trophy_prison_seal_01_false_coin_die',
    name: '铁栅缉获铅芯假币钢模',
    slot: 'relic',
    rarity: 'common',
    icon: 'icon_coin',
    stat: '调查检定 +1，商铺识伪不吃暗亏',
    baseValue: 45,
    lore: '铁栅大牢收缴销毁的私铸假银币钢印残件，盖有治安官核销火漆。'
  }),
  trophy_prison_seal_02_cutpurse_hook_ring: Object.freeze({
    id: 'trophy_prison_seal_02_cutpurse_hook_ring',
    name: '铁栅治安铜哨与止窃指环',
    slot: 'relic',
    rarity: 'common',
    icon: 'icon_ring',
    stat: '察觉检定 +1',
    baseValue: 55,
    lore: '押解集市惯偷归案后治安署颁发的黄铜巡街哨戒。'
  }),
  trophy_prison_seal_03_horse_thief_lasso_buckle: Object.freeze({
    id: 'trophy_prison_seal_03_horse_thief_lasso_buckle',
    name: '驿道护马青铜扣带',
    slot: 'relic',
    rarity: 'common',
    icon: 'icon_boot',
    stat: '驯兽检定 +1',
    baseValue: 65,
    lore: '缴自官道盗马贼的改制静音铜马扣，经驿站刻字嘉奖返赠。'
  }),
  trophy_prison_seal_04_dyehouse_arson_flint: Object.freeze({
    id: 'trophy_prison_seal_04_dyehouse_arson_flint',
    name: '防风铜壳治安火镰',
    slot: 'relic',
    rarity: 'common',
    icon: 'icon_torch',
    stat: '火焰伤害减免 1 点',
    baseValue: 75,
    lore: '擒获纵火勒索犯后染织行会合赠的纯铜防风火镰。'
  }),
  trophy_prison_seal_05_salt_smuggler_grapnel: Object.freeze({
    id: 'trophy_prison_seal_05_salt_smuggler_grapnel',
    name: '海事巡缉折叠小锚钩',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_shield',
    stat: '运动攀爬与接舷检定 +1',
    baseValue: 85,
    lore: '缴获自礁湾私盐船头的包布静音三爪钩，已换刻海事协理徽号。'
  }),
  trophy_prison_seal_06_fake_deed_signet: Object.freeze({
    id: 'trophy_prison_seal_06_fake_deed_signet',
    name: '市政验契紫铜镇纸',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_scroll',
    stat: '洞悉检定 +1，租铺签约免手续杂费',
    baseValue: 95,
    lore: '破获伪造租铺房契案后王都市政厅颁授的验契镇纸。'
  }),
  trophy_prison_seal_07_lighthouse_saboteur_lens: Object.freeze({
    id: 'trophy_prison_seal_07_lighthouse_saboteur_lens',
    name: '望海灯塔折光小水晶',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_eye',
    stat: '夜间与浓雾远洋察觉检定 +2',
    baseValue: 105,
    lore: '追回被盗灯塔副透镜后港务署回赠的备用棱镜挂坠。'
  }),
  trophy_prison_seal_08_auction_shill_ledger: Object.freeze({
    id: 'trophy_prison_seal_08_auction_shill_ledger',
    name: '八角拍场清誉银徽',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_coin',
    stat: '说服检定 +1，拍卖寄售佣金微降',
    baseValue: 115,
    lore: '缉拿拍场串标诈骗首恶后皇家八角拍卖行敬赠的清誉胸针。'
  }),
  trophy_prison_seal_09_mine_payroll_bandit_chain: Object.freeze({
    id: 'trophy_prison_seal_09_mine_payroll_bandit_chain',
    name: '铁脉护饷精钢腕链',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_anvil',
    stat: '钝击伤害减免 1 点，威吓检定 +1',
    baseValue: 125,
    lore: '追回矿工月饷银箱后铜砧矿业总会锻赠的护腕钢链。'
  }),
  trophy_prison_seal_10_reef_wreck_looter_compass: Object.freeze({
    id: 'trophy_prison_seal_10_reef_wreck_looter_compass',
    name: '海事救难黄铜指北针',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_map',
    stat: '远洋生存与领航检定 +2',
    baseValue: 135,
    lore: '严惩诱船触礁水贼后白鸥港船长公会联名赠予的防水罗盘。'
  }),
  trophy_prison_seal_11_caravan_poisoner_antidote_flask: Object.freeze({
    id: 'trophy_prison_seal_11_caravan_poisoner_antidote_flask',
    name: '驿路净水银试针匣',
    slot: 'relic',
    rarity: 'uncommon',
    icon: 'icon_potion',
    stat: '对抗毒素豁免 +2',
    baseValue: 145,
    lore: '捉拿饮马槽投迷药惯犯后官道驿丞总署配发的纯银验水针。'
  }),
  trophy_prison_seal_12_corsair_quartermaster_manacles: Object.freeze({
    id: 'trophy_prison_seal_12_corsair_quartermaster_manacles',
    name: '铁栅大牢一等协缉铁牌',
    slot: 'relic',
    rarity: 'rare',
    icon: 'icon_shield',
    stat: '护甲等级 +1（着轻中甲时生效），守卫交涉 +2',
    baseValue: 160,
    lore: '生擒黑潮越狱军需官押回晨辉铁栅大牢后典狱长亲授的精铁腰牌。'
  })
});

export const BOUNTY_CONTRACTS = Object.freeze([
  {
    id: 'bounty_01_gorge_ironbeak_owlbear',
    title: '碎麦林“铁喙”独眼苔背熊',
    targetName: '“铁喙”格拉乌尔',
    targetArchetype: 'owlbear',
    minionArchetypes: [],
    recommendedLevel: 3,
    boardSettlementId: 'settlement_goldensheaf_hamlet',
    issuerName: '风车庄长老亨利',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '金穗农庄东北秋橡断涧',
    worldPos: { x: 128.0, y: 6.5, z: 152.0 },
    lore: '左眼插着半截猎叉的母苔背熊误饮渗汞溪水而狂暴，三夜连掀两辆粮车、咬碎巡夜钟。农庄与商会联名悬赏其银斑冠羽。',
    weaknessHint: '猛扑时瞬膜闭目，侧闪反刺前腋；读《秋橡林猛兽图鉴》享 +2 克制。',
    goldReward: 165,
    xpReward: 210,
    factionStandingReward: { wayfarer_guild: 12, emerald_circle_druids: 5 },
    trophyItemId: 'trophy_ironbeak_owlbear_plume',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_ironbeak_owlbear_plume
  },
  {
    id: 'bounty_02_sinkhole_phase_matriarch',
    title: '天坑织影相位蛛母',
    targetName: '织影母蛛希丝拉',
    targetArchetype: 'giant_phase_spider',
    minionArchetypes: [],
    recommendedLevel: 3,
    boardSettlementId: 'settlement_myconid_grotto',
    issuerName: '幽暗采药行商巴托',
    issuerFactionId: 'myconid_spore_choir',
    lairRegionName: '幽暗天坑西北玄武岩吊桥窟',
    worldPos: { x: -108.0, y: 3.8, z: 214.0 },
    lore: '盘踞天坑上层栈道的变异相位巨蛛，于以太与菌林阴影间无声折跃，已连掠三名采药人与蕈人信使。',
    weaknessHint: '施《妖火》标定闪现落点，乘硬直斩腹节；读《幽暗织网猎杀录》享 +2 克制。',
    goldReward: 185,
    xpReward: 225,
    factionStandingReward: { myconid_spore_choir: 14, wayfarer_guild: 6 },
    trophyItemId: 'trophy_phase_spider_spinneret',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_phase_spider_spinneret
  },
  {
    id: 'bounty_03_starfall_rogue_spectator',
    title: '失控的秘库镜壳兽',
    targetName: '百眼守库者泽尔轴',
    targetArchetype: 'spectator_beholder',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_starfall_observatory',
    issuerName: '星陨司库学士瑟兰',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '星陨高塔东侧断崖废旧藏星窖',
    worldPos: { x: 288.0, y: 11.2, z: -186.0 },
    lore: '看守旧星历窖百年的巡库镜壳兽因冬至魔网畸变发狂，以麻痹与创伤射线无差别轰击靠近地窖的学徒。',
    weaknessHint: '忌用单体豁免咒文防折射，改用范围法术或射其悬浮气囊；读《异界凝视者》享 +2 克制。',
    goldReward: 240,
    xpReward: 275,
    factionStandingReward: { starfall_arcanists: 16 },
    trophyItemId: 'trophy_spectator_central_lens',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_spectator_central_lens
  },
  {
    id: 'bounty_04_escaped_quicksilver_golem',
    title: '脱缰的裂冠水银构装魔像',
    targetName: '柒号失控水银魔像',
    targetArchetype: 'quicksilver_golem',
    minionArchetypes: [],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_mill_gorge',
    issuerName: '总账房霍尔顿·铁秤',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '北峡古朝圣道废弃石梁',
    worldPos: { x: -68.0, y: 8.5, z: -188.0 },
    lore: '自裂冠外环逃逸的重型水银魔像沿古道碾碎驮队，寻常兵刃劈入液态关节即被流汞包裹自愈。',
    weaknessHint: '冷冻与闪电可凝滞水银关节，再刺第三肋铅晶核；读《秘铸构装考》享 +2 克制。',
    goldReward: 340,
    xpReward: 360,
    factionStandingReward: { wayfarer_guild: 18, border_wardens: 12 },
    trophyItemId: 'trophy_quicksilver_golem_heart',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_quicksilver_golem_heart
  },
  {
    id: 'bounty_05_badlands_gnoll_fang_lord',
    title: '恶地嗜血豺狼人督军',
    targetName: '“碎喉獠牙”哈卡什',
    targetArchetype: 'gnoll_fang_lord',
    minionArchetypes: ['dire_wolf'],
    recommendedLevel: 3,
    boardSettlementId: 'anchor_high_town',
    issuerName: '鸦冠城城防卫队长韦斯利',
    issuerFactionId: 'border_wardens',
    lairRegionName: '西境破碎恶地红岩风口',
    worldPos: { x: -78.0, y: 7.2, z: -48.0 },
    lore: '收受私铸脏银却连雇主信使一并吞食的豺狼人督军，率群狼扼断鸦冠城至峡谷的西道商路。',
    weaknessHint: '抢占高地阻断嗜血连扑，绊足或推撞坠崖；读《恶地匪帮战法考》享 +2 克制。',
    goldReward: 190,
    xpReward: 230,
    factionStandingReward: { border_wardens: 14, wayfarer_guild: 10 },
    trophyItemId: 'trophy_gnoll_fang_fetish',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_gnoll_fang_fetish
  },
  {
    id: 'bounty_06_crag_bugbear_chieftain',
    title: '断栈碎颅熊地精酋长',
    targetName: '“铁锤”莫格鲁克',
    targetArchetype: 'bugbear_chieftain',
    minionArchetypes: [],
    recommendedLevel: 3,
    boardSettlementId: 'dungeon_ironthorn_tollgate',
    issuerName: '税关巡防官马库斯',
    issuerFactionId: 'border_wardens',
    lairRegionName: '断桥哨卡北侧黑松裂谷',
    worldPos: { x: -138.0, y: 7.5, z: -124.0 },
    lore: '断桥劫铁匪帮幕后熊地精酋长，力沉多疑，专伏峭壁阴影拐角以冷铁重锤偷袭斥候。',
    weaknessHint: '忌窄角孤身接敌，诱重锤挥空后反刺无甲右肩；读《恶地匪帮战法考》享 +2 克制。',
    goldReward: 195,
    xpReward: 235,
    factionStandingReward: { border_wardens: 15, copperanvil_dwarves: 6 },
    trophyItemId: 'trophy_bugbear_morningstar_head',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_bugbear_morningstar_head
  },
  {
    id: 'bounty_07_forsworn_barrow_wight',
    title: '荒冢噬魂叛誓尸妖',
    targetName: '黑铠尸妖副将瓦尔克',
    targetArchetype: 'wight_death_knight',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_sunken_abbey',
    issuerName: '苦艾修女玛格达',
    issuerFactionId: 'sunken_bell_abbey',
    lairRegionName: '古战场断剑冢北坡乱葬石圈',
    worldPos: { x: 52.0, y: 5.8, z: -222.0 },
    lore: '被圣堂死灵师以紫灰强行唤醒的尸妖副将，彻底沦为噬人杀器，夜夜袭杀北坡守夜僧侣。',
    weaknessHint: '光耀伤害压制汲命剑气，直击左胸逆铭钉座；读《灰旗营东口驰援残令》享 +2 克制。',
    goldReward: 255,
    xpReward: 290,
    factionStandingReward: { sunken_bell_abbey: 16, silver_dawn_inquisition: 8 },
    trophyItemId: 'trophy_wight_ashbanner_signet',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_wight_ashbanner_signet
  },
  {
    id: 'bounty_08_reedmarsh_coven_hag',
    title: '芦苇泽剥皮绿鬼婆',
    targetName: '烂齿格里泽尔达',
    targetArchetype: 'swamp_hag',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_high_town',
    issuerName: '鸦羽药剂师薇拉',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '沉钟河湾南端腐柳泥沼',
    worldPos: { x: -178.0, y: 3.8, z: 168.0 },
    lore: '垂柳泽鬼婆集会的凶残姊妹，常拟作溺水少女诱渡工登岸，剥皮抽筋熬制迷魂黑膏。',
    weaknessHint: '《月华之光》或《妖火》破隐，集火左肋血发命匣；读《禁售颠茄备忘》享 +2 克制。',
    goldReward: 265,
    xpReward: 300,
    factionStandingReward: { wayfarer_guild: 14, sunken_bell_abbey: 12 },
    trophyItemId: 'trophy_bog_hag_heartstone',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_bog_hag_heartstone
  },
  {
    id: 'bounty_09_frostridge_glacier_troll',
    title: '霜脊食骨寒冰巨魔',
    targetName: '“裂冰爪”斯卡尔格',
    targetArchetype: 'ice_troll',
    minionArchetypes: [],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '罗兰·白银统领',
    issuerFactionId: 'border_wardens',
    lairRegionName: '霜脊冰窟西侧雪崩峡口',
    worldPos: { x: 164.0, y: 10.6, z: -298.0 },
    lore: '盘踞雪崩垭口的老寒冰巨魔，满身折枪冻骨，曾凭恐怖再生硬扛白银巡逻队二十支重弩。',
    weaknessHint: '每回合以火焰或强酸封断再生，先碎左肋冰心室；读《北境雪线猎魔志》享 +2 克制。',
    goldReward: 325,
    xpReward: 350,
    factionStandingReward: { border_wardens: 18, starfall_arcanists: 8 },
    trophyItemId: 'trophy_frostridge_troll_iceheart',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frostridge_troll_iceheart
  },
  {
    id: 'bounty_10_fume_maddened_bronze_wyrmling',
    title: '中毒狂乱的青铜幼龙',
    targetName: '狂雷幼龙泽菲尔',
    targetArchetype: 'bronze_wyrmling',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '灰港灯塔守望长科林',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '灰港北岸玄武海蚀风崖',
    worldPos: { x: -268.0, y: 6.2, z: 12.0 },
    lore: '误食漂海铅箱泄漏银汞的野生青铜幼龙，剧痛盘踞风崖乱吐雷息毁船，需强者制伏放毒。',
    weaknessHint: '勿在狭崖列直线吃雷息，以抗雷前锋牵制，击落褪角即可放血醒神。',
    goldReward: 245,
    xpReward: 280,
    factionStandingReward: { starfall_arcanists: 14, wayfarer_guild: 12 },
    trophyItemId: 'trophy_stormmad_bronze_horn',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_stormmad_bronze_horn
  },
  {
    id: 'bounty_11_cindercrag_red_wyrmling',
    title: '焦岩硫磺窟绯焰幼龙',
    targetName: '“烬喉”伊格纳斯',
    targetArchetype: 'red_wyrmling',
    minionArchetypes: [],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '铜砧勘矿总管托尔加',
    issuerFactionId: 'copperanvil_dwarves',
    lairRegionName: '北方焦岩高地东麓硫磺火口',
    worldPos: { x: 48.0, y: 10.8, z: -278.0 },
    lore: '慕深渊地火筑巢硫磺窟的凶暴红龙幼崽，霸占富银矿脉，连烧两队矮人勘探工。',
    weaknessHint: '散阵避扇形火息，寒霜或穿刺重击蓄火下颌逆鳞；读《长湾幼龙鳞色考》享 +2 克制。',
    goldReward: 315,
    xpReward: 340,
    factionStandingReward: { copperanvil_dwarves: 20, wayfarer_guild: 8 },
    trophyItemId: 'trophy_cindermaw_red_drakescale',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cindermaw_red_drakescale
  },
  {
    id: 'bounty_12_blackwake_bloodsail_mutineer',
    title: '黑帆叛帮血锚海盗头目',
    targetName: '“割耳”巴尔萨泽',
    targetArchetype: 'blackwake_corsair',
    minionArchetypes: [],
    recommendedLevel: 2,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '黑帆老独眼与灰港税司',
    issuerFactionId: 'blackwake_syndicate',
    lairRegionName: '灰港南滩芦苇沉船浅湾',
    worldPos: { x: -272.0, y: 3.2, z: 108.0 },
    lore: '违背黑帆“不杀贫渔”行规的叛匪，盗快艇于南滩劫掠救济粮船，黑帆与港务司联手通缉。',
    weaknessHint: '善掷火油游斗，先引爆其身旁油桶，或以《睡眠术》《定身术》锁其步法。',
    goldReward: 150,
    xpReward: 185,
    factionStandingReward: { blackwake_syndicate: 16, wayfarer_guild: 10 },
    trophyItemId: 'trophy_blackwake_mutineer_compass',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_blackwake_mutineer_compass
  },
  {
    id: 'bounty_13_deepforge_duergar_enforcer',
    title: '深炉劫奴灰矮人重锤官',
    targetName: '“碎砧”克拉格·黑须',
    targetArchetype: 'duergar_hammerer',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '铜砧守备官索尔金·铁盾',
    issuerFactionId: 'copperanvil_dwarves',
    lairRegionName: '灰矮人熔炉外围废弃运矿斜井',
    worldPos: { x: -188.0, y: 8.2, z: -232.0 },
    lore: '专替深渊黑炉强掳地表石匠作洗银苦役的灰矮人督工，催动变巨血脉可一锤砸塌矿梁。',
    weaknessHint: '光耀致其炫目失准，变巨后削膝弯或推撞落坑；读《深渊暗影》享 +2 克制。',
    goldReward: 220,
    xpReward: 260,
    factionStandingReward: { copperanvil_dwarves: 18, emerald_circle_druids: 6 },
    trophyItemId: 'trophy_duergar_runehammer_pommel',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_duergar_runehammer_pommel
  },
  {
    id: 'bounty_14_underdark_drow_assassin',
    title: '受雇灭口的卓尔影刃杀手',
    targetName: '无声者维尔娜·杜克林',
    targetArchetype: 'drow_shadowblade',
    minionArchetypes: [],
    recommendedLevel: 4,
    boardSettlementId: 'dungeon_blackwake_cove',
    issuerName: '黑帆女船首莎拉·断锚',
    issuerFactionId: 'blackwake_syndicate',
    lairRegionName: '幽暗天坑至黑帆暗河交界钟乳廊',
    worldPos: { x: -195.0, y: 3.5, z: 192.0 },
    lore: '圣堂主祭重金聘雇的流亡卓尔刺客，于暗河纤道专杀知悉铅箱内情的船夫，刃喂幽暗睡毒。',
    weaknessHint: '开战必召黑雾，以《妖火》《月华之光》驱影废其背刺；读《深渊暗影》享 +2 克制。',
    goldReward: 260,
    xpReward: 295,
    factionStandingReward: { blackwake_syndicate: 16, myconid_spore_choir: 10 },
    trophyItemId: 'trophy_drow_shadowblade_brooch',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_drow_shadowblade_brooch
  },
  {
    id: 'bounty_15_frostpine_silvermane_alpha',
    title: '霜松岭银鬃食人恐狼王',
    targetName: '“裂喉银鬃”芬里厄',
    targetArchetype: 'dire_wolf',
    minionArchetypes: [],
    recommendedLevel: 2,
    boardSettlementId: 'anchor_mill_gorge',
    issuerName: '盾矮人游侠索林与驿站马夫',
    issuerFactionId: 'border_wardens',
    lairRegionName: '碎石峡谷北坡霜松风口林',
    worldPos: { x: 54.0, y: 7.8, z: -64.0 },
    lore: '体长逾丈的荒原恐狼首领，趁巡林卫被假调令抽空夜袭驿站马厩，连毙四匹重挽马。',
    weaknessHint: '恐狼仗集群夹击扑倒猎物，须背靠岩壁或登高桥拆散狼群阵势。',
    goldReward: 140,
    xpReward: 175,
    factionStandingReward: { border_wardens: 12, wayfarer_guild: 8 },
    trophyItemId: 'trophy_frostpine_alpha_wolf_pelt',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frostpine_alpha_wolf_pelt
  },
  {
    id: 'bounty_16_renegade_inquisitor_executioner',
    title: '执迷灭口的黑狱狂信审判官',
    targetName: '断罪骑士卡斯帕·铁冕',
    targetArchetype: 'inquisitor_justiciar',
    minionArchetypes: [],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '白银黎明正直派特使瓦伦',
    issuerFactionId: 'silver_dawn_inquisition',
    lairRegionName: '废弃审判庭黑狱南侧断崖古刑台',
    worldPos: { x: 236.0, y: 8.6, z: 172.0 },
    lore: '死忠马洛斯的黑狱首席处刑官，审判庭分裂后仍率死士追杀逃狱替身与证人。',
    weaknessHint: '重甲高防而心智僵化，宜施心智控制并击其覆面导孔；读《副医官绝笔》享 +2 命中。',
    goldReward: 310,
    xpReward: 335,
    factionStandingReward: { silver_dawn_inquisition: 20, sunken_bell_abbey: 10 },
    trophyItemId: 'trophy_rogue_justiciar_iron_halo',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_rogue_justiciar_iron_halo
  },
  {
    id: 'bounty_17_quicksilver_blighted_treant',
    title: '安息发狂的染汞枯木树人',
    targetName: '泣银古树奥克索恩',
    targetArchetype: 'treant_guardian',
    minionArchetypes: [],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_emerald_grove',
    issuerName: '大德鲁伊法尔科·苍皮',
    issuerFactionId: 'emerald_circle_druids',
    lairRegionName: '翠环圣所西北枯木毒泉谷',
    worldPos: { x: 198.0, y: 7.0, z: -18.0 },
    lore: '守护西泉三百年的古橡树人吸尽泄漏银汞而疯魔，翠环结社含泪求援，赐其安息并取回旧珀树心。',
    weaknessHint: '树皮耐穿刺钝击，唯畏烈火灼枝；据高台远距游走可避其碎地重踏。',
    goldReward: 330,
    xpReward: 355,
    factionStandingReward: { emerald_circle_druids: 22 },
    trophyItemId: 'trophy_blighted_treant_amber_core',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_blighted_treant_amber_core
  },
  {
    id: 'bounty_18_abyssal_crag_obsidian_herald',
    title: '裂冠外崖的黑曜深渊前驱',
    targetName: '烬冠裂界投影“玛尔泽斯”',
    targetArchetype: 'obsidian_avatar',
    minionArchetypes: ['quicksilver_golem'],
    recommendedLevel: 6,
    boardSettlementId: 'settlement_starfall_observatory',
    issuerName: '星陨观星议会与白银军塞联署',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '裂冠深渊圣堂南侧焦岩裂界台',
    worldPos: { x: -42.0, y: 11.4, z: -272.0 },
    lore: '冬至将近，自深渊渗出的黑曜灾厄化身前驱盘踞焦岩吞噬魔网，召唤水银魔像拱卫圣堂门户。',
    weaknessHint: '先拆护卫魔像，以力场、光耀与《法术反制》断其蓄能；读《黑曜方尖塔导魔图》享 +2 克制。',
    goldReward: 480,
    xpReward: 460,
    factionStandingReward: {
      starfall_arcanists: 22,
      silver_dawn_inquisition: 16,
      sunken_bell_abbey: 16,
      border_wardens: 16
    },
    trophyItemId: 'trophy_obsidian_herald_crown_shard',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_obsidian_herald_crown_shard
  },
  {
    id: 'bounty_19_cinder_obsidian_grand_inquisitor',
    title: '火山裂口黑曜铁冠大审判祭司',
    targetName: '“烙冠者”萨尔贡',
    targetArchetype: 'cinder_obsidian_inquisitor',
    minionArchetypes: ['cinder_abyssal_cult_zealot', 'cinder_ash_arbalist'],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_high_town',
    issuerName: '鸦冠晨曦王领枢密军务司',
    issuerFactionId: 'silver_dawn_inquisition',
    lairRegionName: '东北破火山口玄武石化蜥脊南侧火刑坛',
    worldPos: { x: 212.0, y: 11.8, z: -248.0 },
    lore: '统领烬冠火山教团火刑队的首席黑曜铁冠审判祭司，率赤纹双刃狂信刺客与火山灰重弩手盘踞破火山口，专掳过往学者与德鲁伊填炉献祭。',
    weaknessHint: '冷铁与光耀重击眉心冠座可断其火柱，切记五尺外远杀濒死自爆的赤纹刺客；读《讨魔军鉴：烬冠审判祭司》享 +2 克制。',
    goldReward: 420,
    xpReward: 410,
    factionStandingReward: { silver_dawn_inquisition: 20, emerald_circle_druids: 14 },
    trophyItemId: 'trophy_cinder_inquisitor_obsidian_mitre',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cinder_inquisitor_obsidian_mitre
  },
  {
    id: 'bounty_20_cinder_magma_halberd_captain',
    title: '气孔栈道裂冠熔炉戟卫统领',
    targetName: '“赤戟”沃尔坎',
    targetArchetype: 'cinder_magma_halberdier',
    minionArchetypes: ['cinder_ash_arbalist'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_emerald_grove',
    issuerName: '古橡翡翠德鲁伊环盟大德鲁伊法尔科',
    issuerFactionId: 'emerald_circle_druids',
    lairRegionName: '活火山玄武岩火蜥气孔巢外围铁索关',
    worldPos: { x: 186.0, y: 9.6, z: -194.0 },
    lore: '扼守火山气孔巢咽喉的裂冠重甲熔炉戟卫统领，手执烧红长戟封锁母树灵脉水源，麾下火山灰风衣重弩手居高攒射。',
    weaknessHint: '借气孔喷发死角破其重甲架势，先清高处重弩手；读《火蜥气孔与火蝠洞探秘》享 +2 克制。',
    goldReward: 340,
    xpReward: 350,
    factionStandingReward: { emerald_circle_druids: 18, border_wardens: 10 },
    trophyItemId: 'trophy_cinder_halberdier_furnace_gorget',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cinder_halberdier_furnace_gorget
  },
  {
    id: 'bounty_21_cinder_hellforged_siege_construct',
    title: '发条深坑外围的炼狱铸铁魔像重卫',
    targetName: '玖号炼狱熔炉巨像',
    targetArchetype: 'cinder_hellforged_construct',
    minionArchetypes: ['cinder_abyssal_cult_zealot'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '秘银发条考古勘探团首席赫尔加',
    issuerFactionId: 'copperanvil_dwarves',
    lairRegionName: '晶洞甲虫矿丘至熔岩火蝠洞交界石梁',
    worldPos: { x: -214.0, y: 9.2, z: -244.0 },
    lore: '烬冠教团以深渊地火驱动的炼狱铸铁魔像重卫，屡次冲击秘银发条考古团的蒸汽绞盘吊机营地，寻常刀斧砍上只迸火星。',
    weaknessHint: '以紫石英砂或强酸冷冻卡死其胸腹散热活塞；读《晶洞甲虫矿丘异闻》享 +2 命中 +3 伤害克制。',
    goldReward: 390,
    xpReward: 380,
    factionStandingReward: { copperanvil_dwarves: 20, starfall_arcanists: 10 },
    trophyItemId: 'trophy_cinder_construct_slag_piston',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cinder_construct_slag_piston
  },
  {
    id: 'bounty_22_redfang_ironjaw_supreme_brute',
    title: '荒原车路赤牙铁颚重甲大督军',
    targetName: '“碎铁颚”乌尔格什',
    targetArchetype: 'redfang_ironjaw_warlord_brute',
    minionArchetypes: ['redfang_javelin_skirmisher', 'redfang_goblin_warg_lancer'],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_high_town',
    issuerName: '苍风敕勒游牧帐邦金铃驼首巴图尔汗',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '荒原双峰野驼绿洲北侧红岩劫掠关',
    worldPos: { x: 112.0, y: 7.8, z: -118.0 },
    lore: '赤牙兽人劫掠军团最凶残的铁颚重甲督军巨汉，率猎头标枪手与狼骑横行东西商道，连劫三支双峰重驼商帮。',
    weaknessHint: '避其正面跳劈，乘落地硬直集火左膝甲缝或施《灼热金属》；读《赤牙铁颚大督军破甲策》享 +2 命中 +3 伤害。',
    goldReward: 430,
    xpReward: 415,
    factionStandingReward: { wayfarer_guild: 20, border_wardens: 16 },
    trophyItemId: 'trophy_redfang_ironjaw_steel_mandible',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_redfang_ironjaw_steel_mandible
  },
  {
    id: 'bounty_23_redfang_warg_and_blood_shaman',
    title: '旱獭高坡的赤牙狼骑统领与骨冠萨满',
    targetName: '狼骑长斯卡尔与血鼓萨满莫古',
    targetArchetype: 'redfang_blood_totem_shaman',
    minionArchetypes: ['redfang_goblin_warg_lancer'],
    recommendedLevel: 4,
    boardSettlementId: 'dungeon_ironthorn_tollgate',
    issuerName: '铁荆税关守备与苍风司风萨满联署',
    issuerFactionId: 'border_wardens',
    lairRegionName: '高山草甸旱獭放哨洞穴群西侧风口',
    worldPos: { x: 96.0, y: 8.4, z: 42.0 },
    lore: '荒原骨冠战鼓萨满以嗜血战歌催动赤牙座狼突骑枪兵昼夜袭扰边关粮车，连高山旱獭群皆被惊散。',
    weaknessHint: '先射碎萨满骨冠图腾断其狂暴鼓音，再用浓香烟丸扰乱座狼；读《高山旱獭哨穴纪行》享 +2 克制。',
    goldReward: 335,
    xpReward: 345,
    factionStandingReward: { border_wardens: 18, wayfarer_guild: 12 },
    trophyItemId: 'trophy_redfang_warg_blood_totem_horn',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_redfang_warg_blood_totem_horn
  },
  {
    id: 'bounty_24_redfang_siege_powder_master',
    title: '鸵鸟红土滩的赤牙攻城火药总工',
    targetName: '“黑火桶”格里兹纳',
    targetArchetype: 'redfang_siege_powder_sapper',
    minionArchetypes: ['redfang_javelin_skirmisher'],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_mill_gorge',
    issuerName: '灰铁行商同盟总账房霍尔顿',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '红土荒原鸵鸟沙浴滩南崖废窑',
    worldPos: { x: -92.0, y: 6.8, z: 64.0 },
    lore: '专替赤牙军团私熬猛火炸药的攻城火药工兵头目，妄图炸塌碎石水车峡谷双层石拱桥截断生铁北运。',
    weaknessHint: '切勿近身硬接，远距火箭点爆其背负火药桶可连环重创敌群；读《荒原野驼与鸵鸟沙浴滩志》享 +2 命中 +3 伤害。',
    goldReward: 345,
    xpReward: 350,
    factionStandingReward: { wayfarer_guild: 18, copperanvil_dwarves: 10 },
    trophyItemId: 'trophy_redfang_sapper_flint_detonator',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_redfang_sapper_flint_detonator
  },
  {
    id: 'bounty_25_sunken_executioner_death_lord',
    title: '古刑台沉钟断头台重装死骑统领',
    targetName: '断头台死骑统帅克洛维',
    targetArchetype: 'sunken_bell_executioner_knight',
    minionArchetypes: ['sunken_bone_tower_phalanx'],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_sunken_abbey',
    issuerName: '沉钟守夜派玛格达与迷雾药师薇拉',
    issuerFactionId: 'sunken_bell_abbey',
    lairRegionName: '镜湖黑天鹅芦苇湾南岸水淹古刑场',
    worldPos: { x: -168.0, y: 4.4, z: 154.0 },
    lore: '沉钟亡灵天灾麾下身披百斤寒铁枷锁的断头台重装死骑，率万骨塔盾骸骨重步兵封锁古河湾，重斧所落生机尽绝。',
    weaknessHint: '先断后排丧钟共鸣，以光耀与钝击碎其胸前锁魂链座；读《讨魔军鉴：沉钟断头台死骑》享 +2 命中 +3 伤害。',
    goldReward: 440,
    xpReward: 425,
    factionStandingReward: { sunken_bell_abbey: 22, silver_dawn_inquisition: 12 },
    trophyItemId: 'trophy_sunken_executioner_guillotine_chain',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_sunken_executioner_guillotine_chain
  },
  {
    id: 'bounty_26_sunken_lich_bell_archchanter',
    title: '黑沼苇潭的丧钟死灵大巫师',
    targetName: '敲钟尸巫玛尔萨斯',
    targetArchetype: 'sunken_lich_bell_chanter',
    minionArchetypes: ['sunken_plague_censer_ghoul'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_myconid_grotto',
    issuerName: '迷雾草泽炼金药师泽寨长老会',
    issuerFactionId: 'myconid_spore_choir',
    lairRegionName: '草泽大鲵芦苇潭至毒箭蛙荷叶塘暗渠',
    worldPos: { x: -128.0, y: 3.9, z: 188.0 },
    lore: '盘踞草泽水源上游的丧钟死灵巫师，驱使黑沼瘟疫铁笼尸鬼向河湾播撒腐毒，妄图污毁蒸汽炼金冷凝塔水源。',
    weaknessHint: '沉默术或突袭夺落丧钟铜槌，并射落尸鬼背负疫笼；读《草泽大鲵苇潭考》与《沉钟死骑军鉴》享双重克制。',
    goldReward: 455,
    xpReward: 435,
    factionStandingReward: { myconid_spore_choir: 20, sunken_bell_abbey: 18 },
    trophyItemId: 'trophy_sunken_lich_cracked_knell_clapper',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_sunken_lich_cracked_knell_clapper
  },
  {
    id: 'bounty_27_sunken_spectral_lantern_warden',
    title: '河狸木坝夜雾中的提灯引魂缚灵首领',
    targetName: '冥灯渡魂人莫洛',
    targetArchetype: 'sunken_spectral_lantern_wraith',
    minionArchetypes: ['sunken_bone_tower_phalanx'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_goldensheaf_hamlet',
    issuerName: '金穗农庄与灰帆河运驿站联署',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '河湾木水坝河狸水獭巢下游迷雾浅滩',
    worldPos: { x: 64.0, y: 4.1, z: 118.0 },
    lore: '每逢夜雾便提幽绿冥灯游荡河湾木水坝的引魂缚灵首领，专以幻光诱骗夜航商船触礁沉没，拘禁船夫魂魄。',
    weaknessHint: '《月华之光》或《妖火》破其雾影虚化，直击琉璃冥灯芯；读《河湾木坝与镜湖黑鹅勘测记》享 +2 克制。',
    goldReward: 340,
    xpReward: 345,
    factionStandingReward: { wayfarer_guild: 16, sunken_bell_abbey: 14 },
    trophyItemId: 'trophy_sunken_lantern_wraith_soulglass',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_sunken_lantern_wraith_soulglass
  },
  {
    id: 'bounty_28_frostbone_glacial_crusher_king',
    title: '冰川浮窟的霜骸冰岩巨魔碎骨王',
    targetName: '“崩山冰脊”赫尔格林',
    targetArchetype: 'frostbone_glacial_troll_crusher',
    minionArchetypes: ['frostbone_ice_shield_marauder'],
    recommendedLevel: 6,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '霜脊铁荆军政领罗兰白银统领',
    issuerFactionId: 'border_wardens',
    lairRegionName: '极北冰川白熊浮冰窟东侧断崖冰桥',
    worldPos: { x: 178.0, y: 11.2, z: -312.0 },
    lore: '霜骸雪巨魔氏族体型最巨的冰岩碎骨者霸主，背覆万年玄冰甲，曾一棒砸塌铁荆军塞两座北境烽燧台。',
    weaknessHint: '火油泼洒腋下软皮并以雷鸣钝击碎其右肩冰晶核断绝再生；读《霜骸冰岩碎骨者解剖录》享 +2 命中 +3 伤害。',
    goldReward: 470,
    xpReward: 450,
    factionStandingReward: { border_wardens: 24, starfall_arcanists: 12 },
    trophyItemId: 'trophy_frostbone_crusher_permafrost_tusk',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frostbone_crusher_permafrost_tusk
  },
  {
    id: 'bounty_29_frostbone_runewitch_and_harpooner',
    title: '山口寒霜女巫与猛犸卫',
    targetName: '霜语女巫西格丽德',
    targetArchetype: 'frostbone_blizzard_runewitch',
    minionArchetypes: ['frostbone_mammoth_harpooner'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_starfall_observatory',
    issuerName: '云顶星穹苦修隐修院静默院主玄穹',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '云岭雪牦牛石圈北坡风雪祭坛',
    worldPos: { x: 242.0, y: 11.5, z: -264.0 },
    lore: '企图以永冬暴雪封死云顶黄铜浑天转仪的极北寒霜符文女巫，身旁由力大无穷的猛犸骨矛猎鲸勇士贴身护卫。',
    weaknessHint: '先震断猛犸倒刺骨矛防拉拽，突入近身打断女巫暴风雪吟唱；读《冰川白熊与云岭雪牦牛牧记》享 +2 克制。',
    goldReward: 395,
    xpReward: 390,
    factionStandingReward: { starfall_arcanists: 20, border_wardens: 14 },
    trophyItemId: 'trophy_frostbone_runewitch_aurora_fetish',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frostbone_runewitch_aurora_fetish
  },
  {
    id: 'bounty_30_frostbone_wendigo_pack_alpha',
    title: '雪豹绝壁的雪原长爪霜魇猎手头领',
    targetName: '“白毛鬼影”伊萨克',
    targetArchetype: 'frostbone_wendigo_stalker',
    minionArchetypes: ['frostbone_ice_shield_marauder'],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '霜松断崖巡林卫独眼队长伊格纳茨',
    issuerFactionId: 'border_wardens',
    lairRegionName: '北境绝壁雪豹岩窟与冻原麝牛圈隘口',
    worldPos: { x: 132.0, y: 9.8, z: -256.0 },
    lore: '借暴风雪掩护无声猎杀巡林斥候的雪原长爪霜魇猎手首领，双爪快若寒风，与冻土圆盾劫掠者狼狈为奸。',
    weaknessHint: '仿冻原麝牛结紧密阵型防背刺，以烈火强光炫其冰瞳；读《极北雪豹岩窟与冻原麝牛考》享 +2 克制。',
    goldReward: 360,
    xpReward: 365,
    factionStandingReward: { border_wardens: 20, wayfarer_guild: 10 },
    trophyItemId: 'trophy_frostbone_wendigo_antler_claw',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frostbone_wendigo_antler_claw
  },
  {
    id: 'bounty_31_blacksail_flintlock_commodore',
    title: '外海恶礁黑帆三角帽燧发枪大船长',
    targetName: '“双铳黑鲨”雷蒙德',
    targetArchetype: 'blacksail_flintlock_captain',
    minionArchetypes: ['blacksail_cutlass_boarder', 'blacksail_harpoon_netter'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '灰帆自由行商驿盟与灰港海事司联署',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '南海金沙海龟产卵滩外侧黑礁旗舰锚地',
    worldPos: { x: -278.0, y: 3.6, z: 88.0 },
    lore: '黑帆私掠舰团凶名赫赫的三角帽燧发枪大船长，率跳帮弯刀水手与飞爪捕网手封锁南洋香料航道，双铳百发百中。',
    weaknessHint: '施造水或冰雾术润湿其燧发火门令火铳哑火，先砍捕网绳套；读《黑帆火铳船长军鉴》享 +2 命中 +3 伤害。',
    goldReward: 445,
    xpReward: 425,
    factionStandingReward: { wayfarer_guild: 22, starfall_arcanists: 10 },
    trophyItemId: 'trophy_blacksail_captain_twin_flintlock',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_blacksail_captain_twin_flintlock
  },
  {
    id: 'bounty_32_blacksail_swivel_cannon_gunner',
    title: '海蚀崖黑帆重炮首领',
    targetName: '“铁肩轰雷”博格',
    targetArchetype: 'blacksail_swivel_cannoneer',
    minionArchetypes: ['blacksail_cutlass_boarder'],
    recommendedLevel: 4,
    boardSettlementId: 'dungeon_blackwake_cove',
    issuerName: '灰帆避风港保船行会',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '海蚀崖信天翁风巢下方私掠炮台窟',
    worldPos: { x: -246.0, y: 4.8, z: 128.0 },
    lore: '单人双肩扛起船载旋转散弹炮的黑帆重炮首领，据守海蚀崖险要水门轰击过往自由商船。',
    weaknessHint: '散开站位避扇形铁砂散弹，湿雾废炮或乘装填间隙贴身突刺；读《黑帆火铳船长军鉴》享 +2 命中 +3 伤害。',
    goldReward: 355,
    xpReward: 355,
    factionStandingReward: { wayfarer_guild: 18, border_wardens: 10 },
    trophyItemId: 'trophy_blacksail_cannoneer_brass_sight',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_blacksail_cannoneer_brass_sight
  },
  {
    id: 'bounty_33_blacksail_abyssal_tide_arch_siren',
    title: '迷雾暗礁的唤潮海妖大祭司',
    targetName: '黑潮歌姬涅瑞莎',
    targetArchetype: 'blacksail_abyssal_tide_siren',
    minionArchetypes: ['blacksail_harpoon_netter'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '灰港潮汐议会与云顶游方星使',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '黑浪暗湾南端漩涡珊瑚祭坛',
    worldPos: { x: -288.0, y: 3.4, z: 116.0 },
    lore: '与黑帆私掠舰团缔结血契的暗礁海妖唤潮大祭司，以迷魂潮歌掀起妖雾漩涡吞没整支船队。',
    weaknessHint: '塞耳或持高空以太清音护符防魅惑，打断唤潮吟唱即可平息漩涡；读《上古浮空群岛残卷》享 +2 克制。',
    goldReward: 460,
    xpReward: 440,
    factionStandingReward: { starfall_arcanists: 20, wayfarer_guild: 18 },
    trophyItemId: 'trophy_blacksail_siren_abyssal_pearl',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_blacksail_siren_abyssal_pearl
  }
,

  // V18 异界魔物生态讨伐、奇案追缉与绝境搜救榜单 (34 - 51)
  {
    id: 'bounty_34_greysail_tax_vault_hermit_mimic_king',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    title: '吞食军饷箱的巨钳寄居宝箱王',
    targetName: '七号樟木巨钳宝箱王',
    targetArchetype: 'mimic_hermit_king',
    minionArchetypes: ['hoard_scarab_swarm'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '灰帆自由驿盟与铁荆税关联合稽查司',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '铁荆税关南坡暗渠与迷宫三层船匠酒窖交口',
    worldPos: { x: -236.0, y: 3.8, z: 62.0 },
    lore: '黑浪私掠账房驯养失控的巨型寄居宝箱怪，因连箱吞下晨辉王室两百斤真金军饷而卡在排水暗渠，逢人便挥舞船锚般巨螯夹击。',
    weaknessHint: '滴咸鱼油或敲铜梆诱其探身，专攻木壳铁箍铰链；研读《寄居宝箱怪饲育密账》享 +2/+3 破甲克制。',
    goldReward: 340,
    xpReward: 320,
    factionStandingReward: { wayfarer_guild: 18, border_wardens: 12 },
    trophyItemId: 'trophy_mimic_hermit_royal_seal_shell',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_mimic_hermit_royal_seal_shell
  },
  {
    id: 'bounty_35_petrified_gorge_cockatrice_matriarch',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    title: '石化谷鸡蛇兽母体',
    targetName: '紫冠雾喉鸡蛇母兽',
    targetArchetype: 'cockatrice_alpha_matriarch',
    minionArchetypes: ['cockatrice_fledgling'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_emerald_grove',
    issuerName: '翠环守林议会与盲眼银镜匠托比亚斯',
    issuerFactionId: 'border_wardens',
    lairRegionName: '翠环西侧石化风道灰岩窟',
    worldPos: { x: 224.0, y: 12.0, z: 54.0 },
    lore: '盘踞风道口喷吐硅化灰雾的鸡蛇兽母体，致使十二名断后护民的守林骑士化为石像屹立谷口。讨平母兽并折射紫光即可救活全队石像骑士！',
    weaknessHint: '占上风位并以水银弧面镜盾偏转催化紫光；研读《水银抛光凹面镜考》享 +3/+2 克制。',
    goldReward: 360,
    xpReward: 350,
    factionStandingReward: { border_wardens: 22, wayfarer_guild: 10 },
    trophyItemId: 'trophy_cockatrice_polarized_crest_plume',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cockatrice_polarized_crest_plume
  },
  {
    id: 'bounty_36_barrow_headless_general_dullahan',
    sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
    title: '断剑荒原的无头统帅杜拉汉安魂战',
    targetName: '魔王军第七干部杜拉汉（昔日圣骑团长凯乌斯）',
    targetArchetype: 'dullahan_oathbound_commander',
    minionArchetypes: ['sunken_lantern_wraith'],
    recommendedLevel: 6,
    boardSettlementId: 'anchor_sunken_abbey',
    issuerName: '沉钟守夜大司铎与断剑冢老守墓人',
    issuerFactionId: 'sunken_bell_abbey',
    lairRegionName: '古战场断剑冢白百合圣剑石座',
    worldPos: { x: 38.0, y: 7.2, z: -208.0 },
    lore: '被深渊瘴气裹挟百年的无头黑甲统帅，实为百年前自断退路封死五层魔渊的白百合圣骑士团长。击败其体外怨瘴并归还银百合圣徽，方能赐予忠魂真正安息。',
    weaknessHint: '以光耀或钝击震散黑瘴外甲，切忌焚毁胸甲内圣徽；读《断头台前的封门誓书》享 +2/+3 共鸣。',
    goldReward: 480,
    xpReward: 460,
    factionStandingReward: { sunken_bell_abbey: 24, border_wardens: 16 },
    trophyItemId: 'trophy_dullahan_white_lily_silver_insignia',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_dullahan_white_lily_silver_insignia
  },
  {
    id: 'bounty_37_conservatory_midnight_choir_mandrake',
    sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
    title: '地下温室活采草王',
    targetName: '咏叹调百岁曼德拉草王',
    targetArchetype: 'elder_choir_mandrake',
    minionArchetypes: ['walking_mandrake_sprout'],
    recommendedLevel: 3,
    boardSettlementId: 'settlement_myconid_grotto',
    issuerName: '迷雾泽寨草药女巫薇薇安',
    issuerFactionId: 'sunken_bell_abbey',
    lairRegionName: '迷宫第二层半沉彩窗温室中央花坛',
    worldPos: { x: -84.0, y: -14.0, z: 234.0 },
    lore: '每逢子夜便率百株根茎合唱高频狂笑魔音的百年灵草王，已令三批鲁莽盗采佣兵笑至脱力昏迷。需佩戴隔音耳罩制服护卫藤蔓并温和提根。',
    weaknessHint: '务必佩戴双层蜂蜡羊毛耳罩并以温红茶泼洒根土；读《根茎共鸣声学札记》享 +3/+2 专精。',
    goldReward: 290,
    xpReward: 280,
    factionStandingReward: { sunken_bell_abbey: 15, wayfarer_guild: 10 },
    trophyItemId: 'trophy_elder_mandrake_soothing_amber_root',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_elder_mandrake_soothing_amber_root
  },
  {
    id: 'bounty_38_blizzard_shaft_yeti_and_surveyor_rescue',
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    title: '雪崩竖井霜铠巨猿',
    targetName: '封洞暴君霜铠白毛巨猿',
    targetArchetype: 'avalanche_frosthide_yeti',
    minionArchetypes: ['frostbone_ice_hound'],
    recommendedLevel: 5,
    boardSettlementId: 'dungeon_ironthorn_tollgate',
    issuerName: '敕勒双峰驼帮巴图与北境测绘总署',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '北境三枯松冰原竖井口（连通迷宫四层猎人木屋）',
    worldPos: { x: 88.0, y: 24.0, z: -158.0 },
    lore: '一角兔信使“雪团”顶着暴风雪送回了亨利克测绘队被困冰层木屋的求救桦树皮，但竖井上方正被一头畏惧驼铃却凶戾异常的霜铠巨猿盘踞封堵！',
    weaknessHint: '饮热马奶酒或携双峰驼免除雪阻，以火焰灼烧白鬃破除寒甲；读《雪崩被困第七日遗书》享 +2/+3 克制。',
    goldReward: 410,
    xpReward: 390,
    factionStandingReward: { wayfarer_guild: 20, border_wardens: 15 },
    trophyItemId: 'trophy_frosthide_yeti_thermal_mane_cloak',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_frosthide_yeti_thermal_mane_cloak
  },
  {
    id: 'bounty_39_aqueduct_corrosive_sludge_amalgam',
    sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
    title: '暗渠炼金黑泥母体',
    targetName: '蚀铁酸渣黑泥母体',
    targetArchetype: 'corrosive_sludge_amalgam',
    minionArchetypes: ['toxic_ooze_globule'],
    recommendedLevel: 3,
    boardSettlementId: 'anchor_high_town',
    issuerName: '晨辉水务见习官莱纳斯与市政议会',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '鸦冠下城暗渠与迷宫一层沉没染坊排污口',
    worldPos: { x: 179.0, y: -6.0, z: -84.0 },
    lore: '非法炼金废液催生的强酸黑泥怪，不仅腐蚀王都铁栅，更吞噬无辜的翠玉净水史莱姆并令其背黑锅。铲除黑泥母体即可促成《净水史莱姆保护令》！',
    weaknessHint: '以冰霜冻结胶体后用石灰或雷电击碎酸核，切勿误伤翠绿色温和史莱姆；读《胶质魔物消化酶实验录》享 +3/+3 克制。',
    goldReward: 310,
    xpReward: 295,
    factionStandingReward: { wayfarer_guild: 16, border_wardens: 10 },
    trophyItemId: 'trophy_sludge_amalgam_neutralized_prism',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_sludge_amalgam_neutralized_prism
  },
  {
    id: 'bounty_40_fifth_floor_rogue_cleaner_ashlar_golem',
    sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
    title: '五层失控营造石魔像',
    targetName: '乱序砌墙者柒号巨石魔像',
    targetArchetype: 'rogue_cleaner_ashlar_golem',
    minionArchetypes: ['stone_sweeper_automaton'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '秘银发条考古团团长赫尔曼',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '迷宫第五层半沉石匠行会厅东拱廊',
    worldPos: { x: -231.0, y: -34.0, z: -186.0 },
    lore: '因盗墓贼火药震裂指令符盘而陷入狂暴砌墙循环的古代清道夫巨像，见活物便喷涂速凝硅浆企图将其砌入承重墙内。',
    weaknessHint: '叩击腰线燕尾榫活楔石口令使其僵直，以钝击重锤破拆胸腔符盘；读《活体迷宫自愈砌体总图》享 +3/+3 克制。',
    goldReward: 430,
    xpReward: 410,
    factionStandingReward: { wayfarer_guild: 18, starfall_arcanists: 14 },
    trophyItemId: 'trophy_cleaner_golem_dovetail_keystone',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_cleaner_golem_dovetail_keystone
  },
  {
    id: 'bounty_41_fourth_floor_living_armor_colony_queen',
    sagaThreadId: 'saga_03_living_armor_old_veteran',
    title: '第四层兵械库的拟态软体统御母虫',
    targetName: '噬甲紫贝统御母体',
    targetArchetype: 'living_armor_colony_queen',
    minionArchetypes: ['animated_halberd_shell'],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '白银守望军塞抚恤司与老兵家属玛格丽特',
    issuerFactionId: 'border_wardens',
    lairRegionName: '迷宫第四层半塌卫戍兵械库深处',
    worldPos: { x: 148.0, y: -28.0, z: 139.0 },
    lore: '操控整座地下兵械库数十具空甲昼夜厮杀的软体寄生母虫。唯有讨平狂暴母虫并以艾烟驱散子群，方能安然取回老兵罗兰甲内的刻名银婚戒。',
    weaknessHint: '以浓烟或闪电麻痹甲缝软体肌束，切莫损毁门廊外那具独臂橡叶肩章老兵甲；读《活动铠甲生态观察录》享 +2/+3 克制。',
    goldReward: 370,
    xpReward: 355,
    factionStandingReward: { border_wardens: 20, sunken_bell_abbey: 10 },
    trophyItemId: 'trophy_living_armor_colony_pearl_hinge',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_living_armor_colony_pearl_hinge
  },
  {
    id: 'bounty_42_golden_country_flamecap_myconid_behemoth',
    sagaThreadId: 'saga_01_golden_country_chef',
    title: '麦田炎鳞走路菇巨兽',
    targetName: '赤伞喷火巨蕈王',
    targetArchetype: 'flamecap_myconid_behemoth',
    minionArchetypes: ['walking_mushroom_strider'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_goldensheaf_hamlet',
    issuerName: `魔物料理师${LEX_FRAN}与御厨长雷蒙`,
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '迷宫第五层沉没黄金乡温泉麦垄外围',
    worldPos: { x: 108.0, y: -38.0, z: 184.0 },
    lore: '吸饱地下火山温泉热力而长成三米高的炎鳞走路菇巨兽，孢粉炽热易燃，正威胁黄金乡金穗麦田；其菌髓却是烹制《百味魔物本草》压轴盛宴的无上珍材！',
    weaknessHint: '先以寒霜凝结热孢粉防止爆燃，再平切菌柄保留地下菌丝；读《迷宫魔物解剖与火候考》享 +2/+3 克制。',
    goldReward: 395,
    xpReward: 380,
    factionStandingReward: { wayfarer_guild: 20 },
    trophyItemId: 'trophy_flamecap_myconid_gourmet_truffle',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_flamecap_myconid_gourmet_truffle
  },
  {
    id: 'bounty_43_sky_island_thunderplume_wyvern_hunt',
    sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
    title: '霸占浮空古龙烤炉的雷羽双足飞龙',
    targetName: '云巅劫雷苍翼飞龙',
    targetArchetype: 'skyisle_thunderplume_wyvern',
    minionArchetypes: ['cliff_harpy_scavenger'],
    recommendedLevel: 6,
    boardSettlementId: 'settlement_starfall_observatory',
    issuerName: '退役天空翼骑兵科林与白桦古龙语学会',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '海拔八百米浮空古神庙岛迎宾石炉台',
    worldPos: { x: 268.0, y: 42.0, z: -196.0 },
    lore: '占据浮空神庙岛古龙迎宾石炉筑巢的凶猛雷羽飞龙，屡次把古龙语菜谱石板踢落云端砸坏民房。驱逐此獠并拾取其脱落引雷金翎，即可复刻千年云巅龙飨！',
    weaknessHint: '策骑皇家白羽狮鹫登岛，以重弩或地脉束缚限制其俯冲；读《云端古龙炙烤火候译稿》享 +2/+3 克制。',
    goldReward: 470,
    xpReward: 450,
    factionStandingReward: { starfall_arcanists: 20, border_wardens: 15 },
    trophyItemId: 'trophy_thunderplume_wyvern_conductor_quill',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_thunderplume_wyvern_conductor_quill
  },
  {
    id: 'bounty_44_sixth_floor_chrono_rift_hound_pack',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    title: '第六层炼金塔外的噬时裂隙魔犬',
    targetName: '相位闪烁魔犬首领',
    targetArchetype: 'chrono_rift_hound',
    minionArchetypes: ['phase_spider_stalker'],
    recommendedLevel: 6,
    boardSettlementId: 'settlement_starfall_observatory',
    issuerName: '云顶星穹观星院与秘银发条技师格尔达',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '迷宫第六层半沉炼金塔屋六芒星阶前',
    worldPos: { x: 262.0, y: -46.0, z: -209.0 },
    lore: '受三百年前异界召唤阵残余剪切磁暴吸引而来的噬时魔犬，能在十尺内短距跃迁并干扰一切施法节拍，死死围困藏有星野手札的炼金塔屋。',
    weaknessHint: '以发条怀表音叉或力场锚定封锁其闪烁落点；研读《归乡观测手札》享 +3/+3 拓扑预判加值。',
    goldReward: 490,
    xpReward: 475,
    factionStandingReward: { starfall_arcanists: 24, wayfarer_guild: 12 },
    trophyItemId: 'trophy_chrono_rift_hound_escapement_fang',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_chrono_rift_hound_escapement_fang
  },
  {
    id: 'bounty_45_canal_hoard_scarab_broodmother',
    sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
    title: '运河税库地窖的拟态金币甲虫巢母',
    targetName: '万贯伪金鞘翅巢母',
    targetArchetype: 'hoard_scarab_broodmother',
    minionArchetypes: ['hoard_scarab_swarm'],
    recommendedLevel: 3,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '白鸥海港银号总账房',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '运河海港城南岸地下银窖',
    worldPos: { x: -249.0, y: 2.5, z: 58.0 },
    lore: '随黑浪走私宝箱怪一同混入港口银窖的拟态金币虫母，产下的幼甲虫背纹酷似晨辉金镑，一夜间啃空了三箱账册木架。',
    weaknessHint: '忌用挥砍以免震散虫群，宜用火焰扇面清扫；读《寄居宝箱怪饲育密账》享 +2/+3 克制。',
    goldReward: 285,
    xpReward: 270,
    factionStandingReward: { wayfarer_guild: 15 },
    trophyItemId: 'trophy_hoard_scarab_gilded_elytra',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_hoard_scarab_gilded_elytra
  },
  {
    id: 'bounty_46_fourth_floor_nightmare_lute_fiend',
    sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
    title: '半沉旅舍外噬梦琴师',
    targetName: '拨弦魇魔梅菲斯',
    targetArchetype: 'nightmare_lute_fiend',
    minionArchetypes: ['shadow_whisper_wisp'],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_mill_gorge',
    issuerName: '灰星冒险者公会看板娘艾莉西亚',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '迷宫第四层半沉旅舍回廊露台',
    worldPos: { x: -14.0, y: -27.0, z: 19.0 },
    lore: '专挑疲惫冒险团露营歇息时拨奏哀怨幻音、勾起旅人故土悔恨与同伴猜忌的噬梦夜魔。唯有饱餐团圆热汤、心志笃定之小队方能一举斩断其魔弦！',
    weaknessHint: '享鸳鸯火锅饱腹赐福可免疫心魔惑控，直击其鲁特魔琴共鸣箱；读《团圆火锅手记》享 +3/+2 定心克制。',
    goldReward: 405,
    xpReward: 390,
    factionStandingReward: { wayfarer_guild: 18, sunken_bell_abbey: 12 },
    trophyItemId: 'trophy_nightmare_fiend_broken_lute_string',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_nightmare_fiend_broken_lute_string
  },
  {
    id: 'bounty_47_emerald_briar_corrupted_chimera',
    sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
    title: '界碑外腐化荆棘兽',
    targetName: '枯藤三首荆棘兽',
    targetArchetype: 'blighted_briar_chimera',
    minionArchetypes: ['thorn_vine_blight'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_emerald_grove',
    issuerName: '古橡翡翠德鲁伊环盟大长老',
    issuerFactionId: 'border_wardens',
    lairRegionName: '翠环东境古茶树溪谷',
    worldPos: { x: 246.0, y: 13.5, z: 42.0 },
    lore: '误饮暗域渗漏苦银毒泉而狂暴化的森林守护奇美拉，背生剧毒黑荆棘，正冲撞德鲁伊育种圣泉。拔除其背脊毒刺即可令古木之心重归澄净。',
    weaknessHint: '以火焰削去枯黑外荆，再用神圣或自然甘露净化心木。',
    goldReward: 420,
    xpReward: 400,
    factionStandingReward: { border_wardens: 20 },
    trophyItemId: 'trophy_briar_chimera_evergreen_heartwood',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_briar_chimera_evergreen_heartwood
  },
  {
    id: 'bounty_48_copperanvil_magma_salamander_duke',
    sagaThreadId: 'saga_01_golden_country_chef',
    title: '铜砧深熔坑的吞炭熔核火蜥蜴领主',
    targetName: '赤腹熔岩蝾螈公爵',
    targetArchetype: 'magma_salamander_duke',
    minionArchetypes: ['ember_gecko_lurker'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '铜砧矮人铁匠公所与总厨巴尔托',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '铜砧山城下层三号地脉排渣火道',
    worldPos: { x: -228.0, y: 12.0, z: -204.0 },
    lore: '潜入矮人主锻炉偷吞精炼焦炭与秘银矿渣的巨型火蜥蜴，喷嚏一打便烧穿三架皮革风箱；其腹中恒温砂囊石却是行军野炊梦寐以求的无烟猛火炉芯！',
    weaknessHint: '严禁使用火系攻击（反为其回血），须以寒霜冰锥直击咽喉散热鳃。',
    goldReward: 365,
    xpReward: 350,
    factionStandingReward: { wayfarer_guild: 18 },
    trophyItemId: 'trophy_magma_salamander_everwarm_gizzard',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_magma_salamander_everwarm_gizzard
  },
  {
    id: 'bounty_49_quarry_runaway_clockwork_arbiter',
    sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
    title: '探方营暴走构装巨兵',
    targetName: '零号黄铜律法巨像',
    targetArchetype: 'runaway_clockwork_arbiter',
    minionArchetypes: ['clockwork_scout_drone'],
    recommendedLevel: 5,
    boardSettlementId: 'neutral_enclave_concord_hub',
    issuerName: '秘银发条考古勘探团首席技师格尔达',
    issuerFactionId: 'starfall_arcanists',
    lairRegionName: '秘银发条考古探方三号起重深坑',
    worldPos: { x: 306.0, y: 15.0, z: -254.0 },
    lore: '考古队挖掘旧王朝地基时意外上紧主发条的古代律法构装巨兵，将一切未持旧朝通行铜牌的学者判定为“违章闯入者”，已把五名测绘员堵在探沟底！',
    weaknessHint: '以雷电过载或发条卡榫器锁死膝部擒纵轮；读《无魔力齿轮怀表考》享 +2/+2 克制。',
    goldReward: 440,
    xpReward: 420,
    factionStandingReward: { starfall_arcanists: 18, wayfarer_guild: 15 },
    trophyItemId: 'trophy_clockwork_arbiter_mithril_balance_wheel',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_clockwork_arbiter_mithril_balance_wheel
  },
  {
    id: 'bounty_50_blackwake_abyssal_kraken_spawn',
    sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
    title: '封锁南洋运粮航道的深潜大王乌贼',
    targetName: '八腕缠舟巨乌贼',
    targetArchetype: 'abyssal_kraken_spawn',
    minionArchetypes: ['reef_pincer_crab'],
    recommendedLevel: 5,
    boardSettlementId: 'dungeon_blackwake_cove',
    issuerName: '白鸥运河远洋船长公会',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '南部海岸引航灯塔外暗礁深水沟',
    worldPos: { x: -204.0, y: 2.0, z: 812.0 },
    lore: '受海底火山热泉惊扰浮上航道的深海巨型乌贼，腕足粗如桅杆，专门卷走满载敕勒风干驼峰脯的远洋商船。',
    weaknessHint: '趁其腕足拍击甲板时以闪电传导湿滑触手，或斩断喷墨漏斗。',
    goldReward: 435,
    xpReward: 415,
    factionStandingReward: { wayfarer_guild: 20 },
    trophyItemId: 'trophy_abyssal_kraken_ink_pearl_compass',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_abyssal_kraken_ink_pearl_compass
  },
  {
    id: 'bounty_51_golden_country_ambrosia_hydra_warden',
    sagaThreadId: 'saga_01_golden_country_chef',
    title: '黄金乡九头守门魔蛇',
    targetName: '九首金鳞护谷古蛇',
    targetArchetype: 'golden_country_hydra_warden',
    minionArchetypes: ['subterranean_vine_viper'],
    recommendedLevel: 7,
    boardSettlementId: 'neutral_enclave_concord_hub',
    issuerName: '黄金乡遗民长老会与灰星总会雷恩哈特',
    issuerFactionId: 'wayfarer_guild',
    lairRegionName: '迷宫第五层沉没黄金乡中央甘露泉眼',
    worldPos: { x: 115.0, y: -39.0, z: 192.0 },
    lore: '盘踞第五层黄金乡核心甘露泉眼的古老九头守门蛇，近年受第六层渗上的深渊裂隙紫灰刺激而陷入狂躁无差别攻击。唯有折伏此蛇并以火焰封灼断颈再生腺，黄金乡的地下麦田方能重归安宁。',
    weaknessHint: '每斩落一首须在同一回合以火焰灼封伤口阻止双首再生；读《黄金乡地下农耕岁时记》享 +2/+3 克制。',
    goldReward: 560,
    xpReward: 540,
    factionStandingReward: { wayfarer_guild: 25, starfall_arcanists: 20, sunken_bell_abbey: 15 },
    trophyItemId: 'trophy_golden_hydra_ambrosia_fang',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_golden_hydra_ambrosia_fang
  },
  // V19 R6-08: 12 张皇家铁栅治安大牢海陆逃犯通缉榜 (赏金严格克制 40~260 GP，含明确外貌衣着与出没路段海湾)
  {
    id: 'bounty_52_prison_lead_coin_forger_finn',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】私铸铅芯假银币犯“灰指”芬恩',
    targetName: '“灰指”芬恩',
    targetArchetype: 'bandit_forger_finn',
    minionArchetypes: [],
    recommendedLevel: 2,
    boardSettlementId: 'anchor_high_town',
    issuerName: '晨辉铁栅大牢典狱官 霍克',
    issuerFactionId: 'border_wardens',
    summaryZh: '私铸镀银铅币坑害花农，常混迹晴川河津桥头换零。',
    appearanceAndAttireZh: '瘦小秃顶，右手食指与拇指染有洗不掉的铅灰黑斑，反穿深褐旧皮围裙，腰挂鼓囊麻布钱袋。',
    hauntRoadOrBayZh: '晴川河津集镇石桥东侧至磨坊东官道茶棚路段',
    lairRegionName: '晴川河津东桥旧炭窑棚',
    worldPos: { x: 184.0, y: 6.4, z: -72.0 },
    lore: '以铅锡浇铸假银币专骗清晨卖花老农的逃犯，押回王都铁栅大牢即可现结赏格。',
    weaknessHint: '畏惧近身擒拿，先挑落其腰间撒石灰粉暗袋即可轻松捆缚。',
    goldReward: 48,
    xpReward: 70,
    factionStandingReward: { border_wardens: 8, wayfarer_guild: 6 },
    trophyItemId: 'trophy_prison_seal_01_false_coin_die',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_01_false_coin_die
  },
  {
    id: 'bounty_53_prison_silk_alley_cutpurse_mila',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】专割商旅荷包的“燕尾剪”米拉',
    targetName: '“燕尾剪”米拉',
    targetArchetype: 'rogue_cutpurse_mila',
    minionArchetypes: [],
    recommendedLevel: 2,
    boardSettlementId: 'anchor_high_town',
    issuerName: '晨辉铁栅大牢典狱官 霍克',
    issuerFactionId: 'border_wardens',
    summaryZh: '趁成衣展人潮割盗货款，惯在白桦西驿道树荫歇脚。',
    appearanceAndAttireZh: '左眉有一道浅白细疤，披翠绿拼灰布短斗篷，脚蹬软底鹿皮快靴，袖口暗藏双刃小银剪。',
    hauntRoadOrBayZh: '白桦王都西门织锦长街外延至翠环林道岔口',
    lairRegionName: '翠环林道三里亭废马棚',
    worldPos: { x: 212.0, y: 7.2, z: 24.0 },
    lore: '连窃七家绸缎客商路费后翻出城墙潜逃的扒窃惯犯，铁栅大牢悬赏缉拿归案。',
    weaknessHint: '身法滑溜善掷烟丸，封住林道上风口使其无法借烟脱身。',
    goldReward: 62,
    xpReward: 85,
    factionStandingReward: { border_wardens: 8, emerald_circle: 6 },
    trophyItemId: 'trophy_prison_seal_02_cutpurse_hook_ring',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_02_cutpurse_hook_ring
  },
  {
    id: 'bounty_54_prison_post_horse_rustler_garth',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】官道夜盗驿马贼“软索”加斯',
    targetName: '“软索”加斯',
    targetArchetype: 'bandit_horse_rustler_garth',
    minionArchetypes: ['highway_thug'],
    recommendedLevel: 3,
    boardSettlementId: 'anchor_mill_gorge',
    issuerName: '官道驿丞总署与铁栅典狱司',
    issuerFactionId: 'border_wardens',
    summaryZh: '夜撬驿站马厩盗走良驹，常沿碎石南官道草坡流窜。',
    appearanceAndAttireZh: '络腮胡扎成两股短辫，戴宽檐油毡破猎帽，肩斜挎一盘浸油生牛皮套马软索，左腿微跛。',
    hauntRoadOrBayZh: '碎石峡谷南车马官道至金穗麦庄北侧饮马坡路段',
    lairRegionName: '南官道桦木坳干草洞',
    worldPos: { x: 76.0, y: 5.8, z: 112.0 },
    lore: '用甜麦饼诱偷驿站急递快马转卖黑市的盗马惯犯，生擒押送铁栅大牢赏银立兑。',
    weaknessHint: '先惊散其拴在树后的备乘快马，断其骑逃退路。',
    goldReward: 78,
    xpReward: 95,
    factionStandingReward: { border_wardens: 10, wayfarer_guild: 6 },
    trophyItemId: 'trophy_prison_seal_03_horse_thief_lasso_buckle',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_03_horse_thief_lasso_buckle
  },
  {
    id: 'bounty_55_prison_dyehouse_extortionist_krell',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】焚布勒索恶徒“火油”克雷尔',
    targetName: '“火油”克雷尔',
    targetArchetype: 'ruffian_arsonist_krell',
    minionArchetypes: ['alley_bruiser'],
    recommendedLevel: 3,
    boardSettlementId: 'anchor_high_town',
    issuerName: '晨辉铁栅大牢典狱官 霍克',
    issuerFactionId: 'border_wardens',
    summaryZh: '向新租铺染坊泼油勒索，昼伏于高镇北石桥涵洞一带。',
    appearanceAndAttireZh: '光头赤眉，右颊有烫伤红印，穿无袖黑铆钉粗麻短褂，腰悬两只塞红布条的扁陶火油壶。',
    hauntRoadOrBayZh: '高镇北郊货运车路石拱涵洞至采石场岔道',
    lairRegionName: '北车路废弃砖窑夹道',
    worldPos: { x: 142.0, y: 9.6, z: -138.0 },
    lore: '专门恐吓新开张租赁小铺掌柜的纵火恶霸，越狱潜逃后被列为铁栅重点缉捕对象。',
    weaknessHint: '远程击碎或以水法浸湿其腰间火油陶壶，即可废其火攻伎俩。',
    goldReward: 92,
    xpReward: 110,
    factionStandingReward: { border_wardens: 10, wayfarer_guild: 8 },
    trophyItemId: 'trophy_prison_seal_04_dyehouse_arson_flint',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_04_dyehouse_arson_flint
  },
  {
    id: 'bounty_56_prison_illicit_salt_skiff_pike',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】劫夺盐船逃犯“钩鼻”派克',
    targetName: '“钩鼻”派克',
    targetArchetype: 'smuggler_skiff_pike',
    minionArchetypes: ['dock_cutthroat'],
    recommendedLevel: 3,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '海事巡缉司与铁栅大牢联合署',
    issuerFactionId: 'border_wardens',
    summaryZh: '夜袭晒盐村驳船抢盐伤人，驾小舢板藏匿白鸥港东礁湾。',
    appearanceAndAttireZh: '鹰钩高鼻，左眼戴黑鲨皮眼罩，穿蓝白横纹旧水手衫与高筒涂焦油防水胶靴，背插短柄鱼叉。',
    hauntRoadOrBayZh: '白鸥海湾港东侧半月暗礁湾与南风晒盐滩浅水航道',
    lairRegionName: '白鸥港东外礁海蚀浅洞',
    worldPos: { x: 336.0, y: 3.8, z: 768.0 },
    lore: '打伤晒盐老工抢走整船精盐的水路逃犯，常趁暮潮驾快舢板在近岸礁石湾销赃。',
    weaknessHint: '趁退潮其舢板搁浅礁盘无法掉头时登礁合围。',
    goldReward: 108,
    xpReward: 125,
    factionStandingReward: { border_wardens: 12, wayfarer_guild: 8 },
    trophyItemId: 'trophy_prison_seal_05_salt_smuggler_grapnel',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_05_salt_smuggler_grapnel
  },
  {
    id: 'bounty_57_prison_bogus_lease_broker_vance',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】一铺多租伪契骗徒“金丝镜”万斯',
    targetName: '“金丝镜”万斯',
    targetArchetype: 'conman_broker_vance',
    minionArchetypes: ['hired_bodyguard'],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_high_town',
    issuerName: '王都市政契约司与铁栅大牢',
    issuerFactionId: 'silver_dawn_inquisition',
    summaryZh: '伪造官印将空铺一房五租卷款，正沿晴川南驿道潜逃。',
    appearanceAndAttireZh: '蓄八字小胡，架无度数黄铜金丝夹鼻镜，穿酒红天鹅绒旧礼服配灰布行路披风，手提漆皮契约木匣。',
    hauntRoadOrBayZh: '晨辉王都北驿道至晴川河津渡口官道沿线客栈',
    lairRegionName: '晴川渡口南三里柳林野店',
    worldPos: { x: 248.0, y: 8.2, z: 164.0 },
    lore: '私刻里正火漆印一铺多租骗走六名小匠人押金的斯文败类，铁栅大牢责令缉拿追赃。',
    weaknessHint: '其身旁雇有一名持盾保镖，先缴保镖兵械万斯便会抱头跪降。',
    goldReward: 125,
    xpReward: 140,
    factionStandingReward: { silver_dawn_inquisition: 12, wayfarer_guild: 10 },
    trophyItemId: 'trophy_prison_seal_06_fake_deed_signet',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_06_fake_deed_signet
  },
  {
    id: 'bounty_58_prison_beacon_lens_thief_morg',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】盗拆海岸灯塔透镜犯“夜蝠”莫格',
    targetName: '“夜蝠”莫格',
    targetArchetype: 'saboteur_thief_morg',
    minionArchetypes: ['coastal_wrecker'],
    recommendedLevel: 4,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: `${LEX_LONGBAY_COAST}港务司与铁栅大牢`,
    issuerFactionId: 'border_wardens',
    summaryZh: '偷拆望海岬灯塔副镜致商船迷航，藏身灰港西断崖栈道。',
    appearanceAndAttireZh: '身形瘦长驼背，穿鸦羽黑连帽紧身皮衣，双肘与膝盖绑有攀岩铁爪护具，背负裹油布圆镜囊。',
    hauntRoadOrBayZh: '灰港西侧望海海崖小径至迷雾外礁浅滩',
    lairRegionName: '灰港西海崖风蚀钟乳洞',
    worldPos: { x: -124.0, y: 7.4, z: 312.0 },
    lore: '受私掠团伙指使偷拆灯塔折光水晶镜的险恶惯偷，须尽快缉拿追回完好透镜。',
    weaknessHint: '善借崖壁高处投掷飞镖，用钩索或远程火力压制其落脚岩台。',
    goldReward: 142,
    xpReward: 155,
    factionStandingReward: { border_wardens: 14, wayfarer_guild: 10 },
    trophyItemId: 'trophy_prison_seal_07_lighthouse_saboteur_lens',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_07_lighthouse_saboteur_lens
  },
  {
    id: 'bounty_59_prison_auction_fraud_ring_lucien',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】古董掉包诈骗犯“白手套”卢西安',
    targetName: '“白手套”卢西安',
    targetArchetype: 'rogue_swindler_lucien',
    minionArchetypes: ['hired_crossbowman'],
    recommendedLevel: 4,
    boardSettlementId: 'anchor_high_town',
    issuerName: '皇家八角督察署与铁栅大牢',
    issuerFactionId: 'silver_dawn_inquisition',
    summaryZh: '以铅胎赝品掉包寄拍古剑后越狱，出没王都南港大道。',
    appearanceAndAttireZh: '银灰背头梳得一丝不苟，常年戴雪白山羊皮手套，披深紫银边斗篷，左胸别一枚缺角银天平胸针。',
    hauntRoadOrBayZh: '晨辉圣冠王都南门驿道至白鸥海湾港商路中段',
    lairRegionName: '王都南商路废弃葡萄庄园地窖',
    worldPos: { x: 268.0, y: 7.6, z: 538.0 },
    lore: '企图携掉包古董乘走私船出海的拍场巨骗，铁栅大牢已向南路各驿站发下海捕铁牌。',
    weaknessHint: '随身携有致盲闪光粉囊，近战突袭时注意侧身遮目豁免。',
    goldReward: 160,
    xpReward: 170,
    factionStandingReward: { silver_dawn_inquisition: 14, wayfarer_guild: 12 },
    trophyItemId: 'trophy_prison_seal_08_auction_shill_ledger',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_08_auction_shill_ledger
  },
  {
    id: 'bounty_60_prison_mine_payroll_hijacker_boris',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】劫掠矿工月饷匪首“断锤”鲍里斯',
    targetName: '“断锤”鲍里斯',
    targetArchetype: 'brigand_chief_boris',
    minionArchetypes: ['mountain_brigand', 'mountain_brigand'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_copperanvil_hold',
    issuerName: '铜砧治安庭与王都铁栅大牢',
    issuerFactionId: 'copperanvil_dwarves',
    summaryZh: '半路截抢赤铜矿镇百名矿工月饷，盘踞西山运矿车路。',
    appearanceAndAttireZh: '魁梧壮汉，左耳缺半截耳廓，披锈迹斑斑的半身锁子甲外罩灰狼皮披肩，手提一柄断去半边锤头的重铁锤。',
    hauntRoadOrBayZh: '铜砧西山麓运矿碎石车路至断云山隘南口山谷',
    lairRegionName: '赤铜山麓废弃选矿石堡',
    worldPos: { x: -346.0, y: 14.5, z: -126.0 },
    lore: '趁大雾劫走矿镇工钱箱致使百户矿工断炊的凶悍逃犯，缉拿归案追回银箱有重赏。',
    weaknessHint: '重锤挥击势大力沉但转身迟缓，以冰霜或绊摔控住后集火即可。',
    goldReward: 180,
    xpReward: 190,
    factionStandingReward: { copperanvil_dwarves: 16, border_wardens: 12 },
    trophyItemId: 'trophy_prison_seal_09_mine_payroll_bandit_chain',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_09_mine_payroll_bandit_chain
  },
  {
    id: 'bounty_61_prison_false_beacon_wrecker_vargas',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【通缉】诱礁首恶瓦加斯',
    targetName: '“红灯笼”瓦加斯',
    targetArchetype: 'corsair_wrecker_vargas',
    minionArchetypes: ['coastal_wrecker', 'dock_cutthroat'],
    recommendedLevel: 5,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '王都海事最高法庭与铁栅大牢',
    issuerFactionId: 'border_wardens',
    summaryZh: '雨夜悬假航灯诱商船触礁劫货，游弋珊瑚埠外海暗礁湾。',
    appearanceAndAttireZh: '面色黝黑满脸麻点，头缠暗红浸油帆布头巾，穿铜扣深蓝旧船长呢大衣，长竿挑一盏双芯红玻璃风暴灯。',
    hauntRoadOrBayZh: '珊瑚望海商埠西南迷雾礁水道至外海沉船浅湾',
    lairRegionName: '珊瑚埠西南双牙礁隐蔽锚湾',
    worldPos: { x: 642.0, y: 3.8, z: 864.0 },
    lore: '海商深恶痛绝的诱礁水匪头目，唯有驾船出海巡查珊瑚埠西南暗礁水道方能将其连船擒获。',
    weaknessHint: '先射灭其长竿红风暴灯破除信号，再登其座船逼其束手。',
    goldReward: 205,
    xpReward: 205,
    factionStandingReward: { border_wardens: 16, wayfarer_guild: 14 },
    trophyItemId: 'trophy_prison_seal_10_reef_wreck_looter_compass',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_10_reef_wreck_looter_compass
  },
  {
    id: 'bounty_62_prison_post_trough_poisoner_sable',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【铁栅通缉】饮马槽下迷药劫匪“睡莲”萨布尔',
    targetName: '“睡莲”萨布尔',
    targetArchetype: 'alchemist_bandit_sable',
    minionArchetypes: ['highway_thug', 'hired_crossbowman'],
    recommendedLevel: 5,
    boardSettlementId: 'anchor_faction_keep',
    issuerName: '边防巡骑统领与铁栅大牢典狱长',
    issuerFactionId: 'border_wardens',
    summaryZh: '往野驿水槽投睡莲麻药迷倒驮队，常伏于东古道渡津口。',
    appearanceAndAttireZh: '戴半截乌木鸟嘴防毒面罩，披墨绿染蜡亚麻长风衣，胸前斜挂一排八只塞软木塞的琥珀玻璃小药瓶。',
    hauntRoadOrBayZh: '东境古高架水渠官道至浅滩河津驿站沿线',
    lairRegionName: '东古道断渠石拱桥底暗室',
    worldPos: { x: 295.0, y: 7.5, z: 88.0 },
    lore: '用迷药麻翻整支商队挽马与护卫后洗劫细软的狡诈逃犯，铁栅大牢悬出二百三十金捉拿。',
    weaknessHint: '保持上风向作战免吸麻药雾气，近身打碎其药瓶腰带即可制伏。',
    goldReward: 230,
    xpReward: 220,
    factionStandingReward: { border_wardens: 18, silver_dawn_inquisition: 12 },
    trophyItemId: 'trophy_prison_seal_11_caravan_poisoner_antidote_flask',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_11_caravan_poisoner_antidote_flask
  },
  {
    id: 'bounty_63_prison_escaped_corsair_quartermaster_draven',
    isRoyalPrisonWantedBounty: true,
    deliverToPrisonId: 'royal_iron_grate_security_prison',
    deliverToPrisonZh: '晨辉王都铁栅治安大牢',
    title: '【通缉】越狱官德雷文',
    targetName: '“断链”德雷文',
    targetArchetype: 'corsair_quartermaster_draven',
    minionArchetypes: ['corsair_raider', 'corsair_raider'],
    recommendedLevel: 6,
    boardSettlementId: 'settlement_greyhaven_port',
    issuerName: '晨辉铁栅大牢总典狱长 雷诺兹爵士',
    issuerFactionId: 'border_wardens',
    summaryZh: '锯断铁栅重镣越狱的海盗军需官，正驾快船潜伏南洋外礁。',
    appearanceAndAttireZh: '双腕仍扣着半截锯断的黑铁重镣环，右肩纹青色八爪海怪刺青，披猩红镶金边破旧海军披风，腰佩宽刃水手弯刀与双管燧发手铳。',
    hauntRoadOrBayZh: '南洋远洋主航道黑潮外礁锚地与灰港外海孤岛海湾',
    lairRegionName: '南洋外海黑潮孤礁补给湾',
    worldPos: { x: -240.0, y: 3.8, z: 960.0 },
    lore: '掌握黑潮海盗三处秘密军火窖藏的重犯，趁雷雨夜锯断脚镣逃往外海，生擒押回王都铁栅大牢顶格悬赏二百五十五金（严控通胀封顶内）。',
    weaknessHint: '其双管手铳首轮齐射凶猛但装填极慢，借船舷掩护避过首轮后贴身锁拿。',
    goldReward: 255,
    xpReward: 240,
    factionStandingReward: { border_wardens: 20, wayfarer_guild: 16, silver_dawn_inquisition: 12 },
    trophyItemId: 'trophy_prison_seal_12_corsair_quartermaster_manacles',
    trophyItem: BOUNTY_TROPHY_ITEMS.trophy_prison_seal_12_corsair_quartermaster_manacles
  }
]);

export const PRISON_WANTED_BOUNTIES_12 = Object.freeze(
  BOUNTY_CONTRACTS.filter((b) => Boolean(b.isRoyalPrisonWantedBounty))
);

const RAW_TAVERN_RUMORS_BY_REGION = {
  anchor_mill_gorge: [
    {
      id: 'rumor_mill_01_inn_chronicle',
      speaker: '橡木桶旅店老板娘玛莎',
      text: '二楼靠窗松木桌上落着本《暮望矿井封坑实录》。桥头那灰披风剑客每次路过都盯着封皮出神，却从不敢翻开。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_duskwatch_massacre_truth'],
      pointsToBookId: 'book_02_duskwatch_mine_collapse',
      pointsToBountyId: null
    },
    {
      id: 'rumor_mill_02_golem_road',
      speaker: '断腿押车夫老杰克',
      text: '北边古道千万别走！一尊淌水银的铁魔像刚砸碎三辆骡车，刀剑难伤。巴尔德锻炉上有本手记，专写怎么拆它的铅芯。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_04_escaped_quicksilver_golem_completed'],
      pointsToBookId: 'book_19_bestiary_quicksilver_golem',
      pointsToBountyId: 'bounty_04_escaped_quicksilver_golem'
    },
    {
      id: 'rumor_mill_03_wolf_pack',
      speaker: '驿站马夫小汤姆',
      text: '打从巡林卫被一纸怪令调走，霜松风口那头银鬃狼王夜夜带群狼刨马厩门，告示板已挂出百金赏格了。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_15_frostpine_silvermane_alpha_completed'],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_15_frostpine_silvermane_alpha'
    },
    {
      id: 'rumor_mill_04_post_emergence',
      speaker: '灰铁行会押运队长',
      text: '各路密使昨夜悄悄进了旅店后堂，大伙都在传，南边裂冠圣堂的好日子到头了。',
      requiredWorldFlags: ['hidden_main_quest_emerged'],
      forbiddenWorldFlags: [],
      pointsToBookId: null,
      pointsToBountyId: null
    },
    {
      id: 'rumor_mill_05_beaver_dam_and_sapper',
      speaker: '河湾巡坝渔夫老卢克',
      text: '下游河狸木水坝东侧溢流槽藏着好东西，可南边鸵鸟红土滩钻出了赤牙火药总工格里兹纳，扬言要拿炸药掀了咱们的双层石拱桥！栈桥头有本生态手记你先翻翻。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_24_redfang_siege_powder_master_completed'],
      pointsToBookId: 'book_29_field_journal_river_beaver_and_swan_lake',
      pointsToBountyId: 'bounty_24_redfang_siege_powder_master'
    },
    {
      id: 'rumor_mill_06_four_companions_dossier',
      speaker: '行会货栈老掌柜',
      text: '瞧见桥头灰披风剑客、水车边女精灵、二楼矮人弩手和地窖旁提夫林牧师没？货栈暗格压着份《四陌客前尘密档》，他们四个可都背着震动四国六盟的大因果。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_four_companions_secret_dossier'],
      pointsToBookId: 'book_52_companion_chronicle_four_fates_of_gorge',
      pointsToBountyId: null
    },
    {
      id: 'rumor_v18_mill_05_royal_chef_ballad',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '游方吟游诗人鲁特',
      text: '听说过晨辉王都那位因拒往老将军汤里下毒而被流放的御厨长雷蒙吗？有人在碎石驿见过他背着香料匣独自走入地下迷宫，说是要去第二层暗河水车屋拜访一位专拿宝箱怪和走路菇做大餐的矮人奇厨呢！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga01_golden_country_almanac_read',
          speaker: '游方吟游诗人鲁特',
          text: '我的新曲子已经在长湾海岸传疯啦！原来雷蒙御厨长果真和矮人厨师芙兰在迷宫第五层沉没黄金乡汇合，用炎鳞巨蕈和金穗麦做出了轰动四国的《百味魔物本草》盛宴！'
        },
        {
          whenFlag: 'lore_saga01_mill_spice_diary_read',
          speaker: '游方吟游诗人鲁特',
          text: '原来你们已经在迷宫二层水车屋翻到芙兰的油亮砧板手记了！那口大铁锅炖巨蝎白肉的香味，连站在地面泻槽口都能闻见哩！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_53_senshi_subterranean_mill_spice_diary',
      pointsToBountyId: 'bounty_42_golden_country_flamecap_myconid_behemoth'
    },
    {
      id: 'rumor_v18_mill_06_unmovable_brick_mystery',
      sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      speaker: '断指老探险家巴克',
      text: '邪门得很！上礼拜发条勘探团用火药在迷宫五层炸开的石墙缺口，睡一觉起来竟被神秘的“清道夫石像”砌得连条缝都找不着，测量员芬恩掉在墙根的黄铜折尺还被整整齐齐叠好退了回来！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga10_unmovable_brick_blueprint_read',
          speaker: '断指老探险家巴克',
          text: '真有你们的！原来初代总匠师巴尔萨泽在左壁第七列留了燕尾榫活楔副砖，只要敲三下推半寸，清道夫石像不但不砌墙，还会主动替咱们搬石头领路！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_77_clockwork_surveyor_broken_ruler_memo',
      pointsToBountyId: 'bounty_40_fifth_floor_rogue_cleaner_ashlar_golem'
    },
    {
      id: 'rumor_v18_mill_07_four_strangers_hotpot',
      sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
      speaker: '驿站铁锅摊主老周',
      text: '十年前讨平兽潮的晨星先遣队在迷宫四层半沉的旧旅舍厨房留了一口太极双格鸳鸯铁锅。你们小队里口味天差地别，若能寻回那口锅的底料方子围炉吃顿团圆饭，天大的心魔噬梦怪也近不了身！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga12_reunion_hotpot_diary_read',
          speaker: '驿站铁锅摊主老周',
          text: '哈哈，看你们几个并肩说笑的精气神，准是在四层旧旅舍尝过宝箱怪蟹腿配走路菇的鸳鸯火锅了！吃过一锅饭，那就是过命的交情！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_67_subterranean_inn_last_reunion_hotpot_diary',
      pointsToBountyId: 'bounty_46_fourth_floor_nightmare_lute_fiend'
    }
  ],

  anchor_high_town: [
    {
      id: 'rumor_town_01_hag_belladonna',
      speaker: '市集卖草人老莫斯',
      text: '南庄又有汉子瞎着单眼回来，嘴里还谢沼泽莫温婶婶。去西巷鸦羽药铺翻翻颠茄备忘吧，薇拉早看穿那妖婆了。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['tactical_counter_swamp_hag'],
      pointsToBookId: 'book_15_crowncrag_apothecary_hag_warning',
      pointsToBountyId: 'bounty_08_reedmarsh_coven_hag'
    },
    {
      id: 'rumor_town_02_chapel_mercury',
      speaker: '礼拜堂扫阶小修士',
      text: '王都秘医一口咬定北境是天降灰疫，可赛拉菲娜主祭在诵经台施药录里写得明明白白：石匠吐的全是水银毒砂！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_ash_plague_is_mercury_poisoning'],
      pointsToBookId: 'book_07_crowncrag_plague_and_tithe',
      pointsToBountyId: null
    },
    {
      id: 'rumor_town_03_badlands_gnolls',
      speaker: '西门守城弩手',
      text: '恶地红岩风口的豺狼人近来阔气得紧，腰揣新出炉官银，却照旧吃人。城防队正重金悬赏督军哈卡什的牙链。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_05_badlands_gnoll_fang_lord_completed'],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_05_badlands_gnoll_fang_lord'
    },
    {
      id: 'rumor_town_04_steppe_prayer_wheel_and_warlord',
      speaker: '苍风敕勒驼客阿古达',
      text: '赤牙铁颚大督军乌尔格什在野驼绿洲北关连劫三支百公斤重驼队，还锁了山口的风动铜转经筒！西门公所有乌兰萨满的转经考，政务厅也挂出了讨伐铁颚督军的重赏。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_22_redfang_ironjaw_supreme_brute_completed'],
      pointsToBookId: 'book_41_treatise_steppe_wind_prayer_wheels',
      pointsToBountyId: 'bounty_22_redfang_ironjaw_supreme_brute'
    },
    {
      id: 'rumor_town_05_cinder_inquisitor_and_grand_treaties',
      speaker: '外务司年轻录事',
      text: '四国与六大中立盟邦正在议签通商、联防与灵脉三大金印盟契！政务厅长案放着《十五方势力纵横要略》，东边破火山口石化蜥脊的黑曜大审判祭司也刚上了头号通缉榜。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_19_cinder_obsidian_grand_inquisitor_completed'],
      pointsToBookId: 'book_45_codex_fifteen_powers_grand_treaties',
      pointsToBountyId: 'bounty_19_cinder_obsidian_grand_inquisitor'
    },
    {
      id: 'rumor_v18_high_05_royal_spice_attic',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '卸任宫廷侍酒师安东',
      text: '当年雷蒙御厨长根本不是偷卖贡品藏红花！听说副司膳克拉拉在官道客栈阁楼藏了一本用柠檬汁密写的账册，记着摄政公逼他下毒的真相。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga01_royal_spice_ledger_read',
          speaker: '卸任宫廷侍酒师安东',
          text: '柠檬汁密账重见天日，北境老将军的旧部们全知道了雷蒙总厨当年的义举，听说他还成了地下黄金乡的一代食圣！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_55_royal_banquet_taster_ledger',
      pointsToBountyId: null
    },
    {
      id: 'rumor_v18_high_06_slime_clean_well_miracle',
      sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
      speaker: '下城区洗衣妇格蕾丝',
      text: '奇了怪了！自从水务官莱纳斯偷偷往咱们街口暗渠铁栅里撒麦麸，井水一夜之间清亮得能照见人影；可上城老爷们偏要把所有史莱姆当害兽悬赏杀光，也不去管管城西偷排酸水养出黑泥怪的私炼坊！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_39_aqueduct_corrosive_sludge_amalgam_completed',
          speaker: '下城区洗衣妇格蕾丝',
          text: '黑泥怪一除，市政厅真给暗渠里的翠玉史莱姆发了《护城净水功臣铜牌》！现在孩子们路过排水格都懂得投一把麦麸呢！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_64_slime_digestive_enzyme_aqueduct_report',
      pointsToBountyId: 'bounty_39_aqueduct_corrosive_sludge_amalgam'
    },
    {
      id: 'rumor_v18_high_07_municipal_slime_debate',
      sagaThreadId: 'saga_09_slime_aqueduct_purification_project',
      speaker: '市政厅门卫老皮特',
      text: '莱纳斯那小伙子在议事堂当众喝下翠玉史莱姆滤过的甜井水，把卫队长气得胡子直翘！听说他的完整实验记录还落在迷宫一层那间沉下去的旧染坊石屋里。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga09_slime_purification_report_read',
          speaker: '市政厅门卫老皮特',
          text: '染坊实验录呈上议事桌后，连最挑剔的贵族夫人都改用翠玉史莱姆滤水壶泡红茶啦！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_76_royal_sewer_slime_bounty_controversy',
      pointsToBountyId: 'bounty_39_aqueduct_corrosive_sludge_amalgam'
    }
  ],

  anchor_sunken_abbey: [
    {
      id: 'rumor_abbey_01_six_knells',
      speaker: '守夜派年轻抄经僧',
      text: '院长锁了大半藏书，唯独残殿铜谱架上的《烬冠初代封魔考》没人敢动——上头记着六响镇魂祖训和地宫铜栓暗序。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_first_concord_bell_cipher'],
      pointsToBookId: 'book_01_cinder_crown_first_concord',
      pointsToBountyId: null
    },
    {
      id: 'rumor_abbey_02_crypt_glyphs',
      speaker: '提灯巡廊修女',
      text: '地宫入口祭坛刻着三音圣印，不懂“沉钟、净火、守夜”和弦就乱碰石匣，当场便会被守卫刻纹炸成飞灰。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_abbey_glyph_chord_cfa'],
      pointsToBookId: 'book_27_grimoire_glyphs_of_the_sunken_bell',
      pointsToBountyId: null
    },
    {
      id: 'rumor_abbey_03_barrow_wight',
      speaker: '负伤的护院修士',
      text: '断剑冢亡魂分两路：主墓老爵士只斩军需署探子，北坡黑铠尸妖瓦尔克却连采药僧都杀，玛格达修女正悬赏超度它。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_07_forsworn_barrow_wight_completed'],
      pointsToBookId: 'book_16_barrow_forged_march_order',
      pointsToBountyId: 'bounty_07_forsworn_barrow_wight'
    },
    {
      id: 'rumor_abbey_04_mistfen_alembic_and_death_knight',
      speaker: '迷雾泽寨采药女学徒',
      text: '镜湖黑天鹅全惊飞了！沉钟断头台重装死骑克洛维带着万骨盾阵封了南岸古刑场。外廊药庐有薇拉司药的大鲵苇潭辟瘴谱，地宫石龛还有玛格达修女写的破盾军鉴！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_25_sunken_executioner_death_lord_completed'],
      pointsToBookId: 'book_48_tactical_manual_sunken_executioner_and_lich',
      pointsToBountyId: 'bounty_25_sunken_executioner_death_lord'
    },
    {
      id: 'rumor_abbey_05_salamander_reed_pool',
      speaker: '守夜派老药僧',
      text: '若要去迷雾草泽帮莱拉修蒸汽炼金冷凝塔，千万别伤芦苇潭里的草泽大鲵，喂两把鲜河虾取清涎便可解百种尸毒，毒箭蛙塘的金腺液还能破亡灵重甲。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_den_giant_salamander_and_poison_frog'],
      pointsToBookId: 'book_37_field_journal_marsh_salamander_and_poison_frog',
      pointsToBountyId: null
    },
    {
      id: 'rumor_v18_abbey_05_dullahan_rainy_vigil',
      sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
      speaker: '扫墓盲僧提摩太',
      text: '外头佣兵都把断剑荒原的无头骑士杜拉汉传成嗜血魔王军干部，可每逢夜雨，我总听见他独自牵马停在白百合圣剑石座前，用披风轻轻擦拭碑面，直到破晓才叹息离去。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_36_barrow_headless_general_dullahan_completed',
          speaker: '扫墓盲僧提摩太',
          text: '圣剑石座重嵌银百合圣徽那晚，整座荒原都听见了百年前白百合骑士团归队的清越号角——凯乌斯团长终于卸甲安眠了。'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_73_broken_blade_barrow_lily_spur_chronicle',
      pointsToBountyId: 'bounty_36_barrow_headless_general_dullahan'
    },
    {
      id: 'rumor_v18_abbey_06_fifth_floor_sunken_chapel',
      sagaThreadId: 'saga_06_dullahan_seventh_general_oath',
      speaker: '抄经执事赛门',
      text: '院藏旧史记载，百年前白百合圣骑士团断后封门的那座礼拜堂，随第二次魔网沉降整栋落入了迷宫第五层。更衣室暗龛里或许还锁着凯乌斯团长绝笔的封门誓书。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga06_dullahan_vestry_vow_read',
          speaker: '抄经执事赛门',
          text: '读罢《断头台前的封门誓书》，全院修士方知那无头黑骑百年来斩杀的全是企图爬出裂谷的深渊恶鬼！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_61_dullahan_headless_paladin_vestry_vow',
      pointsToBountyId: 'bounty_36_barrow_headless_general_dullahan'
    },
    {
      id: 'rumor_v18_abbey_07_mandrake_soothing_draught',
      sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      speaker: '施药修女艾格尼丝',
      text: '院里救治石化与惊悸伤患急需百年曼德拉安神参，偏偏雇去迷宫二层温室采药的佣兵个个被“午夜根茎大合唱”震得狂笑昏厥，唯有迷雾草泽的薇薇安女巫有双层蜂蜡隔音妙法。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_37_conservatory_midnight_choir_mandrake_completed',
          speaker: '施药修女艾格尼丝',
          text: '以温红茶润土采来的百年曼德拉参果真甘甜无怨气，伤兵营的夜惊症一帖便愈！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_62_mandrake_acoustics_and_beeswax_earmuffs',
      pointsToBountyId: 'bounty_37_conservatory_midnight_choir_mandrake'
    }
  ],

  anchor_faction_keep: [
    {
      id: 'rumor_keep_01_wax_codex',
      speaker: '白银军塞老旗官',
      text: '近来兵部调令味儿不对！指挥台《戍边军律原本》记着，真印泥必掺南洋没药，凑烛火一烤便分真伪。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_silverwatch_wax_authentication'],
      pointsToBookId: 'book_08_silverwatch_oath_codex',
      pointsToBountyId: null
    },
    {
      id: 'rumor_keep_02_frostridge_troll',
      speaker: '包扎左臂的重骑兵',
      text: '霜脊雪崩口那老寒冰巨魔射穿喉咙转眼就合！上山前先翻翻冰窟外崖的猎魔志，没带火油千万别硬闯。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_09_frostridge_glacier_troll_completed'],
      pointsToBookId: 'book_22_bestiary_frostridge_ice_troll',
      pointsToBountyId: 'bounty_09_frostridge_glacier_troll'
    },
    {
      id: 'rumor_keep_03_rogue_justiciar',
      speaker: '白银黎明随军书记',
      text: '审判庭内部分裂了！黑狱处刑官卡斯帕抗命不遵，仍在南崖追杀逃狱证人，特使已密签清理门户的讨捕令。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_16_renegade_inquisitor_executioner_completed'],
      pointsToBookId: 'book_09_physician_marlos_unsent_plea',
      pointsToBountyId: 'bounty_16_renegade_inquisitor_executioner'
    },
    {
      id: 'rumor_keep_04_glacial_crusher_and_polar_den',
      speaker: '霜脊巡雪百夫长',
      text: '冰川白熊浮冰窟东桥来了头背长万年玄冰的霜骸巨魔碎骨王赫尔格林，两棒就砸塌了北烽燧！出塞前先去星陨藏书廊翻翻兽医奥伦的碎骨者解剖录！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_28_frostbone_glacial_crusher_king_completed'],
      pointsToBookId: 'book_49_tactical_manual_frostbone_glacial_crusher',
      pointsToBountyId: 'bounty_28_frostbone_glacial_crusher_king'
    },
    {
      id: 'rumor_keep_05_snow_leopard_wendigo',
      speaker: '霜松独眼斥候',
      text: '绝壁雪豹岩窟与冻原麝牛圈隘口近来闹白毛霜魇猎手，专挑落单弟兄下手。军械库炉旁有托马斯的《雪豹岩窟与麝牛圆阵考》，学会麝牛结阵点火之法再去揭榜！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_30_frostbone_wendigo_pack_alpha_completed'],
      pointsToBookId: 'book_34_field_journal_snow_leopard_and_musk_ox',
      pointsToBountyId: 'bounty_30_frostbone_wendigo_pack_alpha'
    },
    {
      id: 'rumor_v18_keep_05_old_widow_knitted_socks',
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      speaker: '军塞门卫小兵托姆',
      text: '麦风村八十岁的玛格丽特婆婆今年立冬又挎着竹篮来送羊毛袜了，非说四十年前随三号哨所陷落地底的丈夫罗兰还在替村人看门。奇怪的是，迷宫四层真有一具佩缺角橡叶肩章的独臂活动铠甲，从不伤迷路樵夫分毫！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga03_living_armor_garrison_letter_read',
          speaker: '军塞门卫小兵托姆',
          text: '听说你们用艾烟熏退寄生紫贝，从那具独臂空甲里替玛格丽特婆婆找回了罗兰伍长的家书和银婚戒……军塞全体老兵都在橡树下替老前辈鸣枪送行了。'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_58_living_armor_ecology_and_garrison_letter',
      pointsToBountyId: 'bounty_41_fourth_floor_living_armor_colony_queen'
    },
    {
      id: 'rumor_v18_keep_06_grounded_griffon_sky_gaze',
      sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
      speaker: '皇家马厩老骑兵科林',
      text: '我的老狮鹫“白雪”每天午后都盯着头顶飘过的浮空神庙岛咽口水——它还记着四十年前我们在云端古龙石炉旁吃过的松针岩蜜炙肉呢！听说那块掉进白桦城酒馆的龙语石板正是当年的火候碑！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed',
          speaker: '皇家马厩老骑兵科林',
          text: '赶跑了霸占石炉的雷羽飞龙，白雪时隔四十年再尝云巅龙飨炙肉，飞得比年轻狮鹫还欢实！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_78_grounded_griffon_knight_stable_journal',
      pointsToBountyId: 'bounty_43_sky_island_thunderplume_wyvern_hunt'
    },
    {
      id: 'rumor_v18_keep_07_living_armor_mollusk_truth',
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      speaker: '随军铁匠老冈瑟',
      text: '别再拿圣水泼迷宫四层那些活动铠甲啦！博物学者解剖发现里头根本不是冤魂，而是一串串像紫贻贝似的拟态软体虫拉扯着甲片筋带，老兵生前挥剑千万遍留下的凹痕就是它们的行动轨道。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_41_fourth_floor_living_armor_colony_queen_completed',
          speaker: '随军铁匠老冈瑟',
          text: '兵械库那头噬甲紫贝母体一除，四层游荡空甲终于安静下来，老兵们的遗甲也得以妥善收敛入祠。'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_58_living_armor_ecology_and_garrison_letter',
      pointsToBountyId: 'bounty_41_fourth_floor_living_armor_colony_queen'
    }
  ],

  settlement_greyhaven_port: [
    {
      id: 'rumor_port_01_sluice_book',
      speaker: '老船木匠吉尔',
      text: '领航司橡木柜里的《灰港沉船志》记着四十年前修道院沉船旧案，连上游古水闸怎么拧防卡死都写得明明白白。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_greyhaven_sluice_sequence'],
      pointsToBookId: 'book_06_greyhaven_tide_and_bells',
      pointsToBountyId: null
    },
    {
      id: 'rumor_port_02_storm_wyrmling',
      speaker: '泊船渔夫汉克',
      text: '北岸风崖那头青铜幼龙本非恶兽，只因误啃漂海破铅箱疼得发狂吐雷。灯塔长悬重赏求高手制伏它放掉毒血。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_10_fume_maddened_bronze_wyrmling_completed'],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_10_fume_maddened_bronze_wyrmling'
    },
    {
      id: 'rumor_port_03_bloodsail_corsair',
      speaker: '酒馆独眼水手',
      text: '割耳巴尔萨泽连赈灾粮船都抢，黑帆本帮与港务司破天荒合出双倍花红，提他指北针回来当场兑金。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_12_blackwake_bloodsail_mutineer_completed'],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_12_blackwake_bloodsail_mutineer'
    },
    {
      id: 'rumor_port_04_flintlock_commodore_and_turtle_dune',
      speaker: '灰帆自由港起重工头',
      text: '南海金沙海龟滩外礁停着“双铳黑鲨”雷蒙德的旗舰，他手下飞爪捕网手昨夜又割断了港口货运绞盘吊机大缆！领航司台上有海龟滩志，水师也刚发下重金讨捕令。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_31_blacksail_flintlock_commodore_completed'],
      pointsToBookId: 'book_33_field_journal_sea_turtle_and_albatross_cliff',
      pointsToBountyId: 'bounty_31_blacksail_flintlock_commodore'
    },
    {
      id: 'rumor_port_05_abyssal_arch_siren',
      speaker: '耳塞蜂蜡的老舵手',
      text: '海蚀崖信天翁一贴浪低飞，黑潮歌姬涅瑞莎就要在珊瑚坛兴妖雾漩涡了！听说橡木桶阁楼有卷浮空群岛残卷记着克制海妖魅音的以太清音法。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_33_blacksail_abyssal_tide_arch_siren_completed'],
      pointsToBookId: 'book_51_journal_floating_sky_archipelago_expedition',
      pointsToBountyId: 'bounty_33_blacksail_abyssal_tide_arch_siren'
    },
    {
      id: 'rumor_v18_port_05_walking_tax_chests',
      sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
      speaker: '海关夜巡水手杰克',
      text: '赌上我半瓶朗姆酒，海关金库闹鬼了！上个月封存的三口铁箍樟木税银箱，半夜听见码头外三声铜鱼梆子响，竟自己长出八条毛腿撞开铁窗跳海跑了！唯独七号箱吃得太胖，卡在税关南坡排水沟里直喘粗气！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_34_greysail_tax_vault_hermit_mimic_king_completed',
          speaker: '海关夜巡水手杰克',
          text: '笑死人了！原来是黑浪海盗拿饿肚子的寄居宝箱怪冒充官箱偷税银，结果七号宝箱王把真军饷吞进肚子跑不动，人赃并获！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_59_mimic_breeding_contraband_ledger',
      pointsToBountyId: 'bounty_34_greysail_tax_vault_hermit_mimic_king'
    },
    {
      id: 'rumor_v18_port_06_fake_gold_coin_beetles',
      sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
      speaker: '白鸥银号验币师休斯',
      text: '收银币时千万用指甲弹一弹！黑浪走私团养宝箱怪时顺带把迷宫三层的“拟态金币甲虫”带进了南岸银窖，昨晚我点账时三枚金镑忽然张开鞘翅飞上了房梁！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_45_canal_hoard_scarab_broodmother_completed',
          speaker: '白鸥银号验币师休斯',
          text: '银窖里的伪金鞘翅巢母总算清干净了，银号特意给诸位留了九二折汇兑优待！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_71_hermit_mimic_shell_molting_guide',
      pointsToBountyId: 'bounty_45_canal_hoard_scarab_broodmother'
    },
    {
      id: 'rumor_v18_port_07_mimic_crab_culinary_craze',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '码头海鲜摊娘子露西',
      text: '自从迷宫水车屋那位矮人厨师传出“宝箱怪螯足白肉赛过深海帝王蟹”的食谱，港里大胆的渔夫都带着盐锅和窄刃小刀往浅层迷宫钻，连海盗都不抢货改挖宝箱怪了！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga01_mill_spice_diary_read',
          speaker: '码头海鲜摊娘子露西',
          text: '照芙兰手记挑掉尾节苦胆囊再用盐水慢煨，宝箱怪蟹腿果然清甜弹牙，成了咱们白鸥港头牌下酒菜！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_53_senshi_subterranean_mill_spice_diary',
      pointsToBountyId: 'bounty_34_greysail_tax_vault_hermit_mimic_king'
    }
  ],

  settlement_copperanvil_hold: [
    {
      id: 'rumor_dwarf_01_coldiron_book',
      speaker: '铜砧锻炉学徒达林',
      text: '巴林宗师在中央石案留了《生冷铁冶金志》，既写破逆铭银丝之法，还附着一手《灼热金属》控火真言。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_coldiron_heat_counter_known'],
      pointsToBookId: 'book_03_copperanvil_coldiron_treatise',
      pointsToBountyId: null
    },
    {
      id: 'rumor_dwarf_02_red_wyrmling',
      speaker: '烧焦胡须的勘矿工',
      text: '东麓硫磺口钻出头贪财的绯焰红龙崽子，一口火把矿车熔成铁饼！快接勘矿总管的悬赏去剥它逆鳞！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_11_cindercrag_red_wyrmling_completed'],
      pointsToBookId: 'book_24_bestiary_wyrmlings_of_sword_coast',
      pointsToBountyId: 'bounty_11_cindercrag_red_wyrmling'
    },
    {
      id: 'rumor_dwarf_03_duergar_slavers',
      speaker: '西哨门矮人卫兵',
      text: '深道灰矮人越发猖狂，重锤官克拉格竟摸到斜井口抓石匠。兵营桌上有索尔金长官的克敌手记，接榜前先瞧瞧。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_13_deepforge_duergar_enforcer_completed'],
      pointsToBookId: 'book_25_bestiary_underdark_drow_and_duergar',
      pointsToBountyId: 'bounty_13_deepforge_duergar_enforcer'
    },
    {
      id: 'rumor_dwarf_04_clockwork_derrick_and_hellforged',
      speaker: '秘银发条勘探团技师',
      text: '晶洞甲虫矿丘那边窜出尊玖号炼狱铸铁魔像，差点拽塌咱们的二十米蒸汽绞盘吊机！勘测厅有格林姆的晶洞石英砂卡活塞秘法，机巧工坊还有赫尔加首席的吊机双阀图谱。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_21_cinder_hellforged_siege_construct_completed'],
      pointsToBookId: 'book_36_field_journal_crystal_beetle_and_mossy_treant',
      pointsToBountyId: 'bounty_21_cinder_hellforged_siege_construct'
    },
    {
      id: 'rumor_dwarf_05_volcano_vents_and_steam_derrick',
      speaker: '灰矮人司火信使',
      text: '想去东北破火山口闯火蜥气孔巢和火蝠钟乳洞？记得带面打磨铜盾防玄武石化蜥凝视，莫尔格学士把气孔破甲诀窍全写进熔炉哨站那本探秘录里了。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_den_volcano_salamander_basilisk_firebat'],
      pointsToBookId: 'book_39_field_journal_volcano_salamander_basilisk_firebat',
      pointsToBountyId: null
    },
    {
      id: 'rumor_v18_anvil_05_nonmagic_pocketwatch',
      sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
      speaker: '发条学徒小铜锤',
      text: '格尔达首席这几天连饭都顾不上吃，对着一块三百年前名叫“星野”的异界学者留下的精钢怀表发呆——里头没刻半道魔法符文，全靠三十一颗红宝石轴承和游丝走时，表盖背面还刻着迷宫六层沉没炼金塔的坐标！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga02_hoshino_observatory_notes_read',
          speaker: '发条学徒小铜锤',
          text: '原来星野先生是从叫“东京”的异界被误召来的算学学者！他留下的六芒相位退耦方程，把困扰我们三百年的裂隙成因全讲透了！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_57_guild_unidentified_pocketwatch_appraisal',
      pointsToBountyId: 'bounty_44_sixth_floor_chrono_rift_hound_pack'
    },
    {
      id: 'rumor_v18_anvil_06_masons_dovetail_secret',
      sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      speaker: '老石匠铜须巴林',
      text: '外行人才拿炸药轰迷宫石墙！先祖巴尔萨泽总匠师造活体迷宫时定下“主砖不可移”铁律，所有检修暗门都认左壁第七列的燕尾榫活楔石，原始总图就留在五层半沉石匠行会厅里。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_40_fifth_floor_rogue_cleaner_ashlar_golem_completed',
          speaker: '老石匠铜须巴林',
          text: '失控的柒号清道夫巨像被你们用燕尾榫口令制服，石匠行会厅的古图终于平安拓印归档！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_65_living_dungeon_unmovable_ashlar_blueprint',
      pointsToBountyId: 'bounty_40_fifth_floor_rogue_cleaner_ashlar_golem'
    },
    {
      id: 'rumor_v18_anvil_07_coal_thief_salamander',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '三号熔炉司炉工铁鼻',
      text: '下层排渣火道钻进一头水牛大的熔核火蜥蜴，专偷吃上等无烟焦炭，打个喷嚏就烧穿三只牛皮风箱！不过巴尔托总厨说它肚里的恒温砂囊石垫在铜煎锅下，能一辈子不用捡柴火！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_48_copperanvil_magma_salamander_duke_completed',
          speaker: '三号熔炉司炉工铁鼻',
          text: '偷炭火蜥蜴一除，主锻炉火力重回巅峰，听说你们还得了一块万年不熄的恒温煎锅砂囊石！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_53_senshi_subterranean_mill_spice_diary',
      pointsToBountyId: 'bounty_48_copperanvil_magma_salamander_duke'
    }
  ],

  settlement_goldensheaf_hamlet: [
    {
      id: 'rumor_hamlet_01_owlbear_loft',
      speaker: '磨坊帮工皮特',
      text: '东北断涧那独眼苔背熊夜里嚎得人胆寒！老猎户哈伦把避扑破腋的诀窍留在磨坊阁楼桌上了，接榜前记得翻看。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_01_gorge_ironbeak_owlbear_completed'],
      pointsToBookId: 'book_23_bestiary_owlbear_mating_season',
      pointsToBountyId: 'bounty_01_gorge_ironbeak_owlbear'
    },
    {
      id: 'rumor_hamlet_02_after_hag_cured',
      speaker: '农妇玛塔',
      text: '垂柳泽毒雾散尽，我家约拿的眼睛又能瞧见风车转了！全庄老少都记着诸位的大恩。',
      requiredWorldFlags: ['goldensheaf_curses_broken'],
      forbiddenWorldFlags: [],
      pointsToBookId: null,
      pointsToBountyId: null
    },
    {
      id: 'rumor_hamlet_03_truffle_boar_and_lantern_wraith',
      speaker: '养蜂老人巴恩',
      text: '秋橡林古树熊窟旁边的野猪拱土窝能挖到驯狮鹫的紫纹黑松露；不过夜里千万别靠近下游河狸木水坝，冥灯渡魂人莫洛正提着绿灯笼在浅滩勾魂呢！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_27_sunken_spectral_lantern_warden_completed'],
      pointsToBookId: 'book_31_field_journal_ancient_bear_and_truffle_boar',
      pointsToBountyId: 'bounty_27_sunken_spectral_lantern_warden'
    },
    {
      id: 'rumor_v18_hamlet_05_subterranean_golden_wheat',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '老磨坊主麦肯',
      text: '我爷爷辈常唱，三百年前陷进地底的旧王畿并没有毁灭，而是在迷宫第五层温泉穹顶下化作了麦穗金黄的“地下黄金乡”。前阵子流放御厨雷蒙路过借宿时，还向我讨了一袋耐阴冬麦种呢！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga01_golden_country_almanac_read',
          speaker: '老磨坊主麦肯',
          text: '天呐，你们从五层黄金乡带回的《地下农耕岁时记》竟是真的！靠荧光蕈定节气的甘露金穗麦，磨出的面粉甜得像蜜！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_54_golden_country_subterranean_almanac',
      pointsToBountyId: 'bounty_51_golden_country_ambrosia_hydra_warden'
    },
    {
      id: 'rumor_v18_hamlet_06_widow_margaret_vigil',
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      speaker: '东篱织布娘子莉娜',
      text: '隔壁玛格丽特奶奶屋檐下常年挂着一盏不灭的风灯，等她四十年前在北关哨所地陷失踪的丈夫罗兰。若你们下迷宫第四层见到佩缺角橡叶肩章的旧甲，千万替老人家留心一眼。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga03_living_armor_garrison_letter_read',
          speaker: '东篱织布娘子莉娜',
          text: '玛格丽特奶奶捧着罗兰爷爷的银婚戒与泛黄家书，在橡树下笑着哭了一整晚，终于肯安心睡个好觉了。'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_70_northgate_garrison_missing_roster',
      pointsToBountyId: 'bounty_41_fourth_floor_living_armor_colony_queen'
    },
    {
      id: 'rumor_v18_hamlet_07_dora_mandarin_duck_hotpot',
      sagaThreadId: 'saga_12_four_companions_campfire_hotpot_memories',
      speaker: '农妇朵拉大婶',
      text: '瞧你们队伍里大伙儿南辕北辙的脾气，该去我家灶屋翻翻那张《双格鸳鸯铸铁锅赠锅帖》！当年晨星先遣队就是靠一口清红双汤火锅吃成生死弟兄的！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga12_reunion_hotpot_diary_read',
          speaker: '农妇朵拉大婶',
          text: '你们在四层旧旅舍找着先遣队留下的青瓷底料坛啦？快添两把新摘的金穗青菜，大婶再送你们一罐香油！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_79_homestead_iron_hotpot_heirloom_note',
      pointsToBountyId: 'bounty_46_fourth_floor_nightmare_lute_fiend'
    }
  ],

  settlement_starfall_observatory: [
    {
      id: 'rumor_star_01_ephemeris_cipher',
      speaker: '观星塔年轻司辰学徒',
      text: '三层星历台摆着塞勒涅大法师的《冬至双星食相》，浑天仪三道铜环的防伪刻度全在第二页上。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_starfall_armillary_cipher'],
      pointsToBookId: 'book_04_starfall_solstice_ephemeris',
      pointsToBountyId: null
    },
    {
      id: 'rumor_star_02_spectator_cellar',
      speaker: '袍角烧焦的图书管理员',
      text: '别靠近东崖旧藏星窖！看库镜壳兽疯了，刚把师兄的《火焰箭》弹回来烧了眉毛。禁书廊桌上有兽医奥伦的解剖手记！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_03_starfall_rogue_spectator_completed'],
      pointsToBookId: 'book_20_bestiary_spectator_beholder',
      pointsToBountyId: 'bounty_03_starfall_rogue_spectator'
    },
    {
      id: 'rumor_star_03_obsidian_herald',
      speaker: '首席司辰官奥萝拉·星轨',
      text: '星镜看得真切：裂冠南崖已凝出黑曜深渊前驱。议会与白银军塞联署发下了最高额度的讨魔重赏。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_18_abyssal_crag_obsidian_herald_completed'],
      pointsToBookId: 'book_18_cabal_defector_pylon_blueprint',
      pointsToBountyId: 'bounty_18_abyssal_crag_obsidian_herald'
    },
    {
      id: 'rumor_star_04_cloudpeak_orrery_and_runewitch',
      speaker: '云顶苦修挂单行者',
      text: '云岭雪牦牛石圈北坡来了霜语女巫西格丽德和猛犸猎鲸卫，妄图冻死云顶隐修院的黄铜浑天转仪！星盘铜案有玄穹院主的转仪秘解，下层石廊还有雪牦牛牧记。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_29_frostbone_runewitch_and_harpooner_completed'],
      pointsToBookId: 'book_40_treatise_cloudpeak_brass_astrolabe_orrery',
      pointsToBountyId: 'bounty_29_frostbone_runewitch_and_harpooner'
    },
    {
      id: 'rumor_v18_star_05_hoshino_chalk_cat',
      sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
      speaker: '观星院图书管理员奥托',
      text: '鸦冠东郊官道旁那座六芒石环上，至今留着三百年前异界学者星野先生画的几何板书。他总念叨什么“既死又活的箱中之猫”，可他的空间曲率公式却精准预言了每一次迷宫沉降！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga02_hoshino_observatory_notes_read',
          speaker: '观星院图书管理员奥托',
          text: '第六层炼金塔的《归乡观测手札》竟被你们寻回！照星野先生留下的二十三度半相位退耦法校准浑天仪，裂隙震颤当场减半！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_56_otherworlder_hoshino_return_notes',
      pointsToBountyId: 'bounty_44_sixth_floor_chrono_rift_hound_pack'
    },
    {
      id: 'rumor_v18_star_06_falling_draconic_recipe_slab',
      sagaThreadId: 'saga_11_sky_island_dragon_recipe_griffon_knight',
      speaker: '古龙语助教菲利普',
      text: '笑话闹大了！全城法师如临大敌研究了半个月的天降焦黑龙语石板，艾洛温教授在迷宫三层星象膳房找到对照母本一译，居然是上古银龙招待狮鹫骑士的《高山薄氧蜜汁烤肉火候碑》！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_43_sky_island_thunderplume_wyvern_hunt_completed',
          speaker: '古龙语助教菲利普',
          text: '听说你们真骑着白羽狮鹫飞上八百米浮空神庙岛，用雷羽飞龙尾翎引雷复刻了千年云巅龙飨炙肉，教授馋得直拍大腿！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_66_sky_island_draconic_culinary_tablet_translation',
      pointsToBountyId: 'bounty_43_sky_island_thunderplume_wyvern_hunt'
    },
    {
      id: 'rumor_v18_star_07_sixth_floor_chrono_hounds',
      sagaThreadId: 'saga_02_otherworlder_hoshino_pocketwatch',
      speaker: '占星斥候薇拉',
      text: '想去迷宫第六层那栋整座沉下去的皇家炼金塔屋可得小心，塔门六芒星阶前盘踞着能瞬移啃食时间的噬时魔犬，没带发条音叉或怀表锚定相位很容易扑空。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_44_sixth_floor_chrono_rift_hound_pack_completed',
          speaker: '占星斥候薇拉',
          text: '噬时魔犬首领伏诛，第六层炼金塔屋的星轨文献已可安全往来拓印！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_69_hexagram_leyline_phase_geometry',
      pointsToBountyId: 'bounty_44_sixth_floor_chrono_rift_hound_pack'
    }
  ],

  settlement_emerald_grove: [
    {
      id: 'rumor_grove_01_moonbeam_annals',
      speaker: '翠环守林少女莉亚',
      text: '古树石龛上的《母树千年年轮纪》铭着《月华之光》真言，专克借暗影或幻皮藏身的邪物。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_emerald_moonbeam_rite'],
      pointsToBookId: 'book_05_emerald_elder_oak_annals',
      pointsToBountyId: null
    },
    {
      id: 'rumor_grove_02_blighted_treant',
      speaker: '荆棘卫老猎手',
      text: '西北毒泉谷的古树长者奥克索恩为护林吸尽泄漏水银，疯魔成了枯木凶物……大德鲁伊忍痛挂出了安息求援令。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_17_quicksilver_blighted_treant_completed'],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_17_quicksilver_blighted_treant'
    },
    {
      id: 'rumor_grove_03_skyroot_and_magma_halberdier',
      speaker: '翠环狮鹫驯养师',
      text: '烬冠裂冠熔炉戟卫统领沃尔坎堵住了活火山火蜥气孔关，还用黑曜桩抽吸母树浮空根脉！林间石亭有洛伦佐写的《浮空古橡锚石考》，快接大德鲁伊的悬赏斩了那恶贼！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_20_cinder_magma_halberd_captain_completed'],
      pointsToBookId: 'book_44_treatise_floating_skyroot_and_harbor_crane',
      pointsToBountyId: 'bounty_20_cinder_magma_halberd_captain'
    },
    {
      id: 'rumor_v18_grove_05_serene_stone_knights',
      sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
      speaker: '采桑少女艾米',
      text: '翠环西谷口立着十二尊举盾结阵的骑士石像，脸上神情却安详得像睡着了一样——他们都是为了挡住灰冠鸡蛇兽喷出的石化毒雾、掩护我们全村妇孺撤退才变成石头的呀！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_35_petrified_gorge_cockatrice_matriarch_completed',
          speaker: '采桑少女艾米',
          text: '太神奇了！水银弧面镜盾一照、温麦芽醋膏一敷，加雷斯队长他们十二个人身上的石壳哗啦啦全裂开活过来啦，头一句还记挂着欠旅店玛莎两壶麦酒呢！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_72_petrified_knights_last_formation_log',
      pointsToBountyId: 'bounty_35_petrified_gorge_cockatrice_matriarch'
    },
    {
      id: 'rumor_v18_grove_06_blind_mirror_artisan',
      sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
      speaker: '盘山猎径老银镜匠托比亚斯',
      text: '老汉我这双眼睛虽是早年试测鸡蛇兽偏振紫光灼瞎的，却摸清了救活石像的门道！我那套秘银水银弧面镜模子随着旧玻璃坊沉进了迷宫第三层，劳驾替老汉取回来救救那十二个好后生吧！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga05_cockatrice_mirror_notes_read',
          speaker: '盘山猎径老银镜匠托比亚斯',
          text: '摸着这面弧度分毫不差的水银镜盾，老汉这辈子没白瞎！快去西谷迎着紫光救人吧！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_60_quicksilver_mirror_cockatrice_atelier',
      pointsToBountyId: 'bounty_35_petrified_gorge_cockatrice_matriarch'
    },
    {
      id: 'rumor_v18_grove_07_briar_chimera_spring',
      sagaThreadId: 'saga_05_petrified_gorge_cockatrice_mirror',
      speaker: '翠环护泉德鲁伊塞拉斯',
      text: '东谷守护古茶树的三首奇美拉误饮了渗漏苦银泉水，背上长满黑毒荆棘四处冲撞；若能削去毒荆取回活木心芯，圣泉便能重归甘冽。',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_47_emerald_briar_corrupted_chimera_completed',
          speaker: '翠环护泉德鲁伊塞拉斯',
          text: '毒荆既除，东谷古茶树新芽尽吐芬芳，采下的明前红茶正好拿去迷雾泽寨润养曼德拉灵根！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_62_mandrake_acoustics_and_beeswax_earmuffs',
      pointsToBountyId: 'bounty_47_emerald_briar_corrupted_chimera'
    }
  ],

  settlement_myconid_grotto: [
    {
      id: 'rumor_myco_01_phase_spider',
      speaker: '天坑草药商巴托',
      text: '西北吊桥窟的相位蛛母神出鬼没！上层岩架行囊旁有凯兰的猎蛛手记，学会《妖火》标定法再接榜不迟。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_02_sinkhole_phase_matriarch_completed'],
      pointsToBookId: 'book_21_bestiary_phase_spider_alkali',
      pointsToBountyId: 'bounty_02_sinkhole_phase_matriarch'
    },
    {
      id: 'rumor_myco_02_spore_transcript',
      speaker: '寄居天坑的灰矮人逃奴',
      text: '荧光石台放着奥尔森译出的脑波残章，录着暗河溺毙禁卫临终窥见的王都秘辛，还附着一门平息怒火的法术。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_myconid_peace_etiquette'],
      pointsToBookId: 'book_17_myconid_drowned_guard_transcription',
      pointsToBountyId: null
    },
    {
      id: 'rumor_myco_03_steam_alembic_and_lich_chanter',
      speaker: '泽寨驻坑草药使',
      text: '敲钟尸巫玛尔萨斯正驱使瘟疫铁笼尸鬼往草泽大鲵潭投毒，想废掉咱们的蒸汽炼金冷凝塔！晾晒台上有《冷凝塔百草谱》，揭榜除巫可得泽寨厚报！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_26_sunken_lich_bell_archchanter_completed'],
      pointsToBookId: 'book_43_treatise_mistfen_steam_alembic_tower',
      pointsToBountyId: 'bounty_26_sunken_lich_bell_archchanter'
    },
    {
      id: 'rumor_v18_grotto_05_giggling_mercenaries',
      sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      speaker: '戴厚羊毛耳罩的药徒皮平',
      text: '大声点儿，我戴着薇薇安师父缝的双层蜂蜡隔音耳罩呢！昨晚又有五个不信邪的佣兵溜进迷宫二层半沉温室偷拔曼德拉草，被子夜根茎合唱震得在泥地里打滚狂笑到天亮！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_37_conservatory_midnight_choir_mandrake_completed',
          speaker: '戴厚羊毛耳罩的药徒皮平',
          text: '不愧是懂声学规矩的行家！用温红茶把百岁曼德拉草王哄得舒舒服服出了土，连半声尖叫都没发出来！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_62_mandrake_acoustics_and_beeswax_earmuffs',
      pointsToBountyId: 'bounty_37_conservatory_midnight_choir_mandrake'
    },
    {
      id: 'rumor_v18_grotto_06_sustainable_walking_mushroom',
      sagaThreadId: 'saga_01_golden_country_chef',
      speaker: '蕈人育菇长老噗噜',
      text: '矮人厨师芙兰是好朋友！他立下规矩，切走路菇只取菌盖、留白脚掌放归湿泥，所以一层到五层的走路菇非但没绝迹，反而越长越肥美啦！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga01_mushroom_broth_treatise_read',
          speaker: '蕈人育菇长老噗噜',
          text: '你们也读过芙兰与雷蒙合写的《走路菇高汤篇》啦！来，这篮刚抖落催眠粉的金边鲜菇送你们下火锅！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_68_walking_mushroom_and_kelpie_broth_treatise',
      pointsToBountyId: 'bounty_42_golden_country_flamecap_myconid_behemoth'
    },
    {
      id: 'rumor_v18_grotto_07_tea_and_beeswax_trade',
      sagaThreadId: 'saga_07_mandrake_midnight_choir_earmuffs',
      speaker: '草泽老药师柳伯',
      text: '敕勒驼帮运来的羊毛毡、翠环古林采的野蜂蜡与红茶，在咱们药庐一合一缝，就是专克二层温室音障的隔音神物——万物相生相克，全在这跨城互通有无里头呢。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga07_mistfen_taboo_read',
          speaker: '草泽老药师柳伯',
          text: '守住“采一留三”的本分，地下二层那座彩窗温室便是咱们取之不尽的百草宝库。'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_74_mistfen_herbalist_tea_soothing_almanac',
      pointsToBountyId: null
    }
  ],

  dungeon_blackwake_cove: [
    {
      id: 'rumor_cove_01_towman_code',
      speaker: '黑帆老纤夫',
      text: '想顺暗河摸进北山腹地？木桶案上压着独耳芬恩的《摸石口诀》，连北水闸敲几下铁钩的暗码都在里头。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_blackwake_watergate_knock_code'],
      pointsToBookId: 'book_12_blackwake_blind_towman_log',
      pointsToBountyId: null
    },
    {
      id: 'rumor_cove_02_drow_killer',
      speaker: '包扎肩膀的黑帆水手',
      text: '北面钟乳廊潜入了圣堂雇的卓尔女杀手，黑雾一罩就割了两个弟兄喉咙。莎拉船首悬了二百六十金买她性命！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_14_underdark_drow_assassin_completed'],
      pointsToBookId: 'book_25_bestiary_underdark_drow_and_duergar',
      pointsToBountyId: 'bounty_14_underdark_drow_assassin'
    },
    {
      id: 'rumor_cove_03_swivel_cannoneer_and_wet_powder',
      speaker: '归顺灰帆的前私掠炮手',
      text: '海蚀崖信天翁风巢底下藏着“铁肩轰雷”博格的散弹炮台窟，正面硬闯必吃铁砂！瞭望栈道桶上有科林提督的湿雾废铳秘策，一场冰雨就能叫他的大炮变哑巴。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_32_blacksail_swivel_cannon_gunner_completed'],
      pointsToBookId: 'book_50_tactical_manual_blacksail_captain_canoneer_siren',
      pointsToBountyId: 'bounty_32_blacksail_swivel_cannon_gunner'
    },
    {
      id: 'rumor_v18_cove_05_hungry_chest_mutiny',
      sagaThreadId: 'saga_04_greysail_mimic_smuggling_case',
      speaker: '包扎左手的海盗喽啰阿三',
      text: '别提账房吉米那馊主意了！把迷宫三层抓的寄居宝箱怪塞进假关税箱去偷官银，结果那群祖宗胃口越来越刁，没有咸鱼油拌金镑连我袖子带胳膊都敢啃，密账还落在三层沉没船匠酒窖的朗姆桶底呢！',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga04_mimic_smuggling_ledger_read',
          speaker: '包扎左手的海盗喽啰阿三',
          text: '吉米的密账被你们抄了，七号宝箱王也被灰帆稽查司逮了，我现在改行去海港帮露西大姐撬宝箱怪蟹腿卖钱，反倒赚得更踏实！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_59_mimic_breeding_contraband_ledger',
      pointsToBountyId: 'bounty_34_greysail_tax_vault_hermit_mimic_king'
    },
    {
      id: 'rumor_v18_cove_06_lighthouse_kraken_blockade',
      sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
      speaker: '老舵手独眼摩根',
      text: '南洋灯塔外暗礁沟里浮起一头桅杆粗腕足的大王乌贼，专抢装满敕勒椒香驼峰脯的运粮船；哪个好汉能替船长公会清了航道，海港商埠一律九二折！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_50_blackwake_abyssal_kraken_spawn_completed',
          speaker: '老舵手独眼摩根',
          text: '八腕巨乌贼一除，南洋航道千帆竞发，连铁锅烤乌贼须都成了码头新招牌！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: null,
      pointsToBountyId: 'bounty_50_blackwake_abyssal_kraken_spawn'
    }
  ],

  dungeon_ironthorn_tollgate: [
    {
      id: 'rumor_toll_01_cipher_ledger',
      speaker: '投降的税关文书',
      text: '关长密匣锁着瓦伦丁督军的《黑水算筹密本》，既记着假边衅脏银底账，也有地下军械转轮锁的四字口令。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_tollgate_four_element_cipher'],
      pointsToBookId: 'book_11_valentine_blood_mint_cipher',
      pointsToBountyId: null
    },
    {
      id: 'rumor_toll_02_bugbear_hunt',
      speaker: '税关巡防官马库斯',
      text: '黑松裂谷的熊地精酋长莫格鲁克手提百斤冷铁锤，接榜前先去城垛值房翻翻前守备长的《恶地匪帮战法考》。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_06_crag_bugbear_chieftain_completed'],
      pointsToBookId: 'book_26_bestiary_gnoll_and_bugbear_raiders',
      pointsToBountyId: 'bounty_06_crag_bugbear_chieftain'
    },
    {
      id: 'rumor_toll_03_marmot_pass_warg_shaman',
      speaker: '苍风随驼斥候',
      text: '高山草甸旱獭连叫三声长音，准是狼骑长斯卡尔与血鼓萨满莫古又来劫道了！瞭望台箱上有伊格纳茨队长的破甲策，驿马棚还有绿洲驼道志，宰了他们重重有赏！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['bounty_bounty_23_redfang_warg_and_blood_shaman_completed'],
      pointsToBookId: 'book_32_field_journal_marmot_meadow_and_glow_stag',
      pointsToBountyId: 'bounty_23_redfang_warg_and_blood_shaman'
    },
    {
      id: 'rumor_toll_04_eagle_eyrie_and_ostrich_badlands',
      speaker: '北望角老猎鹰人',
      text: '北崖金雕巨巢南侧有羱羊踩出的三折暗阶，登顶俯射赤牙猎头标枪手一射一个准；若往西南过野驼绿洲，胡杨树根下还埋着游牧帮的免税铜牌呢。',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['lore_den_golden_eagle_and_ibex_ledge'],
      pointsToBookId: 'book_30_field_journal_eagle_eyrie_and_ibex_crag',
      pointsToBountyId: null
    },
    {
      id: 'rumor_v18_toll_05_almiraj_golden_horn_courier',
      sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
      speaker: '敕勒随队驼夫苏赫',
      text: '暴风雪封山那天，巴图大叔放出去搜救亨利克测绘队的螺旋金角一角兔“雪团”跑回来啦！可北坡三棵枯松的通风冰井口被一头霜铠白毛巨猿堵死了，正急招好手随双峰重驼队破冰救人！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_38_blizzard_shaft_yeti_and_surveyor_rescue_completed',
          speaker: '敕勒随队驼夫苏赫',
          text: '多亏你们宰了封洞巨猿、凿穿四尺薄冰！亨利克小队全员获救，雪团现在天天蹲在头驼背上啃沙棘甜饼呢！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_63_icebound_cabin_almiraj_rescue_diary',
      pointsToBountyId: 'bounty_38_blizzard_shaft_yeti_and_surveyor_rescue'
    },
    {
      id: 'rumor_v18_toll_06_northgate_lost_platoon',
      sagaThreadId: 'saga_03_living_armor_old_veteran',
      speaker: '铁荆税关老军曹哈罗德',
      text: '值房旧柜里那本四十年前三号哨所地陷名册，我每年立冬都要拿出来掸灰。伍长罗兰当年新婚才三个月，他那枚缺角橡叶肩章就算掉进迷宫四层，我也一眼认得出。',
      evolvedVariants: [
        {
          whenFlag: 'lore_saga03_living_armor_garrison_letter_read',
          speaker: '铁荆税关老军曹哈罗德',
          text: '好小子罗兰，空剩一副铁甲还在四层铁门外替老百姓站了四十年岗……老夫这就替他把抚恤册改成“荣誉归乡”！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_70_northgate_garrison_missing_roster',
      pointsToBountyId: 'bounty_41_fourth_floor_living_armor_colony_queen'
    }
  ],

  neutral_enclave_concord_hub: [
    {
      id: 'rumor_neutral_01_six_confederations_mechanisms',
      speaker: '六盟巡回行商总管',
      text: '云顶的黄铜浑天转仪、敕勒的风动铜转经筒、发条团的二十米蒸汽吊机、草泽的蒸汽炼金冷凝塔、翠环的浮空母树锚石、灰帆的港口绞盘——六大秘械若借共研盟契连成一气，五大暗域弹指可平！',
      requiredWorldFlags: [],
      forbiddenWorldFlags: ['fifteen_powers_grand_concord_sealed'],
      pointsToBookId: 'book_45_codex_fifteen_powers_grand_treaties',
      pointsToBountyId: 'bounty_19_cinder_obsidian_grand_inquisitor'
    },
    {
      id: 'rumor_v18_neutral_02_subterranean_houses_echo',
      sagaThreadId: 'saga_10_dungeon_cleaner_unmovable_brick_cipher',
      speaker: '发条考古团长赫尔曼·铜镜',
      text: '为何迷宫二到六层会完好保存着水车磨坊、温室、酒窖与炼金塔？那是因为长湾大地历经三次魔网相位沉降，整栋房屋连同主人的日记都被温柔拖入了地底！把地上听到的歌谣和地底书桌上的手记一对，百年前的悬案全都活过来了！',
      evolvedVariants: [
        {
          whenFlag: 'lore_v18_subterranean_houses_origin_read',
          speaker: '发条考古团长赫尔曼·铜镜',
          text: '诸位将地表传闻与地下半沉民居手记一一印证，这份跨越三百年的四国人文因果图谱总算补全了！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_80_encyclopedia_subterranean_sunken_houses',
      pointsToBountyId: 'bounty_49_quarry_runaway_clockwork_arbiter'
    },
    {
      id: 'rumor_v18_neutral_03_camel_bell_and_golden_country',
      sagaThreadId: 'saga_08_almiraj_courier_camel_blizzard_rescue',
      speaker: '敕勒老驼头巴图·金铃',
      text: '咱双峰重驼脖下八斤重的低音青铜母铃，能穿透十里暴风雪给一角兔信使引路；等救回北坡测绘队、又替第五层黄金乡降伏了狂躁的九头守门蛇，咱驼帮就能把地下甘露金穗麦运遍四国六盟啦！',
      evolvedVariants: [
        {
          whenFlag: 'bounty_bounty_51_golden_country_ambrosia_hydra_warden_completed',
          speaker: '敕勒老驼头巴图·金铃',
          text: '黄金乡九头蛇既伏，地下温泉金穗麦与地表敕勒驼道彻底贯通，万邦产业链这下可真是日进斗金喽！'
        }
      ],
      requiredWorldFlags: [],
      forbiddenWorldFlags: [],
      pointsToBookId: 'book_75_steppe_camel_caravan_snowstorm_code',
      pointsToBountyId: 'bounty_51_golden_country_ambrosia_hydra_warden'
    }
  ]
};

export const V19_FIELD_SOURCING_TAVERN_RUMORS_12 = Object.freeze([
  {
    id: 'rumor_v19_field_01_lapis_cliff',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_starfall_observatory',
    sourcingCategory: 'mineral_pigment',
    targetLocationZh: '落星观星台南侧灰白石英断崖',
    speaker: '背篓采石匠老周',
    summaryZh: '落星南崖石英带下露着青金石脉，带钢镐去一凿一个准。',
    text: '落星南崖石英带下露着青金石脉，带钢镐去一凿一个准。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_92_botanical_mineral_thirty_six_dye_spectrum',
    pointsToBountyId: null
  },
  {
    id: 'rumor_v19_field_02_malachite_bluff',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_copperanvil_hold',
    sourcingCategory: 'mineral_pigment',
    targetLocationZh: '铜砧西麓赤铁坡背阴岩缝',
    speaker: '矮人选矿工格伦',
    summaryZh: '铜砧西麓赤铁坡背阴岩缝满是孔雀石绿矿，染匠正急收。',
    text: '铜砧西麓赤铁坡背阴岩缝满是孔雀石绿矿，染匠正急收。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_91_blast_furnace_four_zone_fire_manual',
    pointsToBountyId: 'bounty_60_prison_mine_payroll_hijacker_boris'
  },
  {
    id: 'rumor_v19_field_03_sea_bass_urchin_bay',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_greyhaven_port',
    sourcingCategory: 'coastal_seafood',
    targetLocationZh: '白鸥海湾港东侧半月礁浅湾',
    speaker: '补网渔娘阿汐',
    summaryZh: '白鸥港东半月礁退潮时海鲈成群，浅水石缝还能夹紫海胆。',
    text: '白鸥港东半月礁退潮时海鲈成群，浅水石缝还能夹紫海胆。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_96_coral_reef_tide_angling_and_urchin_guide',
    pointsToBountyId: 'bounty_56_prison_illicit_salt_skiff_pike'
  },
  {
    id: 'rumor_v19_field_04_offshore_tuna_shoal',
    isV19FieldSourcingRumor: true,
    regionId: 'dungeon_blackwake_cove',
    sourcingCategory: 'pelagic_fishery',
    targetLocationZh: '珊瑚望海商埠南洋暖流交汇带',
    speaker: '老舵手海盐巴尔克',
    summaryZh: '珊瑚埠外海只要见白鸥盘旋，顺风放钩准钓上蓝鳍金枪鱼。',
    text: '珊瑚埠外海只要见白鸥盘旋，顺风放钩准钓上蓝鳍金枪鱼。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_93_pelagic_beam_reach_sail_trim_essentials',
    pointsToBountyId: 'bounty_61_prison_false_beacon_wrecker_vargas'
  },
  {
    id: 'rumor_v19_field_05_riverside_vacant_shop',
    isV19FieldSourcingRumor: true,
    regionId: 'anchor_high_town',
    sourcingCategory: 'leasable_shopfront',
    targetLocationZh: '晴川河津集镇石拱桥东临水街',
    speaker: '晴川茶客许掌柜',
    summaryZh: '晴川河津石桥东头腾出两间临水吉铺，找里正签契就能租。',
    text: '晴川河津石桥东头腾出两间临水吉铺，找里正签契就能租。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_99_leased_shopfront_accounting_and_clerk_pact',
    pointsToBountyId: 'bounty_57_prison_bogus_lease_broker_vance'
  },
  {
    id: 'rumor_v19_field_06_harbor_warehouse_lease',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_greyhaven_port',
    sourcingCategory: 'leasable_shopfront',
    targetLocationZh: '灰港北栈桥石砌小货栈',
    speaker: '码头记账员科林',
    summaryZh: '灰港北栈桥有间带吊车的石砌小铺招租，囤海货最顺手。',
    text: '灰港北栈桥有间带吊车的石砌小铺招租，囤海货最顺手。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_99_leased_shopfront_accounting_and_clerk_pact',
    pointsToBountyId: 'bounty_58_prison_beacon_lens_thief_morg'
  },
  {
    id: 'rumor_v19_field_07_damask_rose_florist',
    isV19FieldSourcingRumor: true,
    regionId: 'anchor_high_town',
    sourcingCategory: 'floral_botanical',
    targetLocationZh: '晨辉圣冠王都南街晨露花店',
    speaker: '挑花担少女莉莉',
    summaryZh: '晨辉王都南街花店刚到带露大马士革玫瑰，蒸露染衣都妙。',
    text: '晨辉王都南街花店刚到带露大马士革玫瑰，蒸露染衣都妙。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_97_damask_rose_distillation_and_floral_keep',
    pointsToBountyId: 'bounty_52_prison_lead_coin_forger_finn'
  },
  {
    id: 'rumor_v19_field_08_madder_indigo_cloth',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_emerald_grove',
    sourcingCategory: 'textile_dyeing',
    targetLocationZh: `${LEX_WHITEBIRCH}织锦街锦绣成衣庄`,
    speaker: '裁缝学徒小芸',
    summaryZh: '白桦王都锦绣庄新到细亚麻素坯，正缺茜草靛蓝调春衫色。',
    text: '白桦王都锦绣庄新到细亚麻素坯，正缺茜草靛蓝调春衫色。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_92_botanical_mineral_thirty_six_dye_spectrum',
    pointsToBountyId: 'bounty_53_prison_silk_alley_cutpurse_mila'
  },
  {
    id: 'rumor_v19_field_09_spruce_tonewood_pass',
    isV19FieldSourcingRumor: true,
    regionId: 'dungeon_ironthorn_tollgate',
    sourcingCategory: 'luthiery_timber',
    targetLocationZh: '断云山隘北坡风干储木场',
    speaker: '游吟琴师费恩',
    summaryZh: '断云山隘木场存着三年风干直纹云杉，削鲁特琴音板最亮。',
    text: '断云山隘木场存着三年风干直纹云杉，削鲁特琴音板最亮。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_98_spruce_soundboard_and_luthiery_bracing',
    pointsToBountyId: null
  },
  {
    id: 'rumor_v19_field_10_cliff_wild_honey',
    isV19FieldSourcingRumor: true,
    regionId: 'settlement_goldensheaf_hamlet',
    sourcingCategory: 'nonlethal_foraging',
    targetLocationZh: '晴野果园庄北坡向阳暖崖',
    speaker: '养蜂匠老托马斯',
    summaryZh: '晴野果园北坡暖崖挂着野蜂巢，熏艾留六成脾明年还满溢。',
    text: '晴野果园北坡暖崖挂着野蜂巢，熏艾留六成脾明年还满溢。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_95_non_lethal_honey_and_firefly_harvest_notes',
    pointsToBountyId: 'bounty_54_prison_post_horse_rustler_garth'
  },
  {
    id: 'rumor_v19_field_11_prison_wanted_board',
    isV19FieldSourcingRumor: true,
    regionId: 'anchor_faction_keep',
    sourcingCategory: 'royal_prison_warrants',
    targetLocationZh: '晨辉王都铁栅治安大牢外墙通缉榜',
    speaker: '驿路巡骑班长罗兰',
    summaryZh: '王都铁栅大牢外墙新贴十二张海陆通缉画影，拿人现结银。',
    text: '王都铁栅大牢外墙新贴十二张海陆通缉画影，拿人现结银。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_100_royal_auction_paddle_appraisal_handbook',
    pointsToBountyId: 'bounty_62_prison_post_trough_poisoner_sable'
  },
  {
    id: 'rumor_v19_field_12_firefly_soapstone_f1',
    isV19FieldSourcingRumor: true,
    regionId: 'anchor_mill_gorge',
    sourcingCategory: 'subterranean_nonlethal',
    targetLocationZh: '碎石峡谷下沉迷宫一层通风壁龛',
    speaker: '探窟向导布拉姆',
    summaryZh: '迷宫一层通风壁龛常聚微光萤甲虫，用蜜水竹笼收粉别伤虫。',
    text: '迷宫一层通风壁龛常聚微光萤甲虫，用蜜水竹笼收粉别伤虫。',
    requiredWorldFlags: [],
    forbiddenWorldFlags: [],
    pointsToBookId: 'book_102_subterranean_canary_lamp_and_damp_vent_guide',
    pointsToBountyId: null
  }
]);

for (const rumor of V19_FIELD_SOURCING_TAVERN_RUMORS_12) {
  const bucket = RAW_TAVERN_RUMORS_BY_REGION[rumor.regionId] || (RAW_TAVERN_RUMORS_BY_REGION[rumor.regionId] = []);
  bucket.push(rumor);
}

export const TAVERN_RUMORS_BY_REGION = Object.freeze(
  Object.fromEntries(
    Object.entries(RAW_TAVERN_RUMORS_BY_REGION).map(([k, list]) => [k, Object.freeze([...list])])
  )
);

export const LORE_BOOK_BY_ID = Object.freeze(
  LORE_BOOKS_AND_LETTERS.reduce((acc, book) => {
    acc[book.id] = book;
    return acc;
  }, {})
);

export const SUBTERRANEAN_RESIDENT_JOURNAL_IDS = Object.freeze([
  'book_81_f2_watermill_detox_scorpion_broth_notes',
  'book_82_senshi_cast_iron_heat_and_monster_fat_care',
  'book_83_golden_village_sun_apple_grafting_royal_letter',
  'book_84_geothermal_smith_hoshino_escapement_sketch',
  'book_85_mushroom_grotto_hermit_mandrake_barometz_notes',
  'book_86_sunken_lockkeeper_mimic_hermit_cohabitation_diary',
  'book_87_watchman_gatehouse_veteran_ring_living_armor_warning',
  'book_88_guild_relay_outpost_cleaner_beetle_brick_cipher',
  'book_89_ruined_villa_headless_seventh_general_stele_rubbing',
  'book_90_stone_cottage_tobias_early_mercury_mirror_draft'
]);

export const SUBTERRANEAN_JOURNAL_BY_HOUSE_TYPE = Object.freeze(
  SUBTERRANEAN_RESIDENT_JOURNAL_IDS.reduce((acc, id) => {
    const book = LORE_BOOK_BY_ID[id];
    if (book && book.foundInSubterraneanHouseType) {
      acc[book.foundInSubterraneanHouseType] = book;
      for (const alias of book.subterraneanHouseAliases || []) {
        if (!acc[alias]) acc[alias] = book;
      }
    }
    return acc;
  }, {})
);

/**
 * 解锁地下民居驻留者亲笔手记（或任意关联典籍）的迷宫生态料理洞见、机关暗门提示与因果长歌呼应标记。
 */
export function unlockBookEcologyAndSagaInsight(bookIdOrHouseType, options = {}) {
  const key = String(bookIdOrHouseType || '').trim();
  const book =
    LORE_BOOK_BY_ID[key] ||
    SUBTERRANEAN_JOURNAL_BY_HOUSE_TYPE[key] ||
    LORE_BOOKS_AND_LETTERS.find(
      (b) =>
        b.id === key ||
        b.foundInSubterraneanHouseType === key ||
        (Array.isArray(b.subterraneanHouseAliases) && b.subterraneanHouseAliases.includes(key))
    ) ||
    null;

  if (!book) {
    return {
      ok: false,
      bookId: key || null,
      reason: `未找到对应的地下民居手记或典籍：${key}`
    };
  }

  let readResult = null;
  if (options && options.manager && typeof options.manager.readBook === 'function') {
    readResult = options.manager.readBook(book.id);
  }

  const targetFlags =
    options && options.worldFlags && typeof options.worldFlags === 'object'
      ? options.worldFlags
      : options && options.manager && options.manager.worldFlags
        ? options.manager.worldFlags
        : null;

  const unlockedFlags = [];
  const recordFlag = (flagName) => {
    if (!flagName) return;
    if (!unlockedFlags.includes(flagName)) unlockedFlags.push(flagName);
    if (targetFlags) {
      targetFlags[flagName] = true;
    }
    if (options && typeof options.onWorldFlagSet === 'function') {
      options.onWorldFlagSet(flagName, true);
    }
  };

  if (book.unlocksWorldFlag) {
    recordFlag(book.unlocksWorldFlag);
  }
  recordFlag(`book_ecology_insight_${book.id}_unlocked`);
  if (book.foundInSubterraneanHouseType) {
    recordFlag(`subterranean_house_${book.foundInSubterraneanHouseType}_journal_read`);
  }
  if (book.sagaThreadId) {
    recordFlag(`${book.sagaThreadId}_journal_echo_unlocked`);
  }

  const ecologyAndCulinaryInsight =
    book.culinaryOrEcologyInsight ||
    book.revealsPuzzleHint ||
    (Array.isArray(book.pages) ? book.pages[0] : '') ||
    '';
  const mechanismAndPuzzleHint =
    book.mechanismOrPuzzleHint ||
    book.revealsPuzzleHint ||
    '';
  const characterCount = Array.isArray(book.pages) ? book.pages.join('').length : 0;

  return {
    ok: true,
    bookId: book.id,
    title: book.title,
    author: book.author,
    category: book.category,
    isSubterraneanResidentJournal: SUBTERRANEAN_RESIDENT_JOURNAL_IDS.includes(book.id),
    foundInSubterraneanHouseType: book.foundInSubterraneanHouseType || null,
    subterraneanHouseAliases: Array.isArray(book.subterraneanHouseAliases)
      ? [...book.subterraneanHouseAliases]
      : [],
    targetStratumFloor: Number.isFinite(book.targetStratumFloor) ? book.targetStratumFloor : null,
    settlementId: book.settlementId || null,
    propSurface: book.propSurface || null,
    sagaThreadId: book.sagaThreadId || null,
    secondarySagaThreadIds: Array.isArray(book.secondarySagaThreadIds)
      ? [...book.secondarySagaThreadIds]
      : [],
    sagaNodeId: book.sagaNodeId || null,
    unlockedWorldFlag: book.unlocksWorldFlag || null,
    unlockedFlags,
    ecologyAndCulinaryInsight,
    culinaryOrEcologyInsight: ecologyAndCulinaryInsight,
    mechanismAndPuzzleHint,
    revealsPuzzleHint: book.revealsPuzzleHint || mechanismAndPuzzleHint,
    tacticalBonus: book.tacticalBonus ? { ...book.tacticalBonus } : null,
    factionLeverage: book.factionLeverage ? { ...book.factionLeverage } : null,
    xpReward: Number(book.xpReward ?? 35),
    characterCount,
    readResult
  };
}

export const BOUNTY_CONTRACT_BY_ID = Object.freeze(
  BOUNTY_CONTRACTS.reduce((acc, bounty) => {
    acc[bounty.id] = bounty;
    return acc;
  }, {})
);

export class LoreAndBountyManager {
  constructor({
    worldFlags = {},
    onWorldFlagSet = null,
    onGrantXP = null,
    onGrantGold = null,
    onGrantItem = null,
    onGrantSpell = null,
    onFactionDelta = null
  } = {}) {
    this.worldFlags = { ...(worldFlags || {}) };
    this.onWorldFlagSet = typeof onWorldFlagSet === 'function' ? onWorldFlagSet : null;
    this.onGrantXP = typeof onGrantXP === 'function' ? onGrantXP : null;
    this.onGrantGold = typeof onGrantGold === 'function' ? onGrantGold : null;
    this.onGrantItem = typeof onGrantItem === 'function' ? onGrantItem : null;
    this.onGrantSpell = typeof onGrantSpell === 'function' ? onGrantSpell : null;
    this.onFactionDelta = typeof onFactionDelta === 'function' ? onFactionDelta : null;

    this.readBookIds = new Set();
    this.unlockedSpells = new Set();
    this.discoveredPuzzleHints = [];
    this.tacticalCounters = new Map();
    this.factionLeverages = new Map();

    this.bountyStates = new Map();
    for (const b of BOUNTY_CONTRACTS) {
      this.bountyStates.set(b.id, {
        id: b.id,
        status: 'available',
        acceptedAtStep: null,
        completedAtStep: null,
        fieldProofCollected: false
      });
    }

    this.earnedTrophies = [];
    this.killCounts = {};
    this.totalXpEarned = 0;
    this.totalGoldEarned = 0;
    this.factionStandingDeltas = {};
    this._stepCounter = 0;
  }

  _setFlag(flagKey) {
    if (!flagKey) return;
    this.worldFlags[flagKey] = true;
    if (this.onWorldFlagSet) {
      this.onWorldFlagSet(flagKey, true);
    }
  }

  _applyFactionDelta(factionId, delta) {
    if (!factionId || !delta) return;
    this.factionStandingDeltas[factionId] = (this.factionStandingDeltas[factionId] || 0) + delta;
    if (this.onFactionDelta) {
      this.onFactionDelta(factionId, delta);
    }
  }

  readBook(bookId) {
    const book = LORE_BOOK_BY_ID[bookId];
    if (!book) {
      return {
        ok: false,
        reason: `未找到典籍或信函：${bookId}`
      };
    }

    const firstTimeRead = !this.readBookIds.has(book.id);
    let xpGranted = 0;

    if (firstTimeRead) {
      this.readBookIds.add(book.id);
      xpGranted = Number(book.xpReward ?? 35);
      this.totalXpEarned += xpGranted;
      if (this.onGrantXP && xpGranted > 0) {
        this.onGrantXP(xpGranted, `研读典籍${book.title}`);
      }

      if (book.unlocksWorldFlag) {
        this._setFlag(book.unlocksWorldFlag);
      }

      if (book.grantsSpellId) {
        this.unlockedSpells.add(book.grantsSpellId);
        if (this.onGrantSpell) {
          this.onGrantSpell(book.grantsSpellId, book.title);
        }
      }

      if (book.revealsPuzzleHint) {
        this.discoveredPuzzleHints.push({
          bookId: book.id,
          bookTitle: book.title,
          settlementId: book.settlementId,
          hint: book.revealsPuzzleHint
        });
      }

      if (book.tacticalBonus && book.tacticalBonus.vsArchetype) {
        const entry = {
          attackBonus: Number(book.tacticalBonus.attackBonus || 2),
          damageBonus: Number(book.tacticalBonus.damageBonus || 2),
          label: book.tacticalBonus.label,
          sourceBookId: book.id,
          sourceTitle: book.title
        };
        this.tacticalCounters.set(book.tacticalBonus.vsArchetype, entry);
        if (book.tacticalBonus.secondaryArchetype) {
          this.tacticalCounters.set(book.tacticalBonus.secondaryArchetype, entry);
        }
      }

      if (book.factionLeverage && book.factionLeverage.factionId) {
        const fid = book.factionLeverage.factionId;
        if (!this.factionLeverages.has(fid)) {
          this.factionLeverages.set(fid, []);
        }
        this.factionLeverages.get(fid).push({
          sourceBookId: book.id,
          sourceTitle: book.title,
          ...book.factionLeverage
        });
        if (book.factionLeverage.standingGain) {
          this._applyFactionDelta(fid, book.factionLeverage.standingGain);
        }
      }
    }

    return {
      ok: true,
      book,
      title: book.title,
      author: book.author,
      pages: [...book.pages],
      firstTimeRead,
      xpGranted,
      unlockedWorldFlag: book.unlocksWorldFlag || null,
      grantedSpellId: book.grantsSpellId || null,
      revealedPuzzleHint: book.revealsPuzzleHint || null,
      tacticalBonus: book.tacticalBonus || null,
      factionLeverage: book.factionLeverage || null
    };
  }

  acceptBounty(bountyId) {
    const bounty = BOUNTY_CONTRACT_BY_ID[bountyId];
    if (!bounty) {
      return {
        ok: false,
        reason: `未知的悬赏契约：${bountyId}`
      };
    }

    const state = this.bountyStates.get(bounty.id);
    if (state.status === 'completed') {
      return {
        ok: true,
        alreadyCompleted: true,
        status: 'completed',
        bounty
      };
    }

    this._stepCounter += 1;
    state.status = 'active';
    state.acceptedAtStep = this._stepCounter;
    this._setFlag(`bounty_${bounty.id}_accepted`);

    if (state.fieldProofCollected) {
      const completion = this._completeBountyInternal(bounty, state);
      return {
        ok: true,
        status: 'completed',
        redeemedFromFieldKill: true,
        bounty,
        lairPos: { ...bounty.worldPos },
        weaknessHint: bounty.weaknessHint,
        rewardsGranted: completion
      };
    }

    return {
      ok: true,
      status: 'active',
      bounty,
      lairPos: { ...bounty.worldPos },
      weaknessHint: bounty.weaknessHint
    };
  }

  _normalizeArchetypeKey(archetypeOrId) {
    if (!archetypeOrId) return '';
    if (typeof archetypeOrId === 'object') {
      return String(
        archetypeOrId.archetype ||
          archetypeOrId.creatureId ||
          archetypeOrId.templateId ||
          archetypeOrId.bountyId ||
          archetypeOrId.id ||
          ''
      ).trim();
    }
    return String(archetypeOrId).trim();
  }

  _matchesBountyTarget(bounty, rawKey) {
    if (!rawKey) return false;
    const key = rawKey.toLowerCase();
    const arch = bounty.targetArchetype.toLowerCase();
    if (key === arch || key === bounty.id.toLowerCase() || key === bounty.targetName.toLowerCase()) {
      return true;
    }
    if (key.startsWith(`${arch}_`) || key.endsWith(`_${arch}`) || key.includes(`_${arch}_`)) {
      return true;
    }
    return false;
  }

  _completeBountyInternal(bounty, state) {
    this._stepCounter += 1;
    state.status = 'completed';
    state.completedAtStep = this._stepCounter;

    const gold = Number(bounty.goldReward || 0);
    const xp = Number(bounty.xpReward || 0);
    this.totalGoldEarned += gold;
    this.totalXpEarned += xp;

    if (this.onGrantGold && gold > 0) {
      this.onGrantGold(gold, bounty.title);
    }
    if (this.onGrantXP && xp > 0) {
      this.onGrantXP(xp, bounty.title);
    }

    for (const [facId, delta] of Object.entries(bounty.factionStandingReward || {})) {
      this._applyFactionDelta(facId, Number(delta));
    }

    if (bounty.trophyItem) {
      this.earnedTrophies.push(bounty.trophyItem);
      if (this.onGrantItem) {
        this.onGrantItem(bounty.trophyItem, bounty.title);
      }
    }

    this._setFlag(`bounty_${bounty.id}_completed`);

    return {
      bountyId: bounty.id,
      bountyTitle: bounty.title,
      goldReward: gold,
      xpReward: xp,
      factionStandingReward: { ...(bounty.factionStandingReward || {}) },
      trophyItemId: bounty.trophyItemId,
      trophyItem: bounty.trophyItem
    };
  }

  onEnemyKilled(archetypeOrId) {
    const rawKey = this._normalizeArchetypeKey(archetypeOrId);
    if (!rawKey) {
      return { ok: false, reason: '无效的敌人类型或标识。', completedBounties: [] };
    }

    this.killCounts[rawKey] = (this.killCounts[rawKey] || 0) + 1;

    const completedBounties = [];
    const proofRecordedBountyIds = [];

    for (const bounty of BOUNTY_CONTRACTS) {
      if (!this._matchesBountyTarget(bounty, rawKey)) continue;
      const state = this.bountyStates.get(bounty.id);
      if (!state || state.status === 'completed') continue;

      if (state.status === 'active') {
        completedBounties.push(this._completeBountyInternal(bounty, state));
      } else if (state.status === 'available') {
        state.fieldProofCollected = true;
        proofRecordedBountyIds.push(bounty.id);
      }
    }

    return {
      ok: true,
      enemyKey: rawKey,
      killCountForKey: this.killCounts[rawKey],
      completedBounties,
      proofRecordedBountyIds
    };
  }

  getTacticalBonusAgainst(archetypeOrId) {
    const key = this._normalizeArchetypeKey(archetypeOrId);
    for (const [arch, bonus] of this.tacticalCounters.entries()) {
      if (key === arch || key.startsWith(`${arch}_`) || key.includes(arch)) {
        return { ...bonus };
      }
    }
    return { attackBonus: 0, damageBonus: 0, label: null, sourceBookId: null };
  }

  getFactionNegotiationLeverage(factionId) {
    const list = this.factionLeverages.get(factionId) || [];
    const totalNegotiationBonus = list.reduce((sum, item) => sum + Number(item.negotiationBonus || 0), 0);
    return {
      factionId,
      totalNegotiationBonus,
      entries: list.map((e) => ({ ...e }))
    };
  }

  getRumorsForSettlement(settlementId) {
    const pool = TAVERN_RUMORS_BY_REGION[settlementId] || [];
    const filtered = pool.filter((r) => {
      for (const req of r.requiredWorldFlags || []) {
        if (!this.worldFlags[req]) return false;
      }
      for (const forb of r.forbiddenWorldFlags || []) {
        if (this.worldFlags[forb]) return false;
      }
      return true;
    });

    return filtered.map((r) => {
      if (Array.isArray(r.evolvedVariants) && r.evolvedVariants.length > 0) {
        for (const variant of r.evolvedVariants) {
          if (variant && variant.whenFlag && this.worldFlags[variant.whenFlag]) {
            return {
              ...r,
              speaker: variant.speaker || r.speaker,
              text: variant.text || r.text,
              isDynamicallyEvolved: true,
              activeEvolutionFlag: variant.whenFlag
            };
          }
        }
      }
      return { ...r, isDynamicallyEvolved: false };
    });
  }

  getBooksBySagaThread(sagaThreadId) {
    if (!sagaThreadId) return [];
    return LORE_BOOKS_AND_LETTERS.filter(
      (b) =>
        b.sagaThreadId === sagaThreadId ||
        (Array.isArray(b.secondarySagaThreadIds) && b.secondarySagaThreadIds.includes(sagaThreadId))
    ).map((b) => ({
      ...b,
      isRead: this.readBookIds.has(b.id)
    }));
  }

  getBooksBySubterraneanHouseType(houseType) {
    if (!houseType) return [];
    return LORE_BOOKS_AND_LETTERS.filter(
      (b) =>
        b.foundInSubterraneanHouseType === houseType ||
        (Array.isArray(b.subterraneanHouseAliases) && b.subterraneanHouseAliases.includes(houseType))
    ).map((b) => ({
      ...b,
      isRead: this.readBookIds.has(b.id)
    }));
  }

  unlockBookEcologyAndSagaInsight(bookIdOrHouseType, options = {}) {
    const insight = unlockBookEcologyAndSagaInsight(bookIdOrHouseType, {
      ...options,
      manager: this,
      worldFlags: this.worldFlags,
      onWorldFlagSet: (flagKey) => this._setFlag(flagKey)
    });
    return insight;
  }

  getBountiesForSettlement(settlementId) {
    return BOUNTY_CONTRACTS.filter((b) => b.boardSettlementId === settlementId).map((b) => ({
      ...b,
      state: { ...this.bountyStates.get(b.id) }
    }));
  }

  getBooksInSettlement(settlementId) {
    return LORE_BOOKS_AND_LETTERS.filter((b) => b.settlementId === settlementId).map((b) => ({
      ...b,
      isRead: this.readBookIds.has(b.id)
    }));
  }

  /**
   * V19 R6-08 Low-Density Catalog List View:
   * Exposes ONLY title + <=26-char summaryZh in list view (never dumping full pages),
   * keeping full pages tucked inside the expandable reading drawer via getBookDrawerContent(bookId).
   */
  getCompactBookCatalogListing(options = {}) {
    const categoryFilter = options.category || null;
    const onlyArtisanManuals = Boolean(options.onlyArtisanManuals);
    return LORE_BOOKS_AND_LETTERS.filter((b) => {
      if (onlyArtisanManuals && !b.isV19ArtisanCraftManual) return false;
      if (categoryFilter && b.category !== categoryFilter) return false;
      return true;
    }).map((b) => {
      const rawDigest = String(b.summaryZh || b.listDigestZh || b.revealsPuzzleHint || b.title || '').trim();
      const summaryZh = rawDigest.length <= 26 ? rawDigest : `${rawDigest.slice(0, 25)}…`;
      return {
        id: b.id,
        title: b.title,
        author: b.author,
        category: b.category,
        summaryZh,
        collapseBodyInDrawer: true,
        hasDrawerBody: Array.isArray(b.pages) && b.pages.length > 0,
        pageCount: Array.isArray(b.pages) ? b.pages.length : 0,
        isRead: this.readBookIds.has(b.id)
      };
    });
  }

  getBookDrawerContent(bookId) {
    const book = LORE_BOOK_BY_ID[bookId];
    if (!book) {
      return { ok: false, reason: `未找到典籍：${bookId}` };
    }
    return {
      ok: true,
      id: book.id,
      title: book.title,
      author: book.author,
      category: book.category,
      summaryZh: book.summaryZh || book.listDigestZh || null,
      pages: Array.isArray(book.pages) ? [...book.pages] : [],
      revealsPuzzleHint: book.revealsPuzzleHint || null,
      isRead: this.readBookIds.has(book.id)
    };
  }

  getPrisonWantedBounties(options = {}) {
    const statusFilter = options.status || null;
    return PRISON_WANTED_BOUNTIES_12.filter((b) => {
      const st = this.bountyStates.get(b.id);
      if (statusFilter && st?.status !== statusFilter) return false;
      return true;
    }).map((b) => ({
      id: b.id,
      title: b.title,
      targetName: b.targetName,
      summaryZh: b.summaryZh,
      appearanceAndAttireZh: b.appearanceAndAttireZh,
      hauntRoadOrBayZh: b.hauntRoadOrBayZh,
      deliverToPrisonZh: b.deliverToPrisonZh,
      goldReward: b.goldReward,
      xpReward: b.xpReward,
      recommendedLevel: b.recommendedLevel,
      boardSettlementId: b.boardSettlementId,
      worldPos: { ...b.worldPos },
      state: { ...(this.bountyStates.get(b.id) || { id: b.id, status: 'available' }) }
    }));
  }

  getFieldSourcingRumors(regionId = null) {
    return V19_FIELD_SOURCING_TAVERN_RUMORS_12.filter(
      (r) => !regionId || r.regionId === regionId
    ).map((r) => ({ ...r }));
  }

  getSnapshot() {
    const bountyStatuses = {};
    const activeBountyIds = [];
    const completedBountyIds = [];

    for (const [id, st] of this.bountyStates.entries()) {
      bountyStatuses[id] = { ...st };
      if (st.status === 'active') activeBountyIds.push(id);
      if (st.status === 'completed') completedBountyIds.push(id);
    }

    const tacticalCountersObj = {};
    for (const [arch, bonus] of this.tacticalCounters.entries()) {
      tacticalCountersObj[arch] = { ...bonus };
    }

    const factionLeveragesObj = {};
    for (const [fid, entries] of this.factionLeverages.entries()) {
      factionLeveragesObj[fid] = entries.map((e) => ({ ...e }));
    }

    return {
      readBookIds: Array.from(this.readBookIds),
      readBookCount: this.readBookIds.size,
      totalBooksAvailable: LORE_BOOKS_AND_LETTERS.length,
      unlockedSpells: Array.from(this.unlockedSpells),
      discoveredPuzzleHints: this.discoveredPuzzleHints.map((h) => ({ ...h })),
      tacticalCounters: tacticalCountersObj,
      factionLeverages: factionLeveragesObj,
      bountyStatuses,
      activeBountyIds,
      completedBountyIds,
      totalBountiesAvailable: BOUNTY_CONTRACTS.length,
      earnedTrophies: this.earnedTrophies.map((t) => ({ ...t })),
      killCounts: { ...this.killCounts },
      worldFlags: { ...this.worldFlags },
      factionStandingDeltas: { ...this.factionStandingDeltas },
      totalXpEarned: this.totalXpEarned,
      totalGoldEarned: this.totalGoldEarned
    };
  }

  restoreSnapshot(snapshot = {}) {
    if (!snapshot || typeof snapshot !== 'object') return this.getSnapshot();

    this.worldFlags = { ...this.worldFlags, ...(snapshot.worldFlags || {}) };
    this.readBookIds = new Set(Array.isArray(snapshot.readBookIds) ? snapshot.readBookIds : []);
    this.unlockedSpells = new Set(Array.isArray(snapshot.unlockedSpells) ? snapshot.unlockedSpells : []);
    this.discoveredPuzzleHints = Array.isArray(snapshot.discoveredPuzzleHints)
      ? snapshot.discoveredPuzzleHints.map((h) => ({ ...h }))
      : [];

    this.tacticalCounters.clear();
    for (const [arch, bonus] of Object.entries(snapshot.tacticalCounters || {})) {
      this.tacticalCounters.set(arch, { ...bonus });
    }

    this.factionLeverages.clear();
    for (const [fid, entries] of Object.entries(snapshot.factionLeverages || {})) {
      if (Array.isArray(entries)) {
        this.factionLeverages.set(fid, entries.map((e) => ({ ...e })));
      }
    }

    if (snapshot.bountyStatuses && typeof snapshot.bountyStatuses === 'object') {
      for (const [bid, st] of Object.entries(snapshot.bountyStatuses)) {
        if (this.bountyStates.has(bid) && st && typeof st === 'object') {
          this.bountyStates.set(bid, { ...this.bountyStates.get(bid), ...st });
        }
      }
    }

    this.earnedTrophies = Array.isArray(snapshot.earnedTrophies)
      ? snapshot.earnedTrophies.map((t) => ({ ...t }))
      : [];
    this.killCounts = { ...(snapshot.killCounts || {}) };
    this.factionStandingDeltas = { ...(snapshot.factionStandingDeltas || {}) };
    this.totalXpEarned = Number(snapshot.totalXpEarned || 0);
    this.totalGoldEarned = Number(snapshot.totalGoldEarned || 0);

    return this.getSnapshot();
  }

  getContextualWorldLoreOrRumor(options = {}) {
    return getContextualWorldLoreOrRumor({
      worldFlags: this.worldFlags,
      ...options
    });
  }
}


// ============================================================================
// V15 史诗叙事扩充：五大敌对黑暗势力、九大山海地形、四级官道野路、
// 灰耳驮驴/骏马/狮鹫行旅生态与城乡规划度/八类城建形态风土人文对话引擎
// ============================================================================

export const HOSTILE_FACTION_EPIC_LORE = Object.freeze({
  faction_cinder_abyss_cult: {
    factionId: 'faction_cinder_abyss_cult',
    domainId: 'domain_cinder_abyss_cult',
    name: '烬冠火山教团',
    canonicalBiome: 'active_volcano',
    atmosphereProfileId: 'cinder_volcano_gloom',
    strongholdName: '焦曜裂冠熔岩祭坛',
    epicChronicle: '旧朝末年地脉崩裂，守炉苦修士在焦曜火山口拾得半枚熔融铁冠，自此背弃诸神，将滚烫黑曜碎晶嵌入眉骨，奉地底不熄的灰烬火脉为唯一真王。凡踏入火环十里者，皆被视作填炉薪柴。',
    entryWarnings: [
      {
        id: 'warn_cinder_cult_01',
        title: '踏入烬冠火环暗域',
        speaker: '地脉异象警示',
        text: '铅黑紫红的火山烟云压低天穹，黑灰絮裹着暗红余烬贴靴飘落。风里尽是滚铁与硫磺的苦腥味，远处黑铁火盆柱在焦岩裂隙间亮起暗赤火光。'
      },
      {
        id: 'warn_cinder_cult_02',
        title: '焦曜裂冠祭坛外围',
        speaker: '行旅感官警示',
        text: '日光被厚重烟霭滤作暗沉赤铜色，靴底玄武岩薄壳踩碎时发出清脆闷响，岩缝下隐约传来苦修士齐诵火铭的低沉铜磬声。'
      }
    ],
    borderInscriptions: [
      {
        id: 'insc_cinder_cult_01',
        title: '焦曜黑铁界碑残铭',
        speaker: '焦黑玄武岩残碑',
        text: '碑面以暗赤熔铜浇铸古铭：“血肉皆为湿薪，唯历地火煅烧者，方配觐见裂冠余烬。”碑座旁散落着半融的铁盔与焦骨。'
      },
      {
        id: 'insc_cinder_cult_02',
        title: '旧边军废弃警戒石桩',
        speaker: '风化火山岩界桩',
        text: '石面凿痕粗粝：“自此向南水泉尽染硫毒，马蹄易烫裂脱掌。见黑铁火盆连燃三盏，即刻勒缰回返，勿恋矿晶。”'
      }
    ],
    waystationRumors: [
      {
        id: 'rumor_cinder_cult_01',
        title: '火山口下的引火铜炉',
        speaker: '退伍边军老弩手',
        text: '“遇上烬冠教团的披灰司祭，别先砍那些赤膊疯徒。瞄准司祭胸前悬着的引火铜炉，一弩射碎炉链，他们泼出的硫火油就点不着。”'
      },
      {
        id: 'rumor_cinder_cult_02',
        title: '空壳熔岩泡与湿麻巾',
        speaker: '采硫老驮夫',
        text: '“进焦曜荒原前先拿醋水浸湿麻巾蒙住口鼻。地上鼓起泛黄霜的石包千万别踩，底下全是空壳热气囊，连灰耳驮驴踏上去都得陷折前蹄。”'
      },
      {
        id: 'rumor_cinder_cult_03',
        title: '夜半运铁的灰袍队',
        speaker: '山口铁匠铺学徒',
        text: '“这半月每逢无月夜，南坡野径总有灰袍人赶着蒙眼驮畜往火山口运废铁甲，听老匠头说，祭坛底下正在重铸大件攻城火器。”'
      }
    ]
  },

  faction_redfang_orc_legion: {
    factionId: 'faction_redfang_orc_legion',
    domainId: 'domain_redfang_orc_legion',
    name: '赤牙兽人军团',
    canonicalBiome: 'alpine_mountain',
    atmosphereProfileId: 'orc_war_storm',
    strongholdName: '赤牙裂谷铁颅大寨',
    epicChronicle: '北境荒山矿脉枯竭后，七支兽人战帮在铁颅督军麾下合流，以赤铁矿粉混野猪血涂染獠牙立誓。他们拆毁旧朝山口烽燧，就地架起风箱重锻厚背劈刀，扼守险峻裂谷向平原索命劫粮。',
    entryWarnings: [
      {
        id: 'warn_redfang_orc_01',
        title: '踏入赤牙军团猎场',
        speaker: '荒山烽烟警示',
        text: '低垂的铁褐色雷暴乌云裹着狼烟压住山脊，路口横陈削尖原木绑扎的拒马鹿砦，残破兽骨战旗在山风里猎猎作响。'
      },
      {
        id: 'warn_redfang_orc_02',
        title: '赤牙裂谷山口外围',
        speaker: '行旅感官警示',
        text: '空气凝重肃杀，风里飘来松脂黑烟与生铁淬火的焦臭，两侧花岗岩高崖暗哨不时滚落碎石，远处隐闻牛皮战鼓试槌的闷响。'
      }
    ],
    borderInscriptions: [
      {
        id: 'insc_redfang_orc_01',
        title: '劈裂的皇家巡山石碑',
        speaker: '被战斧劈去王冠纹的断碑',
        text: '原刻官道里程已被重斧砸毁，断面用赤铁泥粗暴涂抹着兽人战纹，碑下长矛架挂着三面穿孔的商队护卫圆盾。'
      },
      {
        id: 'insc_redfang_orc_02',
        title: '裂谷斥候暗记刻石',
        speaker: '背阴崖壁刀刻小字',
        text: '崖根留着巡山斥候的急刻：“角号一长两短乃狼骑封谷，闻声勿走谷底车路，弃重车攀东侧碎石羊肠径可活。”'
      }
    ],
    waystationRumors: [
      {
        id: 'rumor_redfang_orc_01',
        title: '听角号辨赤牙兵种',
        speaker: '押镖独眼趟子手',
        text: '“赤牙军团打仗不靠乱冲。牛角号吹得低沉连绵，是重甲破阵手顶着铁门板压上来了；若是尖利骨哨连响，先护住驮马侧翼，地精狼骑专割马肚带。”'
      },
      {
        id: 'rumor_redfang_orc_02',
        title: '山口背风坡莫扎营',
        speaker: '行商老车把式',
        text: '“过花岗岩裂谷宁可在风口挨冻，也别贪暖钻进背风洼地扎营。赤牙的夜巡队专挑半夜往洼地滚燃着的松油柴捆。”'
      },
      {
        id: 'rumor_redfang_orc_03',
        title: '铁颅大寨缺好炭',
        speaker: '关城军需书办',
        text: '“兽人抢了山里的铁矿坑，可高山松木烧不出硬钢火候。最近凡是拉硬橡木炭的篷车过山，十趟有九趟被他们连车带驴劫进大寨。”'
      }
    ]
  },

  faction_sunken_bell_scourge: {
    factionId: 'faction_sunken_bell_scourge',
    domainId: 'domain_sunken_bell_scourge',
    name: '沉钟亡灵天灾',
    canonicalBiome: 'alluvial_plain',
    atmosphereProfileId: 'undead_blight_miasma',
    strongholdName: '幽沼腐钟骸骨修院',
    epicChronicle: '三百年前秋汛决堤，低地圣钟修道院连同千名避水乡民一并沉入黑泥。自地脉裂变以来，深陷泥沼的青铜晚钟每逢雾夜无风自鸣，枯骨披着水苔与锈甲破泥而出，将方圆二十里化作生人勿近的死气黑沼。',
    entryWarnings: [
      {
        id: 'warn_sunken_bell_01',
        title: '踏入沉钟死雾沼域',
        speaker: '黑沼天象警示',
        text: '天幕骤沉为阴森苍青墨绿色，幽青冰冷的贴地死雾漫过脚踝。歪斜苔痕古墓碑与枯紫带刺荆棘间，水底隐约浮起沉闷锈蚀的铜钟余音。'
      },
      {
        id: 'warn_sunken_bell_02',
        title: '腐钟修院残垣近处',
        speaker: '行旅感官警示',
        text: '四周虫鸣蛙声尽绝，惨白冷光透过阴云照在半淹黑水的残碑上，腐草泥淖中不时冒出细碎冷泡，寒气顺着铁靴直钻膝骨。'
      }
    ],
    borderInscriptions: [
      {
        id: 'insc_sunken_bell_01',
        title: '半陷淤泥的修院封界碑',
        speaker: '覆满青苔的墓园界石',
        text: '石碑倾斜过半，阴刻古字浸在黑水边缘：“晚钟既沉，守夜无终。凡生者闻水下三响，当掩灯屏息，勿呼同行者真名。”'
      },
      {
        id: 'insc_sunken_bell_02',
        title: '守堤教会木牌戒令',
        speaker: '钉在枯柳上的浸透木牌',
        text: '字迹被沼气蚀得发黑：“前路旧堤已陷为腐沼，夜间提明火灯笼无异于向溺亡巡礼队招手。奉圣银印记以下者严禁逾界。”'
      }
    ],
    waystationRumors: [
      {
        id: 'rumor_sunken_bell_01',
        title: '水下钟响三声即熄灯',
        speaker: '河埠摆渡老艄公',
        text: '“夜里撑船路过南沼芦苇荡，只要听见水底下闷闷敲响铜钟，哪怕摸黑撞上浅滩也得立刻吹灭船头风灯。那些披水草的枯骨眼窝里只认活火光。”'
      },
      {
        id: 'rumor_sunken_bell_02',
        title: '钝锤碎骨胜过利剑',
        speaker: '巡墓守夜牧师',
        text: '“别拿细刺剑去捅沉钟修院爬出来的锈甲死尸，肋骨缝里卡住了拔都拔不出。备一把包铁硬木锤或是涂了圣油的钝器，敲散膝胯骨最省力气。”'
      },
      {
        id: 'rumor_sunken_bell_03',
        title: '受惊拒行的牲口最灵',
        speaker: '贩粮老脚夫',
        text: '“雾天赶路多看牲口耳朵。骏马胆子虚容易惊嘶乱窜，灰耳驮驴要是突然四蹄钉死在路边、耳朵往后贴紧不肯迈步，前头十丈内准埋着刚翻泥的尸群。”'
      }
    ]
  },

  faction_frostbone_troll_clan: {
    factionId: 'faction_frostbone_troll_clan',
    domainId: 'domain_frostbone_troll_clan',
    name: '霜骸巨魔氏族',
    canonicalBiome: 'snow_mountain',
    atmosphereProfileId: 'frostbone_whiteout_gloom',
    strongholdName: '永冻冰斗巨兽骨窟',
    epicChronicle: '极北雪线之上的永冻冰斗中，霜骸巨魔以远古冻毙巨兽的肋骨支起巢窟。其皮色苍灰如风化冰岩，血液腥冷似卤水，借白茫寒潮掩护悄然猎杀翻越雪山口的商旅，唯有烈火与强酸能烙死其断肢再生之血。',
    entryWarnings: [
      {
        id: 'warn_frostbone_troll_01',
        title: '踏入霜骸寒潮绝境',
        speaker: '极寒天象警示',
        text: '凛冽铅铁深蓝的寒潮天幕压过雪脊，冷峻钢蓝侧光将冰渊暗部映得深不见底。风口木架悬挂的冻硬巨兽旧骨互相撞击，发出空洞干涩的脆响。'
      },
      {
        id: 'warn_frostbone_troll_02',
        title: '永冻冰斗骨窟边缘',
        speaker: '行旅感官警示',
        text: '暴风卷起冰粒如细刀刮面，半掩积雪的寒地冰苔与碎岩间，赫然印着深逾半尺的四趾霜爪痕，空气里混着陈年冻血的铁腥味。'
      }
    ],
    borderInscriptions: [
      {
        id: 'insc_frostbone_troll_01',
        title: '矮人巡山铁铆界牌',
        speaker: '嵌在冰岩上的黄铜铆牌',
        text: '铜牌覆着薄霜：“雪线以上属霜骸猎域。火把未备足三捆松脂者、独行无向导者，铁荆关概不收尸。”'
      },
      {
        id: 'insc_frostbone_troll_02',
        title: '冰斗口风化指路石刻',
        speaker: '半埋雪堆的花岗岩矮碑',
        text: '碑文简短冷硬：“暴雪封山时宁掘雪洞露宿，切勿钻入洞口悬有兽肋骨的背风冰窟。”'
      }
    ],
    waystationRumors: [
      {
        id: 'rumor_frostbone_troll_01',
        title: '松脂火把烙伤止血肉',
        speaker: '霜关老猎熊人',
        text: '“砍倒霜骸巨魔千万别急着收刀喘气。只要它伤口还在冒冷白气，不消十息就能自己合拢站起来，非得拿烧旺的松脂火把狠狠烙焦创面才算完。”'
      },
      {
        id: 'rumor_frostbone_troll_02',
        title: '冰岩与巨魔脊背难辨',
        speaker: '铁脉矮人矿道向导',
        text: '“雪雾天看远处山坡，要是哪块灰蓝大石头顶上没积住新雪、边上还冒一丝白哈气，别走过去歇脚——那是蹲在风口打盹的老巨魔脊梁。”'
      },
      {
        id: 'rumor_frostbone_troll_03',
        title: '连狮鹫都绕飞的冰斗',
        speaker: '高山羽讯驿卒',
        text: '“北峰永冻冰斗上空的气流冷得像铁坠子，霜骸猎手还拿牛筋绞盘架着骨投枪，连送信的驯养狮鹫飞过那道雪脊都得拔高百丈绕着走。”'
      }
    ]
  },

  faction_blacksail_pirate_fleet: {
    factionId: 'faction_blacksail_pirate_fleet',
    domainId: 'domain_blacksail_pirate_fleet',
    name: '黑帆海盗团',
    canonicalBiome: 'ocean_coast',
    atmosphereProfileId: 'corsair_abyssal_squall',
    strongholdName: '暗礁黑帆沉船海窟',
    epicChronicle: '旧王国裁撤外洋水师之年，三艘熟谙南部暗礁潮汐的巡海快舰抗命叛逃，以黑松沥青染帆，踞守海蚀巨窟与断崖盲湾。每逢暴风夜，他们便熄灭官设航标、在险礁滩头点燃诱航假灯，坐收触礁商船之利。',
    entryWarnings: [
      {
        id: 'warn_blacksail_pirate_01',
        title: '踏入黑帆暗礁暴风湾',
        speaker: '暴风海雾警示',
        text: '幽暗墨蓝的暴风海雾挟着咸涩水汽扑岸而来，碎贝浅滩上斜插着被剥尽铜皮的商船残断龙骨，海蚀崖暗窟深处隐现两短一长的诡异风灯。'
      },
      {
        id: 'warn_blacksail_pirate_02',
        title: '沉船海窟潮汐盲道',
        speaker: '行旅感官警示',
        text: '黑浪拍击礁石溅起冷白沫子，风里满是熬煮黑沥青与湿火药的刺鼻味，崖顶枯木桩上钉着倒悬的破损海事司旗号。'
      }
    ],
    borderInscriptions: [
      {
        id: 'insc_blacksail_pirate_01',
        title: '海事司断崖礁石警碑',
        speaker: '盐霜斑驳的海岸石碑',
        text: '碑面被海风蚀出蜂窝孔洞：“前湾暗礁犬牙交错，非正午平潮不可行舟。雨雾夜见低滩晃动单盏黄灯，系黑帆诱船鬼火，切勿转舵趋岸。”'
      },
      {
        id: 'insc_blacksail_pirate_02',
        title: '沉船桅杆改立的界牌',
        speaker: '焦油船木警告牌',
        text: '船木上用短剑刻着歪斜俚语：“王室税官的账本管不到涨潮线以外，想保住船板和耳朵，先把三成舱货留在礁滩酒桶旁。”'
      }
    ],
    waystationRumors: [
      {
        id: 'rumor_blacksail_pirate_01',
        title: '跳帮前的硫磺烟幕罐',
        speaker: '港埠老舵工',
        text: '“黑帆快艇靠帮前，头一轮扔过来的不是铁钩，是塞了湿麻絮的硫磺烟罐。甲板上先备好两桶海水，罐子落地趁没炸烟一瓢浇灭，火枪手才不至于成了瞎子。”'
      },
      {
        id: 'rumor_blacksail_pirate_02',
        title: '退潮才露底的海蚀暗门',
        speaker: '赶海拾贝妇人',
        text: '“平时看南边断崖只有白浪撞石壁，等每月朔望大退潮那一个时辰，礁盘底下会露出一条能容双桨小艇进出的黑窟窿，海盗的赃货全囤在里头。”'
      },
      {
        id: 'rumor_blacksail_pirate_03',
        title: '私盐小道上的灰耳驴队',
        speaker: '滨海税卡巡丁',
        text: '“黑帆那帮人不止在海上抢，夜里还买通岸上私贩，用套了麻布裹蹄的灰耳驮驴顺着海蚀崖羊肠小道往内陆偷运免税香料和火药。”'
      }
    ]
  }
});

export const MOUNT_ECOLOGY_FOLKLORE_CATALOG = Object.freeze({
  grey_eared_pack_donkey: {
    mountId: 'grey_eared_pack_donkey',
    name: '灰耳驮驴',
    preferredBiomes: ['alpine_mountain', 'rolling_hills', 'high_plateau', 'country_lane', 'wild_footpath'],
    entries: [
      {
        id: 'mount_donkey_01',
        category: 'mount_ecology',
        speaker: '赶山盐帮老脚夫',
        title: '灰耳驮驴的稳蹄与脾性',
        text: '“论官道跑快信自然得骑高头骏马，可进了乱石山径和雨后泥埂，十匹娇贵战马也不顶一头灰耳驮驴。这牲口蹄壳硬得像青铁，背两袋粗盐踩半尺宽的栈道眼都不眨，一把干蓟草加半瓢冷水就能歇过来。”'
      },
      {
        id: 'mount_donkey_02',
        category: 'mount_ecology',
        speaker: '路畔驿棚钉掌匠',
        title: '驮驴识险不踏虚土',
        text: '“灰耳驮驴看着犟，其实是比人惜命。路边木拴马桩旁它肯低头喝石槽水，说明周遭太平；要是它竖起长灰耳朵死活不肯上某座旧木桥，你最好蹲下来看看桥桩是不是早被白蚁蛀空了。”'
      }
    ]
  },
  courser_warhorse: {
    mountId: 'courser_warhorse',
    name: '官道骏马',
    preferredBiomes: ['alluvial_plain', 'rolling_hills', 'imperial_highway', 'wagon_road'],
    entries: [
      {
        id: 'mount_horse_01',
        category: 'mount_ecology',
        speaker: '皇家急递铺驿丞',
        title: '青石官道与饮马石槽',
        text: '“晨辉平原的河曲骏马最配皇家青石官道，四蹄钉满新铁掌，一日夜换人不换鞍能奔三百里。只是跑热了千万别急着饮冰泉，得牵到路畔原木拴马桩前先遛散汗气，再喂石槽里的温井水与精燕麦。”'
      },
      {
        id: 'mount_horse_02',
        category: 'mount_ecology',
        speaker: '重甲骑兵军马官',
        title: '战马畏沼忌火山碎晶',
        text: '“好马金贵在筋腱。平地冲阵如催墙破竹，可一旦拐进沉钟黑沼或是焦曜火山碎石滩，软泥拔掌、黑曜割蹄，再神骏的坐骑也施展不开，老实牵缰慢行才是正理。”'
      }
    ]
  },
  high_peak_griffon: {
    mountId: 'high_peak_griffon',
    name: '高山狮鹫',
    preferredBiomes: ['high_plateau', 'alpine_mountain', 'snow_mountain', 'ocean_coast'],
    entries: [
      {
        id: 'mount_griffon_01',
        category: 'mount_ecology',
        speaker: '断层高原驯羽师',
        title: '午后热气流与狮鹫巡猎',
        text: '“断层高原日头一毒，崖壁蒸腾起上升暖风，便是高山狮鹫展翼盘旋的时候。它们只在千仞花岗岩孤峰顶上衔干松枝筑巢，俯冲下来连整只岩羊都能抓走，路过崖底瞧见碗口大的白羽落下来，赶紧把灰耳驮驴牵进石檐下。”'
      },
      {
        id: 'mount_griffon_02',
        category: 'mount_ecology',
        speaker: '卫城羽骑斥候队长',
        title: '狮鹫认鞍不认鞭',
        text: '“驯熟的成年狮鹫只认亲手喂过它三年鲜鹿肉的骑士，拿马鞭抽它只会换来一记裂盾铁喙。顺着高海拔澄澈天风滑翔时，半日便可越过地面车马要走七天的曲折山口。”'
      }
    ]
  }
});

export const MACRO_LANDFORM_AND_MOUNT_FOLKLORE = Object.freeze({
  snow_mountain: {
    biome: 'snow_mountain',
    name: '极北终年雪山与冰斗雪线',
    folkloreDialogues: [
      {
        id: 'bio_snow_dlg_01',
        category: 'dialogue',
        speaker: '雪线巡山矮人老兵',
        title: '冰斗回音与雪崩忌讳',
        text: '“过了寒地冰苔线就别大声吆喝牲口了。这几座冰斗积了去岁三场厚雪，一记响鞭震松了顶上的雪檐，整条山沟连人带货都得埋进白冰窖里。”'
      },
      {
        id: 'bio_snow_dlg_02',
        category: 'dialogue',
        speaker: '披羊皮袄的皮毛商',
        title: '雪山口的防滑草绳',
        text: '“翻北岭雪道，骏马铁掌滑得站不住，反倒是给灰耳驮驴蹄子缠上两圈浸油麻草绳，一步一个雪窝走得最稳当。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_snow_insc_01',
        category: 'inscription',
        speaker: '雪山口避风石龛铭牌',
        title: '铁荆雪关救生石龛铭',
        text: '石龛内贮干柴一束、火镰一枚，壁刻：“取柴燃火以救冻毙者，开春返山须补干桦柴两捆；空取不补者，山灵与巡关铁骑共弃之。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_snow_rum_01',
        category: 'rumor',
        speaker: '火酒铺烘靴猎户',
        title: '冰川裂隙下的古旧银矿车',
        text: '“上月南坡冰舌化退了十来丈，露出半截旧朝矮人封弃的窄轨矿车，只可惜那片冰斗夜里常有霜骸巨魔游荡，没人敢单身去撬箱锁。”'
      }
    ]
  },

  active_volcano: {
    biome: 'active_volcano',
    name: '活火山锥与焦曜熔岩荒原',
    folkloreDialogues: [
      {
        id: 'bio_volc_dlg_01',
        category: 'dialogue',
        speaker: '满脸煤灰的拾曜矿工',
        title: '黑曜碎晶与焦靴底',
        text: '“这片玄武岩坡看着黑亮坚硬，实则满地都是锋利如剃刀的黑曜石茬。普通牛皮靴走半日就得割透，非得钉上双层厚木底才能踩进硫磺裂隙旁捡好料。”'
      },
      {
        id: 'bio_volc_dlg_02',
        category: 'dialogue',
        speaker: '押运硝石的武装商头',
        title: '火山灰雨前的闷雷',
        text: '“瞧见山口那团紫红烟柱往平处压下来没有？不出半个时辰就要飘黑灰雨，赶紧拿油布把驮篓和弓弦罩严实，火山细灰一钻进弩机牙子里就卡死。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_volc_insc_01',
        category: 'inscription',
        speaker: '熔岩流绕过的古玄武碑',
        title: '地火改道纪事碑',
        text: '碑身半截没入凝固熔岩：“王历四百一十二年夏，南峰火口夜裂，赤流三日吞没旧驿道七里。新路改循西脊高岩，凡车马切勿贪近下谷。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_volc_rum_01',
        category: 'rumor',
        speaker: '铁匠行会采买管事',
        title: '焦曜深处的天然精金渣',
        text: '“火山喷过一轮灰后，靠近熔岩暗河的喷气孔边偶尔能刨出带暗金丝的火纹矿核，铸剑师出三倍金克朗收，前提是你别撞上烬冠教团的巡山苦修士。”'
      }
    ]
  },

  high_plateau: {
    biome: 'high_plateau',
    name: '高海拔断层高原与针茅台地',
    folkloreDialogues: [
      {
        id: 'bio_plat_dlg_01',
        category: 'dialogue',
        speaker: '高原牧羊老汉',
        title: '金黄针茅草与断崖烈风',
        text: '“上了这道断层石台，天顶蓝得像洗过的青金石，风却硬得能把空篷车掀翻。你看这满原金黄针茅草长得高矮粗细不一，全靠扎进岩缝深处抢那点雪融水。”'
      },
      {
        id: 'bio_plat_dlg_02',
        category: 'dialogue',
        speaker: '高原驿路向导',
        title: '高天孤影下的狮鹫领空',
        text: '“在高原台地上赶灰耳驮驴，每隔半里得抬头扫一眼天顶。若见两头高山狮鹫一高一低贴着断崖边缘盘圈，说明前头岩架上有幼雏，绕开二里走保平安。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_plat_insc_01',
        category: 'inscription',
        speaker: '断层台地风蚀玛尼石柱',
        title: '望风台界石铭',
        text: '石柱迎风面已被沙砾磨平，背风面深凿：“登台三千尺，水沸不熟豆，骤雨顷刻成冰雹。行旅至此宜缓步敛息，忌疾驰耗马力。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_plat_rum_01',
        category: 'rumor',
        speaker: '贩羊毛的远行客商',
        title: '断层崖壁上的古王朝烽台',
        text: '“西边断层绝壁半腰有几座楼梯早塌光了的古石塔，如今成了野生狮鹫的老巢，听说塔顶铜盆里还留着百年前没烧完的龙涎香脂与羽骑兵符。”'
      }
    ]
  },

  alluvial_plain: {
    biome: 'alluvial_plain',
    name: '晨辉冲积大平原与金穗麦野',
    folkloreDialogues: [
      {
        id: 'bio_plain_dlg_01',
        category: 'dialogue',
        speaker: '扶犁歇脚的佃农',
        title: '冲积黑土与王城粮税',
        text: '“大河每年春汛退下去，都在平地上留一层肥得流油的黑淤泥，麦穗长得比人腰还齐。只盼今年南边低洼处的沉钟黑雾别往麦田漫，不然交不上王都的秋粮税。”'
      },
      {
        id: 'bio_plain_dlg_02',
        category: 'dialogue',
        speaker: '官道巡路骑兵',
        title: '一望十里的青石大道',
        text: '“平原上视线敞亮，骑骏马顺着青石官道放开跑，远远就能望见王城层台卫城的白石尖顶。路边每隔五里都有饮马石槽和里程碑，商队夜行也踏实。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_plain_insc_01',
        category: 'inscription',
        speaker: '镌刻王冠纹的官道青石里程碑',
        title: '晨辉王道十里碑',
        text: '碑顶浮雕双穗捧冠纹：“距晨辉王都正南门三十里。官道两侧六尺路肩禁垦禁占，违者罚修石渠三丈。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_plain_rum_01',
        category: 'rumor',
        speaker: '磨坊面粉经纪人',
        title: '秋收前的雇佣护粮队',
        text: '“今年平原东头的几个大庄园正出高价雇剑客看守晒麦场，一怕山上下来的赤牙游骑趁夜抢新粮，二怕南沼飘来的死气坏了井水。”'
      }
    ]
  },

  rolling_hills: {
    biome: 'rolling_hills',
    name: '起伏橡林丘陵与牧场坡地',
    folkloreDialogues: [
      {
        id: 'bio_hill_dlg_01',
        category: 'dialogue',
        speaker: '橡林养蜂人与箍桶匠',
        title: '老橡树根下的背阴草丛',
        text: '“丘陵地不比大平原，路顺着坡脊弯弯绕绕。老橡树根背阴处最爱抱团长浆果灌木和苦艾草，赶着灰耳驮驴拉酒桶走坡路，歇脚就挑那种树荫栓桩。”'
      },
      {
        id: 'bio_hill_dlg_02',
        category: 'dialogue',
        speaker: '牧羊犬相伴的坡地牧人',
        title: '丘陵古冢与夜雾',
        text: '“那些圆顶山包包不全是土丘，好几座底下埋着旧部族的石板古冢。白天放羊没事，太阳落坡后起了白雾，听见坡顶石圈里有铁器碰响就赶紧收群回家。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_hill_insc_01',
        category: 'inscription',
        speaker: '十字坡口多向木指路牌',
        title: '橡林三岔口指路木牌',
        text: '栎木横牌经风雨洗刷仍字迹清楚：“东指晨辉麦野官道；北上花岗矿山车路（陡坡慎刹铁轮）；西南通河谷渡口乡径。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_hill_rum_01',
        category: 'rumor',
        speaker: '酿酒坊试酒师',
        title: '陈年橡木桶与失踪货车',
        text: '“上礼拜有一辆拉满陈年苹果白兰地的重篷车在北丘坡道折了车轴，车夫回镇找铁匠的工夫，整车酒桶连同两头挽马全没了踪影，泥地上只留下野猪骑兵的粗蹄印。”'
      }
    ]
  },

  alpine_mountain: {
    biome: 'alpine_mountain',
    name: '花岗岩矿脉高山与险峻山口',
    folkloreDialogues: [
      {
        id: 'bio_alp_dlg_01',
        category: 'dialogue',
        speaker: '矮人勘矿石匠',
        title: '花岗岩节理与铁脉走向',
        text: '“瞧这灰白花岗岩壁上的赤褐锈线，顺着断层往里凿三十尺准有富铁矿脉。只是西边裂谷叫赤牙兽人占了去，好几座老矿井的绞盘都停了摆。”'
      },
      {
        id: 'bio_alp_dlg_02',
        category: 'dialogue',
        speaker: '山口驮队领班',
        title: '险峻栈道唯有驮驴能通',
        text: '“过了锁钥关城再往上，夯土车路缩成紧贴绝壁的窄栈道。双轮大车全得在关下卸货，分装成八十斤一捆的麻包换灰耳驮驴驮运，多一斤过急弯都容易擦岩坠崖。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_alp_insc_01',
        category: 'inscription',
        speaker: '凿入花岗岩壁的摩崖石刻',
        title: '铁脉开山修路记',
        text: '岩壁方框深刻：“矮人石匠巴林率百工凿此九折栈道，耗时三载。凡上下驮队遇窄弯，空载者须退入避让岩凹，让重载牲口先行。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_alp_rum_01',
        category: 'rumor',
        speaker: '关城军械修补匠',
        title: '绝壁顶上的狮鹫弃羽与稀有矿晶',
        text: '“采药人说东峰鹰嘴崖上有野生狮鹫衔回来的发光紫水晶做窝垫，悬赏榜上有人出八十枚金币求取，可那崖壁滑得连猿猴都攀不上去。”'
      }
    ]
  },

  ocean_coast: {
    biome: 'ocean_coast',
    name: '南部浩瀚远洋、海蚀断崖与金色沙湾',
    folkloreDialogues: [
      {
        id: 'bio_ocean_dlg_01',
        category: 'dialogue',
        speaker: '补网的老渔夫',
        title: '滨麦沙丘草与暴风潮信',
        text: '“海滩沙丘上多亏长着一丛丛硬叶滨麦草死死抓牢黄沙，不然海风早把渔村埋了。看今天天际线清透泛蔚蓝是好晴天，要是南边海面突然压过来墨蓝雾墙，黑帆海盗的快船准藏在雾后头。”'
      },
      {
        id: 'bio_ocean_dlg_02',
        category: 'dialogue',
        speaker: '海盐场煎盐工',
        title: '海蚀断崖上的盐霜路',
        text: '“顺着海蚀崖顶运盐包最费铁器，海风吹上三天，刀鞘和马镫全起一层白盐霜，不天天拿羊油擦拭，拔剑时都能锈死在鞘口里。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_ocean_insc_01',
        category: 'inscription',
        speaker: '望海岬角灯塔基座石铭',
        title: '南洋镇海航标铭',
        text: '青石基座刻有罗盘方位纹：“白昼扬黑球示暗涌，入夜燃双鲸油灯指正港。凡守塔人擅离致灯熄者，以通海盗论罪。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_ocean_rum_01',
        category: 'rumor',
        speaker: '远洋香料商船大副',
        title: '退潮沙洲下的古沉船金箱',
        text: '“前几日大风暴把金沙湾外头那片暗沙冲开了一道沟，渔民捞上来几枚百年前旧王室铸的双鹰银币。如今岸上闲汉和黑帆暗探都在盯着下回大退潮。”'
      }
    ]
  },

  inland_lake: {
    biome: 'inland_lake',
    name: '圣镜内陆大湖与高山冰川湖',
    folkloreDialogues: [
      {
        id: 'bio_lake_dlg_01',
        category: 'dialogue',
        speaker: '白桦湖畔精灵守林人',
        title: '圣镜湖水与无烟木廊',
        text: '“内陆大湖收蓄着北峰融雪，晴日里水面静得能照见百里外的雪尖。湖岸林冠城严禁倾倒锻铁煤渣，连过路商旅在石槽饮马，也得把草料碎屑扫进竹篓带走。”'
      },
      {
        id: 'bio_lake_dlg_02',
        category: 'dialogue',
        speaker: '湖鲜熏鱼铺掌柜',
        title: '晨雾湖面上的银鳟群',
        text: '“破晓湖雾没散那半个时辰下网最好，冷水银鳟全浮在浅水砾石滩觅食。只是近来南汊芦苇湾偶尔飘来沉钟沼泽的腐水味，鱼群都往深水退了。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_lake_insc_01',
        category: 'inscription',
        speaker: '湖畔白石渡口水则碑',
        title: '圣镜湖水位石刻',
        text: '石柱入水处刻有十二道银线：“水没七线则春汛平顺；若冬月水退露底线白石，主地脉燥热，当戒山火与深渊异动。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_lake_rum_01',
        category: 'rumor',
        speaker: '渡船摇橹船娘',
        title: '湖心孤岛的月光石环',
        text: '“大湖正中的白桦小岛上有一圈比精灵王都更古旧的残石柱，每逢满月无风夜，水底下看着像是有整座沉没石殿的倒影，可白日潜下去却只有光洁鹅卵石。”'
      }
    ]
  },

  river_network: {
    biome: 'river_network',
    name: '奔流江河水系、瀑布深涧与河埠渡口',
    folkloreDialogues: [
      {
        id: 'bio_riv_dlg_01',
        category: 'dialogue',
        speaker: '纤夫头领与漕船舵手',
        title: '逆水拉纤与河埠车船换载',
        text: '“顺江放木排一日千里，逆水拉铁货漕船可就是拿命熬了。过了前头瀑布深涧船走不通，全靠河埠码头上成群的灰耳驮驴和四轮马车接力翻山。”'
      },
      {
        id: 'bio_riv_dlg_02',
        category: 'dialogue',
        speaker: '守桥税卒',
        title: '石拱桥墩的分水铁剑',
        text: '“瞧见桥墩迎水面铸的那把生铁分水尖没有？一为劈开春汛撞桥的浮冰圆木，二来老辈石匠讲究铁镇水怪，省得水鬼夜里扒住船底索命。”'
      }
    ],
    waystoneInscriptions: [
      {
        id: 'bio_riv_insc_01',
        category: 'inscription',
        speaker: '古渡口石拱桥头碑',
        title: '双涧合流义渡碑',
        text: '碑文温润清晰：“南北商旅重载过桥，车马须解铃缓行，禁并排争道。遇夏秋山洪漫过第三级石阶，即闭桥锁链改候平水。”'
      }
    ],
    tavernRumors: [
      {
        id: 'bio_riv_rum_01',
        category: 'rumor',
        speaker: '淘金砂的河滩客',
        title: '上游瀑布潭底冲下的矮人符文铁匣',
        text: '“前两日山洪暴涨，有人在下游回水湾的鹅卵石堆里捡到一只密封涂蜡的矮人铁账匣，听说里头记着三处还没开封的秘银支脉坐标。”'
      }
    ]
  }
});

export const FOUR_TIER_ROAD_NETWORK_LORE = Object.freeze({
  imperial_highway: {
    roadTier: 'imperial_highway',
    name: '皇家青石官道',
    waystoneInscriptions: [
      {
        id: 'road_imp_insc_01',
        category: 'inscription',
        speaker: '镌刻王冠纹的官道石砌里程碑',
        title: '王室工部修路考成碑',
        text: '方整花岗石碑镌刻双狮捧冠徽：“皇家一等干道，路幅容双篷车并驰。青石板下铺碎石暗渠三尺，凡私撬路石或毁损饮马石槽者，枷号三月。”'
      },
      {
        id: 'road_imp_insc_02',
        category: 'inscription',
        speaker: '官道十里急递亭石匾',
        title: '羽檄急递换马令',
        text: '石匾刻令：“凡佩火漆铜牌王命信使，入站即换备鞍骏马，饮马石槽昼夜满水、干草满架，驿卒延误一刻杖二十。”'
      }
    ],
    travelerDialogues: [
      {
        id: 'road_imp_dlg_01',
        category: 'dialogue',
        speaker: '牵骏马饮水的王室信使',
        title: '官道铁蹄与路肩野花',
        text: '“到底还是皇家青石官道好跑，石缝严实不积泥，路肩外头一溜车前草和小白雏菊看着也舒心。在这原木拴马桩旁喂马喝两口清水，天黑前准能赶进王都城门。”'
      },
      {
        id: 'road_imp_dlg_02',
        category: 'dialogue',
        speaker: '重车商队账房先生',
        title: '官道过路税虽贵却省车轴',
        text: '“虽说走官道每过一道税卡得交三枚银便士养路钱，可比起走野路折断车轴、被强人截道，这点税钱花得最值当。”'
      }
    ],
    waystationRumors: [
      {
        id: 'road_imp_rum_01',
        category: 'rumor',
        speaker: '官道大驿站马夫头',
        title: '北线急递马匹连夜跑废了三匹',
        text: '“昨夜从铁荆霜关连发了三拨八百里加急羽书，换下来的河曲骏马口吐白沫、铁掌都跑飞了半边，准是北边雪山和裂谷的敌情又紧了。”'
      }
    ]
  },

  wagon_road: {
    roadTier: 'wagon_road',
    name: '行商夯土车路',
    waystoneInscriptions: [
      {
        id: 'road_wag_insc_01',
        category: 'inscription',
        speaker: '十字路口多向木指路牌',
        title: '四商会联立指路木桩',
        text: '橡木桩顶端斜钉三块箭头木牌：“左转通河埠集镇十二里（平坡可通四轮重车）；右转上矿山（窄坡限单车及驮驴）；直行荒原慎防夜盗。”'
      }
    ],
    travelerDialogues: [
      {
        id: 'road_wag_dlg_01',
        category: 'dialogue',
        speaker: '在拴马桩旁喂驴的杂货商',
        title: '双车辙夯土路与路肩草带',
        text: '“这种夯土车路常年被铁箍木轮碾出两道深辙，正中与辙印里寸草不生，路肩外一尺倒是野雏菊和车前草长得密实。让我的灰耳驮驴在石槽边啃捆干草，正好避开后头那队赶路的骏马。”'
      },
      {
        id: 'road_wag_dlg_02',
        category: 'dialogue',
        speaker: '修补辐条的护镖木匠',
        title: '路边弃置的破轮手推车',
        text: '“瞧见路边草丛里那辆断了木轮的弃置手推车和空货篓没有？车轴断口是新劈的，八成是前天遇上劫道游骑，货主丢下笨车骑牲口逃命去了。”'
      }
    ],
    waystationRumors: [
      {
        id: 'road_wag_rum_01',
        category: 'rumor',
        speaker: '路畔骡马客栈掌柜',
        title: '车路夜宿须合围铁链',
        text: '“走夯土车路的商帮到了夜里都讲究把六七辆大篷车首尾锁成圆圈，灰耳驮驴和骏马拴在圈心饮水，外头再架两盏防风油灯，寻常毛贼和野狼根本啃不动。”'
      }
    ]
  },

  country_lane: {
    roadTier: 'country_lane',
    name: '乡野田埂车径',
    waystoneInscriptions: [
      {
        id: 'road_cnt_insc_01',
        category: 'inscription',
        speaker: '村口歪斜榆木界牌',
        title: '乡约护田小牌',
        text: '木牌以桐油墨手书：“乡径窄狭，重轮大车雨后勿入，免碾塌田埂水渠。过路脚夫饮井水自便，切莫惊扰篱内鸡鸭。”'
      }
    ],
    travelerDialogues: [
      {
        id: 'road_cnt_dlg_01',
        category: 'dialogue',
        speaker: '摇拨浪鼓的走村货郎',
        title: '田埂野花与灰耳驮驴铃声',
        text: '“大商队瞧不上这些泥巴乡道，我赶一头灰耳驮驴驮两篓针线粗盐走村串户却正合适。路边全是野菊花和车前草，听见驴脖子上的铜铃响，村里妇人就端着鸡蛋出来换盐了。”'
      },
      {
        id: 'road_cnt_dlg_02',
        category: 'dialogue',
        speaker: '扛锄归家的老农',
        title: '乡道尽头的古磨坊捷径',
        text: '“顺着这条窄车径往溪水下游走，虽说没有官道石碑，却能抄近路绕过前头的收费石桥，只要水不漫过脚背就能趟过去。”'
      }
    ],
    waystationRumors: [
      {
        id: 'road_cnt_rum_01',
        category: 'rumor',
        speaker: '村头草棚茶摊老妇',
        title: '夜半偷借柴火披棚的伤兵',
        text: '“前两晚村尾柴火披棚里有人躲雨，天亮一看干柴少了一抱，木桩上却端端正正留了两枚沾血的银币，瞧靴印像是从荒山退下来的散兵。”'
      }
    ]
  },

  wild_footpath: {
    roadTier: 'wild_footpath',
    name: '荒山猎径与古栈小道',
    waystoneInscriptions: [
      {
        id: 'road_wld_insc_01',
        category: 'inscription',
        speaker: '山径石垒猎人路标与苔龛',
        title: '无字叠石与残烛古龛',
        text: '三块扁平青石叠作指路尖锥，下方石龛刻着模糊小字：“左径绝壁无水，右径下涧通古渡。入夜闻异啸勿恋猎物。”'
      }
    ],
    travelerDialogues: [
      {
        id: 'road_wld_dlg_01',
        category: 'dialogue',
        speaker: '背药篓的山民采药客',
        title: '马匹难行的羊肠野径',
        text: '“这路连车轱辘印都没有，全是猎户和山羊踩出来的草缝小道。高头骏马进来准得崴蹄子，也就空身旅人或是牵一头最灵巧的灰耳驮驴能勉强蹭过去。”'
      },
      {
        id: 'road_wld_dlg_02',
        category: 'dialogue',
        speaker: '披斗篷的独行赏金猎人',
        title: '荒径往往紧贴敌境暗哨',
        text: '“走荒山小道虽能避开官道眼线，可离五大黑恶势力的外围警戒桩也最近。瞧见前头树杈上挂兽骨或是地面草色发黑，手就得先按在剑柄上了。”'
      }
    ],
    waystationRumors: [
      {
        id: 'road_wld_rum_01',
        category: 'rumor',
        speaker: '山脚歇脚棚老猎人',
        title: '古栈道通往旧纪密窖',
        text: '“好多荒废小道其实是百年前修的军用暗栈，顺着被荆棘盖住的石阶往崖肚子里找，十有八九能摸到当年留下的避难石室或封存军械箱。”'
      }
    ]
  }
});

export const URBAN_PLANNING_TIER_DIALOGUES = Object.freeze({
  high_planned: {
    planningTier: 'high_planned',
    name: '高规划度精筑王城与重镇',
    dialogues: [
      {
        id: 'plan_high_dlg_01',
        category: 'dialogue',
        speaker: '王城市政营造司石匠头领',
        title: '切石找平街基与双头铁艺街灯',
        text: '“瞧瞧脚下这切石找平的宽阔街面，哪怕下三天暴雨，雨水也全顺着两侧暗渠排进护城河，靴底不沾半点泥星子。入夜后两排精铸双头铁艺街灯点起澄亮鲸油，连掉枚铜扣都能瞧见——这才是体面大城的气派。”'
      },
      {
        id: 'plan_high_dlg_02',
        category: 'dialogue',
        speaker: '雕石喷泉旁汲水的绸缎铺伙计',
        title: '活水石喷泉与严苛市容税',
        text: '“街心这座八角精雕石喷泉引的是山上泉水，四季清甜不断。就是城里规矩严得很，外地进城的灰耳驮驴和运货马车必须停在城门外车马场，敢把牲口粪便落在内城石板街上，巡街吏当场就罚半枚银币。”'
      }
    ],
    rumors: [
      {
        id: 'plan_high_rum_01',
        category: 'rumor',
        speaker: '内城酒肆掌灯侍者',
        title: '整齐石街底下的旧城暗网',
        text: '“上头把街道修得横平竖直、台基分明，可底下三丈深的排洪石渠四通八达，听说走私客和密探夜里全打暗渠底下穿城，连卫戍骑兵都堵不住。”'
      }
    ]
  },

  semi_organic: {
    planningTier: 'semi_organic',
    name: '半有机生长商埠集镇',
    dialogues: [
      {
        id: 'plan_semi_dlg_01',
        category: 'dialogue',
        speaker: '集镇商会理事',
        title: '顺坡鹅卵石街与行会自修井栏',
        text: '“咱们镇子没有王都那种削山填谷的大手笔，主街顺着缓坡铺了耐磨鹅卵石，三岔口由几家大商号凑钱立了指路牌和饮马石槽，虽说巷子弯绕些，车马卸货却极顺手。”'
      },
      {
        id: 'plan_semi_dlg_02',
        category: 'dialogue',
        speaker: '街角铁铺老板娘',
        title: '前街石楼后巷木棚的烟火气',
        text: '“临街一排是规整砖石铺面，转进后巷就是钉马掌的草棚和堆柴院子。不管是骑高头骏马的骑士老爷，还是赶灰耳驮驴的山里脚夫，在这儿都能寻着落脚处。”'
      }
    ],
    rumors: [
      {
        id: 'plan_semi_rum_01',
        category: 'rumor',
        speaker: '货栈过秤伙计',
        title: '外镇难民涌入挤满西巷',
        text: '“近两个月从敌占荒山和沼泽边逃过来的流民不少，镇外头新搭了一片临时木棚，鱼龙混杂，夜里可得看紧腰间的钱袋。”'
      }
    ]
  },

  underdeveloped: {
    planningTier: 'underdeveloped',
    name: '偏远山野聚落与边村',
    dialogues: [
      {
        id: 'plan_low_dlg_01',
        category: 'dialogue',
        speaker: '扶着歪斜木篱笆歇气的边村老者',
        title: '泥泞土路、木辘轳泥井与柴火披棚',
        text: '“穷乡僻壤哪来的切石平街和铁艺路灯？下一场雨满村车辙都是没脚背的烂泥。吃水靠村口那眼简陋木辘轳泥井摇桶，家家墙根搭个树皮柴火披棚烘点干柴，入夜早早插门吹灯，连收税官一年都懒得骑驴来一趟。”'
      },
      {
        id: 'plan_low_dlg_02',
        category: 'dialogue',
        speaker: '编麻绳补篱笆的农妇',
        title: '歪斜绑绳篱笆挡不住荒山野兽',
        text: '“村外这圈歪七扭八的绑绳木篱笆也就拦拦自家鸡羊，真遇上赤牙游骑或是黑沼爬出来的脏东西，全靠祠堂顶上那口破铁钟敲响了往后山石洞躲。”'
      }
    ],
    rumors: [
      {
        id: 'plan_low_rum_01',
        category: 'rumor',
        speaker: '借宿柴棚的游方郎中',
        title: '边村泥井水味发苦的征兆',
        text: '“越是不修暗渠的泥井边村，地气一变井水最先显相。这两天村口辘轳摇上来的水带着股铁腥苦味，怕是几十里外的邪祟领地又往外扩了。”'
      }
    ]
  }
});

export const URBAN_MORPHOLOGY_DIALOGUES = Object.freeze({
  imperial_terraced_acropolis: {
    morphology: 'imperial_terraced_acropolis',
    name: '皇家层台卫城',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_acropolis_01',
        category: 'dialogue',
        speaker: '中台石阶卫戍戟兵',
        title: '三层白石台基严分贵贱',
        text: '“这座卫城依山削出三层巨石台基：下台通四方车马百工，中台驻各大行会与铁艺灯街，顶上白石圣殿与王庭只准佩印贵族登阶，连煤烟都不许飘过中台钟楼。”'
      }
    ]
  },
  concentric_spiral_citadel: {
    morphology: 'concentric_spiral_citadel',
    name: '同心盘山螺旋军塞',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_spiral_01',
        category: 'dialogue',
        speaker: '军塞筑城弩炮师',
        title: '一条盘山螺旋道熬死攻城军',
        text: '“全城没有一条直通山顶的街，唯有一条同心螺旋石道绕山三匝。外敌就算撞破头道铁门，也得顶着头顶三层环墙的滚石火油往上爬，重车推不到半腰就得力竭崩溃。”'
      }
    ]
  },
  canal_harbor_quayside: {
    morphology: 'canal_harbor_quayside',
    name: '运河港埠水街商城',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_canal_01',
        category: 'dialogue',
        speaker: '水街石驳岸账房掌柜',
        title: '门前系漕船、屋后通车马',
        text: '“咱们港埠城以石砌运河当大街，商铺前门直接下石阶上平底驳船卸香料海盐，后门接青石官道装马车。潮水退下去时，石拱桥洞底下全是白花花的牡蛎壳和拨算盘的脆响。”'
      }
    ]
  },
  organic_y_crossroads_market: {
    morphology: 'organic_y_crossroads_market',
    name: 'Y字岔路自然生长集镇',
    planningTierHint: 'semi_organic',
    entries: [
      {
        id: 'morph_ycross_01',
        category: 'dialogue',
        speaker: '三岔口老榆树茶棚东家',
        title: '饮马槽边长出来的三岔集市',
        text: '“早先这儿只是官道分去矿山和河渡的Y字三岔口，立着根多向木指路牌和一口饮马石槽。后来歇脚的骏马和灰耳驮驴多了，铁匠铺、酒馆顺着三条车辙往外接，不知不觉就长成了热闹集镇。”'
      }
    ]
  },
  sylvan_petal_canopy: {
    morphology: 'sylvan_petal_canopy',
    name: '精灵林冠花瓣环城',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_sylvan_01',
        category: 'dialogue',
        speaker: '白桦弧廊咏星学者',
        title: '不伐母树的花瓣环廊',
        text: '“林冠城从不用墨斗拉僵直方格。街巷像舒展的花瓣绕着七株千年白桦母树盘旋抬升，夜里不烧腥气黑煤，只悬冷光露盏，风吹过木廊时整座城都在轻响。”'
      }
    ]
  },
  dwarven_sunken_foundry_bowl: {
    morphology: 'dwarven_sunken_foundry_bowl',
    name: '矮人沉降熔炉矿碗城',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_dwarven_01',
        category: 'dialogue',
        speaker: '深炉环台矮人铸铁大师',
        title: '沉降矿碗与地火暖管',
        text: '“人类爱往高处垒城，矮人偏顺着露天巨矿坑一层层往下凿出环形石碗。最底下是引地火的中央巨熔炉，热气顺着铜铁暗管通遍上面五圈石屋工坊，外头哪怕飘鹅毛大雪，城碗里照样只穿单衬衣打铁。”'
      }
    ]
  },
  linear_pass_bastion: {
    morphology: 'linear_pass_bastion',
    name: '狭长山口锁钥关城',
    planningTierHint: 'high_planned',
    entries: [
      {
        id: 'morph_bastion_01',
        category: 'dialogue',
        speaker: '锁钥关城守门校尉',
        title: '两山夹一线的铁闸长街',
        text: '“这关城卡在两座峭壁咽喉间，全城就一条两里长的穿关石街，南北两头各悬万斤生铁千斤闸。街两边没有花哨花园，全是屯粮石仓、军马号与藏兵箭洞，北风穿关吹过就像拉大风箱。”'
      }
    ]
  },
  unplanned_organic_hamlet: {
    morphology: 'unplanned_organic_hamlet',
    name: '无规划依坡散落农庄边村',
    planningTierHint: 'underdeveloped',
    entries: [
      {
        id: 'morph_hamlet_01',
        category: 'dialogue',
        speaker: '背柴捆的庄户汉子',
        title: '哪块坡背风就往哪儿垒屋',
        text: '“村里盖房哪请过什么营造官？谁家相中一块背风向阳、离泥井近的缓坡，就搬石头垒墙、搭个柴火披棚再围圈歪木篱笆，路全是牛蹄子和灰耳驮驴年复一年踩出来的弯道。”'
      }
    ]
  }
});

const BIOME_ALIAS_TO_CANONICAL = Object.freeze({
  snow_mountain: 'snow_mountain',
  alpine_snowline_peak: 'snow_mountain',
  frost_peak: 'snow_mountain',
  glacier: 'snow_mountain',
  active_volcano: 'active_volcano',
  caldera_volcanic_basin: 'active_volcano',
  volcano: 'active_volcano',
  abyssal_crag: 'active_volcano',
  high_plateau: 'high_plateau',
  terraced_plateau: 'high_plateau',
  plateau: 'high_plateau',
  highland_meadow: 'high_plateau',
  alluvial_plain: 'alluvial_plain',
  fertile_farmland_plain: 'alluvial_plain',
  walled_town: 'alluvial_plain',
  plain: 'alluvial_plain',
  sunken_marsh_ruins: 'alluvial_plain',
  rolling_hills: 'rolling_hills',
  autumn_oak_wood: 'rolling_hills',
  hills: 'rolling_hills',
  alpine_mountain: 'alpine_mountain',
  alpine_pine_ridge: 'alpine_mountain',
  broken_badlands: 'alpine_mountain',
  silver_citadel: 'alpine_mountain',
  mountain: 'alpine_mountain',
  ocean_coast: 'ocean_coast',
  coastal_bluff_cliff: 'ocean_coast',
  ocean: 'ocean_coast',
  coast: 'ocean_coast',
  beach: 'ocean_coast',
  inland_lake: 'inland_lake',
  lake: 'inland_lake',
  river_network: 'river_network',
  river_gorge: 'river_network',
  river: 'river_network'
});

const HOSTILE_FACTION_ALIAS_TO_CANONICAL = Object.freeze({
  faction_cinder_abyss_cult: 'faction_cinder_abyss_cult',
  domain_cinder_abyss_cult: 'faction_cinder_abyss_cult',
  cinder_abyss_cult: 'faction_cinder_abyss_cult',
  cinder_volcano_cult: 'faction_cinder_abyss_cult',
  cinder_crown_cult: 'faction_cinder_abyss_cult',
  cinder_volcano_gloom: 'faction_cinder_abyss_cult',
  cinder_cult: 'faction_cinder_abyss_cult',

  faction_redfang_orc_legion: 'faction_redfang_orc_legion',
  domain_redfang_orc_legion: 'faction_redfang_orc_legion',
  redfang_orc_legion: 'faction_redfang_orc_legion',
  redfang_orc: 'faction_redfang_orc_legion',
  orc_war_storm: 'faction_redfang_orc_legion',
  orc_legion: 'faction_redfang_orc_legion',
  orc: 'faction_redfang_orc_legion',

  faction_sunken_bell_scourge: 'faction_sunken_bell_scourge',
  domain_sunken_bell_scourge: 'faction_sunken_bell_scourge',
  sunken_bell_scourge: 'faction_sunken_bell_scourge',
  sunken_bell_undead: 'faction_sunken_bell_scourge',
  undead_blight_miasma: 'faction_sunken_bell_scourge',
  undead_scourge: 'faction_sunken_bell_scourge',
  undead: 'faction_sunken_bell_scourge',

  faction_frostbone_troll_clan: 'faction_frostbone_troll_clan',
  domain_frostbone_troll_clan: 'faction_frostbone_troll_clan',
  frostbone_troll_clan: 'faction_frostbone_troll_clan',
  frostbone_troll: 'faction_frostbone_troll_clan',
  frostbone_whiteout_gloom: 'faction_frostbone_troll_clan',
  frost_troll: 'faction_frostbone_troll_clan',
  troll: 'faction_frostbone_troll_clan',

  faction_blacksail_pirate_fleet: 'faction_blacksail_pirate_fleet',
  domain_blacksail_pirate_fleet: 'faction_blacksail_pirate_fleet',
  blacksail_pirate_fleet: 'faction_blacksail_pirate_fleet',
  blacksail_pirates: 'faction_blacksail_pirate_fleet',
  corsair_abyssal_squall: 'faction_blacksail_pirate_fleet',
  blacksail: 'faction_blacksail_pirate_fleet',
  pirate: 'faction_blacksail_pirate_fleet',
  corsair: 'faction_blacksail_pirate_fleet'
});

const PLANNING_TIER_ALIAS_TO_CANONICAL = Object.freeze({
  high_planned: 'high_planned',
  planned: 'high_planned',
  imperial: 'high_planned',
  developed: 'high_planned',
  high: 'high_planned',
  semi_organic: 'semi_organic',
  semi_planned: 'semi_organic',
  medium: 'semi_organic',
  town: 'semi_organic',
  underdeveloped: 'underdeveloped',
  unplanned: 'underdeveloped',
  rustic: 'underdeveloped',
  rural: 'underdeveloped',
  low: 'underdeveloped',
  village: 'underdeveloped'
});

const ROAD_TIER_ALIAS_TO_CANONICAL = Object.freeze({
  imperial_highway: 'imperial_highway',
  highway: 'imperial_highway',
  royal_road: 'imperial_highway',
  tier_1: 'imperial_highway',
  wagon_road: 'wagon_road',
  caravan_road: 'wagon_road',
  trade_road: 'wagon_road',
  tier_2: 'wagon_road',
  country_lane: 'country_lane',
  rural_track: 'country_lane',
  village_lane: 'country_lane',
  tier_3: 'country_lane',
  wild_footpath: 'wild_footpath',
  footpath: 'wild_footpath',
  mountain_trail: 'wild_footpath',
  trail: 'wild_footpath',
  tier_4: 'wild_footpath'
});

const MOUNT_ALIAS_TO_CANONICAL = Object.freeze({
  grey_eared_pack_donkey: 'grey_eared_pack_donkey',
  pack_donkey: 'grey_eared_pack_donkey',
  donkey: 'grey_eared_pack_donkey',
  mule: 'grey_eared_pack_donkey',
  courser_warhorse: 'courser_warhorse',
  warhorse: 'courser_warhorse',
  horse: 'courser_warhorse',
  steed: 'courser_warhorse',
  high_peak_griffon: 'high_peak_griffon',
  griffon: 'high_peak_griffon',
  gryphon: 'high_peak_griffon'
});

function _hashContextString(str = '') {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function _inferMountForContext(canonBiome, canonRoadTier) {
  if (canonBiome === 'high_plateau' || canonBiome === 'snow_mountain') {
    if (canonRoadTier === 'wild_footpath' || !canonRoadTier) return 'high_peak_griffon';
  }
  if (canonRoadTier === 'imperial_highway' || canonBiome === 'alluvial_plain') {
    return 'courser_warhorse';
  }
  if (
    canonRoadTier === 'country_lane'
    || canonRoadTier === 'wild_footpath'
    || canonRoadTier === 'wagon_road'
    || canonBiome === 'alpine_mountain'
    || canonBiome === 'rolling_hills'
  ) {
    return 'grey_eared_pack_donkey';
  }
  return 'grey_eared_pack_donkey';
}

/**
 * 按当前地形、城镇规划发达度、城建形态、四级路网、坐骑生态与最近敌对黑暗势力
 * 动态检索考究、克制的暗黑古典奇幻风土对白、路碑铭文、驿站传闻与敌境踏入警示。
 */
export function getContextualWorldLoreOrRumor({
  biome = null,
  planningTier = null,
  morphology = null,
  hostileFactionId = null,
  roadTier = null,
  mountType = null,
  preferCategory = null,
  hostileWeight = null,
  seed = 0,
  stepIndex = 0,
  worldFlags = null
} = {}) {
  const rawBiome = biome ? String(biome).trim().toLowerCase() : '';
  const rawFaction = hostileFactionId ? String(hostileFactionId).trim().toLowerCase() : '';
  const rawPlanning = planningTier ? String(planningTier).trim().toLowerCase() : '';
  const rawMorph = morphology ? String(morphology).trim().toLowerCase() : '';
  const rawRoad = roadTier ? String(roadTier).trim().toLowerCase() : '';
  const rawMount = mountType ? String(mountType).trim().toLowerCase() : '';

  const canonFaction = HOSTILE_FACTION_ALIAS_TO_CANONICAL[rawFaction] || null;
  const factionBlock = canonFaction ? HOSTILE_FACTION_EPIC_LORE[canonFaction] : null;

  const canonMorph = URBAN_MORPHOLOGY_DIALOGUES[rawMorph] ? rawMorph : null;
  const morphBlock = canonMorph ? URBAN_MORPHOLOGY_DIALOGUES[canonMorph] : null;

  const canonPlanning = PLANNING_TIER_ALIAS_TO_CANONICAL[rawPlanning]
    || (morphBlock ? morphBlock.planningTierHint : null)
    || null;
  const planningBlock = canonPlanning ? URBAN_PLANNING_TIER_DIALOGUES[canonPlanning] : null;

  const canonRoad = ROAD_TIER_ALIAS_TO_CANONICAL[rawRoad] || null;
  const roadBlock = canonRoad ? FOUR_TIER_ROAD_NETWORK_LORE[canonRoad] : null;

  const canonBiome = BIOME_ALIAS_TO_CANONICAL[rawBiome]
    || (factionBlock ? factionBlock.canonicalBiome : null)
    || 'alluvial_plain';
  const biomeBlock = MACRO_LANDFORM_AND_MOUNT_FOLKLORE[canonBiome]
    || MACRO_LANDFORM_AND_MOUNT_FOLKLORE.alluvial_plain;

  const canonMount = MOUNT_ALIAS_TO_CANONICAL[rawMount]
    || _inferMountForContext(canonBiome, canonRoad);
  const mountBlock = MOUNT_ECOLOGY_FOLKLORE_CATALOG[canonMount]
    || MOUNT_ECOLOGY_FOLKLORE_CATALOG.grey_eared_pack_donkey;

  const effectiveHostileWeight = hostileWeight !== null && hostileWeight !== undefined
    ? Number(hostileWeight)
    : (factionBlock ? 0.85 : 0);

  const candidates = [];
  const pushCandidate = (entry, extraMeta, baseScore) => {
    if (!entry || !entry.text) return;
    if (worldFlags && typeof worldFlags === 'object') {
      for (const req of entry.requiredWorldFlags || []) {
        if (!worldFlags[req]) return;
      }
      for (const forb of entry.forbiddenWorldFlags || []) {
        if (worldFlags[forb]) return;
      }
    }
    let score = baseScore;
    if (preferCategory && entry.category === preferCategory) {
      score += 45;
    }
    candidates.push({
      id: entry.id,
      category: entry.category,
      speaker: entry.speaker,
      title: entry.title,
      text: entry.text,
      relevanceScore: score,
      ...extraMeta
    });
  };

  // 1. 敌对黑暗势力踏入警示、界碑残铭与临近驿站生存传闻
  if (factionBlock) {
    const insideDomainBoost = effectiveHostileWeight >= 0.45 ? 32 : 12;
    for (const w of factionBlock.entryWarnings) {
      pushCandidate(
        { ...w, category: 'hostile_warning' },
        {
          hostileFactionId: canonFaction,
          factionName: factionBlock.name,
          atmosphereProfileId: factionBlock.atmosphereProfileId,
          biome: canonBiome
        },
        88 + insideDomainBoost
      );
    }
    for (const insc of factionBlock.borderInscriptions) {
      pushCandidate(
        { ...insc, category: 'inscription' },
        {
          hostileFactionId: canonFaction,
          factionName: factionBlock.name,
          atmosphereProfileId: factionBlock.atmosphereProfileId,
          biome: canonBiome
        },
        82 + (effectiveHostileWeight >= 0.35 ? 18 : 8)
      );
    }
    for (const rum of factionBlock.waystationRumors) {
      pushCandidate(
        { ...rum, category: 'rumor' },
        {
          hostileFactionId: canonFaction,
          factionName: factionBlock.name,
          atmosphereProfileId: factionBlock.atmosphereProfileId,
          biome: canonBiome
        },
        84 + (canonPlanning || canonRoad ? 14 : 6)
      );
    }
  }

  // 2. 八类差异化城镇规划形态与三档发达度人文对话
  if (morphBlock) {
    for (const mEntry of morphBlock.entries) {
      pushCandidate(
        mEntry,
        { morphology: canonMorph, planningTier: canonPlanning, biome: canonBiome },
        96
      );
    }
  }
  if (planningBlock) {
    const explicitPlanningBoost = rawPlanning ? 22 : 6;
    for (const d of planningBlock.dialogues) {
      pushCandidate(
        d,
        { planningTier: canonPlanning, morphology: canonMorph, biome: canonBiome },
        76 + explicitPlanningBoost
      );
    }
    for (const r of planningBlock.rumors) {
      pushCandidate(
        r,
        { planningTier: canonPlanning, morphology: canonMorph, biome: canonBiome },
        70 + explicitPlanningBoost
      );
    }
  }

  // 3. 四级官道与野路行旅铭文、路畔拴马槽对白与客栈风闻
  if (roadBlock) {
    for (const d of roadBlock.travelerDialogues) {
      pushCandidate(
        d,
        { roadTier: canonRoad, biome: canonBiome, mountType: canonMount },
        90
      );
    }
    for (const insc of roadBlock.waystoneInscriptions) {
      pushCandidate(
        insc,
        { roadTier: canonRoad, biome: canonBiome },
        87
      );
    }
    for (const r of roadBlock.waystationRumors) {
      pushCandidate(
        r,
        { roadTier: canonRoad, biome: canonBiome },
        81
      );
    }
  }

  // 4. 九大山海地形风土人文、古碑铭文与传闻
  if (biomeBlock) {
    const explicitBiomeBoost = rawBiome ? 16 : 0;
    for (const d of biomeBlock.folkloreDialogues) {
      pushCandidate(
        d,
        { biome: canonBiome, roadTier: canonRoad },
        74 + explicitBiomeBoost
      );
    }
    for (const insc of biomeBlock.waystoneInscriptions) {
      pushCandidate(
        insc,
        { biome: canonBiome, roadTier: canonRoad },
        71 + explicitBiomeBoost
      );
    }
    for (const r of biomeBlock.tavernRumors) {
      pushCandidate(
        r,
        { biome: canonBiome, roadTier: canonRoad },
        69 + explicitBiomeBoost
      );
    }
  }

  // 5. 灰耳驮驴 / 官道骏马 / 高山狮鹫行旅生态对白
  if (mountBlock) {
    const explicitMountBoost = rawMount ? 30 : 0;
    for (const m of mountBlock.entries) {
      pushCandidate(
        m,
        { mountType: canonMount, biome: canonBiome, roadTier: canonRoad },
        68 + explicitMountBoost
      );
    }
  }

  candidates.sort((a, b) => b.relevanceScore - a.relevanceScore);

  const hashSeed = _hashContextString(
    `${canonBiome}|${canonPlanning || ''}|${canonMorph || ''}|${canonFaction || ''}|${canonRoad || ''}|${Number(seed) || 0}`
  );
  const offset = Math.abs((Number(stepIndex) || 0) + (hashSeed % 17));

  const pickFromBand = (list) => {
    if (!list.length) return null;
    const topScore = list[0].relevanceScore;
    const topBand = list.filter((item) => topScore - item.relevanceScore <= 12);
    return topBand[offset % topBand.length];
  };

  const primary = pickFromBand(candidates) || candidates[0] || null;
  const byCategory = (cat) => pickFromBand(candidates.filter((c) => c.category === cat));

  return {
    ok: Boolean(primary),
    context: {
      biome: canonBiome,
      biomeName: biomeBlock ? biomeBlock.name : canonBiome,
      planningTier: canonPlanning,
      morphology: canonMorph,
      hostileFactionId: canonFaction,
      hostileFactionName: factionBlock ? factionBlock.name : null,
      roadTier: canonRoad,
      mountType: canonMount
    },
    id: primary ? primary.id : null,
    category: primary ? primary.category : null,
    speaker: primary ? primary.speaker : null,
    title: primary ? primary.title : null,
    text: primary ? primary.text : '',
    primary,
    dialogue: byCategory('dialogue'),
    waystoneInscription: byCategory('inscription'),
    tavernRumor: byCategory('rumor'),
    hostileEntryWarning: byCategory('hostile_warning'),
    mountEcology: byCategory('mount_ecology'),
    epicChronicle: factionBlock ? factionBlock.epicChronicle : null,
    entries: candidates
  };
}


if (GLOBAL_CONTENT_REGISTRY && typeof GLOBAL_CONTENT_REGISTRY.registerSetPiece === 'function') {
  GLOBAL_CONTENT_REGISTRY.registerSetPiece({
    id: 'lore_books_and_bounty_boards_catalog',
    bookCount: LORE_BOOKS_AND_LETTERS.length,
    bountyCount: BOUNTY_CONTRACTS.length,
    rumorRegionCount: Object.keys(TAVERN_RUMORS_BY_REGION).length,
    hostileFactionLoreCount: Object.keys(HOSTILE_FACTION_EPIC_LORE).length,
    landformFolkloreCount: Object.keys(MACRO_LANDFORM_AND_MOUNT_FOLKLORE).length,
    roadTierLoreCount: Object.keys(FOUR_TIER_ROAD_NETWORK_LORE).length,
    urbanMorphologyDialogueCount: Object.keys(URBAN_MORPHOLOGY_DIALOGUES).length
  });
}

export default {
  BOOK_CATEGORIES,
  LORE_BOOKS_AND_LETTERS,
  V19_ARTISAN_CRAFT_MANUALS_12,
  BOUNTY_TROPHY_ITEMS,
  BOUNTY_CONTRACTS,
  PRISON_WANTED_BOUNTIES_12,
  TAVERN_RUMORS_BY_REGION,
  V19_FIELD_SOURCING_TAVERN_RUMORS_12,
  HOSTILE_FACTION_EPIC_LORE,
  MOUNT_ECOLOGY_FOLKLORE_CATALOG,
  MACRO_LANDFORM_AND_MOUNT_FOLKLORE,
  FOUR_TIER_ROAD_NETWORK_LORE,
  URBAN_PLANNING_TIER_DIALOGUES,
  URBAN_MORPHOLOGY_DIALOGUES,
  SUBTERRANEAN_RESIDENT_JOURNAL_IDS,
  SUBTERRANEAN_JOURNAL_BY_HOUSE_TYPE,
  unlockBookEcologyAndSagaInsight,
  getContextualWorldLoreOrRumor,
  LoreAndBountyManager
};
