// A region is an explicit sampling mask, not an inferred species, colour or
// bone name. Downsample before constructing the mask for the second LOD.
export function formGrid(grid) {
  const {dimX,dimY,dimZ,origin,cellM,solid}=grid;
  const dims=[dimX,dimY,dimZ];
  if (!dims.every(x=>Number.isSafeInteger(x) && x>0) || !Number.isSafeInteger(dimX*dimY*dimZ) ||
      !Number.isFinite(cellM) || cellM<=0 || origin?.length!==3 || !Array.from(origin).every(Number.isFinite) ||
      typeof solid!=='function') throw TypeError('Invalid solid grid');
  const inside=p=>p.every((x,i)=>x>=0 && x<dims[i]);
  const key=p=>{
    if (!Array.isArray(p) || p.length!==3 || !Array.from(p).every(Number.isSafeInteger) || !inside(p))
      throw RangeError('Invalid sample cell');
    return (p[1]*dimZ+p[2])*dimX+p[0];
  };
  function occupied(p) {
    const v=solid(...p);
    if (v===1 || v===true) return true;
    if (v===0 || v===false) return false;
    return null;
  }
  const center=p=>p.map((x,i)=>origin[i]+(x+.5)*cellM);
  return {key,inside,occupied,center,dims,cellM};
}

export function formRegions(regions,key) {
  const names=new Set();
  return regions.map(({id,cells})=>{
    if (typeof id!=='string' || !id || names.has(id) || !Array.isArray(cells))
      throw TypeError('Invalid or duplicate form region');
    names.add(id);
    const distinct=new Map(cells.map(p=>[key(p),p]));
    return {id,cells:[...distinct.keys()].sort((a,b)=>a-b).map(k=>distinct.get(k))};
  }).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
}

// A face can carry load only where adjacent sections overlap. Count the
// largest four-connected patch separately from the sum of scattered pixels.
function patchSize(overlap,width) {
  const unseen=new Set(overlap);
  let biggest=0;
  for (const first of unseen) {
    const queue=[first];
    unseen.delete(first);
    for(let i=0;i<queue.length;i++) {
      const p=queue[i],x=p%width;
      for(const n of [p-width,p+width,x>0?p-1:-1,x+1<width?p+1:-1])
        if (unseen.delete(n)) queue.push(n);
    }
    biggest=Math.max(biggest,queue.length);
  }
  return biggest;
}

export function surveySections({grid,axis,range,regions=[],exclude=[]}) {
  const findings=[],sections=[];
  if (!grid || !regions.length)
    return {status:'unverified',findings:[{code:!grid?'missing_grid':'missing_regions',subjectId:'sections',at:null,measured:{}}],sections};
  const {dims,key,occupied,center,cellM}=formGrid(grid);
  if (![0,1,2].includes(axis) || range?.length!==2 || !Array.from(range).every(Number.isSafeInteger) ||
      range[0]<0 || range[1]>=dims[axis] || range[0]>range[1]) throw RangeError('Invalid section range');
  const excluded=new Set();
  for(const row of exclude) {
    if (Array.isArray(row) && typeof row[0]==='number') excluded.add(key(row));
    else for(const p of row.cells??row) excluded.add(key(p));
  }
  let failed=false,missing=false;
  const a=(axis+1)%3,b=(axis+2)%3;
  for(const {id,cells} of formRegions(regions,key)) {
    const slices=new Map();
    for(const p of cells) {
      if(p[axis]<range[0] || p[axis]>range[1]) continue;
      if (!slices.has(p[axis])) slices.set(p[axis],{point:p,mask:new Set()});
      const slice=slices.get(p[axis]);
      if (excluded.has(key(p))) continue;
      const filled=occupied(p);
      if (filled===null) slice.unknown=true;
      if (filled) slice.mask.add(p[a]+p[b]*dims[a]);
    }
    let previous;
    for(let index=range[0];index<=range[1];index++) {
      const slice=slices.get(index);
      if (!slice || slice.unknown) {
        missing=true;
        findings.push({code:'missing_section',subjectId:id,at:slice?center(slice.point):null,measured:{index}});
        previous=undefined;
        continue;
      }
      const count=slice.mask.size, areaM2=count*cellM**2;
      const section={id,index,cells:count,areaM2};
      const issue=(code,measured)=>{
        failed=true;
        findings.push({code,subjectId:id,at:center(slice.point),measured:{index,...measured}});
      };
      if (!count) issue('empty_section',{areaM2});
      if (previous) {
        const overlap=[...slice.mask].filter(p=>previous.mask.has(p));
        const patch=patchSize(overlap,dims[a]);
        section.bridgeAreaM2=overlap.length*cellM**2;
        section.continuousAreaM2=patch*cellM**2;
        if (!patch) issue('disconnected_section',{areaM2});
        else if (patch===1) issue('single_cell_bridge',{areaM2,continuousAreaM2:section.continuousAreaM2});
      }
      sections.push(section);
      previous=slice;
    }
    // A local dip is a review cue. A natural tail taper alone proves no fault.
    const radius=Math.max(1,Math.round((range[1]-range[0]+1)*.14));
    let previousDip=-Infinity;
    for (const index of [...slices.keys()].sort((a,b)=>a-b)) {
      const slice=slices.get(index);
      if (slice.unknown || !slice.mask.size) continue;
      let left=0,right=0;
      for (let k=1;k<=radius;k++) {
        left=Math.max(left,slices.get(index-k)?.mask.size??0);
        right=Math.max(right,slices.get(index+k)?.mask.size??0);
      }
      const peak=Math.min(left,right);
      if (!peak || slice.mask.size>.8*peak) continue;
      if (index>previousDip+1) {
        findings.push({code:'section_necking',subjectId:id,at:center(slice.point),
          measured:{index,cells:slice.mask.size,peak,ratio:slice.mask.size/peak}});
        if (Number.isFinite(previousDip)) failed=true;
      }
      previousDip=index;
    }
  }
  return {status:failed?'failed':missing || findings.length?'unverified':'passed',findings,sections};
}
