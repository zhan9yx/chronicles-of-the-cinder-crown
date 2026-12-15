// The host adjudicates the turn. Replicas consume public snapshots only, with
// no second roll, local reward, quest transition or synthetic NPC connection.
export class OnlineCombatView {
  constructor(game,session) {
    this.game=game;
    this.session=session;
    this.unsubscribe=session.onSyncFrame(()=>this.refresh());
    this.refresh();
  }

  refresh() {
    const g=this.game;
    const summary=this.session.getCombatProjection(this.version);
    if (!summary) return;
    this.version=summary.version;
    const s=summary.combat;
    // A companion can finish a fight before the first human turn. The first
    // packet is then also the last, and still owns the final poses and HP.
    if (!s.inCombat && !this.state?.inCombat && !s.encounterId) return;
    const previous=this.state;
    this.state=s;
    const entities=new Map(g.worldEntities.map(e=>[e.id,e]));
    for (const u of Object.values(s.combatants)) {
      const entity=entities.get(u.id===this.session.localActorId?g.party[0].id:u.id);
      if (!entity?.unit) continue;
      Object.assign(entity.unit,{hp:u.hp,maxHp:u.maxHp,position:{...u.position}});
      entity.mesh.position.copy(u.position);
      if (u.hp<=0) entity.animState='dead';
    }
    for (const t of s.raid?.timelines ?? []) {
      const e=entities.get(t.actorId===this.session.localActorId?g.party[0].id:t.actorId);
      if (e && e.unit?.hp>0) {
        e.animState=t.clip;
        e.animTimer=(t.endMs-t.startMs)/1000;
      }
    }
    if (s.inCombat && !previous?.inCombat) g.renderer3d?.enterTacticalCombatCamera?.({
      center:g.party[0].position,combatants:Object.values(s.combatants).map(u=>u.position),
    });
    if (!s.inCombat && previous?.inCombat) g.renderer3d?.exitTacticalCombatCamera?.();
    g._syncHud?.();
  }

  get active() { return this.state?.inCombat===true; }

  hud() {
    const s=this.state;
    return {active:true,round:s.round,currentActorId:s.activeCombatantId,
      isPlayerTurn:s.activeCombatantId===this.session.localActorId,difficultyMode:this.game.difficultyMode,
      order:s.initiativeOrder.map(id=>s.combatants[id]).filter(Boolean).map(u=>({
        ...u,name:this.game.worldEntities.find(e=>e.id===u.id)?.name ?? u.id,isEnemy:u.team==='enemy',
      }))};
  }

  async send(command,payload={}) {
    if (this.pending || !this.session.roomId) return;
    this.pending=true;
    try {
      const result=await this.session.submitCommand('combat/'+command,payload);
      if (!result.ok) this.game.hud?.showRegionBanner('未能执行',result.message);
      return result;
    } catch {
      this.game.hud?.showRegionBanner('房间暂时失去响应','等待房主同步后再行动。');
    } finally { this.pending=false; }
  }

  begin(foes) {
    if (this.active || this.session.role!=='host') return;
    return this.send('start',{enemies:foes.map(u=>({id:u.id,name:u.name,archetypeId:u.archetypeKey,
      hp:u.hp,maxHp:u.maxHp,position:{...u.position},floorId:u.floorId ?? 0}))});
  }

  dispose() {
    this.unsubscribe();
    if (this.active) this.game.renderer3d?.exitTacticalCombatCamera?.();
  }
}
