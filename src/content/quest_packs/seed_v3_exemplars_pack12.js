import { actor,beat,combatBeat,ending,ledger,port,scene,story } from '../../domain/quests/seed/StoryBuilder.js';

const harbor='kingdom_greyharbor_south',crown='kingdom_morningstar',forest='concord_emerald_bough';
const boots='rew_rel_t1_ferryman_oilskin_boots',ration='rew_lif_t0_stone_hearth_sourdough';
const seal='rew_rel_t3_ember_surface_signet',cloak='rew_app_t4_double_lined_travel_cloak';
const pouch='c2_relic_e_wayfarer_canvas_fold_pouch';
const skill=(key,value=3)=>({type:'skill',key,value});
const item=key=>({type:'item',key,value:1});

const hunt=story({
  voiceVersion:3,id:'splitjaw_contract',title:'猎杀裂颚狼',tier:'rare_chain',
  trigger:{regions:['wilderness'],timeOfDay:['dusk','night'],worldStatePredicates:[{key:'monsterPopulation',op:'gte',value:2}]},
  cast:[actor('bren','布伦','牧场管事','谈到赔偿才肯把人名说全。','roadside','terms')],
  scenes:[scene('fold','roadside',pouch),
    scene('gully','roadside','c6_mnt_northland_frost_wolf','slope','pack_c6_wow_mounts_caravans_companions','encounter')],
  beats:[
    beat('terms','investigation','fold','bren','查验裂颚狼的悬赏',
      '牧场悬赏一头吃人的裂颚狼。布伦拿出了死者的靴子，鞋底还沾着湿泥。',
      '靴筒里塞着半张纸。墨迹没干。',
      '赏金凭狼皮领。那双靴子放下，家属还没来认。',[
        ['read','死者还给你写了封信？','witness'],
        ['name','报个名字。否则我请巡林队来问。','witness',skill('intimidation',2),'ravine'],
        ['hunt','带路。别让它闻见咱们。','ravine']]),
    beat('witness','dialogue','fold','bren','问清牧人的下落',
      '牧人还活着。布伦把求救信压在靴底，催我先去猎狼。',null,
      '信是我弟弟写的。我已经派了两个人下去。他们也没回来。',[
        ['cover','我引开狼。你把人拖上来。','ravine'],
        ['bluff','巡林队在坡上。你的人最好比他们先到。','rescue',skill('deception'),'ravine'],
        ['leave','我从背坡下去，不走兽径。','rescue',skill('stealth',4),'ravine']]),
    combatBeat('ravine','gully','在沟底迎战裂颚狼',
      '狼还守在沟口。断腿的牧人趴在一辆翻倒的货车下。',
      {archetype:'dire_wolf',nameZh:'裂颚狼',victoryTo:'kill',defeatTo:'rout'}),
  ],
  endings:[
    ending('kill','少一张皮也照付。把它盖在他身上吧。',
      '狼死了。我们抬回了牧人，另两个人只找到了一个。布伦付了三份赔偿。','rew_ttl_t1_gorge_hunter',forest,4,-.03),
    ending('rescue','我替弟弟谢你。赏金……你签的是猎狼的契约。',
      '牧人被救了上来。布伦承认他谎报了死讯，好让公会提高悬赏。南沟依然封着。',boots,forest,2,.04),
    ending('rout','你能走就先走。那副担架已经有人用了。',
      '我没能守住沟口。牧场撤到石墙以内，悬赏翻了一倍。',ration,forest,-4,.09),
  ],
});

const hearing=story({
  voiceVersion:3,id:'royal_witness',title:'王后的证人',tier:'rare_chain',
  trigger:{regions:['capital_morningstar_dawncrest'],timeOfDay:['day']},
  cast:[actor('ise','伊瑟','王庭书记官','照例请证人核对自己的死期。','nearby','oath')],
  scenes:[scene('court','nearby',ledger)],
  beats:[
    beat('oath','dialogue','court','ise','向伊瑟索取庭审记录',
      '禁卫队长被控在王后酒里下毒。唯一的证人死在开庭前，卷宗里却有今天的口供。',
      '两张纸钉在一起。昨天的死亡证明，今天的宣誓书。',
      '我替死者录口供。偶尔也替活人录。后者改得多些。',[
        ['law','王庭准许召回亡者？','wax'],
        ['test','我想看看你用的招魂蜡。','wax',skill('arcana',2),'recuse']]),
    beat('wax','investigation','court','ise','核对死者的原话',
      '招魂蜡要含在舌下，只能复述死者听见的最后一句话。有人趁蜡还软，咬过第二次。',
      '两排齿印一深一浅。浅的那排，左门牙缺了一角。',
      '“是队长下的毒。”你听清了？好。现在想想，这话是谁说给他听的。',[
        ['teeth','让递酒的侍从张嘴。','seal',skill('insight',2),'recuse'],
        ['record','把蜡和原话都呈上去。','open']]),
    beat('seal','choice','court','ise','决定是否传唤侍从',
      '第二道齿印与侍从的缺牙吻合。伊瑟承认，那孩子是王后的私生子。未成年证人须由生父具名。',null,
      '传票上得写父名。这一栏，我已经空了十七年。',[
        ['sign','我签传唤令。父名这一栏，你填。','trial'],
        ['close','只交蜡。让法官自己问。','open'],
        ['burn','替我向王后讨个人情。','silence']]),
  ],
  endings:[
    ending('trial','笔还给我。做父亲的总得签一次。',
      '伊瑟在父名栏签了字。队长获释，侍从与书记官一同被带走。','rew_ttl_t1_court_witness',crown,-5),
    ending('open','法官会听出疑点。他的耳朵一向看座次办事。',
      '我呈交了原蜡。王庭延期审理，队长仍被关押，侍从调往边境。',seal,crown,1),
    ending('silence','王后说你会开这个价。收好，她只认一次。',
      '蜡在壁炉里熔尽。队长被判流放，我得到一次不必通报的觐见。',cloak,crown,5,.03),
    ending('recuse','你连蜡的正反都认错了。下一位。',
      '书记官撤掉了我的旁听席。庭审照旧，那份口供再也没人质疑。',ration,crown,-2),
  ],
});

const series={seriesId:'grey_reef',seriesTitleZh:'灰礁走私线',totalChapters:2};
const chart=story({
  voiceVersion:3,id:'grey_reef_manifest',title:'查扣白隼号',tier:'unique_scenario',probability:.22,
  seriesSpec:{...series,chapterIndex:1},
  trigger:{regions:[port],weather:['fog','rain','storm'],minHiddenLuck:.58,luckWeightCurve:{base:.15,gain:.7,exponent:2}},
  cast:[actor('vera','维拉','缉私官','把每一件查扣品放回原位，等失主自己来找。','breakwater','hold')],
  scenes:[scene('customs','breakwater',ledger,'quay')],
  beats:[
    beat('hold','investigation','customs','vera','搜查白隼号的货舱',
      '白隼号申报空舱，吃水却深了四尺。船底铺着新割的麦秆。',
      '秆间有黑土和一截生根的麦穗。海水没浸过这里。',
      '船长说他从内陆来的。我查了地图。最近的河离那片麦田有九十里。',[
        ['open','把底板撬开。','port'],
        ['key','我来开船长的图匣。','port',item('lockpick'),'raid']]),
    beat('port','discovery','customs','vera','辨认舱底的第二座码头',
      '掀起舱板，底下竟是晴天。麦田间竖着系船柱，有人正在解缆。',null,
      '把手伸回来。你看那块日历，撕到明天了。',[
        ['how','你来过这里。谁没回来？','terms'],
        ['raid','扣船。我替你守住舱口。','raid']]),
    beat('terms','choice','customs','vera','决定白隼号的去向',
      '维拉的搭档昨天过了舱口。一天后，内陆那座码头才会与我们处在同一刻。',null,
      '明天这个时候，到荒野的麦田找我。带上拘票，或者一身便衣。',[
        ['badge','我带拘票。连你一起查。','raid'],
        ['free','放船。我想知道他们运的是什么。','tail']]),
  ],
  endings:[
    ending('raid','我把名字也填上了。明天，去荒野的麦田见。',
      '白隼号遭到扣押。一天后，我得去荒野的麦田执行第二张拘票。',seal,harbor,3,0,'reef_warrant'),
    ending('tail','那就换双靴子。缉私队的鞋跟上全钉着黄铜。',
      '我放走白隼号，在龙骨上刷了白灰。一天后去荒野追它留下的痕迹。',boots,harbor,-4,0,'reef_tail'),
  ],
});
const nextChapter=(endingId,afterHook)=>({...series,chapterIndex:2,minDelayHours:24,
  prereqQuestIds:[chart.id],prereqEndings:[{questId:chart.id,endingId}],afterHook});
const field=scene('field','private_trail','c2_relic_c_greyharbor_black_pearl_astrolabe','slope');

const warrant=story({
  voiceVersion:3,id:'reef_warrant',title:'第二张拘票',tier:'rare_chain',
  seriesSpec:nextChapter('raid','reef_warrant'),trigger:{regions:['wilderness']},
  cast:[actor('vera','维拉','停职缉私官','拘票对折过，自己的名字朝外。','private_trail','arrest')],
  scenes:[field],
  beats:[
    beat('arrest','escort','field','vera','到荒野麦田与维拉会合',
      '拘票上的两个名字都到了。维拉站在田埂上。界碑下面是她搭档的坟。',null,
      '昨晚我睡在这里。他的墓是今早才有的。',[
        ['grave','把碑上的泥擦掉。','stone'],['charge','我得先收走你的徽章。','hearing']]),
    beat('stone','investigation','field','vera','核实墓碑上的日期',
      '墓碑写着明天的日期。碑文说，缉私队押解证人时遇上海难。',
      '石屑沾在维拉袖口，与碑上的刻痕一样白。',
      '字是我刻的。舱口那边的我。她还不知道你扣了船。',[
        ['stop','让押船改道。','hearing'],['wait','错开押期。守在碑旁等他。','hide']]),
    beat('hearing','choice','field','vera','决定如何执行拘票',
      '押船按令会在明天出海。撤回拘票能保住证人，也足够让船主脱罪。',null,
      '这回轮到你签字。想清楚，伪造日期算重罪。',[
        ['date','改成昨天。我们守着墓碑等他。','hide'],['order','照令押解。我也上船。','obey']]),
  ],
  endings:[
    ending('hide','看麦子。有人正往这边走。',
      '我错开押期，接到了活着的证人。墓碑还在，刻着我的名字。','rew_rel_t4_deepwell_lantern_compass',harbor,-6),
    ending('obey','上船吧。我的救生衣借你。',
      '海难如期发生。我交回了证词，维拉留在海上找她的搭档。',cloak,harbor,3),
  ],
});

const wake=story({
  voiceVersion:3,id:'reef_white_wake',title:'麦田里的沉船',tier:'rare_chain',
  seriesSpec:nextChapter('tail','reef_tail'),trigger:{regions:['wilderness']},
  cast:[actor('olin','奥林','白隼号船医','认得每个乘客的脸，却从不问姓名。','private_trail','wreck')],
  scenes:[field],
  beats:[
    beat('wreck','discovery','field','olin','循白灰寻找白隼号',
      '白灰一直延伸到麦田尽头。白隼号搁浅在土里，船医正背着人往外走。',
      '泥里的舷窗透出日光，有人在另一边敲玻璃。',
      '维拉说你肯帮忙。过来搭把手，这人明天才会落水。',[
        ['aid','把人给我。下面还有几个？','list'],['spy','我奉命清点走私品。','list',skill('deception'),'seal']]),
    beat('list','investigation','field','olin','核对遇难者名册',
      '船医从明天的海难中往回偷运活人。名册最后一人正是下令让难船出港的船东。',null,
      '船东也在底下。他出的钱，条件是头一个救他。你猜我排他第几？',[
        ['last','最后一个。轮到他了？','hold'],['all','我有绳索。一起拉上来。','save',item('rope'),'hold']]),
    beat('hold','choice','field','olin','决定是否救出船东',
      '船东被困在海水漫入的底舱里。只要救他上岸，他愿意撤销明天的航令。',null,
      '船一旦不出港，这些人还会记得我们替谁卖过命吗？',[
        ['save','我宁可他们不记得。','save'],['stop','关舱。让他的航令算数。','seal']]),
  ],
  endings:[
    ending('save','他问我诊费多少。看来是真忘了。',
      '次日船队留港。麦田里只剩两道白灰，和一张从未有人签过字的病历。','rew_afx_t4_saltwind_surface_shift',harbor,4,-.05),
    ending('seal','那你去告诉他女儿。她就在外头。',
      '我们封住了底舱。船东失踪后，再没人有权撤回航令。',boots,harbor,-6,.08),
  ],
});

const evacuation=story({
  voiceVersion:3,id:'north_cut',title:'撤离北隘口',tier:'emergent_local',
  trigger:{regions:['capital_ironthorn_frostgate'],timeOfDay:['dusk','night'],weather:['snow']},
  timeLimitSpec:{durationHours:12,deadlineWindow:'dawn',urgencyLabelZh:'限期：天亮前，至多十二小时',
    expiredAftermath:{journalZh:'天亮后，北隘口按军令封死。换岗时，守军把留在山外的六个人从点名册上划掉了。',
      reactionZh:'别敲了。门轴已经浇上了铁。',factionId:'marches_ironthorn',factionRepDelta:-4,priceDelta:.12,unlockFlag:'north_cut_sealed'}},
  cast:[actor('ruth','露丝','北隘守军下士','每说一个名字便折下一根手指。','nearby','count')],
  scenes:[scene('post','nearby','c9_exh_party_recruit_board','dry','pack_c9_hub_social_exhibits_and_life','prop')],
  beats:[
    beat('count','escort','post','ruth','天亮前接回六名矿工',
      '天亮封关。六名矿工还在关外，最后一班雪橇原定运回哨所的御寒物资。',null,
      '六个人，四个座位。车夫肯让出自己的。还差一个。',[
        ['back','算我一个。我背伤员。','carry',skill('might',2),'shelter'],
        ['goods','把炉炭卸了，车上还能坐两人。','cold'],
        ['pass','看印章。征用军官的雪橇。','carry',item('guild_seal'),'shelter']]),
    beat('shelter','choice','post','ruth','安排留在隘口的人过夜',
      '雪橇上挤不下最后一人。旧哨楼能避风，里面没有粮食。',null,
      '我留下。跟我妹妹说一声，明早不用给我留门。',[
        ['stay','分我半条毯子。我带了干粮。','camp',item('rations'),'cold'],
        ['return','你也上车。炉炭留给哨楼。','cold']]),
  ],
  endings:[
    ending('carry','一，二，三……六。好，关门。',
      '六名矿工赶在封关前进了城。露丝在火炉边数到第七遍才肯坐下。','rew_ttl_t1_north_pass','marches_ironthorn',4,-.03),
    ending('cold','明晚轮你值夜。记得多穿一件。',
      '人全回来了。哨所断炭，值夜的守军拆了两座岗亭取暖。',cloak,'marches_ironthorn',-2,.05),
    ending('camp','毯子给你。我得站着，不然就睡着了。',
      '我和露丝守着伤员熬过长夜。封关后，我们又走了三天山路才回到城里。',boots,'marches_ironthorn',1,.03),
  ],
});

export default {id:'grey_reef_pack12',version:1,voiceVersion:3,quests:[hunt,hearing,chart,warrant,wake,evacuation]};
