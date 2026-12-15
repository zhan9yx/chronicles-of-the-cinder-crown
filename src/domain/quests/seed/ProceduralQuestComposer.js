import { DeterministicPrngStream } from '../../../world/generation/WorldRngStreams.js';
import { actor,scene,story,ledger } from './StoryBuilder.js';
import { validateBlueprint } from './SeedQuestSchema.js';

// Coherent beat sets keep the witness, evidence and consequences of one incident together.
const beats=[
  ['tradeShortage',1,'少了底的量斗','秤铺伙计','一斗豆子只够煮七碗。去年这只斗能煮九碗。','斗底夹了层薄桐木，木头还香。',
    '掌柜的冬衣也当了。他说少两碗，总比关铺好。','拆出夹板，补足欠下的豆子。','让掌柜挂小斗牌，明码减价。',
    '铺里添了只公斗，用铁链拴在门柱上。','小斗卖得快，隔壁面坊也来借牌子。'],
  ['tremor',1,'井绳短了两尺','井边洗衣妇','昨夜井底响过两回。今早打水，桶底沾了一层红灰。','井壁错开了一指。裂缝里塞着一团旧羊毛。',
    '封井就得走三里路。可下头还有人朝上敲桶。','叫齐街坊起井栏，先吊人。','放绳下去，让他沿旧水道摸出来。',
    '井栏倒了，泥水里爬出来一个掘井的小工。','小工在河湾上了岸，手里还攥着桶把。'],
  ['migration',1,'晒场上的蹄印','赶鹅人','两群鹿同一天过河。麦秸上还夹着鹅毛。','蹄印绕开了晒场，只在篱笆外乱成一团。',
    '鹅贩子把门拆了铺路。他赔得起门，赔不起丢的鹅。','让鹅贩子留一辆车，挨家赔。','拿车辙当路标，去苇荡里赶鹅。',
    '晒场有了新门，赶车的往后得绕道。','鹅回来了三十只，多出一只黑的。'],
  ['monsterPopulation',9,'响罐不响','守瓜人','昨晚瓜田四边的破罐全没响。天亮却只剩半垄瓜。','麻线被咬断了。断口旁压着带血的爪印。',
    '受伤的兽躲在瓜棚底下。主人一心惦记棚里那筐种。','搬走瓜种，把棚子让给它。','拆掉背墙，把它赶到河滩。',
    '瓜种晒在屋脊上。第三晚，棚里多了两声细叫。','河滩多了一串歪斜的脚印，守瓜人补上了篱笆。'],
  ['routeDisruption',1,'漂到岸上的车辕','摆渡人','上游冲来两根车辕，车牌还在，人不见了。','车牌背面抹着新松脂，底下还有一道烙印。',
    '车是租的。照新牌赔，老车主连明年的口粮也没了。','刮掉松脂，把烙印交给行会。','拿两块车牌去渡口等认领。',
    '老车主取回押钱，补了一条渡船。','认领的人来了两个，只好把赔款分开。'],
  ['factionTension',4,'两种颜色的界桩','牧羊女','一夜工夫，界桩都给人刷成了红色。','底下那层蓝漆还没干。两边都来过了。',
    '羊群明早下山。两边都说踩过漆线要交钱。','请两边到旧水槽前认界。','先借一条路，春天再量。',
    '两村各让出半个水槽，羊群喝上了水。','羊群下了山，借条上多了两个手印。'],
  ['tradeShortage',1,'两张盐引','账房先生','一张盐引换一袋。门外两个老太太拿的都是第十九号。','两张引纸上的虫眼能对上。开票的人把纸叠在一起写了。',
    '他娘病了。昨夜他把给寡妇的盐分了一半，拿去换药。','让他按药钱签张欠单，把盐退足。','请行会把十九号拆成两份，摊给全街。',
    '老太太收足了盐，账房把自己的算盘送进当铺。','每家都少了小半把盐。粥棚先把咸菜撤了。'],
  ['tremor',1,'倒着走的磨盘','磨坊主','我爹葬在磨坊后头。他下葬那天起，这水就没倒流过。','石缝里挤出一片湿树皮，上面有篱笆钉。',
    '上游决了道口子。水往村里去，磨盘这才转了向。','抬起水闸，把水引进磨坊。','撬开旧渠的挡板，淹掉牧草地。',
    '屋里的面袋都湿了。磨坊主坐在屋顶上数过桥的人。','羊倌把羊赶上了桥。磨坊替他留了一季麸皮。'],
  ['migration',1,'一枚青壳蛋','采苇人','今年北边飞来的雁，全落在晒网的木架上。','木架底下压着一枚青壳蛋。苇荡里连个窝也没有。',
    '苇子是我割的。村里等它盖房，雁也等着。','用新苇子在浅湾搭浮巢。','把木架让给雁，去别处晒网。',
    '青壳蛋孵了。新屋漏雨，屋主提着盆来找采苇人。','渔网挂上了村口的树，头一夜就缠住了两辆车。'],
  ['monsterPopulation',9,'敲空桶的人','牧童','我敲十下，它们就从坡上下来。你站远点。','桶背沾着细白毛。地上的脚印到草垛旁就断了。',
    '去年冻死了两只小兽。他把剩下的养在草垛里，母兽一直没走。','领着母兽去接幼崽。','叫牧人把这一带圈起来，另找草场。',
    '空桶在山路上滚了半里。傍晚，大蹄印旁添了四个小坑。','羊群换了山头。牧童留在这边看守新篱笆。'],
  ['routeDisruption',1,'背篓里的印泥','驿站女工','过山的驿袋只回来一只，印泥还没干。','封口打了两回结。里层缝着一张写满小名的布条。',
    '前站的人还活着。他们拿下月的工钱，雇了条小船来接家小。','把船费记到驿站账上，等站长回来再说。','沿河去找船夫，叫他多跑一趟。',
    '孩子们先上了岸。站长回来，收走了女工的印章。','第二船捎回了信袋。家书全湿了，封印还在。'],
  ['factionTension',4,'同一天的两场葬礼','抬棺人','两村的队伍都要从这座桥过。棺材头碰头，谁也不肯退。','两口棺材上系的是同一匹蓝布，断口能拼起来。',
    '死的是兄弟。两家分田以后，连埋骨头也要争个先后。','拆下桥栏，让两家并排走。','请长嫂先过桥，把两段布缝起来。',
    '兄弟俩并排过了桥。下个月修桥，两家各出了四个人。','蓝布从桥头铺到桥尾。长嫂说地界的事等明天。'],
];

// Each complete rotation visits every eligible incident once under stable pressure.
// The admission gate also walks the entire set instead of sampling random outputs.
export const localSignals=[...new Set(beats.map(b=>b[0]))];
export const incidentCount=key=>beats.filter(b=>b[0]===key).length;

const evidence={
  tradeShortage:['把账簿和实物放在一块儿。','缺的那一份落在谁手里？','commonwealth_copperanvil'],
  tremor:['带我去听听水声。','水往哪儿走了？','commonwealth_copperanvil'],
  migration:['去看看它们落脚的地方。','这几天谁来过这里？','concord_emerald_bough'],
  monsterPopulation:['别动，我去看脚印。','还有小的躲在附近？','concord_emerald_bough'],
  routeDisruption:['让我瞧瞧封记。','上游还有谁在等？','kingdom_greyharbor_south'],
  factionTension:['两边的东西都拿来看看。','他们上回见面是什么时候？','kingdom_morningstar'],
};

export function composeLocalQuest({worldSeed,context,sequence,previous=null}) {
  const active=beats.filter(([key,n])=>context.worldState?.[key]>=n);
  if(!active.length) return null;
  const rng=new DeterministicPrngStream(JSON.stringify([worldSeed,context.regionId,sequence]));
  const rotation=new DeterministicPrngStream(JSON.stringify([worldSeed,context.regionId,'incidents'])).shuffle(active);
  let index=sequence%rotation.length;
  if(rotation[index][2]===previous) index=(index+1)%rotation.length;
  const [key,value,title,role,hook,complication,twist,left,right,endA,endB]=rotation[index];
  const [inspect,ask,faction]=evidence[key];
  const who=rng.pick(['罗杏','邓舟','孟榆','柴午','周棠','葛秋']);
  const id='local_'+sequence.toString(36)+'_'+rng.nextUint32().toString(36);
  const where=rng.pick(['roadside','nearby']);
  return validateBlueprint(story({id,title,tier:'emergent_local',
    trigger:{regions:[context.regionId],worldStatePredicates:[{key,op:'gte',value}]},
    cast:[actor('witness',who,role,'记得每笔欠账，谈钱时从不看人。',where,'hook')],
    scenes:[scene('site',where,ledger),scene('trace','nearby','c2_relic_e_wayfarer_canvas_fold_pouch')],
    beats:[
      ['hook','dialogue','site','witness',hook,[['walk',inspect,'complication']]],
      ['complication','investigation','trace','witness',complication,[['ask',ask,'twist']]],
      ['twist','choice','trace','witness',twist,[['first',left,'public'],['second',right,'private']]],
    ],
    endings:[['public',endA,'rew_lif_t0_stone_hearth_sourdough',faction,2,-.025],
      ['private',endB,'rew_skl_t1_river_channel_masonry',faction,1,.01]],
  }));
}
