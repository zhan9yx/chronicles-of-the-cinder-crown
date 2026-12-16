import { INPUT_ACTIONS } from '../input/KeyBindingMap.js';
import { chooseIntent } from '../input/prompts/IntentPriority.js';
import { projectPrompts } from '../input/prompts/PromptProjection.js';

const interact=INPUT_ACTIONS.INTERACT;
const primary={seat:'sit',rest:'rest',station:'begin',counter:'trade',clue:'inspect',text:'read',
  resource:'gather',passenger:'board',helm:'pilot',water:'draw',door:'open',control:'activate',light:'light'};

// A prompt is always derived from the same candidate as the actual press.
// Item selection and recipe choice require explicit parameters from the UI.
export function interiorIntents(game,hero,controller) {
  const world=game.atomicWorld;
  const active=world?.current(hero.id);
  const legacy=controller?.getActiveSessionForActor?.(hero.id) ??
    (hero.activeSocketId && controller?.handleKeyFInteraction && !controller.getActiveSessionForActor
      ? {socketId:hero.activeSocketId}:null);
  const context={activeSocketId:active?.socketId??legacy?.socketId??hero.activeSocketId,
    inCombat:game.combat?.inCombat,modalOpen:game.inputRouter?.stack?.isModalActive?.(),
    fishingOverlayOpen:game._fishingOverlayOpen,inTitleFlythrough:game.inTitleFlythrough};
  const candidates=[];
  function add(layer,intentId,targetId,run,distanceM=0) {
    candidates.push({actionId:interact,layer,intentId,targetId,labelKey:intentId,run,
      enabled:true,priority:0,distanceM});
  }
  function selectStock(offer,socketId,distanceM) {
    if (world.options.choose) return add('interaction','choose_item',socketId,
      ()=>world.options.choose(offer)??false,distanceM);
    const {hostId,portId,kind,verbs}=offer;
    if (kind!=='fuel' || !verbs.includes('deposit')) return;
    const itemId=world.facility.fuelItem(hostId,portId);
    if (itemId) add('interaction','stoke',socketId,()=>world.request(hero.id,
      {hostId,portId,verb:'deposit',args:{itemId,quantity:1}}),distanceM);
  }
  if (active) add('exit','leave',active.socketId,()=>world.request(hero.id,{
    hostId:active.hostId,portId:world.authority.rolePort(hero.id)??active.portId,verb:'leave'}));
  else if (legacy) add('exit','leave',legacy.socketId,()=>controller.handleKeyFInteraction(hero));
  else {
    if (game.seedQuestRuntime && !game.multiplayerRuntime?.session?.roomId &&
        (game.seedQuestRuntime.canInteract?.(hero)??true))
      add('quest','inspect','quest',()=>{
        const quest=game.seedQuestRuntime;
        const used=quest.interact(hero);
        if (used || quest.canInteract || !controller?.handleKeyFInteraction) return used;
        return controller.handleKeyFInteraction(hero,{maxRangeM:2.6});
      });
    const plant=world?.plants?.nearest(hero);
    if (plant) add('interaction','gather',plant.socketId,()=>world.request(hero.id,plant.intent),plant.distanceM);
    const site=world?.exterior?.nearest(hero);
    if (site) {
      const {hostId,portId,kind,verbs}=site.offer;
      const active=world.facility.active(hostId,portId);
      const verb=active ? {control:'reset',light:'extinguish'}[kind] : primary[kind];
      if (verbs.includes(verb)) add('interaction',verb,site.socketId,
        ()=>world.request(hero.id,{hostId,portId,verb}),site.distanceM);
      else selectStock(site.offer,site.socketId,site.distanceM);
    }
    const hit=controller?.findNearestInteractableFurniture?.(hero.position,hero.yaw,2.6,{floorId:hero.floorId});
    const row=hit && controller.getPlacedFurniture(hit.instanceId);
    if (row?.atomicHost && world) {
      const hostId=row.instanceId;
      const offer=world.offer(hero.id,hostId,hit.socketId);
      if (offer) {
        const {portId,kind}=offer;
        const port=offer.port;
        const part=controller.articulated.bindings.get(hostId)?.parts.get(port.node);
        const reverse={control:'reset',light:'extinguish',door:'close'}[kind];
        const verb=kind==='storage'?(part?.open?'close':'open'):
          reverse && world.facility?.active(hostId,portId)?reverse:primary[kind];
        if (verb && offer.verbs.includes(verb))
          add('interaction',verb,hit.socketId,()=>world.request(hero.id,{hostId,portId,verb}),hit.distanceM);
        else selectStock(offer,hit.socketId,hit.distanceM);
      }
    } else if (controller && !row?.atomicHost && (hit || !controller.findNearestInteractableFurniture))
      add('interaction','furniture',hit?.socketId??'legacy',()=>controller.handleKeyFInteraction(hero,{maxRangeM:2.6}),hit?.distanceM);
  }
  const selected=chooseIntent({actionId:interact},candidates,context);
  const hints=game.inputRouter?.getActiveKeyHints?.({includeMouse:false})??[];
  return {winner:selected.winner,prompts:projectPrompts(candidates,context,hints)};
}

const labels={stoke:'添柴',leave:'结束互动',inspect:'查看线索',choose_item:'选择物品',sit:'坐下',rest:'休息',
  begin:'使用工作台',trade:'交易',read:'阅读',gather:'采集',board:'登乘',pilot:'驾驶',
  draw:'取水',open:'打开',close:'关闭',activate:'启动',light:'点燃',reset:'复位',extinguish:'熄灭'};

export function nearbyIntent(game,hero) {
  const ctrl=game.interiorFurnitureController;
  const {winner,prompts}=interiorIntents(game,hero,ctrl?._disposed?null:ctrl);
  const prompt=prompts[0];
  if (!prompt || !winner || !Object.hasOwn(labels,winner.intentId)) return null;
  return {category:'interaction',keyHint:prompt.binding,promptBodyZh:labels[winner.intentId],
    distanceMeters:winner.distanceM,raw:{intentId:winner.intentId,targetId:winner.targetId}};

}
