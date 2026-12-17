import { families } from '../ai/ecology/FamilyCatalog.js';
import { WildPopulation } from '../ai/ecology/families/WildPopulation.js';
import { AnimalBonds } from '../ai/ecology/families/AnimalBonds.js';
import { planCampDuties } from '../ai/ecology/families/CampDuties.js';
import { FamilyVisuals } from '../core/creature_motion/FamilyVisuals.js';
import { declaredLooks } from '../core/creature_motion/FamilyCoverage.js';
import { compileBodyBindings, sortBodyGaps } from '../core/creature_motion/BodyBindings.js';

// Positions, care decisions and site rosters enter from the authority only.
// A reference illustration on a world card does not certify a fitted rig.
export class FamilyRuntime {
  constructor(ports,roll) {
    this.ports=ports;
    this.roll=roll;
    this.attention=new Map();
    this.attentionTick=-1;
    this.wild=new WildPopulation({profiles:families.wild,roll,worldId:ports.worldId,
      reachable:ports.wildReachable??(()=>false),observe:ports.observeWild,
      effective:ports.effective??null,sightProbe:ports.sightProbe??null,
      chooseIntent:typeof ports.chooseIntent==='function'?ports.chooseIntent:null,
      domainId:ports.domainId,floorId:ports.floorId});
    // Initial authoring data only. A restored population owns its resident IDs
    // and must not be repopulated on each tick or when a depleted site reloads.
    for (const {site,roster} of ports.wildSites??[]) this.wild.mount(site,roster);
    this.bonds=new AnimalBonds({profiles:families.domestic,roll,
      canReach:ports.animalReachable??(()=>false),canCare:ports.canCare??(()=>false)});
    this.bodyBindings=ports.bodyBindings && typeof ports.bodyBindings.resolve==='function'
      ? ports.bodyBindings
      : compileBodyBindings(ports.bodyBindings??[]);
    this.gaps=sortBodyGaps([]);
    this.installVisuals(ports.familyEntries??[],ports.familyChannels);
  }

  installVisuals(entries,channels) {
    const ports=this.ports;
    const list=Array.isArray(entries)?entries:[];
    const models=[], gaps=[], seen=new Set();
    for (const entry of list) {
      if (!entry || typeof entry!=='object') {
        gaps.push({scope:'entry',target:null,reason:'invalid_entry',detail:'family entry must be an object'});
        continue;
      }
      const id=typeof entry.id==='string' && entry.id.trim()?entry.id.trim():null;
      if (id && seen.has(id)) {
        gaps.push({scope:'entry',target:id,reason:'duplicate_entry',detail:`duplicate family entry ${id} ignored`});
        continue;
      }
      if (id) seen.add(id);
      if (typeof entry.createInstance!=='function') {
        gaps.push({scope:'entry',target:id,reason:'missing_create_instance',
          detail:'entry lacks createInstance; use buildVisual only and skip bulk pack load'});
      }
      if (typeof entry.buildVisual!=='function') {
        gaps.push({scope:'entry',target:id,reason:'missing_build_visual',detail:'entry lacks buildVisual factory'});
        continue;
      }
      const familyId=entry.creatureFamily?.id;
      const spec=typeof familyId==='string'?families.byCard[familyId]:null;
      if (!spec) {
        gaps.push({scope:'entry',target:id,reason:'unknown_family',detail:`unknown creatureFamily ${String(familyId)}`});
        continue;
      }
      try {
        models.push({entry,matches:declaredLooks(spec,entry)});
      } catch (error) {
        gaps.push({scope:'entry',target:id,reason:'invalid_family_looks',detail:error.message});
      }
    }
    this.gaps=sortBodyGaps(gaps);
    this.visuals=new FamilyVisuals({
      resolveEntry:ports.resolveFamily??(look=>models.find(m=>m.matches(look))?.entry),
      activityFor:id=>this.attention.get(id),wear:ports.fitCreature,channels,bodyBindings:this.bodyBindings,
    });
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

  noteAttention(frame,decisions) {
    if (!Array.isArray(decisions) || !(frame?.dtMs>0)) return;
    if (frame.tick>this.attentionTick) {
      this.attentionTick=frame.tick;
      this.attention.clear();
    } else if (frame.tick<this.attentionTick) {
      return;
    }
    for (const {actorId,activity,clip} of decisions)
      if (clip==='idle' && (activity==='guard'||activity==='listen')) this.attention.set(actorId,activity);
  }

  step(frame,players) {
    if (frame?.paused===true || frame?.authority==='guest') {
      return {wild:{decisions:[],appearances:[],events:[]},domestic:{decisions:[],events:[]}};
    }
    const wild=this.wild.step({...frame,players},this.ports.wildFacts?.(frame)??[]);
    const domestic=this.bonds.step(frame,[...players,...(this.ports.domesticActors?.(frame)??[])]);
    // Guard and listen share a legacy idle slot. Keep their visual intent
    // for this tick only. It grants no senses, actions or persistent state.
    this.noteAttention(frame,wild.decisions);
    this.noteAttention(frame,domestic.decisions);
    this.ports.onPopulation?.({wild,domestic});
    return {wild,domestic};
  }

  actorPosition(actorId) { return this.wild.actorPosition(actorId); }

  hasWildActor(actorId) { return this.wild.hasActor(actorId); }

  listActors(query) { return this.wild.listActors(query); }

  drainForageCandidates() { return this.wild.drainForageCandidates(); }

  applyForageFeedback(feedback) { return this.wild.applyForageFeedback(feedback); }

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
