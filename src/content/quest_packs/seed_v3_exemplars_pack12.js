import { actor,beat,combatBeat,ending,ledger,port,requestedProp,scene,story } from '../../domain/quests/seed/StoryBuilder.js';

const harbor='kingdom_greyharbor_south',crown='kingdom_morningstar',forest='concord_emerald_bough';
const boots='rew_rel_t1_ferryman_oilskin_boots',ration='rew_lif_t0_stone_hearth_sourdough';
const seal='rew_rel_t3_ember_surface_signet',cloak='rew_app_t4_double_lined_travel_cloak';
const pouch='c2_relic_e_wayfarer_canvas_fold_pouch';
const skill=(key,value=3)=>({type:'skill',key,value});
const item=key=>({type:'item',key,value:1});

const cart={
  assetId:'qst_splitjaw_overturned_cart',targetPackId:'pack_c12_quest_bespoke_props',
  category:'vehicles_ships_and_mechanisms',nameZh:'南沟翻倒的牧车',dimensionsMeters:[2.6,1.9,4],placement:'slope',
  styleBriefZh:'按 00、07、09 制作，灰橡木车厢向左侧翻，断辐陷在湿泥里，车板下留出能藏下一个人的空隙。',
  dynamicHints:{clothParts:'后栏钉住半幅旧毡布，只有撕开的下摆随风动。'},
  fallbackAssetId:'c6_mnt_merchant_four_wheel_wagon',fallbackPackId:'pack_c6_wow_mounts_caravans_companions',
};
const hatch={
  assetId:'qst_white_falcon_dry_hold',targetPackId:'pack_c12_quest_bespoke_props',
  category:'furnishings_and_interiors',nameZh:'白隼号底舱盖',dimensionsMeters:[2.2,1.2,2.4],placement:'quay',
  styleBriefZh:'按 00、03、10 制作，盐蚀的铁箍嵌进湿木，舱缝里夹着干麦秆，盖下的泥土仍带着新根。',
  dynamicHints:{articulations:'铜环与木盖一同绕远端横轴翻起，留出近侧落脚处。'},
  fallbackAssetId:'c8_str_sloped_cellar_hatch',fallbackPackId:'pack_c8_living_town_streets_and_squares',
};
const gully=scene('gully','roadside','c6_mnt_northland_frost_wolf','slope','pack_c6_wow_mounts_caravans_companions','encounter');
gully.props.push(requestedProp(cart,3.4,-1.5));
const customs=scene('customs','breakwater',ledger,'quay');
customs.props.push(requestedProp(hatch,-2.4,1.6,'clue'));

const hunt=story({
  worldRefs:['splitjaw','shepherd_cart','wolf_hide','ranger','commission','stone_loaf'],
  voiceVersion:3,id:'splitjaw_contract',title:'猎杀裂颚狼',tier:'rare_chain',
  discoverySpec:{mode:'object_inspect',onInspect:'active',previewMode:'board_notice',guidanceMode:'exact_anchor',
    sourceSummaryZh:'牧场贴了猎狼的悬赏，管事布伦让接活的人先去认一双靴子。'},
  trigger:{regions:['wilderness'],timeOfDay:['dusk','night'],worldStatePredicates:[{key:'monsterPopulation',op:'gte',value:2}]},
  cast:[actor('bren','布伦','牧场管事','不到谈赔偿那一刻，绝不肯把死伤者的姓名说全。','roadside','terms')],
  scenes:[scene('fold','roadside',pouch),gully],customAssetRequests:[cart],
  beats:[
    beat('terms','investigation','fold','bren','查验裂颚狼的悬赏',
      '牧场挂出悬赏要猎杀一头吃人的裂颚狼，管事布伦递来死者的旧靴当凭证，可鞋底还沾着湿泥。',
      '靴筒里塞着半张折起来的纸条，上面的墨迹都还没干透。',
      '赏金按规矩凭狼皮现结，至于那双靴子你放回桌上吧，家属还没过来认呢。',[
        ['read','死人还能顺手给你写封墨迹未干的信？','witness'],
        ['name','把遇害者的名字报出来，不然我这就请巡林队过来问。','witness',skill('intimidation',2),'ravine'],
        ['hunt','前头带路，顺风走别让那畜生闻见血味。','ravine']]),
    beat('witness','dialogue','fold','bren','问清牧人的下落',
      '牧人其实还活着，布伦把求救信压在靴底，急着催我先去把裂颚狼干掉。',null,
      '信是我弟弟写的，可我已经先后打发了两个伙计下沟，到现在也没见人回来。',[
        ['cover','我去沟口把狼引开，你趁空带人把伤员拖上来。','ravine'],
        ['bluff','巡林队就在西坡巡逻，你的人最好赶在他们之前把沟清干净。','rescue',skill('deception'),'ravine'],
        ['leave','我不走兽径，直接从背坡绕下去接人。','rescue',skill('stealth',4),'ravine']]),
    combatBeat('ravine','gully','在沟底迎战裂颚狼',
      '裂颚狼还堵在南沟口不肯挪步，断了腿的牧人正死死趴在一辆翻倒的货车底下。',
      {archetype:'dire_wolf',nameZh:'裂颚狼',victoryTo:'kill',defeatTo:'rout'}),
  ],
  endings:[
    ending('kill','少一张完整狼皮也照全额付你，拿这块布先盖在他身上吧。',
      '裂颚狼伏诛了，我们把断腿的牧人抬回谷口，另外两个先下去的伙计只找回一个。回到牧场后，布伦没再辩解，照单付了三份抚恤。','rew_ttl_t1_gorge_hunter',forest,4,-.03),
    ending('rescue','人算救回来了，我替我弟弟谢你，不过赏金另说——你签的是猎狼的契约。',
      '牧人总算活着被抬了上来，布伦这才承认自己谎报了死讯，好逼公会把悬赏往上提一档，只是南沟依旧封着没人敢进。',boots,forest,2,.04),
    ending('rout','你还走得动就先撤回石墙吧，场子里那副担架已经有人用上了。',
      '没能守住沟口，牧场连夜把牲口全赶回了石墙以内，第二天清早，公会布告栏上的悬赏直接翻了一倍。',ration,forest,-4,.09),
  ],
});

const hearing=story({
  worldRefs:['echo_wax','dawncrest','stone_loaf'],
  voiceVersion:3,id:'royal_witness',title:'王后的证人',tier:'rare_chain',
  discoverySpec:{mode:'object_inspect',onInspect:'active',previewMode:'npc_hail',guidanceMode:'region_hint',
    sourceSummaryZh:'王庭书记官伊瑟拦住了我，想找个局外人帮忙核对一份口供。'},
  trigger:{regions:['capital_morningstar_dawncrest'],timeOfDay:['day']},
  cast:[actor('ise','伊瑟','王庭书记官','说话温吞客气，归档前照例请每一位证人核对自己的死期。','nearby','oath')],
  scenes:[scene('court','nearby',ledger)],
  beats:[
    beat('oath','dialogue','court','ise','向伊瑟索取庭审记录',
      '禁卫队长被控在王后酒里下毒，唯一的证人早在开庭前断了气，卷宗里却夹着今天刚签的口供。',
      '两张羊皮纸用铜钉扣在一处，前页是昨天的死亡证明，后页竟是今早的宣誓书。',
      '我干的就是替死人录口供的差事，偶尔也替活人记两笔，只不过活人的供词通常要多改几遍。',[
        ['law','王庭的律法什么时候准许召回亡者作证了？','wax'],
        ['test','让我验一眼你封卷用的那块招魂蜡。','wax',skill('arcana',2),'recuse']]),
    beat('wax','investigation','court','ise','核对死者的原话',
      '招魂蜡要含在死者舌下，只能原样复述他临终前听见的最后一句话，可有人趁蜡还软着又咬过第二次。',
      '蜡块边缘留着两排一深一浅的齿印，浅的那排左门牙明显缺了一角。',
      '“是队长下的毒。”话你是听真切了，可你不妨再想想，临死前到底是谁把这五个字念给他听的。',[
        ['teeth','叫那个替王后递酒的侍从张开嘴看看。','seal',skill('insight',2),'recuse'],
        ['record','把原蜡和复述词一并呈给法官就是了。','open']]),
    beat('seal','choice','court','ise','决定是否传唤侍从',
      '第二道齿印和侍从的缺牙严丝合缝，伊瑟终于承认那孩子是王后的私生子，而按王庭旧例，未成年证人必须由生父具名传唤。',null,
      '传票最底下那一栏得写上生父的名字，可我提着笔，已经把它空了整整十七年。',[
        ['sign','传唤令由我来签，生父那一栏你自己填吧。','trial'],
        ['close','我只呈交招魂蜡，剩下的留给法官当庭去问。','open'],
        ['burn','这事就烂在卷宗房里，替我向王后讨个人情。','silence']]),
  ],
  endings:[
    ending('trial','把笔还给我吧，横竖做父亲的，这一生总得老老实实签上一次。',
      '伊瑟在生父栏写下了自己的名字，禁卫队长当庭获释，那名年轻侍从与书记官一同被卫兵带离了议事厅。','rew_ttl_t1_court_witness',crown,-5),
    ending('open','法官自然能听出蜡里的蹊跷，只不过他那双耳朵，向来是看座次远近办事的。',
      '我把原蜡交上了王庭，主审官随即宣布延期再审，禁卫队长仍被押在塔楼，那名侍从则被悄无声息调去了北境。',seal,crown,1),
    ending('silence','王后早猜到你会开这个价，这枚信物收好，她只认这一次。',
      '那块招魂蜡很快在壁炉里化得干干净净，禁卫队长被判流放，而我换来了一次不必经人通报的觐见。',cloak,crown,5,.03),
    ending('recuse','连招魂蜡的正反两面都认不准，还谈什么复核证词——下一位。',
      '书记官直接撤掉了我的旁听席，庭审照旧走完了过场，那份古怪的口供此后便再没人提过。',ration,crown,-2),
  ],
});

const series={seriesId:'grey_reef',seriesTitleZh:'灰礁走私线',totalChapters:2};
const chart=story({
  worldRefs:['falcon','hold_hatch','warrant','lockpick','freeport'],
  voiceVersion:3,id:'grey_reef_manifest',title:'查扣白隼号',tier:'unique_scenario',probability:.22,
  discoverySpec:{mode:'hidden_unique_trigger',guidanceMode:'fuzzy_mystery',
    sourceSummaryZh:'外堤泊着一条吃水很深的空船，缉私官维拉在等人上船。'},
  seriesSpec:{...series,chapterIndex:1},
  trigger:{regions:[port],weather:['fog','rain','storm'],minHiddenLuck:.58,luckWeightCurve:{base:.15,gain:.7,exponent:2}},
  cast:[actor('vera','维拉','缉私官','习惯把查扣的脏物原样摆回柜台，等着失主按捺不住自己找上门。','breakwater','hold')],
  scenes:[customs],customAssetRequests:[hatch],
  beats:[
    beat('hold','investigation','customs','vera','搜查白隼号的货舱',
      '白隼号报关时填的是空舱，可吃水线却硬生生沉下去四尺，掀开苫布，底舱竟铺满新割下来的干麦秆。',
      '麦秆缝里夹着湿黑土和一截刚生根的麦穗，完全没有半点海水浸过的潮气。',
      '船长一口咬定这船是从内陆开过来的，可我翻过海图，离那片麦田最近的一条河也隔着九十里地。',[
        ['open','找根撬棍把底舱木板整个掀开。','port'],
        ['key','别惊动水手，船长室的图匣我来撬。','port',item('lockpick'),'raid']]),
    beat('port','discovery','customs','vera','辨认舱底的第二座码头',
      '底板一掀开，涌上来的竟是大晴天的热风，麦田尽头竖着几根系船木桩，远处还有人正忙着解缆。',null,
      '先把伸进去的手收回来，你仔细看桩边挂着的那块日历，都已经撕到明天了。',[
        ['how','你之前来过这儿吧，到底是谁没能回来？','terms'],
        ['raid','立刻按走私扣船，舱口这边我替你守着。','raid']]),
    beat('terms','choice','customs','vera','决定白隼号的去向',
      '维拉的搭档昨天钻进了舱口一直未归，再过整整一天，内陆那座麦田码头才会与自由港重合在同一刻。',null,
      '明天这个钟点到荒野西边的麦田找我，至于你带不带港务拘票，全凭你自己拿主意。',[
        ['badge','我带拘票过去，真要查就连你一并查清。','raid'],
        ['free','先放船出港，我想看清楚他们到底在运什么。','tail']]),
  ],
  endings:[
    ending('raid','行，我把自己的名字也签在拘票上了，明天去荒野麦田见吧。',
      '白隼号被当场查扣，按维拉留下的约定，二十四小时后我得赶去荒野麦田执行第二张拘票。',seal,harbor,3,0,'reef_warrant'),
    ending('tail','那就趁早换双鞋吧，缉私队的靴跟底下全钉着黄铜片，踩在田埂上一听就露馅。',
      '我放走了白隼号，临行前悄悄在龙骨底下刷了一道白灰，打算一天后顺着痕迹追进荒野。',boots,harbor,-4,0,'reef_tail'),
  ],
});
const nextChapter=(endingId,afterHook)=>({...series,chapterIndex:2,minDelayHours:24,
  prereqQuestIds:[chart.id],prereqEndings:[{questId:chart.id,endingId}],afterHook});
const field=scene('field','private_trail','c2_relic_c_greyharbor_black_pearl_astrolabe','slope');

const warrant=story({
  worldRefs:['warrant','wilderness'],
  voiceVersion:3,id:'reef_warrant',title:'第二张拘票',tier:'rare_chain',
  discoverySpec:{mode:'object_inspect',onInspect:'active',previewMode:'courier_followup',guidanceMode:'exact_anchor',
    sourceSummaryZh:'信差送来了第二张拘票，维拉约我去荒野麦田碰面。'},
  seriesSpec:nextChapter('raid','reef_warrant'),trigger:{regions:['wilderness']},
  cast:[actor('vera','维拉','停职缉私官','把那张拘票对折在胸袋里，唯独把自己签名的那一面朝外露着。','private_trail','arrest')],
  scenes:[field],
  beats:[
    beat('arrest','escort','field','vera','到荒野麦田与维拉会合',
      '拘票上记着的两个名字都在场了，维拉独自站在荒野田埂边，脚下界碑旁新起了一座她搭档的坟。',null,
      '昨晚我就在这道田埂上守了一夜，可他这座坟，是今天天亮之后才凭空多出来的。',[
        ['grave','把碑面上的浮土擦干净看看。','stone'],
        ['charge','按规矩，我得先把你的缉私徽章收起来。','hearing']]),
    beat('stone','investigation','field','vera','核实墓碑上的日期',
      '墓碑上刻的竟是明天的日子，短短几行碑文写明缉私队押解证人出海时遇上了海难。',
      '维拉袖口沾着几粒细白石屑，与碑面上新凿的刻痕如出一辙。',
      '碑文是我刻的，准确说是舱口那边那个我刻的——她大概还不知道，你已经提前把船扣下了。',[
        ['stop','趁现在还来得及，立刻通知港务押船改道。','hearing'],
        ['wait','干脆错开押期，我们就守在界碑旁等他自己走过来。','hide']]),
    beat('hearing','choice','field','vera','决定如何执行拘票',
      '港务押船照令会在明天一早起航，撤回拘票或许能保住证人的命，可也足够让背后的船东彻底脱罪。',null,
      '这回轮到你落笔签字了，先想清楚，在港务拘票上伪造日期可是要下大狱的重罪。',[
        ['date','把日期改到昨天，我们就守在墓碑边等他回来。','hide'],
        ['order','照原令按期押解，明天那条船我也跟着一起上。','obey']]),
  ],
  endings:[
    ending('hide','别说话，看麦浪那边——已经有人顺着田埂往这儿走了。',
      '我私自改期错开了出航，果然在田埂尽头接到了活着的证人，只是回头再看时，那座新墓碑仍在原地，上面已经换成了我的名字。','rew_rel_t4_deepwell_lantern_compass',harbor,-6),
    ending('obey','既然主意定了就上船吧，我舱里多备了一件救生衣，先借你穿着。',
      '海难终究还是如期而至，我拼死把证词带回了岸上，维拉却执意留在外礁海域，继续打捞她搭档的下落。',cloak,harbor,3),
  ],
});

const wake=story({
  worldRefs:['falcon','rope','customs'],
  voiceVersion:3,id:'reef_white_wake',title:'麦田里的沉船',tier:'rare_chain',
  discoverySpec:{mode:'object_inspect',onInspect:'active',previewMode:'rumor_overhear',guidanceMode:'region_hint',
    sourceSummaryZh:'赶路人说麦田里有条白印，和我刷在龙骨上的白灰很像。'},
  seriesSpec:nextChapter('tail','reef_tail'),trigger:{regions:['wilderness']},
  cast:[actor('olin','奥林','白隼号船医','过目不忘每个乘客的病容和伤口，却从不多问一句姓名。','private_trail','wreck')],
  scenes:[field],
  beats:[
    beat('wreck','discovery','field','olin','循白灰寻找白隼号',
      '龙骨留下的白灰一路拖到了麦田尽头，白隼号半截船身斜插在泥地里，船医奥林正背着个湿淋淋的人往外挪。',
      '埋在黑土里的铜框舷窗透出刺眼日光，玻璃另一侧还有人在焦急地拍打。',
      '维拉提前捎信说你肯搭把手，快过来搭肩扶一下，背上这位按日历算明天才该落水呢。',[
        ['aid','把伤员交给我吧，底舱里头还困着几个？','list'],
        ['spy','港务厅派我来清点这批走私货，把名单交出来。','list',skill('deception'),'seal']]),
    beat('list','investigation','field','olin','核对遇难者名册',
      '船医一直在趁时间错位从明天的海难里往回偷渡活人，而名册最末一行，写着下令强行出港的船东本人。',null,
      '船东这会儿也卡在底舱里，当年他出钱修这条暗道，唯一的条件就是出事得头一个救他——你猜我把他排在了第几？',[
        ['last','八成是最后一个，现在总算轮到他了吧？','hold'],
        ['all','我带了整盘麻绳，帮着一块拉上来再说。','save',item('rope'),'hold']]),
    beat('hold','choice','field','olin','决定是否救出船东',
      '海水正顺着舷窗缝倒灌进底舱，船东在里面声嘶力竭地喊话，发誓只要拉他上岸，就立刻撤销明天的出航令。',null,
      '话是这么说，可明天那条船一旦改期不出港，今天捡回命的这些人，还会记得我们替谁卖过命吗？',[
        ['save','拉他上来，我宁可他们一辈子都不记得这回事。','save'],
        ['stop','把舱盖扣死吧，既然航令是他签的，就让它算数。','seal']]),
  ],
  endings:[
    ending('save','上岸头一句话居然问我诊费怎么算，看来是真把底舱里的事忘干净了。',
      '次日船队果然留港停航，荒野麦田里只剩下两道被露水冲淡的白灰，还有一张从未有人签过字的病历。','rew_afx_t4_saltwind_surface_shift',harbor,4,-.05),
    ending('seal','那这份交代就由你去说吧，他女儿这会儿还等在麦田外头呢。',
      '我们合力压死了底舱盖，船东凭空失踪之后，港务厅里再没人有资格撤回那道出航令。',boots,harbor,-6,.08),
  ],
});

const evacuation=story({
  worldRefs:['north_pass','guild_seal','rations'],
  voiceVersion:3,id:'north_cut',title:'撤离北隘口',tier:'emergent_local',
  discoverySpec:{mode:'environmental_event',guidanceMode:'exact_anchor',
    sourceSummaryZh:'北隘口快封关了，守军还没等到最后一班雪橇。'},
  trigger:{regions:['capital_ironthorn_frostgate'],timeOfDay:['dusk','night'],weather:['snow']},
  timeLimitSpec:{durationHours:12,deadlineWindow:'dawn',urgencyLabelZh:'限期：天亮前，至多十二小时',
    expiredAftermath:{journalZh:'天刚放亮，北隘口便按军令彻底封死，换岗时守军面无表情地把留在山外的六个名字从点名册上划掉了。',
      reactionZh:'别再砸铁门了，门轴刚刚浇上了融铁，谁也推不开。',factionId:'marches_ironthorn',factionRepDelta:-4,priceDelta:.12,unlockFlag:'north_cut_sealed'}},
  cast:[actor('ruth','露丝','北隘守军下士','点名时每念完一个人的名字，就会习惯性折下一根手指。','nearby','count')],
  scenes:[scene('post','nearby','c9_exh_party_recruit_board','dry','pack_c9_hub_social_exhibits_and_life','prop')],
  beats:[
    beat('count','escort','post','ruth','天亮前接回六名矿工',
      '天一亮北隘口就会按令封关，六名矿工还困在山外，而最后一班雪橇原本装满了哨所过冬用的御寒炉炭。',null,
      '山外还有六条命，可雪橇上满打满算只挤得出四个空位，连车夫都肯把座位让出来，横竖还是差一个。',[
        ['back','算我一个吧，最重那名伤员由我背着走。','carry',skill('might',2),'shelter'],
        ['goods','把雪橇上的炉炭先卸一半，腾出来的位子够坐两人。','cold'],
        ['pass','看看这枚公会印章，我现在征用军官的备用雪橇。','carry',item('guild_seal'),'shelter']]),
    beat('shelter','choice','post','ruth','安排留在隘口的人过夜',
      '雪橇终究挤不下最后一个人，路边的旧哨楼勉强能挡风雪，可里头连半块干粮也没剩。',null,
      '我留下来看着伤员，回去要是在巷口碰见我妹妹，跟她说一声明早不用替我留门。',[
        ['stay','把毡毯分我半条，我包里还带了干粮，陪你熬过今夜。','camp',item('rations'),'cold'],
        ['return','别逞强了，你也赶紧上车，把炉炭留给旧哨楼就是。','cold']]),
  ],
  endings:[
    ending('carry','一、二、三……六个全齐了，行，把铁门落锁吧。',
      '六名矿工赶在封关前踉跄着进了城，露丝坐在火炉边反复清点了七遍人数，才肯摘下手套歇口气。','rew_ttl_t1_north_pass','marches_ironthorn',4,-.03),
    ending('cold','人倒是都保住了，明晚轮到你值夜哨，记着多套一件皮袄。',
      '矿工全数安全回城，可哨所因断炭冻得刺骨，值夜的守军不得不拆了两座旧岗亭来生火取暖。',cloak,'marches_ironthorn',-2,.05),
    ending('camp','毯子你先裹紧，我得靠着墙站会儿，不然一坐下准得睡死过去。',
      '我和露丝守着伤员在旧哨楼里熬过了长夜，封关之后，我们又踩着齐膝深的雪走了三天山路才绕回城里。',boots,'marches_ironthorn',1,.03),
  ],
});

export default {id:'grey_reef_pack12',version:1,voiceVersion:3,quests:[hunt,hearing,chart,warrant,wake,evacuation]};
