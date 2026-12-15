import { DeterministicPrngStream } from '../../../world/generation/WorldRngStreams.js';
import { actor,beat,ending,scene,story,relics } from './StoryBuilder.js';
import { validateBlueprint } from './SeedQuestSchema.js';
import { incidents } from './LocalIncidents.js';
import { roadStories } from './LocalRoadStories.js';

const stories=[...incidents,...roadStories];
const signals={
  tradeShortage:[1,'commonwealth_copperanvil'],tremor:[1,'commonwealth_copperanvil'],
  migration:[1,'concord_emerald_bough'],monsterPopulation:[9,'concord_emerald_bough'],
  routeDisruption:[1,'kingdom_greyharbor_south'],factionTension:[4,'kingdom_morningstar'],
};
const packs={relic:relics,food:'pack_c2_culinary_tableware_feasts',craft:'pack_c8_artisan_crafts_music_and_alchemy',
  street:'pack_c10_urban_streets_lanterns_and_clutter'};
const rewards={bread:'rew_lif_t0_stone_hearth_sourdough',provisions:'rew_skl_t2_dry_cure_caravan_provisions',
  captain:'rew_ttl_t1_harbor_seasoned_captain',shawl:'rew_app_t2_whitebirch_dyed_shawl',
  masonry:'rew_skl_t1_river_channel_masonry',boots:'rew_rel_t1_ferryman_oilskin_boots'};

export const localSignals=Object.keys(signals);
export const incidentCount=key=>stories.filter(b=>b.signal===key).length;

/** Rotate complete incidents under stable pressure. A changed signal set may change the next cast. */
export function composeLocalQuest({worldSeed,context,sequence,previous=null}) {
  const active=stories.filter(({signal})=>context.worldState?.[signal]>=signals[signal][0]);
  if(!active.length) return null;
  const rng=new DeterministicPrngStream(JSON.stringify([worldSeed,context.regionId,sequence]));
  const rotation=new DeterministicPrngStream(JSON.stringify([worldSeed,context.regionId,'incidents'])).shuffle(active);
  let index=sequence%rotation.length;
  if(rotation[index].title===previous) index=(index+1)%rotation.length;
  const {signal:key,title,role,trait,hook,trace,twist,leads,a,b,prop,rewards:loot}=rotation[index];
  const [value,faction]=signals[key];
  function resolution(id,[,reaction,journal,rep,price],reward) {
    return ending(id,reaction,journal,rewards[reward],faction,rep,price);
  }
  const who=rng.pick(['布兰姆','米拉','奥德里克','芬恩','赛琳娜','罗兰','梅芙','卡尔']);
  const id='local_'+sequence.toString(36)+'_'+rng.nextUint32().toString(36);
  const where=rng.pick(['roadside','nearby']);
  return validateBlueprint(story({id,title,voiceVersion:3,tier:'emergent_local',
    trigger:{regions:[context.regionId],worldStatePredicates:[{key,op:'gte',value}]},
    cast:[actor('witness',who,role,trait,where,'hook')],
    scenes:[scene('site',where,prop[1],'dry',packs[prop[0]],'prop')],
    beats:[
      beat('hook','dialogue','site','witness',...hook,[['walk',leads[0],'complication'],['guess',leads[1],'twist']]),
      beat('complication','investigation','site','witness',...trace,
        [['ask',leads[3],'twist'],['help',leads[2],'public']]),
      beat('twist','choice','site','witness',...twist,[['first',a[0],'public'],['second',b[0],'private']]),
    ],
    endings:[resolution('public',a,loot[0]),resolution('private',b,loot[1])],
  }));
}
