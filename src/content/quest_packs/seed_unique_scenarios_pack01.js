import { actor,ledger,port,scene,story } from '../../domain/quests/seed/StoryBuilder.js';

const harbor='kingdom_greyharbor_south', wood='concord_emerald_bough', guild='commonwealth_copperanvil';
const rareLuck={base:.07,gain:.68,exponent:2};
const tidal=story({
  id:'salt_notches',title:'少一盏的海图',tier:'unique_scenario',probability:.14,exclusiveGroup:'outer_reef',
  trigger:{minHiddenLuck:.64,luckWeightCurve:rareLuck,timeOfDay:['night'],weather:['storm'],
    regions:[port],behavioralHooks:['fished_during_storm']},
  cast:[
    actor('song','宋砚','海图刻工','失明后用指甲量线，听见错数便要打断。','breakwater','line'),
    actor('liu','柳枝','守灯人','每晚灌灯前，先给失船人家留一杯油。','tidal_cave','oil'),
  ],
  scenes:[
    scene('jetty','breakwater','c2_relic_c_greyharbor_black_pearl_astrolabe','quay'),
    scene('vault','tidal_cave','c2_relic_d_golden_belfry_sundial_compass','quay'),
    scene('register','breakwater',ledger,'quay'),
  ],
  beats:[
    ['line','dialogue','jetty','song','别拽。你钓上来的是我的袖子。摸摸铜盘断口，硌手的有几个？',[
      ['count','六个。缝里还有一粒盐。','wax'],['wash','拿雨水洗净，替他数一道。','print']]],
    ['wax','investigation','jetty','song','盐下头是蜡。每沉一条船，行会就叫我填平一道。你拿指甲试试。',[
      ['lift','顺着刀痕挑开蜡。','print'],['ask','你怎么还替他们刻图？','debt']]],
    ['debt','dialogue','jetty','song','我家小子在第七条船上。得有人付钱给我，才好接着找。',[
      ['follow','让他把第七道刻在我的钓竿上。','print']]],
    ['print','discovery','jetty','song','退潮去外堤下。往水声小的一边走。石室里有盏灯，芯子还没烧过。',[
      ['ebb','等水退下，沿着第七道刻痕找灯。','oil']]],
    ['oil','choice','vault','liu','灯一亮，行会就能派船进来收税。灯一灭，偷渡的孩子只能摸着礁石游。你替我选个时辰。',[
      ['daybook','把海图和沉船名册一同交给行会，当众点名。','roll'],
      ['pocket','抄走航线，把铜盘沉回水里。','secret'],
      ['watch','每逢小潮我来掌灯，只照半个时辰。','pact',{type:'luck',key:'fortune',value:.8},'witness'],
    ],['lowTide']],
    ['witness','dialogue','register','song','你脚上的油味隔两条街都闻得见。巡夜人追来了，先把名册给我。',[
      ['trust','帮他藏起名册，自己领路。','roll'],['keep','用空图引开巡夜人，留下航线。','secret']]],
  ],
  endings:[
    ['roll','第七家领到了抚恤。宋砚把收条压在图板下，第二天没开铺。','rew_ttl_t1_harbor_seasoned_captain',harbor,6,-.04,'families_paid'],
    ['secret','新图上只留一道浅痕。每回过礁，你都得自己数到七。','rew_afx_t4_saltwind_surface_shift',harbor,-5,.03],
    ['pact','柳枝把半截灯芯缝进你的袖口。下一次小潮，岸上多了七双干鞋。','rew_ttl_t1_half_watch',harbor,-2,0,'half_watch'],
  ],
});

const stag=story({
  id:'milk_tooth',title:'鹿群里的一只铜铃',tier:'unique_scenario',probability:.11,exclusiveGroup:'birch_spring',
  trigger:{regions:['wilderness'],minHiddenLuck:.59,luckWeightCurve:rareLuck,behavioralHooks:['tended_stag'],
    worldStatePredicates:[{key:'monsterPopulation',op:'lte',value:12}]},
  cast:[actor('lin','林芮','采脂人','习惯把听来的话刻在桦皮背面，不肯说孩子的乳名。','glade','chime','c2_rc_race_wood_elf')],
  scenes:[scene('gnaw','glade','c10_amb_forest_sika_deer','slope','pack_c10_ambient_wildlife_and_critters','encounter'),
    scene('hollow','private_trail','c5_rel_petrified_heartwood_amber_core','slope')],
  beats:[
    ['chime','escort','gnaw','lin','你喂过的鹿带了头白鹿回来。别去牵它。它后腿有旧伤，怕绳。',[
      ['wait','绕到下风口，等它自己走。','bark'],['ring','学一声幼鹿叫。','hush',{type:'skill',key:'nature',value:3},'bark']]],
    ['hush','dialogue','gnaw','lin','它应你了。铃铛里塞的那颗乳牙，是我儿子的。旱年里我靠这铃找水。',[
      ['spring','顺着它踩塌的苔藓去看。','bark']]],
    ['bark','investigation','hollow','lin','这棵树上有两行刻度。上面一行记水，下面一行记他的个头。水已经低过他三岁那年了。',[
      ['dig','拨开树根下压住的石片。','ditch'],['read','把背面的字拓在布上。','writ']]],
    ['writ','dialogue','hollow','lin','村里给过我钱，叫我把水引下去。昨天才知道，他们顺手还订了十二副鹿套。',[
      ['return','把契纸折好交还给她。','ditch']]],
    ['ditch','choice','hollow','lin','石片一掀，鹿就得另找水喝。你手底下压着两条沟，只能通一条。',[
      ['wood','堵上新沟，解掉铃，把泉眼留给鹿群。','herd'],
      ['town','通往村里的旧沟只挖半尺，留下浅滩。','ford'],
      ['sell','把拓片交给林税官，让他封林查契。','seal']]],
  ],
  endings:[
    ['herd','入冬后，白鹿领着一头小鹿停在你营火外。小鹿认得你袖口的松脂味。','rew_lif_t3_white_eared_reedhorn_fawn',wood,7,0,'winter_tracks'],
    ['ford','林芮在沟上架了道窄桥。鹿蹄和赤脚踩出的泥印，隔天又重在一起。','rew_ttl_t1_spring_watcher',wood,4,-.03],
    ['seal','林税官带走契纸，也带走了采脂刀。林芮托人捎回一袋没有铃舌的铜铃。','rew_app_t2_whitebirch_dyed_shawl',wood,-5,.05],
  ],
});

const mason=story({
  id:'left_stamp',title:'左手凿的姓氏',tier:'rare_chain',probability:.8,
  trigger:{regions:[port],behavioralHooks:['read_auction_marks'],luckWeightCurve:{base:.52,gain:.3,exponent:1}},
  cast:[actor('wan','万七','拍卖厅估价师','估价时咬自己的指节。左手戴着一只右手套。','auction','bid'),
    actor('pei','裴屑','石匠学徒','把每块废料的工钱记在围裙上。','private_trail','lintel','c2_rc_race_copperanvil_shield_dwarf')],
  scenes:[scene('lot','auction',ledger),scene('shed','private_trail','c2_relic_b_copperanvil_slag_fire_heartstone','slope')],
  beats:[
    ['bid','dialogue','lot','wan','这块门楣，卖家要八十。你肯把它翻个面，我倒给你两枚。',[
      ['turn','垫好麻袋，翻给他看。','stamp'],['glove','先让他脱手套。','thumb']]],
    ['thumb','dialogue','lot','wan','少了根拇指，印就按不全。那年送我去学估价的师傅，名字也少了一笔。',[
      ['look','在旧石灰里找缺的那一笔。','stamp']]],
    ['stamp','investigation','lot','wan','这是学徒的反手印。收下这张炭拓，出港回你自己的林地找缺角的石棚。别带拍卖厅的人。',[
      ['depart','把炭拓卷进衣襟，去找石棚。','lintel']]],
    ['lintel','discovery','shed','pei','师傅死前教大伙儿反手凿字，好让领工的看不出来。看，十二个人的姓，拼起来才是他的印。',[
      ['rub','用湿纸把十二个姓都拓下来。','sign'],['trace','试着把反印凿正。','sign',{type:'item',key:'chisel',value:1},'chip'],
    ],['privateWorld']],
    ['chip','craft','shed','pei','角崩了。把石粉和松胶拌在一起，我扶着，你来补。',[
      ['patch','留一道细缝，叫买家看得见修补处。','sign']]],
    ['sign','choice','shed','pei','写师傅一个人，卖得上价。写十二个人，兴许一个铜子也换不来。',[
      ['crew','刻十二个姓，让学徒自己定价。','names'],['master','保留旧印，把钱分给十二户。','coin'],['return','把门楣装回工棚，撤拍。','home']]],
  ],
  endings:[
    ['names','头一次，万七把估价单写到了背面。十二人各拿一份底稿。','rew_skl_t1_river_channel_masonry',guild,6,0,'open_workshop'],
    ['coin','卖了八十。第十二封钱一直没人来领，压在那只空手套底下。','rew_rel_t3_ember_surface_signet',guild,-3,.02],
    ['home','开春时，棚里又有了敲石声。门楣朝里，过路的人得进去才看得见名字。','rew_ttl_t1_stone_witness',guild,3,-.02],
  ],
});

const flour=story({
  id:'wet_flour',title:'雨里的干面粉',tier:'emergent_local',
  trigger:{repeatable:true,cooldownHours:72,worldStatePredicates:[{key:'routeDisruption',op:'gte',value:1}]},
  cast:[actor('ji','季素','车队押秤人','只认秤盘，惦记滞在山口的弟弟。','roadside','weigh')],
  scenes:[scene('axle','roadside','c10_urb_roped_cargo_crate_pile','dry','pack_c10_urban_streets_lanterns_and_clutter','prop'),
    scene('ferry','nearby','c2_relic_e_wayfarer_canvas_fold_pouch')],
  beats:[
    ['weigh','investigation','axle','ji','桥断了三天。面袋子一滴水没沾，倒比发车时重了六斤。你掂掂。',[
      ['seam','沿着底缝摸一圈。','sand'],['ask','去渡口问搬货的。','toll']]],
    ['sand','discovery','axle','ji','湿沙装在夹层里。收过桥钱的人按斤抽成，连车夫的饭都算上了。',[
      ['dock','把夹层带去渡口。','toll']]],
    ['toll','choice','ferry','ji','守渡的是我弟弟。他说上游那帮人扣着他的船。今晚再不走，面就生虫。',[
      ['bargain','当众复秤，只付实重的渡资。','fair'],
      ['watch','把空车留在桥头，伏在车底等收钱的人。','caught',{type:'skill',key:'stealth',value:3},'loss'],
      ['ford','卸下车轮，趁夜从盐滩过。','smuggle']]],
  ],
  endings:[
    ['fair','季素当街磨了第一袋面。面铺把涨价的木牌翻了过去。','rew_skl_t2_dry_cure_caravan_provisions',harbor,4,-.1],
    ['caught','收钱人交出了船钥匙。季素把六斤湿沙倒进他的靴子。','rew_ttl_t1_harbor_seasoned_captain',harbor,6,-.08],
    ['loss','车轴响了一声，人跑了。剩下的面只够烤两炉。','rew_lif_t0_stone_hearth_sourdough',harbor,-2,.08],
    ['smuggle','盐滩多了一行车辙。第一车面赶上了早市，渡口贴出了查车的告示。','rew_rel_t1_ferryman_oilskin_boots',harbor,-4,-.05],
  ],
});

export default {id:'salt_and_stone',version:1,quests:[tidal,stag,mason,flour]};
