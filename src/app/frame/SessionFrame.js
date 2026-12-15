import { FramePhases } from './FramePhases.js';
import { tickSeedQuests } from '../SeedQuestRuntimeAdapter.js';
import { tickUnifiedWorld } from '../UnifiedWorldRuntime.js';

// Keep movement and terrain sampling between the scheduler and the scene.
// The second half can only consume the ticket issued by this session's first half.
export function createSessionFrame(game) {
  let pending=null;
  const steps=new FramePhases({steps:{
    clock({dtSec}) {
      if (game.worldClock && !game.worldClock.disposed) game.worldClock.tick(dtSec);
    },
    simulation({frameId,dtSec}) { game._beginSessionFrame(frameId,dtSec); },
    quests() { pending.quests=true; },
    world() { pending.world=true; },
    presentation(frame) { pending.frame=frame; },
  }});
  return {
    begin(frameId,dtSec) {
      const room=game.multiplayerRuntime?.session;
      const coop=game.coopSession;
      const networkClock=coop?.joinedRoom && coop.worldClock===game.worldClock;
      const authority=room?.roomId ? room.role==='host'?'host':'guest' : 'solo';
      const reasons=game.worldClock?.getActivePauseReasons?.();
      const previous=pending;
      pending={};
      const pass=steps.run({sessionId:game._activeSessionId??(game.party?.[0] && game.worldClock?'local':null),frameId,dtSec,authority,
        paused:reasons?.some(k=>k!=='combat_freeze')??Boolean(game.worldClock?.isPaused?.()),
        underground:Boolean(game.labyrinthController?.isInsideLabyrinth?.()),
        inTitle:Boolean(game.inTitleFlythrough),simMs:game.unifiedWorld?.simMs??0,
        owner:networkClock?{clock:'network'}:{}});
      if (!pending.frame) pending=previous;
      return pass;
    },
    finish(frameId,hero,underground) {
      const f=pending?.frame;
      if (!f || f.frameId!==frameId || f.sessionId!==(game._activeSessionId??'local')) return false;
      const {quests,world}=pending;
      pending=null;
      if (game.inTitleFlythrough || f.inTitle) return false;
      const online=game.multiplayerRuntime?.session?.roomId;
      if (quests && !online) tickSeedQuests(game,f.dtSec,hero,underground);
      // Room reconciliation, paused camera and hiding underground actors are presentation work.
      if (online || world || underground || game.unifiedWorld) {
        tickUnifiedWorld(game,f.dtSec,underground,Boolean(online || f.paused || !world || underground));
      }
      return true;
    },
    dispose(){ pending=null; steps.dispose(); },
  };
}
