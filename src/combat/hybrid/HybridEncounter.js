import { getAction } from '../CombatActionRegistry.js';
import { CombatActionPipeline } from './CombatActionPipeline.js';
import { CombatClockController } from './CombatClockController.js';
import { createEncounterCatalog, combatActor } from './EncounterSkills.js';
import { availableSkills } from './HybridSkillCatalog.js';

const reject = (code,reasonZh) => ({ok:false,code,reasonZh});
const budgets = {action:'actionsRemaining',bonus:'bonusActionsRemaining',reaction:'reactionsRemaining',movement:'moveRemainingMeters'};

// One per encounter. The epoch is a control/encounter revision, never the service's
// per-hit revision. Otherwise one hit cancels every other windup on the next frame.
export class HybridEncounter {
  constructor({combat, epoch = 0, mode = 'TURN_BASED', catalog = createEncounterCatalog(),
    control = () => null, impact, onRound, contact = () => true, commandScope = 'live'}) {
    this.combat = combat;
    this.epoch = epoch;
    this.catalog = catalog;
    this.clock = new CombatClockController({mode});
    this.control = control;
    this.sequence = 0;
    this.commandScope = commandScope;
    this.onRound = onRound;
    this.pipeline = new CombatActionPipeline({
      catalog, readActor:id=>this.actor(id),
      combat:{
        getBudgetSnapshot:id=>combat.getBudgetSnapshot(id),
        effectiveCost:(id,skill)=>this.effectiveCost(id,skill),
        getCombatant:id=>combat.getCombatant(id),
        move:command=>combat.move(command),
        resolveAction:request=>{
          const resolve = () => combat.resolveAction(request);
          return impact ? impact(request,resolve) : resolve();
        },
      },
      contact:(intent,frame)=>({touching:combat.engine.inCombat && contact(intent,frame)}),
      // The pipeline's queue is the exclusive reservation. Never debit the actor twice.
      reserve:i=>({ok:true,value:i.commandId}), release() {}, settle() {},
      advanceRound:()=>this.advanceRound(),
    });
  }

  get mode() { return this.clock.mode; }
  get turnBased() { return this.mode === 'TURN_BASED'; }
  get busy() { return this.pipeline.queue.size > 0; }

  actor(id) {
    const actor = combatActor(this.combat.getCombatant(id),this.control(id));
    const state = this.pipeline.extensions.get(id);
    if (state && actor) {
      actor.link = state.link;
      actor.brokenParts = [...new Set([...actor.brokenParts,...state.brokenParts])];
    }
    return actor;
  }

  effectiveCost(id,skill) {
    const def = getAction(skill.actionId);
    return this.combat.engine.getEffectiveActionCost(this.combat.getCombatant(id),
      {actionCost:skill.cost,rogueBonusAction:def?.rogueBonusAction});
  }

  ready(id,skillId) {
    const actor = this.actor(id), skill = this.catalog.get(skillId);
    if (!actor || !skill || !availableSkills([skill],actor).length) return false;
    if (this.turnBased && skill.cost !== 'reaction' && this.combat.engine.getActiveCombatant()?.id !== id) return false;
    const key = budgets[this.effectiveCost(id,skill)];
    return (!key || this.combat.getBudgetSnapshot(id)[key] > 0) &&
      !this.pipeline.cooldownRounds(id,skillId) &&
      ![...this.pipeline.queue.values()].some(e=>e.intent.actorId===id);
  }

  submit({commandId,actorId,skillId,targetIds = [],targetPoint = null,priority = 0,partId,comboActorIds}) {
    if (!this.combat.engine.inCombat) return reject('NOT_IN_COMBAT','战斗已结束。');
    const skill = this.catalog.get(skillId);
    if (!skill) return reject('UNKNOWN_ACTION','没有对应的战斗动作。');
    if (this.turnBased && skill.cost !== 'reaction' && this.combat.engine.getActiveCombatant()?.id !== actorId)
      return reject('NOT_ACTORS_TURN','请等到自己的回合。');
    const point = targetPoint && {x:targetPoint.x,y:targetPoint.y ?? 0,z:targetPoint.z};
    return this.pipeline.submit({
      commandId:commandId ?? this.nextId(),actorId,skillId,targetIds,targetPoint:point,priority,
      ...(partId ? {partId} : {}), ...(comboActorIds ? {comboActorIds} : {}),
      expectedRevision:this.epoch,simMs:this.clock.simMs,
    });
  }

  nextId() { return this.commandScope+':'+this.epoch+':'+(++this.sequence); }

  move(actorId,pos) {
    return this.pipeline.move({commandId:this.nextId(),actorId,targetPos:{x:pos.x,y:pos.y,z:pos.z},
      enforceTurnOrder:this.turnBased,clampToBudget:true});
  }

  advanceRound() {
    const {engine} = this.combat;
    // Drive each turn boundary once, including condition expiry, surface effects and death.
    const round = engine.round;
    for (let i=0; i<engine.turnOrder.length && engine.inCombat; i++) {
      if (!this.combat.advanceTurnOnce({expectedTurnId:this.combat.getCurrentTurnId()}).advanced) break;
    }
    if (engine.round > round) this.onRound?.(engine.round-round);
  }

  step(ms) {
    const planning = this.mode==='ACTIVE_PAUSE' || (this.turnBased && !this.busy);
    const frame = this.clock.advance(ms,{planning});
    const result = this.pipeline.step({...frame,revision:this.epoch},this.mode);
    return {...result,...frame};
  }

  // A turn command is atomic on the wire. Clients replay its timeline for presentation.
  resolveTurn(request) {
    if (!this.turnBased || this.busy) return reject('BUSY','还有动作尚未结束。');
    const submitted = this.submit(request);
    if (!submitted.ok) return submitted;
    const frame = this.step(Math.max(1,submitted.value.endMs-this.clock.simMs));
    const receipt = frame.receipts[0];
    if (!receipt) return reject('INTERRUPTED','动作已被打断。');
    return {ok:receipt.ok,receipt,timeline:frame.timelines[0]};
  }

  serialize() {
    return {epoch:this.epoch,sequence:this.sequence,clock:this.clock.serialize(),pipeline:this.pipeline.serialize()};
  }

  restore(save) {
    if (save.epoch!==this.epoch || !Number.isSafeInteger(save.sequence) || save.sequence<0 ||
        save.clock.data.simMs!==save.pipeline.data.simMs ||
        save.pipeline.data.revision!==null && save.pipeline.data.revision!==this.epoch)
      throw TypeError('Inconsistent encounter snapshot');
    const clock = new CombatClockController();
    clock.restore(save.clock);
    this.pipeline.restore(save.pipeline);
    this.clock = clock;
    this.sequence = save.sequence;
  }

  dispose() { this.pipeline.dispose(); }
}
