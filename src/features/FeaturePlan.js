import { FeatureDependencyError, FeatureRegistry } from './FeatureRegistry.js';
import { FeatureFlags } from './FeatureFlags.js';
import { SERIAL_ACTIVATION_STAGES } from './SerialFeatureActivator.js';

// Trusted project code registers one lazy definition here per new gameplay module.
// Existing stage roots keep their legacy activation and save behaviour.
export const projectFeatures=Object.freeze([]);

const key=s=>typeof s==='string' && /^[a-z][A-Za-z0-9_.-]*$/.test(s) && !Object.hasOwn(Object.prototype,s);
const lazyStub=async()=>({});

function compareCodePoint(a,b) {
  if (a===b) return 0;
  let i=0;
  while (i<a.length && i<b.length) {
    const ca=a.codePointAt(i);
    const cb=b.codePointAt(i);
    if (ca!==cb) return ca<cb?-1:1;
    i+=ca>0xffff?2:1;
  }
  return a.length<b.length?-1:1;
}

/**
 * Validates and topologically orders a private set of feature descriptors using
 * `FeatureRegistry` without invoking any dynamic loader.
 * Callers may pass an already-populated `options.registry` or let this helper
 * build an isolated registry from `{ id, dependencies }` entries.
 */
export function evaluateFeatureGraph(entries,options={}) {
  const registry=options.registry??new FeatureRegistry({includeDefaults:options.includeDefaults===true});
  const sorted=[...entries].sort((a,b)=>compareCodePoint(a.id,b.id));
  const seen=new Set();
  const duplicates=[];
  for (const entry of sorted) {
    if (seen.has(entry.id)) {
      duplicates.push(entry.id);
      continue;
    }
    seen.add(entry.id);
    if (!options.registry) {
      const deps=Array.isArray(entry.dependencies)?[...entry.dependencies].sort(compareCodePoint):[];
      registry.register({
        id:entry.id,
        tier:entry.tier??1,
        dependencies:deps,
        enabledByDefault:entry.enabledByDefault??true,
        saveSliceKey:entry.saveSliceKey??entry.id,
        load:typeof entry.load==='function'?entry.load:lazyStub,
      },{override:options.override===true});
    }
  }
  const graph=registry.validateGraph();
  const order=[];
  const visited=new Set();
  const orderById=new Map();
  const errorsById=new Map();
  for (const id of seen) {
    try {
      const chain=Object.freeze(registry.resolveDependencies(id));
      orderById.set(id,chain);
      for (const item of chain) {
        if (!visited.has(item)) {
          visited.add(item);
          order.push(item);
        }
      }
    } catch (err) {
      if (err instanceof FeatureDependencyError) {
        errorsById.set(id,Object.freeze({
          featureId:err.featureId??id,
          code:err.code,
          message:err.message,
          ...(err.missingId?{missingId:err.missingId}:{}),
          ...(err.cycle?{cycle:Object.freeze([...err.cycle])}:{}),
          ...(err.offendingDependencyId?{offendingDependencyId:err.offendingDependencyId}:{}),
        }));
      } else {
        throw err;
      }
    }
  }
  return {
    ok:duplicates.length===0 && graph.ok,
    duplicates:Object.freeze(duplicates),
    errors:graph.errors,
    errorsById,
    order:Object.freeze(order),
    orderById,
    registry,
  };
}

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
  const graph=evaluateFeatureGraph(list,{registry});
  if (!graph.ok) throw Error(graph.errors.map(e=>e.message).join(', '));
  const scheduled=new Set(SERIAL_ACTIVATION_STAGES.flatMap(s=>s.featureIds));
  for (const d of list) {
    const stage=stages.find(s=>s.order===d.order);
    for (const id of graph.orderById.get(d.id)) {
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
