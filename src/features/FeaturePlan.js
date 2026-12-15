import { FeatureRegistry } from './FeatureRegistry.js';
import { FeatureFlags } from './FeatureFlags.js';
import { SERIAL_ACTIVATION_STAGES } from './SerialFeatureActivator.js';

// Trusted project code registers one lazy definition here per new gameplay module.
// Existing stage roots keep their legacy activation and save behaviour.
export const projectFeatures=Object.freeze([]);

const key=s=>typeof s==='string' && /^[a-z][A-Za-z0-9_.-]*$/.test(s) && !Object.hasOwn(Object.prototype,s);

/**
 * One declaration feeds existing flags, dependency graph and serial activator.
 * Build a private plan first so rejected extensions never partially mutate a session.
 * Legacy coarse slice aliases remain read-only. New extensions get exclusive keys.
 */
export function compileFeaturePlan(additions=projectFeatures,overrides={}) {
  const registry=new FeatureRegistry(), flags=new FeatureFlags();
  const stages=SERIAL_ACTIVATION_STAGES.map(s=>({...s,featureIds:[...s.featureIds]}));
  const stageOf=new Map(stages.flatMap(s=>s.featureIds.map(id=>[id,s.order])));
  const names=new Set(['furniture',...registry.list().flatMap(d=>[d.id,d.saveSliceKey])]);
  const list=[...additions].sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
  for (const d of list) {
    const stage=stages.find(s=>s.order===d.order);
    if (!stage || stage.mandatory || stage.experimentalOnly || d.tier!==stage.tier ||
        typeof d.enabledByDefault!=='boolean' || !Array.isArray(d.dependencies) ||
        !d.dependencies.every(key) || new Set(d.dependencies).size!==d.dependencies.length ||
        !key(d.id) || !key(d.saveSliceKey)) throw Error('Invalid extension '+d.id);
    for (const k of new Set([d.id,d.saveSliceKey])) {
      if (names.has(k)) throw Error('Feature or slice collision '+k);
      names.add(k);
    }
    registry.register(d);
    flags.registerFlag(d);
    stageOf.set(d.id,d.order);
  }
  const graph=registry.validateGraph();
  if (!graph.ok) throw Error(graph.errors.map(e=>e.message).join(', '));
  const scheduled=new Set(SERIAL_ACTIVATION_STAGES.flatMap(s=>s.featureIds));
  for (const d of list) {
    const stage=stages.find(s=>s.order===d.order);
    for (const id of registry.resolveDependencies(d.id)) {
      if (!stageOf.has(id) || stageOf.get(id)>d.order) throw Error('Unscheduled or later dependency '+id);
      if (stageOf.get(id)===d.order && !scheduled.has(id)) {
        stage.featureIds.push(id);
        scheduled.add(id);
      }
    }
  }
  for (const [id,value] of Object.entries(overrides))
    if (!flags.has(id) || typeof value!=='boolean') throw Error('Invalid feature override '+id);
  flags.applyOverrides(overrides);
  // Tier settings can change between sessions. Only opt-in roots and their
  // prerequisites participate in automatic activation, never unrelated stages.
  function sessionFeatureIds() {
    const selected=new Set();
    for (const {id} of list) {
      if (!flags.isEnabled(id)) continue;
      for (const dependency of registry.resolveDependencies(id)) selected.add(dependency);
    }
    return selected;
  }
  const plan=stages.map(s=>Object.freeze({...s,featureIds:Object.freeze(s.featureIds)}));
  return {registry,flags,sessionFeatureIds,stages:Object.freeze(plan)};
}
