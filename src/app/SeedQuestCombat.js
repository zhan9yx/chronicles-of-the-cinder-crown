import { ENEMY_TEMPLATES } from '../rules/DnD5eCombatAndSpells.js';

/** Restore the engine's own turn, surfaces and roll state. Keep the live actor
 * references used by party controls and meshes. A changed roster (old saves or
 * a missing roaming participant) can still resume from the target's hit points. */
function resumeBattle(game,state,target) {
  if(!state?.inCombat || !state.combatants.some(u=>u.id===target.id)) return false;
  const actors=new Map(game.party.map(u=>[u.id,u]));
  const meshes=new Map();
  for(const {unit,mesh} of game.worldEntities) if(unit) {
    actors.set(unit.id,unit);
    meshes.set(unit.id,mesh);
  }
  if(!state.combatants.every(u=>actors.has(u.id))) return false;
  const engine=game.combat;
  engine.restoreCombatState(state);
  for(const [id,restored] of engine.combatants) {
    const live=actors.get(id);
    Object.assign(live,restored);
    live.moveRemainingMeters=restored.moveRemainingMeters;
    engine.combatants.set(id,live);
    const {x,y,z}=live.position;
    meshes.get(id)?.position.set(x,y,z);
  }
  if(!game._isHeadless) game.audio?.setMusicMood('combat');
  game.renderer3d?.enterTacticalCombatCamera?.({center:target.position,combatants:state.combatants.map(u=>u.position)});
  game._refreshSurfaceMeshes?.();
  game._syncHud?.();
  game._advanceIfAiTurn?.();
  return true;
}

/** One quest target participates in the normal tactical encounter. The roaming
 * preview is replaced by a pickable actor when the party enters its range. */
export function startQuestCombat(game,{id,position,combat,saved}) {
  const engine=game.combat;
  if(!engine || engine.inCombat || !game.party.some(p=>p.hp>0)) return null;
  const unit=ENEMY_TEMPLATES[combat.archetype==='dire_wolf'?'goblin_iron_raider':combat.archetype](id,{...position});
  Object.assign(unit,{id,name:combat.nameZh,archetypeKey:combat.archetype});
  if(combat.archetype==='dire_wolf') {
    Object.assign(unit,{monsterFamily:'beast',creatureArchetype:'beast',maxHp:28,hp:28,baseAC:13,
      raceId:'beast',classId:'beast',raceName:'野兽',className:'裂颚狼',classShortName:'狼',bio:combat.nameZh,
      meleeWeapon:{name:'撕咬',damageDice:'1d8',ability:'DEX',damageType:'Piercing',range:1.8},
      rangedWeapon:null,knownActions:['basic_melee','act_dash']});
  }
  game._primeUnitV10CombatStats(unit);
  const entity=game._spawnUnitEntity(unit,{kind:'enemy',archetype:combat.archetype});
  let outcome=null;
  function dispose() {
    const index=game.worldEntities.indexOf(entity);
    if(index!==-1) game.worldEntities.splice(index,1);
    entity.mesh.removeFromParent();
    entity.ringMesh?.geometry.dispose();
    entity.ringMesh?.material.dispose();
    if(game.hoveredEntity===entity) game.hoveredEntity=null;
    if(engine.combatants.get(id)===unit) {
      engine.combatants.delete(id);
      if(engine.inCombat && engine.checkEncounterEnd().ended) {
        engine.turnCoordinator.endEncounter({ended:true,winnerFaction:'party_escaped'});
        game._checkCombatVictoryOrDefeat?.();
      }
    }
    game._rebuildInteractableCache?.();
  }
  try {
    game._rebuildInteractableCache?.();
    const resumed=resumeBattle(game,saved?.tactical,unit);
    if(!resumed) game._beginCombatEncounterWithNearby(position,12);
    if(engine.combatants.get(id)!==unit) throw Error('Encounter did not bind '+id);
    if(!resumed && Number.isFinite(saved?.hp)) unit.hp=Math.max(0,Math.min(unit.maxHp,saved.hp));
  } catch(error) {dispose();throw error;}
  // Capture the result before exploration revives downed party members.
  // A save between the last hit and the next tick must remain read-only.
  function poll(commit=true) {
    if(outcome) return outcome;
    if(engine.combatants.get(id)!==unit) return 'defeat';
    const status=engine.checkEncounterEnd();
    if(engine.inCombat && !status.ended) return null;
    const result=unit.hp<=0 && status.winner==='party'?'victory':'defeat';
    if(commit) {
      outcome=result;
      if(engine.inCombat) engine.turnCoordinator.endEncounter(status);
      entity.removed=true;
    }
    return result;
  }
  function snapshot() {
    const result=poll(false);
    return {hp:unit.hp,outcome:result,tactical:result?null:engine.serializeCombatState()};
  }
  return {poll,dispose,snapshot,get pending(){return outcome===null;}};
}
