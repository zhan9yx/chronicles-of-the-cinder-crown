import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const crown = 'kingdom_morningstar';

const pendulumBite = story({
  id: 'dc_missing_pendulum_bite',
  title: '谁把钟摆啃了',
  tier: 'rare_chain',
  probability: 0.78,
  trigger: {
    regions: ['capital_morningstar_dawncrest'],
    timeOfDay: ['day', 'dusk'],
  },
  cast: [
    actor(
      'oliver',
      '奥利弗',
      '双塔钟楼校准匠',
      '耳朵比音叉还灵，一听见半拍误差就会拿小扳手敲自己的铜护目镜。',
      'nearby',
      'panic',
      'c2_rc_race_clockwork_rock_gnome'
    ),
  ],
  scenes: [
    scene(
      'belfry',
      'nearby',
      'c11_mch_clockwork_chime_calibrator',
      'dry',
      'pack_c11_artisan_workshops_and_machines',
      'prop'
    ),
    scene(
      'casebox',
      'roadside',
      'c2_relic_c_living_armor_colony_amber_core',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'panic',
      'investigation',
      'belfry',
      'oliver',
      '查看双塔钟楼受损的报时铜摆',
      '双塔钟楼今日报时快了三秒。校准匠奥利弗指着铜摆边缘一排整齐的半月牙印直抓头发，怀疑夜里进了怪贼。',
      '黄铜摆缘缺了一溜半月形小口，切面亮得发青，还沾着一丝微甜的琥珀树脂味。',
      '快捂耳朵——不对，已经敲完了！早了整整三秒！嘿，冒险者，过来搭把手，瞧瞧这根报时铜摆。昨晚还好好的，今早边上居然多出一排牙印！王都里哪个疯子会半夜爬上钟楼，专门啃一口含锡黄铜当宵夜？',
      [
        [
          'sniff',
          '切口沾着琥珀甜香，我顺着齿轮架找找溜进来的食客。',
          'culprit',
          { type: 'skill', key: 'perception', value: 2 },
          'goggle',
        ],
        ['crate', '塔下路边翻着一只贵族博物木匣，我陪你下去核对。', 'culprit'],
        ['fork', '先敲一下校准音叉，我倒觉得刚才的余音比平时干净。', 'goggle'],
      ]
    ),
    beat(
      'culprit',
      'discovery',
      'casebox',
      'oliver',
      '检查路边摔开的博物琥珀匣',
      '顺着树脂味在钟楼外路边找到一只摔开的贵族博物匣，一只专啃含锡黄铜的幼甲虫正缩在里面，头顶钟声却意外没了往常的杂音。',
      '匣底垫着温软琥珀，小甲虫嘴边挂着金亮铜屑，肚皮鼓得像颗小铃铛。',
      '抓着现行了！这是西区伯爵博物柜里养的噬锡幼甲，准是昨夜运货马车颠开了锁扣。看我怎么找他算账……慢着，你听头顶刚滑过去那一拍！平时大齿轮咬合总有股闷雷似的回音杂振，今天怎么清亮得像银匙碰杯？',
      [
        ['rebalance_go', '莫非这排锯齿刚好切散了杂音？带它回机房配平试试。', 'rebalance'],
        ['settle_early', '先把这位小食客装好，我们上楼商量怎么向伯爵交涉。', 'decide'],
      ]
    ),
    beat(
      'goggle',
      'investigation',
      'casebox',
      'oliver',
      '帮奥利弗摘下护目镜上的甲虫',
      '音叉一响，困扰钟楼多年的回音杂振竟然消失了，震声还从路边翻倒的贵族琥珀匣旁惊出一只跳上奥利弗鼻梁的噬锡幼甲。',
      '铜壳小甲虫抱住镜框咔咔磨牙，每啃下一粒铜屑，背甲就发出一声脆响。',
      '哎哟，别啃我镜框！快帮我捏住它后背……等等，这是西区伯爵重金买来的噬锡幼甲，难怪专挑高锡黄铜下嘴！咦，你听刚才音叉那一响——平时吵得人脑仁疼的回音杂振怎么全没了？走，回校准台再试一锤！',
      [
        ['test_bench', '误打误撞除掉了杂振！回机房量量齿距怎么配平。', 'rebalance'],
        ['talk_terms', '先把虫子塞回琥珀匣，上楼谈谈这笔账怎么跟伯爵算。', 'decide'],
      ]
    ),
    beat(
      'rebalance',
      'craft',
      'belfry',
      'oliver',
      '协助奥利弗配平铜摆消音齿',
      '噬锡幼甲啃出的半月锯齿意外消除了齿轮回音杂振，只要在铜摆右侧对称开槽配平重量，就能把快出的三秒调准。',
      '校准仪指针稳稳停在清音区，铜摆划破空气的嘶嘶声轻快又匀称。',
      '神了！我算了三年阻尼都没除掉的杂振，让一只虫子一宿啃服帖了！现在摆身轻了半两才快出三秒。只要在右边对称开一排半月槽再补块配重铅，正午钟声保准清亮半座王都！你包里有细铁凿吗？',
      [
        [
          'carve_slot',
          '细铁凿正好带着。你画好刻度，我照着齿距对称开槽！',
          'chime_patent',
          { type: 'item', key: 'chisel', value: 1 },
          'decide',
        ],
        ['honey_trick', '不动刀凿了，抹点蜂蜜松脂让小甲虫亲自把右边啃齐。', 'beetle_tuner'],
        ['hold_tool', '先别急着动摆身，我们商量好怎么安置虫子再动手。', 'decide'],
      ]
    ),
    beat(
      'decide',
      'choice',
      'belfry',
      'oliver',
      '决定消音铜摆与噬锡幼甲的去向',
      '噬锡幼甲闻着铜摆气味从琥珀匣里探出脑袋。奥利弗看着消除杂振的半月齿纹，必须在申报新工艺、借虫留用和向伯爵索赔之间拿个主意。',
      '小甲虫扒着匣沿晃动触须，一听见音叉轻响就乖乖张开小颚。',
      '你看它，一听音叉就流口水，比我带过的三个学徒都懂行！要是去工匠行会登记锯齿消音摆，这小家伙得送还伯爵；要不跟伯爵谈谈租它留在钟楼当助教？当然，直接拿铜屑找伯爵报销修钟费也成！',
      [
        ['file_guild', '把锯齿消音图送去行会登记，甲虫配只绒匣体面还给伯爵。', 'chime_patent'],
        ['hire_bug', '写信向伯爵借它驻塔当校准助教，拿废黄铜边角料管饱。', 'beetle_tuner'],
        ['bill_count', '拎着牙印拓片去找伯爵管事，让他出钱换批上好锡铜锭。', 'noble_stipend'],
      ]
    ),
  ],
  endings: [
    ending(
      'chime_patent',
      '听听这声正午钟——连广场白鸽都没被惊飞！走，去行会挂牌，头一个署名写你！',
      '锯齿消音铜摆成了王都钟楼新范式。伯爵收回甲虫后大为得意，逢人便吹嘘自家藏品立了功。',
      'rew_wpn_t4_cinder_bell_halberd',
      crown,
      4,
      -0.02
    ),
    ending(
      'beetle_tuner',
      '慢点啃，右边还差半毫……停！分毫不差！去给我打枚最小号的工匠铜徽来！',
      '噬锡幼甲正式留在双塔机房领废铜口粮。每逢换季校钟，奥利弗只需在摆缘点一滴松脂蜂蜜。',
      'rew_afx_t3_companion_ward_echo',
      crown,
      3,
      0
    ),
    ending(
      'noble_stipend',
      '整整两箱精炼锡铜锭？伯爵管事签字时手都在抖吧！来，挑块最亮的归你打印戒！',
      '伯爵府爽快赔付了修钟经费换回爱虫。奥利弗暗地照着牙印留了拓片，钟声依旧清亮准点。',
      'rew_rel_t3_ember_surface_signet',
      crown,
      -2,
      0.02
    ),
  ],
});

const statueBoots = story({
  id: 'dc_scrub_statue_boots',
  title: '替石像擦靴子',
  tier: 'emergent_local',
  trigger: {
    regions: ['capital_morningstar_dawncrest'],
    repeatable: true,
    cooldownHours: 60,
    timeOfDay: ['dawn', 'day'],
  },
  cast: [
    actor(
      'hubert',
      '休伯特',
      '骑士广场夜巡卫兵',
      '胸甲擦得能照见胡茬，唯独对着石像脚背上的点心酥渣毫无脾气。',
      'nearby',
      'scrub',
      'c2_rc_class_bastion_paladin'
    ),
    actor(
      'fiona',
      '菲奥娜',
      '伯爵府年轻侍从',
      '靴跟常沾着暖房花泥，一紧张说话就像热锅蹦豆子。',
      'roadside',
      'caught',
      'c2_rc_race_morningstar_human'
    ),
  ],
  scenes: [
    scene(
      'plinth',
      'nearby',
      'c10_urb_bootblack_footrest',
      'dry',
      'pack_c10_urban_streets_lanterns_and_clutter',
      'clue'
    ),
    scene(
      'bench',
      'roadside',
      'c5_cul_two_tier_porcelain_berry_scone_stand',
      'dry',
      'pack_c2_culinary_tableware_feasts',
      'prop'
    ),
  ],
  beats: [
    beat(
      'scrub',
      'investigation',
      'plinth',
      'hubert',
      '帮休伯特查验骑士石像的左靴',
      '夜巡卫兵休伯特连着五天被队长罚擦开国骑士雕像——偏偏只有左脚石靴每天清早沾满新鲜花泥和黄油酥渣。',
      '花岗岩石靴背上印着半只小巧靴底，缝隙里还卡着两粒烤焦的莓果干。',
      '第五天了！队长非说我夜巡打瞌睡，罚我天不亮就来给开国骑士擦靴子！冒险者，你评评理，哪有醉汉恶作剧专踩左脚、右脚连粒灰都不沾的？这黄油酥渣还热乎着呢，帮我揪出那个踩石靴的家伙，今晚麦酒我请！',
      [
        [
          'stalk',
          '花泥还没干透，人准在附近，我摸去街角树影里盯梢。',
          'caught',
          { type: 'skill', key: 'stealth', value: 2 },
          'crevice',
        ],
        ['probe', '专踩左靴多半是为了垫脚够高处，我摸摸膝甲后的石缝。', 'crevice'],
      ]
    ),
    beat(
      'crevice',
      'investigation',
      'plinth',
      'hubert',
      '查看雕像底座松动的暗格石砖',
      '查验雕像底座时，护膝后果然有块松动浮雕，里面塞着温热的莓果烤饼和约会字条，路边长椅旁有个年轻侍从正探头张望。',
      '油纸包上画着一朵歪歪扭扭的小蔷薇，热气把石缝烘得满是黄油香。',
      '好家伙，护膝底下真藏着块活砖！油纸包着两块刚出炉的黄油烤饼，底下还压着今晚去歌剧院后门的字条！瞧见路边长椅旁那个拎空篮子发抖的小侍从没？靴跟上的暖房红泥跟石像上一模一样！',
      [
        ['chat_soft', '别穿重甲过去吓着人家，我去路边跟她悄悄聊两句。', 'caught'],
        ['bring_brush', '拎上你的擦靴刷一块过去，听听她打算怎么善后。', 'deal'],
      ]
    ),
    beat(
      'caught',
      'dialogue',
      'bench',
      'fiona',
      '去路边长椅询问侍从菲奥娜',
      '侍从菲奥娜起初把我当成对头府上派来抓把柄的眼线，说破后才承认两家贵族天天斗气，她和对门马夫只能借石像暗格传点心。',
      '空点心架底层沾着同款莓果糖霜，她攥着围裙角连耳尖都红透了。',
      '别告诉我家爵士！我跟对门府上的马夫只是换两块早点，真没刺探马厩账目……咦，你不是管家派来的？吓死我了！两家大人为道篱笆吵了半年，谁敢当街说话就扣月钱。可那暗格太高，我不踩左靴实在够不着嘛！',
      [
        ['go_settle', '原来是拿开国骑士当信箱。走，跟夜巡卫兵商量个章程。', 'deal'],
        [
          'sweet_talk',
          '每天多备一块热烤饼慰劳夜巡卫兵，我去劝休伯特替你们遮掩。',
          'pastry_tax',
          { type: 'skill', key: 'persuasion', value: 2 },
          'deal',
        ],
      ]
    ),
    beat(
      'deal',
      'choice',
      'bench',
      'fiona',
      '帮休伯特与菲奥娜定下擦靴规矩',
      '休伯特提着刷子站到石凳旁，表示懒得管下人借暗格传点心的私事，只要每天交班前别再让他为脏石靴挨训就行。',
      '铜毛刷搁在石凳边，和点心篮里的黄油香气混在一起，场面滑稽又平和。',
      '休伯特大哥，真对不住！我明早一定带干抹布来……不过我家厨娘天亮才开炉，擦太早赶不上当班。冒险者，你见多识广，快帮我们出个两头不挨骂的主意，下回出炉头一盘莓果饼先留给你！',
      [
        ['use_stool', '把擦靴踏脚凳搁在底座背面，垫脚够暗格，石靴自然干干净净。', 'footrest_fix'],
        ['pay_scone', '借信箱得交早班费，每天多塞一块热烤饼给休伯特当夜宵。', 'pastry_tax'],
        ['groom_scrub', '让对门那位高个子马夫取信时顺手把石靴擦亮，谁也不吃亏。', 'groom_shift'],
      ]
    ),
  ],
  endings: [
    ending(
      'footrest_fix',
      '踏脚凳藏在披风石褶后面刚刚好！休伯特大哥，明早你的刷子尽管歇着吧！',
      '雕像背面多了只不起眼的木踏凳。石靴从此一尘不染，队长还夸休伯特夜巡威慑有方。',
      'rew_ttl_t2_mill_accord_mediator',
      crown,
      3,
      0
    ),
    ending(
      'pastry_tax',
      '咳，既然是为了维护广场秩序……莓果馅那块归我，刷两下靴子也就顺手的事！',
      '休伯特每到拂晓都能领到热乎烤饼，顺手一刷了事。两家贵族至今纳闷下人为何干活格外精神。',
      'rew_ttl_t3_hundred_feast_chef',
      crown,
      2,
      -0.01
    ),
    ending(
      'groom_shift',
      '他个子高，不踩靴子都够得着，擦两把石靴算什么！我这就写字条叫他明早带鹿皮布来！',
      '对门马夫接过了拂晓擦靴的活计，把整双石靴打磨得油亮，休伯特终于睡上了安稳早觉。',
      'rew_lif_t0_stone_hearth_sourdough',
      crown,
      1,
      0
    ),
  ],
});

const gargoyleIn = story({
  id: 'dc_gargoyle_faces_in',
  title: '滴水兽朝里看',
  tier: 'mythic_omen',
  probability: 0.42,
  trigger: {
    regions: ['capital_morningstar_dawncrest'],
    timeOfDay: ['night'],
    weather: ['clear', 'fog'],
  },
  cast: [
    actor(
      'clara',
      '克拉拉',
      '王都夜巡织锦师',
      '爱在夜雾里仰头数钟楼砖缝找配色灵感，说话轻得像怕惊飞檐下夜鸟。',
      'nearby',
      'gaze',
      'c2_rc_class_luthier_bard'
    ),
  ],
  scenes: [
    scene(
      'eaves',
      'nearby',
      'c2_mon_golden_belfry_gargoyle_sentry',
      'dry',
      'pack_c2_monsters_isekai_ecology',
      'encounter'
    ),
    scene(
      'lamppost',
      'roadside',
      'c10_urb_twinarm_iron_lamppost',
      'dry',
      'pack_c10_urban_streets_lanterns_and_clutter',
      'prop'
    ),
    scene(
      'sundial',
      'nearby',
      'c2_relic_d_golden_belfry_sundial_compass',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'gaze',
      'discovery',
      'eaves',
      'clara',
      '仰头观察钟楼檐角转头的滴水兽',
      '夜巡织锦师克拉拉发现钟楼檐角那尊常年朝城外警戒排水的石翼哨兵，今晚竟把脑袋拧了半圈朝向广场内侧，一动不动。',
      '高处石翼边缘凝着一层细白寒霜，两片极轻的金绒细羽顺着夜风飘落脚边。',
      '嘘，脚步放轻些……冒险者，你抬头看钟楼西南角那尊石翼滴水兽。我画了它七年，它永远朝城墙外头张嘴排水，今晚怎么把脖子拧了半圈，低头盯着广场里头？没起警钟，也没魔物攻城，它到底在看什么？',
      [
        [
          'check_feather',
          '刚飘下来的绒羽泛着金边，我辨认一下檐角藏了什么生灵。',
          'nest',
          { type: 'skill', key: 'nature', value: 2 },
          'draft',
        ],
        ['check_wind', '石翼外侧结了霜，我们去路边铁灯柱下看看今夜的高空风向。', 'draft'],
      ]
    ),
    beat(
      'draft',
      'investigation',
      'lamppost',
      'clara',
      '在双臂铁灯柱下观测高空寒流',
      '铁灯柱火苗被一股突如其来的高空寒流压得直晃，顺着钟楼暖风道方向仰望，能看见一窝罕见的金羽雨燕正缩在石翼背面避风。',
      '灯罩玻璃上粘着几丝淡金色雏绒，摸上去还带着钟楼排风道烘出的微温。',
      '好冷的北风！地面还没起风，高空寒流已经压过塔尖了。你看灯罩上粘的金色雏绒——那是迁徙迷路的高山金羽雨燕！顺着那个角度看，石像刚好用左翅堵住了暖风道外口，它拧过头，是怕石嘴灌风冻着里面那窝雏鸟！',
      [
        ['look_closer', '回钟楼日晷台借窥管看清风道口，确认雏鸟有没有受冻。', 'nest'],
        ['plan_cover', '别惊动檐角那尊老哨兵，我们赶紧想办法帮它们熬过寒夜。', 'shelter'],
      ]
    ),
    beat(
      'nest',
      'discovery',
      'sundial',
      'clara',
      '借钟楼日晷窥管查看暖风道鸟巢',
      '透过日晷仰角窥管看去，高空寒流正猛烈拍打塔檐，一窝金羽雨燕雏鸟挤在暖风道口，石翼哨兵正用宽大石翅替它们死死挡住侧风。',
      '石翼背风处聚着一团暖白水汽，几只金绒小脑袋贴着粗糙石羽安稳打盹。',
      '看清了，真是高山金羽雨燕！这种鸟十年难得在王都落一回脚，准是被寒流截断了南迁路，才钻进钟楼暖风道筑巢。那尊老石像守了百年城防，今晚倒学会拿翅膀当屏风了……可半夜守塔工巡检，见它歪头准会硬扳回去！',
      [
        ['discuss_guard', '赶在守塔工上楼前，我们定个既护鸟又不耽误城防的法子。', 'shelter'],
        ['hang_cloth', '底层进风栅还在漏冷风，先拿厚绒斗篷把侧风口挡上一半。', 'belfry_nest'],
      ]
    ),
    beat(
      'shelter',
      'choice',
      'eaves',
      'clara',
      '与克拉拉商定守护檐角雨燕的办法',
      '午夜巡检将至，一旦守塔工把转头的石翼哨兵当成机关卡死强行复位，高空侧风就会直灌进金羽雨燕躲藏的暖风道。',
      '檐角传来几声细碎轻啾，石翼哨兵的石耳微微偏了半寸，依旧稳如磐石。',
      '提灯已经晃到钟楼底下了！要是守塔工拿铁绞盘硬把石像扳回城外，这窝刚出壳的金羽雏鸟根本撑不过下半夜。我去拦住钟工，还是先给风道加道挡风帘？冒险者，今晚听你的！',
      [
        ['baffle_vent', '在风道口挂上双层厚绒挡帘，让雨燕安稳住到开春寒流退尽。', 'belfry_nest'],
        ['warn_watch', '留信提醒守塔工别扳绞盘，等寒流过境石像自会转回原位。', 'stone_vigil'],
        ['weave_record', '连夜把石翼护雏织进晨冠挂毯，送去市政厅换一道护巢令。', 'tapestry_edict'],
      ]
    ),
  ],
  endings: [
    ending(
      'belfry_nest',
      '风声小下来了！你看石像肩膀是不是松了一寸？等开春雏鸟试飞，记得回来仰头看一眼。',
      '厚绒挡帘护住了暖风道。开春第一场晴日，金羽雨燕绕着双塔盘旋三圈，石像已悄然转回城外。',
      'rew_app_t4_double_lined_travel_cloak',
      crown,
      5,
      0,
      'belfry_swifts_nested'
    ),
    ending(
      'stone_vigil',
      '守塔老工匠看完信直笑，还把半夜敲钟的木槌裹了一层软羊皮，生怕震着小家伙！',
      '那晚王都午夜钟声格外轻柔。天亮寒流散去，滴水兽朝外抖落霜花，檐下只留几根金绒。',
      'rew_afx_t3_companion_ward_echo',
      crown,
      3,
      0
    ),
    ending(
      'tapestry_edict',
      '金线刚好够绣完那双石翅膀！市政官要是见了这幅图还忍心赶鸟，我就把挂毯挂他大门上！',
      '《石翼护雏图》挂进了王都织锦行会大厅，市政厅特批双塔暖风道每年寒冬为候鸟留半扇窗。',
      'rew_skl_t4_layered_cloak_tailoring',
      crown,
      4,
      -0.01
    ),
  ],
});

const doubleCrest = story({
  id: 'dc_carriage_double_crest',
  title: '两枚家徽一辆车',
  tier: 'rare_chain',
  probability: 0.68,
  trigger: {
    regions: ['capital_morningstar_dawncrest'],
    worldStatePredicates: [{ key: 'factionTension', op: 'gte', value: 2 }],
  },
  cast: [
    actor(
      'sebastian',
      '塞巴斯蒂安',
      '皇家驿马行老车夫',
      '赶了三十年礼车，兜里永远揣着温热的碎肉派，看老猎犬比看贵族顺眼。',
      'roadside',
      'standoff',
      'c2_rc_race_morningstar_human'
    ),
    actor(
      'matilda',
      '玛蒂尔达',
      '宫廷遗产书记官',
      '夹着厚羊皮卷穿梭各府，最擅长用冷冰冰的条款浇灭贵族子弟的火气。',
      'nearby',
      'deed',
      'c2_rc_race_diplomat_half_elf'
    ),
  ],
  scenes: [
    scene(
      'coach',
      'roadside',
      'c11_veh_gilded_noble_carriage',
      'dry',
      'pack_c11_carriages_ships_and_airships',
      'prop'
    ),
    scene(
      'cushion',
      'roadside',
      'c6_mnt_short_leg_hound',
      'dry',
      'pack_c6_wow_mounts_caravans_companions',
      'encounter'
    ),
    scene(
      'scroll',
      'nearby',
      'c5_rel_royal_wax_cipher_scroll_case',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
  ],
  beats: [
    beat(
      'standoff',
      'investigation',
      'coach',
      'sebastian',
      '向老车夫塞巴斯蒂安了解争车原委',
      '皇家驿马行门前停着一辆怪礼车：左门挂银鸢徽，右门被人连夜钉上橡叶徽，车厢里老伯爵留下的短腿猎犬正朝吵架的两家管事呲牙。',
      '右门橡叶铜徽的钉眼还泛着新木茬，车窗里飘出一股胡椒羊肉派的焦香。',
      '左看是银鸢家，右看是橡叶家，不知道的还以为我赶着两半拼起来的马车呢！冒险者，别大声说话，车里那条短腿老猎犬最烦人吵架，方才把两边管事都吼退了三步。老伯爵一走，姐弟俩分家争这辆旧礼车，我可犯了难。',
      [
        ['calm_hound', '我放轻声音凑近车窗，看看老猎犬护着的绒垫下有什么。', 'hound'],
        ['find_clerk', '两家分家总有宫廷卷宗，我去附近找遗产书记官问问底细。', 'deed'],
      ]
    ),
    beat(
      'hound',
      'discovery',
      'cushion',
      'sebastian',
      '借热肉派安抚车厢里的短腿猎犬',
      '短腿猎犬闻见塞巴斯蒂安掰开的羊肉派立刻摇起尾巴，绒垫底下露出两枚磨得发亮的旧铜牌，分别刻着姐弟俩儿时学骑马的年份。',
      '老猎犬下巴搁在旧绒垫上哼哼，两枚铜挂牌被狗毛蹭得温热光滑。',
      '来，吃口热肉派，这位是懂礼貌的客人！你看它爪子底下压的两枚小铜牌——大姐儿八岁头一回坐车去圣堂、小少爷十岁秋猎摔断靴跟，老伯爵全记在车厢暗扣上呢。嘴上吵得凶，谁真舍得拆了这辆老车？',
      [
        ['show_tags', '拿着铜牌去找附近的遗产书记官，瞧瞧遗嘱上到底怎么写的。', 'deed'],
        ['trot_round', '老狗闷在车里够久了，我陪你赶车绕街慢走半圈散散心。', 'ride'],
      ]
    ),
    beat(
      'deed',
      'dialogue',
      'scroll',
      'matilda',
      '向宫廷遗产书记官玛蒂尔达核对车契',
      '书记官玛蒂尔达翻出封蜡车契：姐姐争礼车是为了今秋坐父亲的旧车去圣堂完婚，弟弟连夜钉家徽则是怕姐姐家管家辞退老车夫和老猎犬。',
      '羊皮卷末尾盖着老伯爵的火漆印，附页单独列了一笔每月的肉派与马草津贴。',
      '那对姐弟又在驿马行门口僵上了？其实车契写得明明白白，养车银币早拨给了驿马行。姐姐只求今秋婚礼坐一回父亲生前的礼车；弟弟听说姐夫想卖旧车换新式轻篷车，才半夜偷钉家徽保塞巴斯蒂安和那条老狗。',
      [
        ['go_walk', '原来两边都在护旧情。回去陪老车夫溜半圈车，顺道把话挑明。', 'ride'],
        [
          'draft_accord',
          '趁两边管事都在气头上，你拟份双徽共管附约，我去劝他们签字。',
          'split',
          { type: 'skill', key: 'persuasion', value: 2 },
          'ride',
        ],
      ]
    ),
    beat(
      'ride',
      'escort',
      'coach',
      'sebastian',
      '陪塞巴斯蒂安赶双徽礼车绕街慢行',
      '老礼车晃悠悠驶过晨冠长街，短腿猎犬趴在窗边晒太阳，两边跟来的家族管事谁也不敢高声叫停，一路安安静静走回书记官桌前。',
      '车轴虽然有些旧响，铜簧却保养得极软，连车窗边那块肉派渣都没颠掉。',
      '听见没，右后轮这声轻响还是小少爷十二岁偷爬车顶踩出来的，大姐儿当时还拿丝带替他瞒着老伯爵呢。如今倒好，为了争谁更孝顺反倒不肯坐一张桌子喝麦酒！走吧，停回玛蒂尔达大人桌前，替这老家伙讨个准话。',
      [
        ['to_clerk_table', '两边其实都不想散伙，我们请书记官把折中章程写进契书。', 'split'],
        ['posthouse_keep', '干脆把礼车留在皇家驿马行托管，哪家不吵架才准哪家借用。', 'posthouse_lease'],
      ]
    ),
    beat(
      'split',
      'choice',
      'scroll',
      'matilda',
      '与玛蒂尔达敲定双徽礼车的调解契约',
      '车厢外两家管事都不再高声争吵，书记官玛蒂尔达蘸好墨水摊开遗产调解册，等我替这辆挂着两枚家徽的老礼车挑定最终方案。',
      '鹅毛笔尖悬在羊皮纸上方，火漆炉里融化的红蜡散发出淡淡松香。',
      '两边管事都站在廊下竖着耳朵听呢，谁也不好意思先软下嘴皮子。按宫廷调解惯例，只要见证人定下公平章程，他们顺着台阶也就签了。这辆挂着两枚家徽的老马车，你打算怎么判？',
      [
        ['keep_twin', '左右两枚家徽都留着，礼车归驿马行托管，姐弟按季轮流借用。', 'posthouse_lease'],
        ['dog_pension', '立一份养老附约，哪家按月送热肉派养车夫和老狗，车就停哪家。', 'pie_endowment'],
        ['bride_first', '先留银鸢徽送姐姐今秋出嫁，礼成后车与老狗一并交弟弟奉养。', 'autumn_cortege'],
      ]
    ),
  ],
  endings: [
    ending(
      'posthouse_lease',
      '双徽礼车，听着倒威风！往后谁敢在车厢里扯嗓门，我就让老狗请他下车走路！',
      '双徽礼车成了皇家驿马行的活招牌，两家握手言和，王都礼车租赁行价也随之平抑。',
      'rew_ttl_t2_mill_accord_mediator',
      crown,
      4,
      -0.03
    ),
    ending(
      'pie_endowment',
      '哈哈，拿羊肉派当车契？你看那小家伙耳朵都竖起来了，往后可有吃不完的酥皮咯！',
      '姐弟俩争相往驿马行送热肉派和养老金，短腿猎犬胖了一圈，老车夫每天笑呵呵轮流停靠两府。',
      'rew_lif_t0_stone_hearth_sourdough',
      crown,
      5,
      -0.02
    ),
    ending(
      'autumn_cortege',
      '这判词写得有人情味。我去盖宫廷骑缝章——塞巴斯蒂安，记得给秋天的婚车换套新绒垫！',
      '弟弟主动掏钱翻新了车轮铜簧，秋日婚礼当天亲自骑马护送姐姐的银鸢礼车穿过骑士广场。',
      'rew_rel_t3_ember_surface_signet',
      crown,
      3,
      0.03
    ),
  ],
});

export default {
  id: 'dawncrest_court_pack03',
  version: 1,
  quests: [pendulumBite, statueBoots, gargoyleIn, doubleCrest],
};
