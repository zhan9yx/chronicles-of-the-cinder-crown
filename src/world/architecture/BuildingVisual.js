import { createRegionRngStreams } from '../generation/WorldRngStreams.js';
import { compileRoomKit } from './RoomKit.js';
import { resolveLayout } from './LayoutVariant.js';
import { surveyBuilding } from './BuildingSurvey.js';

export function hasArchitecture(entry) {
  return Object.hasOwn(entry,'roomKit') || Object.hasOwn(entry,'architecture');
}

/**
 * Single synchronous build path for world hydration and engineering inspection.
 * Builders receive ctx.layout before constructing the shell and return its
 * variantKey on interiorMeta. The caller owns the handle, even on failed review.
 */
export function buildBuildingVisual(entry,context,request={}) {
  const {worldSeed,regionId,placementId,generatorVersion,overrides,lookup,review=false}=request;
  let handle,grid,layout,report,cached,failure;
  function verify(candidate) {
    layout=candidate;
    cached=lookup?.(layout?.variantKey);
    if (cached) return true;
    try {
      let multiple=false;
      handle=entry.buildVisual({...context,...(layout ? {layout}:{}),
        inspectGrid(g,key='root') {
          if (key!=='root') return;
          if (grid && grid!==g) multiple=true;
          grid=g;
        }});
      if (multiple) grid=null;
      if (review || hasArchitecture(entry)) {
        report=surveyBuilding(entry,handle,grid,layout,{...request,retain:!review});
        return report;
      }
      return true;
    } catch (error) {
      failure=error;
      return false;
    }
  }
  let ok,reason;
  if (Object.hasOwn(entry,'roomKit')) {
    const kit=compileRoomKit(entry.roomKit);
    const rng=createRegionRngStreams({worldSeed,regionId,generatorVersion}).settlement;
    ({ok,reason}=resolveLayout(kit,{placementId,rng,overrides,verify}));
  } else {
    const result=verify();
    ok=result===true || result.status==='passed';
  }
  if (failure) {
    handle?.dispose?.();
    throw failure;
  }
  if (!ok && !report) report={status:'unverified',findings:[{code:reason,subjectId:entry.id}]};
  return {ok,handle,grid,layout,report,cached};
}

// Do not retain the authoring grid or hand stale plan rooms to the furniture
// controller. Pinned slot IDs can be passed back as layoutOverrides on re-entry.
export function builtInteriorMeta(handle,layout,report) {
  const meta=handle.interiorMeta ?? {};
  return {...meta,layout,shellRooms:layout.rooms,variantKey:layout.variantKey,
    layoutOverrides:Object.fromEntries(layout.slots.map(s=>[s.id,s.variantId])),
    architecture:report};
}

// Reproduce one stable, placement-scoped sample for the gallery and the
// non-exhaustive inventory. Formal approval still checks every substitution.
export function buildInspectionVisual(entry,context={}) {
  if (!Object.hasOwn(entry,'roomKit')) return entry.buildVisual(context);
  const result=buildBuildingVisual(entry,context,{worldSeed:'architecture',regionId:'inspection',
    placementId:entry.id,review:true});
  if (!result.handle) throw Error('No inspection layout for '+entry.id);
  try {
    if (result.grid) context.inspectGrid?.(result.grid,'root');
    return result.handle;
  } catch (error) {
    result.handle.dispose?.();
    throw error;
  }
}
