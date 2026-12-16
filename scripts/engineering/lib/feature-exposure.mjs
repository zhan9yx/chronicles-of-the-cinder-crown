import { formGrid, formRegions } from './body-sections.mjs';

// View points from the selected cell toward the observer. Traverse the exact
// face boundaries, advancing tied axes together at edges and corners.
function exposed(start,view,{inside,occupied}) {
  const p=[...start], step=view.map(Math.sign);
  const dt=view.map(x=>x===0?Infinity:Math.abs(1/x));
  const next=dt.map(d=>d/2);
  for (;;) {
    const t=Math.min(...next);
    for (let k=0;k<3;k++) if (next[k]<=t+1e-10) {
      p[k]+=step[k];
      next[k]+=dt[k];
    }
    if (!inside(p)) return true;
    const hit=occupied(p);
    if (hit!==false) return hit===true?false:null;
  }
}

/** Counts visible solid cells only. Material identity, contrast, gaze and
 * whether an eye was overpainted in-place still require a separate review. */
export function measureExposure({grid,regions=[],views=[]}) {
  const findings=[],exposure=[];
  if (!grid || !regions.length || !views.length)
    return {status:'unverified',findings:[{code:!grid?'missing_grid':!regions.length?'missing_regions':'missing_views',
      subjectId:'exposure',at:null,measured:{}}],exposure};
  const probe=formGrid(grid);
  for (const view of views) {
    if (!Array.isArray(view) || view.length!==3 || !Array.from(view).every(Number.isFinite) ||
        Math.abs(Math.hypot(...view)-1)>1e-5) throw RangeError('Expected unit view direction');
  }
  let missing=false,failed=false;
  for (const {id,cells} of formRegions(regions,probe.key)) {
    for (const [index,view] of views.entries()) {
      let solid=0,visible=0,unknown=0;
      for(const cell of cells) {
        const filled=probe.occupied(cell);
        if (filled===null) unknown++;
        if (!filled) continue;
        solid++;
        const seen=exposed(cell,view,probe);
        if (seen===true) visible++;
        if (seen===null) unknown++;
      }
      const measured={index,solid,visible,unknown};
      exposure.push({id,view:[...view],...measured});
      if (visible && !unknown) continue;
      const incomplete=unknown>0 || !cells.length;
      if (incomplete) missing=true;
      else failed=true;
      findings.push({code:incomplete?'missing_exposure_sample':solid?'feature_occluded':'feature_absent',
        subjectId:id,at:cells.length?probe.center(cells[0]):null,measured});
    }
  }
  return {status:failed?'failed':missing?'unverified':'passed',findings,exposure};
}
