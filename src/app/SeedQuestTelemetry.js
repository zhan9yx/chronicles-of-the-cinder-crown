import { getSkillBonus } from '../rules/DnD5eCombatAndSpells.js';
import { skills,items as itemNames } from '../domain/quests/seed/QuestVoice.js';
import { factions } from '../domain/quests/seed/SeedQuestSchema.js';
import { port } from '../domain/quests/seed/StoryBuilder.js';

export function weatherAt(game) {
  const id=game._getActiveV18WeatherId();
  if(/snow|blizzard/.test(id)) return 'snow';
  if(/storm|thunder|tempest/.test(id)) return 'storm';
  if(/rain|drizzle/.test(id)) return 'rain';
  return /fog|mist/.test(id)?'fog':'clear';
}

export function localHub(world,p) {
  const graph=world.macroGraph;
  if(graph.classifyTopologyLayerAt(p.x,p.z)!=='L0_fixed_core') return null;
  const distance=h=>Math.hypot(p.x-h.worldOrigin.x,p.z-h.worldOrigin.z);
  return graph.fixedCoreHubs.reduce((best,h)=>!best||distance(h)<distance(best)?h:best,null);
}

export function gameHour(game) {
  return (game.worldClock?.getCalendarDate?.().day??game.dayCount)*24+game._resolveAuthoritativeHourOfDay();
}

function pressures(game,p,weather,hour) {
  const near=(e,r)=>Math.hypot((e.position?.x??e.x)-p.x,(e.position?.z??e.z)-p.z)<r;
  const fauna=(game.faunaManager?.entities||[]).filter(e=>e.alive&&!e.isTamed&&near(e,90));
  const traffic=game.worldDirector.getLiveCaravanTrafficSnapshot?.()?.convoys||[];
  const market=game._resolveCurrentSettlementMarketId?.();
  const news=(game.tradeSystem?.getActiveMarketNews?.()||[]).filter(n=>!market||n.affectedMarkets.includes(market));
  const shortage=news.filter(n=>n.buyMultiplierMod>1.1);
  return {
    lowTide:Number(hour%12<3),
    monsterPopulation:fauna.filter(e=>e.hostileFactionId).length,
    migration:Number(fauna.filter(e=>e.aiState==='herd_roam'||e.aiState==='migrate').length>=6),
    factionTension:Math.max(0,...factions.map(id=>-(game.factionStandingService?.getInternalStandingScore(id)||0))),
    tradeShortage:shortage.length,
    routeDisruption:Number(traffic.some(e=>near(e,180)&&(weather==='storm'||e.underAmbush)) ||
      news.some(n=>/blockade|bandit|washout/.test(n.id))),
    ...game.seedQuestWorldSignals,
  };
}

const aliases={
  good_daily_salt_hardtack:'rations',ration:'rations',tool_pine_resin_torch:'torch',tool_torch_lit:'torch',
  tool_marsh_antidote_draught:'antidote',alch_antidote_miasma_draught:'antidote',potion_antidote_miasma_draught:'antidote',
  lockpicks:'lockpick',tool_lockpick_piton_kit:'lockpick',tool_fine_lockpick_needles:'lockpick',fine_lockpick_set:'lockpick',
  grappling_hemp_rope_coil:'rope',
};

/** Use the same proficiency bonuses as tactical checks. Nature uses Wisdom. */
export function adventurerChecks(hero,inventory=[]) {
  const bonuses={};
  for(const skill of Object.keys(skills)) {
    const base=skill==='nature'?Math.floor(((hero.abilities?.WIS??10)-10)/2):
      getSkillBonus(hero,skill==='might'?'athletics':skill);
    bonuses[skill]=Number.isFinite(hero.skills?.[skill])?hero.skills[skill]:base;
  }
  const items=Object.create(null),tags=new Set();
  for(const item of inventory??[]) {
    const count=Number(item.qty??item.quantity??item.count??1);
    if(!Number.isFinite(count)||count<=0) continue;
    const keys=new Set();
    for(const tag of item.tags||[]) tags.add(tag);
    for(const id of [item.itemId,item.id,item.definitionId,...(item.tags||[])]) {
      if(typeof id!=='string') continue;
      if(Object.hasOwn(aliases,id)) keys.add(aliases[id]);
      for(const key of Object.keys(itemNames)) {
        if(id===key || id.endsWith('_'+key) || id==='itm_'+key+'_kit') keys.add(key);
      }
    }
    for(const key of keys) items[key]=(items[key]??0)+count;
  }
  return {skills:bonuses,items,itemTags:[...tags]};
}

/** Private input to the evaluator. Only the resulting dialogue can cross the HUD boundary. */
export function readQuestContext(game,hero,passportId,events) {
  const position=hero.position, world=game.worldDirector, hour=gameHour(game), h=hour%24;
  const hub=localHub(world,position);
  const regionId=hub?.hubId||'wilderness';
  const weather=weatherAt(game);
  const fortune=game.rareEncounterEngine.exportPrivateFortuneForPersistence(passportId);
  const hiddenLuck=Math.max(0,Math.min(1,.5+fortune.baseLuck*.5+fortune.blessingShift*.25+fortune.karmaStreak*.1));
  const policy=game.getActiveRealmPolicy({worldPos:position,hubId:regionId});
  return {hour,regionId,weather,position,hub,waterY:3.8,previewDiscovery:true,playerProfile:{hiddenLuck},
    privateWorld:policy.realmScope==='private_outer_world' && game._resolveActiveOwnerPassportId()===passportId,
    biome:regionId===port?'ocean_coast':world.macroGraph.sampleMacro(position.x,position.z).macroZone,
    timeOfDay:h<5||h>=20?'night':h<8?'dawn':h<17?'day':'dusk',
    recentBehaviors:Object.keys(events).filter(k=>hour>=events[k]&&hour-events[k]<24),
    worldState:pressures(game,position,weather,hour),...adventurerChecks(hero,game.inventory)};
}

/** Deliberately separate player telemetry from the director's private roll stream. */
export function questHudTelemetry(binder) {
  return binder.getTrackedQuestHud();
}
