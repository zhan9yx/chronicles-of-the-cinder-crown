const name=v=>typeof v==='string' && v.trim().length>0;
const vector=v=>Array.isArray(v) && v.length===3 && Array.from(v).every(Number.isFinite);
const byId=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;

function validateLibrary(module,levels) {
  if (!Array.isArray(levels) || levels.length!==3) throw TypeError('Missing module or LOD '+module);
  for (const level of levels) {
    if (!name(level?.digest) || !name(level.channel) ||
        (!level.geometry?.attributes?.position?.count && level.dynamic!==true) ||
        (level.dynamic!==undefined && typeof level.dynamic!=='boolean' && !Array.isArray(level.dynamic)))
      throw TypeError('Incomplete module or LOD '+module);
  }
  if (levels.some(l=>(l.dynamic===true)!==(levels[0].dynamic===true)))
    throw TypeError('Incompatible dynamic levels '+module);
}

// The host moves each assembled root to origin. Local positions have already
// incorporated the site's axis-aligned repetition, so a bay always has count
// one. assembleMonument applies yaw to the prototype, never to the site pitch.
export function planComplexBatches({cells,lodById,library,sectorM,revision=0}) {
  const pitch=Array.isArray(sectorM)?sectorM:[sectorM,sectorM,sectorM];
  if (!vector(pitch) || pitch.some(n=>n<=0) || !Number.isSafeInteger(revision) || revision<0)
    throw RangeError('Invalid sector or revision');
  if (!Array.isArray(cells) || !(library instanceof Map) || !lodById ||
      !(lodById instanceof Map || [Object.prototype,null].includes(Object.getPrototypeOf(lodById))))
    throw TypeError('Invalid batch input');
  const wanted=lodById instanceof Map?lodById:new Map(Object.entries(lodById));
  const ids=new Set(),checked=new Set(),groups=new Map(),dynamic=[];
  for (const cell of cells) {
    if (!name(cell?.id) || !name(cell.module) || ids.has(cell.id) ||
        !vector(cell.position) || !Number.isFinite(cell.yaw)) throw TypeError('Invalid batch cell');
    ids.add(cell.id);
  }
  for (const [id,lod] of wanted)
    if (!ids.has(id) || ![0,1,2,3].includes(lod)) throw TypeError('Invalid batch address');
  for (const {id,module,position,yaw} of [...cells].sort(byId)) {
    const lod=wanted.get(id);
    if (lod===undefined || lod===3) continue;
    const levels=library.get(module);
    if (!checked.has(module)) {
      validateLibrary(module,levels);
      checked.add(module);
    }
    const level=levels[lod],{digest,channel}=level;
    const shadow=lod===0 && channel==='opaque_voxel';
    if (level.dynamic===true || level.dynamic?.length) {
      dynamic.push({id,module,lod,position:[...position],yaw,dynamic:level.dynamic,digest,channel});
      if (level.dynamic===true) continue;
    }
    const sector=position.map((v,i)=>Math.floor(v/pitch[i]));
    if (!sector.every(Number.isSafeInteger)) throw RangeError('Invalid sector address');
    const group=JSON.stringify([sector,module,lod,digest,channel,shadow,revision]);
    if (!groups.has(group)) {
      const origin=sector.map((n,i)=>n*pitch[i]);
      groups.set(group,{id:group,module,lod,digest,channel,shadow,sector,origin,bays:[],instanceIds:[]});
    }
    const batch=groups.get(group);
    batch.bays.push({module,position:position.map((v,i)=>v-batch.origin[i]),yaw});
    batch.instanceIds.push(id);
  }
  const batches=[...groups.values()].sort(byId);
  for (const batch of batches) {
    // One sector builds one level. A replaced library invalidates its sibling levels too.
    const signatures=library.get(batch.module).map(l=>[l.digest,l.channel]);
    batch.key=JSON.stringify([batch.id,signatures,batch.origin,batch.instanceIds,batch.bays]);
  }
  return {batches,dynamic};
}
