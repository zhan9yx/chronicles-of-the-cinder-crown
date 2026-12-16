import { families } from '../ai/ecology/FamilyCatalog.js';
import { WildPopulation } from '../ai/ecology/families/WildPopulation.js';
import { AnimalBonds } from '../ai/ecology/families/AnimalBonds.js';
import { planCampDuties } from '../ai/ecology/families/CampDuties.js';
import { FamilyVisuals } from '../core/creature_motion/FamilyVisuals.js';
import { declaredLooks } from '../core/creature_motion/FamilyCoverage.js';

// Positions, care decisions and site rosters enter from the authority only.
// A reference illustration on a world card does not certify a fitted rig.
export class FamilyRuntime {
  constructor(ports,roll) {
    this.ports=ports;
    this.roll=roll;
    this.attention=new Map();
    this.attentionTick=-1;
    this.wild=new WildPopulation({profiles:families.wild,roll,
      reachable:ports.wildReachable??(()=>false),observe:ports.observeWild});
    // Initial authoring data only. A restored population owns its resident IDs
    // and must not be repopulated on each tick or when a depleted site reloads.
    for (const {site,roster} of ports.wildSites??[]) this.wild.mount(site,roster);
    this.bonds=new AnimalBonds({profiles:families.domestic,roll,
      canReach:ports.animalReachable??(()=>false),canCare:ports.canCare??(()=>false)});
    this.installVisuals(ports.familyEntries??[],ports.familyChannels);
  }

  installVisuals(entries,channels) {
    const ports=this.ports;
    const models=entries.map(entry=>({entry,matches:declaredLooks(families.byCard[entry.creatureFamily.id],entry)}));
    this.visuals=new FamilyVisuals({resolveEntry:ports.resolveFamily??(look=>models.find(m=>m.matches(look))?.entry),
      activityFor:id=>this.attention.get(id),wear:ports.fitCreature,channels});
    this.hasModels=Boolean(models.length || ports.resolveFamily);
  }

  duties(roster,frame,reachable) {
    const spec=families.camps[roster.appearances[0]?.speciesId];
    if (!spec) return [];
    return planCampDuties({spec,roster,frame:{...frame,reachable},anchors:roster.spawn.anchors,roll:this.roll});
  }

  visual(appearance,lod) {
    const spec=families.profiles[appearance.speciesId];
    if (!this.hasModels || !spec) return null;
    try { return this.visuals.mount(spec,appearance,lod); }
    catch (error) {
      this.ports.onFamilyGap?.(appearance.actorId,error.message);
      return null;
    }
  }

  step(frame,players) {
    const wild=this.wild.step({...frame,players},this.ports.wildFacts?.(frame)??[]);
    const domestic=this.bonds.step(frame,[...players,...(this.ports.domesticActors?.(frame)??[])]);
    // Guard and listen share a legacy idle slot. Keep their visual intent
    // for this tick only. It grants no senses, actions or persistent state.
    if (frame.dtMs>0 && frame.tick>this.attentionTick) {
      this.attentionTick=frame.tick;
      this.attention.clear();
      for (const batch of [wild,domestic]) for (const {actorId,activity,clip} of batch.decisions)
        if (clip==='idle' && (activity==='guard'||activity==='listen')) this.attention.set(actorId,activity);
    }
    this.ports.onPopulation?.({wild,domestic});
    return {wild,domestic};
  }

  serialize() { return {version:1,wild:this.wild.serialize(),domestic:this.bonds.serialize()}; }

  restore(save) {
    if (save?.version!==1) throw Error('Invalid population version');
    const prev=this.wild.serialize();
    this.wild.restore(save.wild);
    try { this.bonds.restore(save.domestic); }
    catch (error) { this.wild.restore(prev); throw error; }
    this.attention.clear();
    this.attentionTick=-1;
  }

  dispose() {
    this.attention.clear();
    this.bonds.dispose();
    this.wild.dispose();
  }
}
