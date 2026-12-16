import { readAtomicSpec, visibleKinds, fitItem } from '../../../src/world/interaction/AtomicSpec.js';
import { replacementSystem } from '../../../src/core/asset_runtime/WorldAssetPolicy.js';
import { scanCategory } from './v3-rules.mjs';

// One unrelated port cannot retire all the evidence on a multi-purpose host.
const covers={
  display:['display','surface'], station:['station'], surface:['surface'], cargo:['cargo'],
  check_opening:['door','storage'], verify_compartments:['storage'], review_storage_use:['storage'],
  serving:['surface','display'],
};

// Evidence for manual decomposition, never a claim that a payload is baked into a mesh.
export function probeEntry(packId,entry) {
  const {id,name,furnishingMeta:fm}=entry;
  const route=replacementSystem(packId,entry);
  const type=scanCategory(entry);
  const role=fm?.functionalSlotType;
  const spec=readAtomicSpec(entry);
  if (spec && route) throw Error('Nonphysical atomic asset '+id);
  const creature=type===3 && !route && !id.startsWith('c2_rc_race_');
  const signals=[];
  if (!route && ![0,3,4,5].includes(type)) {
    if (role==='display_shelf' || /(?:^|_)(rack|dryrack|shelf|clothesline|vitrine|stall)(_|$)/.test(id) ||
        /armor_fitting_stand|armory_stand|pastry_stand/.test(id)) signals.push('display');
    if (/_(drawer|cabinet|chest|coffer|cupboard|hatch|locker)(?:_|$)/.test(id) || fm?.storageProfile)
      signals.push(fm?.articulations?.length?'verify_compartments':'check_opening');
    if (role==='storage_chest' && !signals.length) signals.push('review_storage_use');
    if (['workbench_anvil','cooking_hearth'].includes(role)) signals.push('station');
    if (['counter','dining_table'].includes(role) || fm?.supportsClutter) signals.push('surface');
    if (type===6 && /(?:^|_)(cargo|merchant|freight|wagon|cart|barge|caravan)(?:_|$)/.test(id)) signals.push('cargo');
    if (entry.category==='dish_tableware' && /platter|tray|banquet|feast|service/.test(id)) signals.push('serving');
  }
  const unresolved=signals.filter(key=>!(key==='serving' && spec?.item) &&
    !spec?.ports?.some(p=>covers[key].includes(p.kind)));
  return {packId,id,name,route,creature,role,signals:unresolved,spec,
    sockets:fm?.interactionSockets?.length??entry.interactionSockets?.length??0,
    joints:fm?.articulations?.length??0,slots:fm?.storageProfile?.slots??0,
    motion:!!entry.motionProfile && !!entry.availableActions?.length};
}

export function auditCatalog(rows,{requireFit=true}={}) {
  const catalog=new Map(),signals={},unmatched=[];
  const items=rows.filter(r=>r.spec?.item);
  for (const row of rows) {
    if (!row.id || catalog.has(row.id)) throw Error('Duplicate or missing id '+row.id);
    catalog.set(row.id,row);
    for (const key of row.signals) signals[key]=(signals[key]??0)+1;
    for (const p of row.spec?.ports??[]) {
      if (visibleKinds.includes(p.kind) && !items.some(i=>fitItem(p,i.spec.item).ok))
        unmatched.push({id:row.id,portId:p.id,kind:p.kind,accepts:p.accepts,clearanceM:p.clearanceM});
    }
  }
  const count=fn=>rows.filter(fn).length;
  const summary={packs:new Set(rows.map(r=>r.packId)).size,assets:rows.length,routed:count(r=>r.route),
    hosts:count(r=>r.spec?.ports),items:items.length,review:count(r=>r.signals.length),signals,
    creatures:count(r=>r.creature),motionDeclarations:count(r=>r.creature && r.motion),
    articulatedStorage:count(r=>r.joints && r.slots)};
  if (requireFit && unmatched.length)
    throw Error('No compatible asset '+unmatched.map(p=>p.id+'/'+p.portId).join(', '));
  return {catalog,summary:{...summary,unmatchedPorts:unmatched.length},unmatched};
}
