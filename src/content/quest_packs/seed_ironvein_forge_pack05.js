import { actor, beat, ending, scene, story } from '../../domain/quests/seed/StoryBuilder.js';

const ironvein = 'capital_copperanvil_ironvein';
const guild = 'commonwealth_copperanvil';

const tableShim = story({
  id: 'iv_dragoncrystal_table_shim',
  title: '别拿晶石垫桌脚',
  tier: 'emergent_local',
  trigger: {
    regions: [ironvein],
    repeatable: true,
    cooldownHours: 48,
  },
  cast: [
    actor(
      'barik',
      '巴里克',
      '年轻验矿师',
      '随身揣着脉银放大镜，喝麦酒前总习惯对着炉光先验一遍酒沫成色。',
      'nearby',
      'crawl',
      'c2_rc_race_deepforge_gold_dwarf'
    ),
    actor(
      'brom',
      '布隆',
      '石拱麦酒馆老板',
      '擦锡杯手劲能拧弯铁钉，平生最烦橡木桌腿晃悠洒出一滴好酒。',
      'roadside',
      'settle',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
  ],
  scenes: [
    scene(
      'ale_table',
      'nearby',
      'c2_dish_tankard_copperanvil_peat_malt_ale',
      'dry',
      'pack_c2_culinary_tableware_feasts',
      'prop'
    ),
    scene(
      'ember_shim',
      'nearby',
      'c2_relic_b_copperanvil_slag_fire_heartstone',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'clue'
    ),
    scene(
      'keg_bar',
      'roadside',
      'c5_rel_cracked_mithril_appraiser_loupe',
      'dry',
      'pack_c2_relics_artifacts_curios',
      'prop'
    ),
  ],
  beats: [
    beat(
      'crawl',
      'investigation',
      'ale_table',
      'barik',
      '查看酒桌底下的巴里克',
      '石拱麦酒馆的一张橡木桌正冒着白气，桌上的冰麦酒全沸成了热汤。年轻验矿师巴里克趴在桌底不敢乱动。',
      '锡酒杯外壁烫手，桌腿底下那块黑煤渣正隔着木纹往外透红光。',
      '别踩我胡子！上头那杯泥煤麦酒是不是冒泡了？我就低头捡个放大镜，发现老布隆嫌桌腿晃，居然捡块没开壳的炉心余烬石垫桌脚！木头快烤焦了，冒险者，快帮我托一把桌沿！',
      [
        [
          'chisel_out',
          '我用铁凿顺着焦痕把石头拨出来，你扶稳酒杯。',
          'settle',
          { type: 'item', key: 'chisel', value: 1 },
          'scorch',
        ],
        ['lift_edge', '我单手抬起桌角，咱们先看清它卡得有多深。', 'pry'],
        ['pour_ale', '直接拿半杯冷麦酒浇上去降温岂不省事？', 'pry'],
      ]
    ),
    beat(
      'pry',
      'dialogue',
      'ember_shim',
      'barik',
      '和巴里克商量怎么取余烬石',
      '余烬石黑壳受潮裂开了一道细缝，贸然浇酒只会炸开蒸汽。巴里克认出这是上等锻炉火种，生怕老布隆拿铁铲直接拍碎它。',
      '黑壳裂缝里金芒一闪一灭，烤得橡木桌脚散出浓浓的焦麦香。',
      '千万别浇酒！这宝贝遇冷准炸你一脸麦芽沫子。瞧见裂缝里那抹金红没？行会收一颗够换半车好炭！老布隆提着火钳过来了，快帮我想个稳妥法子救下它。',
      [
        [
          'coax_boss',
          '我去吧台稳住老布隆，说这石头能替他温整桶冬酒。',
          'settle',
          { type: 'skill', key: 'persuasion', value: 2 },
          'scorch',
        ],
        ['iron_swap', '我摸两枚厚铁垫片塞进去顶替，先把原石夹走。', 'settle'],
      ]
    ),
    beat(
      'scorch',
      'investigation',
      'ember_shim',
      'barik',
      '收拾滚进铁簸箕的余烬石',
      '手底下没卡准力道，余烬石在石板地上滚了半圈，把巴里克的皮围裙烫出个圆洞，倒也顺势脱开了橡木桌腿。',
      '石板地上留下一串亮红滚痕，空气里飘着烤皮革与焦麦芽的怪味。',
      '哎哟我的新围裙！算了算了，胡子保住就行……你看它滚进铁簸箕里反倒老实了！老布隆已经拎着木槌站在吧台边瞪眼了，咱们端着簸箕过去坦白吧。',
      [
        ['honest', '走，端过去让他瞧瞧自己捡了块什么宝贝垫桌。', 'settle'],
        ['offer_fix', '我顺手帮他把长短桌腿削平，免得他再乱塞石头。', 'settle'],
      ]
    ),
    beat(
      'settle',
      'choice',
      'keg_bar',
      'brom',
      '去吧台和布隆商量原石去留',
      '炉心余烬石总算挪进了铁簸箕。酒馆老板布隆挠着光脑袋直乐，反倒觉得那几杯被烫热的泥煤麦酒闻着挺香。',
      '铁簸箕里的原石渐渐收住火气，把旁边半桶冷麦酒烘得直冒甜香。',
      '哈！我还纳闷今早扫煤堆怎么捡着块沉手货，敢情是矿车漏下来的余烬石！这桌热麦酒客人喝着倒不赖。冒险者，这烫手家伙归你发落，你打算怎么处置？',
      [
        ['stove_brew', '砌进吧台暖酒槽里吧，往后招牌就卖炉心热麦酒。', 'mulled_tap'],
        ['guild_assay', '交给巴里克送去验矿行会入账，换来的炭钱大伙平分。', 'split_coal'],
        ['keep_table', '先拿废铁片把所有晃悠桌腿垫平，原石送锻炉开火。', 'level_legs'],
      ]
    ),
  ],
  endings: [
    ending(
      'mulled_tap',
      '好主意！巴里克，别心疼那点矿壳子了，今晚头一锅热麦酒算我请你们喝到饱！',
      '石拱麦酒馆多了一道炉心温麦酒。寒夜收工的铁匠常围着暖酒槽坐满半条街，馆里的橡木桌也再没晃过。',
      'rew_lif_t0_stone_hearth_sourdough',
      guild,
      3
    ),
    ending(
      'split_coal',
      '行，按行会规矩办！换回好白炭分我两筐烤麦芽，剩下全记你们头功。',
      '原石送进验矿行会开出上等火种。布隆拿分到的炭钱请木匠修齐了全馆酒桌，巴里克也拿到了正式验矿席位。',
      'rew_rel_t3_ember_surface_signet',
      guild,
      4
    ),
    ending(
      'level_legs',
      '痛快！还是铁垫片踏实，省得哪天我又捡块会冒火的石头塞进去！',
      '我替酒馆垫平了八张橡木桌，余烬石转交给街口锻炉重开火口。此后布隆每次扫出怪石头都会先喊巴里克掌眼。',
      'rew_rel_t2_ridge_crab_carapace_buckler',
      guild,
      2
    ),
  ],
});

const squirrelVein = story({
  id: 'iv_follow_squirrel_vein',
  title: '跟着松鼠找矿',
  tier: 'rare_chain',
  probability: 0.76,
  trigger: {
    regions: [ironvein],
    timeOfDay: ['dawn', 'day'],
  },
  cast: [
    actor(
      'dolgan',
      '多尔甘',
      '老探矿师',
      '胡子梢总粘着细铁砂，走路爱低头听靴钉磕在山岩上的回音。',
      'roadside',
      'tracks',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
  ],
  scenes: [
    scene(
      'wall_pine',
      'roadside',
      'c10_amb_redtail_squirrel',
      'dry',
      'pack_c10_ambient_wildlife_and_critters',
      'encounter'
    ),
    scene(
      'boot_vein',
      'nearby',
      'c8_art_vein_prospector_hammer',
      'dry',
      'pack_c8_artisan_crafts_music_and_alchemy',
      'clue'
    ),
    scene(
      'ore_cart',
      'roadside',
      'c11_veh_dwarven_armored_orecart',
      'dry',
      'pack_c11_carriages_ships_and_airships',
      'prop'
    ),
  ],
  beats: [
    beat(
      'tracks',
      'investigation',
      'wall_pine',
      'dolgan',
      '在山道边听多尔甘说松鼠怪事',
      '城墙根的老松树下不见半片松果壳。老探矿师多尔甘蹲在石阶旁直挠胡子，说红尾松鼠一早上都在往树洞搬灰铁小石子。',
      '青苔石缝间散落着几粒灰黑碎石，指腹一碰竟带着淡淡暖意。',
      '嘘，脚步放轻点，冒险者！瞧见那只红尾巴小贼没？往年入冬它们抢松果能把树皮挠秃，今年倒好，全改行当矿工了，专挑沉甸甸的灰石子往树洞里扛！我刚伸手，它还冲我龇牙呢。',
      [
        [
          'watch_tail',
          '我伏低身子盯住树杈，看红尾松鼠叼着石子往哪儿塞。',
          'hollow',
          { type: 'skill', key: 'perception', value: 2 },
          'boot_pull',
        ],
        ['step_close', '我走上墙根碎石坡，捡几粒它漏下的灰石子掂掂分量。', 'boot_pull'],
      ]
    ),
    beat(
      'boot_pull',
      'discovery',
      'boot_vein',
      'dolgan',
      '查看吸住铁靴钉的碎石坡',
      '刚踏上墙根碎石坡，靴底铁钉就被浅层砂砾轻轻吸住了。多尔甘用探矿锤一试，确认这是罕见的天然暖磁砂。',
      '几粒灰铁砂牢牢贴在探矿锤尖上，握在掌心里像揣着块温炭。',
      '嘿，抬脚慢点，别把靴底钉子扯掉了！听这闷响——是浅层冒出来的天然暖磁砂！这玩意儿掺进坩埚能稳住火温，怪不得连我的铁锤头都舍不得松口。走，看看小家伙拿它干啥去了。',
      [
        ['check_nest', '顺着树干爪印往上瞧，看看松鼠把磁砂堆在了哪儿。', 'hollow'],
        ['chip_sample', '先拿探矿锤刮一小撮砂样，再去矿车边商量采法。', 'divide'],
      ]
    ),
    beat(
      'hollow',
      'discovery',
      'wall_pine',
      'dolgan',
      '观察红尾松鼠树洞口的砂墙',
      '树洞迎风口砌了一圈厚实的灰黑砂圈。暖磁砂彼此吸成一面挡风矮墙，把刺骨山风拦在外头，洞里暖烘烘的。',
      '砂粒在树洞口吸成半月形风障，凑近能闻到干苔藓与松脂暖香。',
      '干了四十年探矿，头一回让只松鼠教我砌防风墙！你看它把暖磁砂一粒粒吸在迎风口，不用泥浆也不会塌，比矮人学徒垒的炉膛还严实。这么多上好磁砂，咱们可不能全掏空了。',
      [
        [
          'coax_trade',
          '放几颗松果换下洞外散砂，丝毫不碰它的挡风砂墙。',
          'share_vein',
          { type: 'skill', key: 'nature', value: 2 },
          'divide',
        ],
        ['back_cart', '看明白门道了，退回矿车旁商量怎么留足过冬砂脉。', 'divide'],
      ]
    ),
    beat(
      'divide',
      'choice',
      'ore_cart',
      'dolgan',
      '在矿车旁和多尔甘商量采砂分寸',
      '墙根浅层藏着一条天然暖磁砂脉，也是红尾松鼠过冬的防寒屏障。多尔甘扶着装甲矿车，等我拿主意怎么向行会报备。',
      '矿车铁轮边吸了一圈细碎磁砂，两只红尾松鼠正蹲在枝头盯梢。',
      '这车要是装满推回铁匠街，够那帮铸甲师傅乐上整月。可要是把坡面全铲平了，树上那窝小矿工今晚就得挨冻。冒险者，这处砂脉咱们搭伙发现的，听你一句准话。',
      [
        ['fence_winter', '立块护林木牌留给松鼠过冬，只捡坡下滚落的散砂。', 'leave_nest'],
        ['half_scoop', '留足树洞四周的防风砂，只铲外围浅脉交铁匠行会。', 'share_vein'],
        ['report_full', '登记整条暖磁砂脉交行会开挖，先给松鼠另钉暖木窝。', 'guild_claim'],
      ]
    ),
  ],
  endings: [
    ending(
      'leave_nest',
      '哈哈，正合我意！让行会那帮急脾气等开春去，咱们只捡几把滚下坡的散砂暖酒喝！',
      '多尔甘在坡口立了块禁采木牌。整冬都有红尾松鼠把多余暖磁砂推下树枝，巡山矮人路过总能捡两把塞进手套暖手。',
      'rew_ttl_t1_stone_witness',
      guild,
      4,
      0.02
    ),
    ending(
      'share_vein',
      '这分寸拿捏得地道！留三尺护树根，外头这点浅砂也够咱们交差换麦酒喝了！',
      '我们只取走了外围浅层磁砂，还替树洞添了一捧干松果。铁匠行会多了批稳火助熔砂，那窝松鼠也安稳熬过了寒冬。',
      'rew_skl_t1_river_channel_masonry',
      guild,
      5,
      -0.02
    ),
    ending(
      'guild_claim',
      '行，公事公办！不过开工前得先拿厚橡木给它们钉几只防风箱，少一只我可不签字。',
      '行会矿车采出了整条暖磁砂脉，城里锻炉助熔砂价随之回落。多尔甘在松树高处挂起一排铺满厚毛毡的木巢箱。',
      'rew_rel_t3_ember_surface_signet',
      guild,
      2,
      -0.04
    ),
  ],
});

const bellowsChord = story({
  id: 'iv_bellows_cough_harmonics',
  title: '风箱咳出了和弦',
  tier: 'rare_chain',
  probability: 0.7,
  trigger: {
    regions: [ironvein],
  },
  cast: [
    actor(
      'helga',
      '海尔格',
      '怪才女锻匠',
      '耳廓挂着三枚调音铜环，坚信好钢出炉前自己会哼出准音。',
      'nearby',
      'cough',
      'c2_rc_race_copperanvil_shield_dwarf'
    ),
    actor(
      'snorri',
      '斯诺里',
      '隔壁老铁匠',
      '打铁只认火色不认花活，嘴上骂骂咧咧却总替晚辈留着退路。',
      'roadside',
      'rattle',
      'c2_rc_class_anvil_fighter'
    ),
  ],
  scenes: [
    scene(
      'pipe_forge',
      'nearby',
      'c11_mch_twin_gear_bellows_forge',
      'dry',
      'pack_c11_artisan_workshops_and_machines',
      'prop'
    ),
    scene(
      'drop_hammer',
      'roadside',
      'c11_mch_water_drop_forge_hammer',
      'dry',
      'pack_c11_artisan_workshops_and_machines',
      'prop'
    ),
    scene(
      'assay_pot',
      'nearby',
      'c11_mch_veinsilver_assay_crucible',
      'dry',
      'pack_c11_artisan_workshops_and_machines',
      'clue'
    ),
  ],
  beats: [
    beat(
      'cough',
      'investigation',
      'pipe_forge',
      'helga',
      '去锻炉旁看看海尔格的新风箱',
      '铁匠街传来一阵像老头呛酒似的铜管闷咳。怪才女锻匠海尔格把双齿轮风箱和三根铜音管接在一起，正满脸煤灰地拉动摇柄。',
      '双齿轮每咬合一圈，炉顶铜管就咳出一团黑烟，震得火钳叮当乱跳。',
      '咳咳——不是我咳，是这台鸣音锻炉在清嗓子！冒险者，别光捂耳朵，快来搭把手！我想靠铜管音高卡准淬火温度，省得盯着白炽火光熬坏眼睛，可气门一开，半条街的工具架都跟着乱唱！',
      [
        ['check_street', '我去门外听听隔壁工具架是怎么跟着共振的。', 'rattle'],
        ['press_bellows', '我帮你稳住风箱摇柄，咱们先查哪根铜管堵了气。', 'valve'],
      ]
    ),
    beat(
      'rattle',
      'investigation',
      'drop_hammer',
      'snorri',
      '到门外听斯诺里说工具架共振',
      '门外水力落锤架上的大小铁锤正按同一拍子发颤。隔壁老铁匠斯诺里嘴上嫌吵，却一眼听出海尔格的中音管底阀卡进了焦渣。',
      '挂在木架上的三把锻锤依次轻晃，撞出一段低沉整齐的金属拍点。',
      '听听！我打了一辈子铁，头一回见风箱咳得像喝呛了泥煤麦酒！那丫头非要把铜音管往锻炉上接——你回去告诉海尔格，中音管底阀准卡了片焦渣，不剔干净迟早把炉盖掀翻！',
      [
        ['back_clean', '多谢提醒，我这就回去帮她清理中音管底阀。', 'valve'],
        ['use_beat', '你这排铁锤晃出的拍点正好稳当，我叫她按这节奏试淬。', 'quench'],
      ]
    ),
    beat(
      'valve',
      'craft',
      'pipe_forge',
      'helga',
      '帮海尔格修整中音铜管气门',
      '中音铜管底座果然卡着半圈烧结焊渣，堵死了大半气门。海尔格用厚皮手套扶住热管壁，想趁炉温没掉把气槽重新剔顺。',
      '铜管活门缝里凝着半圈紫红铜渣，风箱一鼓就挤出沙哑破风声。',
      '还真是底阀堵了！斯诺里大叔耳朵比他嘴硬多了。趁炉膛正旺，只要把活门边这道铜渣修出个斜口，高音准能透出来。你包里带趁手的铁凿没？不然咱们只能拿火钳硬掰了。',
      [
        [
          'chisel_slot',
          '我带了铁凿，按斜角帮你剔开气门焊渣。',
          'quench',
          { type: 'item', key: 'chisel', value: 1 },
          'undertone',
        ],
        ['tong_twist', '别费细功夫了，我拿长柄火钳帮你把外圈焊渣掰松。', 'undertone'],
        ['seal_mid', '干脆合上中音管活门，只留高低两根铜管对音试试。', 'quench'],
      ]
    ),
    beat(
      'undertone',
      'craft',
      'assay_pot',
      'helga',
      '试听残留铜片吹出的双音和弦',
      '没用细凿削平气槽，火钳掰掉外层焊渣后，管壁内侧反倒留下一弯薄铜片。风箱一推，沙哑咳声竟化成了饱满的双音和弦。',
      '残留的半月形铜渣像枚簧片，震得试金坩埚里的银液泛起圆波。',
      '慢着，别再抠了！听见刚才那声没？没削干净的半片铜渣刚好卡成了一枚铜簧片，把尖哨音压成了双音和弦！你看坩埚里的脉银液一到淬火温度就起圆波，这可比单音准多了！',
      [
        ['lock_reed', '趁热把这片意外留下的铜簧铆紧，马上试淬头一炉。', 'quench'],
        ['call_street', '直接拉响双音和弦，请整条铁匠街的师傅来听音看火！', 'street_pitch'],
      ]
    ),
    beat(
      'quench',
      'choice',
      'assay_pot',
      'helga',
      '帮海尔格决定鸣音锻炉的用途',
      '风箱咳声终于调成了稳当的铜管和弦，炉膛里的钢坯正好烧到透亮。海尔格攥紧长钳，把头一炉成品稳稳浸入淬火槽。',
      '三根铜音管齐齐低鸣，淬火水槽腾起白雾，水面浮起整齐波纹。',
      '听这声长音——火候分毫不差，下水！滋啦一声，成了！冒险者，没有你搭手，我这炉子今晚准被街坊拆成废铜烂铁。头一炉试出来了，你说这套听音淬火的门道该怎么安排？',
      [
        ['public_tune', '把铜音管图纸公开给铁匠街，替老铁匠们省省眼力。', 'street_pitch'],
        ['bell_order', '专接行会的高难钟刃订单，打响鸣音工坊的招牌。', 'master_forge'],
        ['night_class', '留着带夜班学徒练手，让他们闭着眼也能听准火候。', 'night_school'],
      ]
    ),
  ],
  endings: [
    ending(
      'street_pitch',
      '痛快！明早我就给斯诺里大叔炉顶也焊一根，看他还嘴硬说听不见和弦！',
      '铁匠街陆续装上了调音铜管。每逢黄昏开炉，山城不再只有单调闷响，落锤节拍合着低沉铜音像一首工匠合唱。',
      'rew_skl_t1_river_channel_masonry',
      guild,
      5,
      -0.02
    ),
    ending(
      'master_forge',
      '一言为定！这把刚出水槽的余烬钟戟胚子，我连夜打磨开刃送你留念！',
      '海尔格的鸣音工坊成了王都名号。专程来求锻鸣响兵器的冒险者排到巷口，她却总把头一炉好钢留给老搭档。',
      'rew_wpn_t4_cinder_bell_halberd',
      guild,
      4
    ),
    ending(
      'night_school',
      '好主意！省得那帮毛手毛脚的小子老把好铁烧过头，今晚就拿热麦酒开课！',
      '海尔格办起了夜班听音锻造课。不少眼力衰退的老匠人重新掌锤，年轻学徒也学会了凭风箱和弦分辨炉温。',
      'rew_rel_t3_ember_surface_signet',
      guild,
      4
    ),
  ],
});

const anvilSweat = story({
  id: 'iv_cold_anvil_sweat',
  title: '冷铁砧在冒汗',
  tier: 'mythic_omen',
  probability: 0.4,
  trigger: {
    regions: [ironvein],
    weather: ['clear', 'fog'],
    timeOfDay: ['dusk', 'night'],
  },
  cast: [
    actor(
      'greta',
      '格蕾塔',
      '老验银官',
      '掌管旧铸币坊钥匙三十年，能凭铁砧潮气听出地底深处的水脉动静。',
      'nearby',
      'sweat',
      'c2_rc_race_deepforge_gold_dwarf'
    ),
  ],
  scenes: [
    scene(
      'cold_anvil',
      'nearby',
      'c11_mch_veinsilver_assay_crucible',
      'dry',
      'pack_c11_artisan_workshops_and_machines',
      'clue'
    ),
    scene(
      'compass_arch',
      'roadside',
      'c8_art_astral_brass_compass',
      'dry',
      'pack_c8_artisan_crafts_music_and_alchemy',
      'clue'
    ),
    scene(
      'vent_carapace',
      'roadside',
      'c6_mhe_magmacore_tortoise',
      'dry',
      'pack_c6_mh_monster_ecology_parts',
      'encounter'
    ),
  ],
  beats: [
    beat(
      'sweat',
      'investigation',
      'cold_anvil',
      'greta',
      '去旧铸币坊看格蕾塔贴砧听音',
      '停火三天的老铸币锻砧表面竟渗出一层细密水珠。老验银官格蕾塔正把耳朵贴在冷铁砧面上，神情既意外又透着兴奋。',
      '砧面水珠摸着微温，指尖轻蘸一点，能尝出干净的地下岩盐味。',
      '别拿袖子擦！外头没下雨，这可不是屋顶漏水。这座老铸币砧停火整三天了，刚才却自己沁出一层温盐汗。冒险者，你也把耳朵贴上来听两息——地底深处有大家伙正翻身呢！',
      [
        [
          'listen_anvil',
          '我屏息贴紧砧角，细听地底传上来的闷响与暗流方向。',
          'arch_vent',
          { type: 'skill', key: 'perception', value: 3 },
          'needle',
        ],
        ['check_compass', '先看看木案上那排乱转的探矿铜罗盘指向哪边。', 'needle'],
      ]
    ),
    beat(
      'needle',
      'investigation',
      'compass_arch',
      'greta',
      '查看指向水轮拱道的铜罗盘',
      '三只探矿铜罗盘既不指北也不指矿仓，磁针齐刷刷斜指水轮拱道下方，连沟渠石缝里都开始丝丝冒出白雾。',
      '铜盘玻璃罩内凝着薄雾，磁针每隔数息就随地底脉动轻点一下。',
      '瞧见这三根针没？全冲着水轮拱道底下磕头呢。我年轻时听老矿长提过，每逢山底暗河改道，背负火脉的熔岩巨龟就会顺着暖泉往浅处挪窝。走，去拱道泄水栅那边瞧一眼！',
      [
        ['down_arch', '趁夜雾正起，咱们去水轮拱道底下的泄水栅看看。', 'arch_vent'],
        ['seal_early', '要是热泉真涌上来，得先在拱道口商量要不要落闸。', 'omen_seal'],
      ]
    ),
    beat(
      'arch_vent',
      'discovery',
      'vent_carapace',
      'greta',
      '在水轮拱道旁观察暗渠暖雾',
      '水轮拱道下方的深渠涌出滚烫白雾，一脊暗红如冷却炉渣的宽阔背甲在暖泉水面一闪而没，留下一股温润的矿盐热气。',
      '铁栅栏挂满咸味温水珠，深渠水波里浮着半片带火纹的旧甲屑。',
      '屏住气，别惊着这位老寿星！一百年也未必能撞见一回——真是熔岩巨龟顺着地下暖泉迁徙过境。它背甲蹭开的岩缝正往外涌活水，等它游过去，王都底下怕是要多一口热矿泉了。',
      [
        [
          'read_wake',
          '顺着水波纹路确认巨龟已游远，悄悄替它落锁掩上暗渠。',
          'quiet_toast',
          { type: 'skill', key: 'nature', value: 3 },
          'omen_seal',
        ],
        ['back_arch', '轻步退回拱道石阶，和格蕾塔商量怎么处置这口新暖泉。', 'omen_seal'],
      ]
    ),
    beat(
      'omen_seal',
      'choice',
      'compass_arch',
      'greta',
      '和格蕾塔决定地下暖泉的去向',
      '熔岩巨龟迁徙带出了一股地下暖矿泉。格蕾塔握着旧铸币坊的铜钥匙，犹豫该把泉眼报给行会，还是先替这位地底过客守住清静。',
      '拱道石阶缝里丝丝冒着暖气，罗盘磁针渐渐顺着水声偏向东南。',
      '罗盘针慢下来了，那位大家伙正顺着主水脉往深处去。可它拱开的这股热矿泉半宿都不会凉——报给行会能引来做淬火暖池，也免不了有人想往下挖。冒险者，今晚咱们怎么记这笔账？',
      [
        ['report_spring', '报给铜砧行会引水修池，但把深渠入口彻底封死。', 'open_spring'],
        ['pipe_mint', '只把暖泉暗引到旧铸币坊，留给老匠人们冬天暖手。', 'mint_secret'],
        ['lock_gate', '锁死拱道铁闸抹掉记录，让巨龟安安静静走完水路。', 'quiet_toast'],
      ]
    ),
  ],
  endings: [
    ending(
      'open_spring',
      '成！深渠铁栅我亲自下三道锁，谁敢打地底的主意，先问过我这把验银锤！',
      '王都水轮拱道旁多了一座公共暖矿泉池，铁匠们收工后常去泡手解乏。每隔数月，池底仍会传来几声遥远沉稳的低鸣。',
      'rew_skl_t1_river_channel_masonry',
      guild,
      5,
      -0.02,
      'ironvein_warm_spring'
    ),
    ending(
      'mint_secret',
      '正合我这把老骨头的心思！往后天冷路过铸币坊，记得进来烤烤火喝杯热麦酒。',
      '旧铸币坊的冷铁砧整个冬天都带着微温。老匠人们常聚在坊里歇脚聊天，却没人向外透露地底那位过客的来历。',
      'rew_rel_t3_ember_surface_signet',
      guild,
      3
    ),
    ending(
      'quiet_toast',
      '哈哈，知己难逢！走，趁夜雾没散，我请你去石拱酒馆喝一杯加岩盐的黑麦酒。',
      '格蕾塔锁上了拱道暗渠，只在旧账册角落画了一只小小的岩龟。次日清晨铁砧水迹干透，仿佛昨夜只是山脉打了个盹。',
      'rew_ttl_t1_stone_witness',
      guild,
      4
    ),
  ],
});

export default {
  id: 'ironvein_forge_pack05',
  version: 1,
  quests: [tableShim, squirrelVein, bellowsChord, anvilSweat],
};
