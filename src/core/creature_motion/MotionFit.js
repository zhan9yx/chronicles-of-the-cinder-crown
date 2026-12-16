// Optional, bone-local, metre-based observations. A contact is a point on the
// emitted surface, never permission to interact, move an actor or deal damage.
const supports = {
  ungulate:['FL','FR','BL','BR'],canid:['FL','FR','BL','BR'],
  heavy:['FL','FR','BL','BR'],plantigrade:['FL','FR','BL','BR'],
  humanoid:['L','R'],gel:['base'],
};
const freeze=Object.freeze;
function expect(test,why) {
  if(!test) throw TypeError('motionFit: '+why);
}
function fields(row,names) {
  expect(row && Object.getPrototypeOf(row)===Object.prototype &&
    Object.keys(row).every(k=>names.includes(k)),'unexpected field');
}
function vector(v) {
  expect(Array.isArray(v) && v.length===3 && Array.from(v).every(Number.isFinite),'local vector');
  return freeze([...v]);
}
function basis(row) {
  const up=vector(row.up),forward=vector(row.forward);
  expect(Math.abs(Math.hypot(...up)-1)<1e-5 && Math.abs(Math.hypot(...forward)-1)<1e-5 &&
    Math.abs(up.reduce((n,v,i)=>n+v*forward[i],0))<1e-5,'orthonormal frame');
  return {at:vector(row.at),up,forward};
}

export function readMotionFit(data,joints) {
  fields(data,['version','preset','contacts','anchors']);
  const {preset,anchors=[],version}=data;
  expect(version===1 && typeof preset==='string' && Object.hasOwn(supports,preset),'preset');
  const bone=k=>typeof k==='string' && Object.hasOwn(joints,k) && k!=='root';
  const missing=new Set(supports[preset]),ends=new Set(),names=new Set();
  expect(Array.isArray(data.contacts) && Array.isArray(anchors),'lists');
  const contacts=Array.from(data.contacts,row=>{
    fields(row,['id','chain','at','up','forward']);
    const {id,chain}=row;
    expect(missing.delete(id),'support id');
    expect(Array.isArray(chain) && (preset==='gel' ? chain.length===1 : chain.length>=2) &&
      new Set(chain).size===chain.length && Array.from(chain).every((k,i)=>
        bone(k) && (!i || joints[k].parentId===chain[i-1])),'contiguous chain');
    expect(!ends.has(chain.at(-1)),'shared endpoint');
    ends.add(chain.at(-1));
    return freeze({id,chain:freeze([...chain]),...basis(row)});
  });
  expect(!missing.size,'missing contact');
  const points=Array.from(anchors,row=>{
    fields(row,['id','bone','at','up','forward']);
    expect(typeof row.id==='string' && /^[a-z][a-z0-9_]*$/.test(row.id) &&
      !names.has(row.id) && bone(row.bone),'anchor');
    names.add(row.id);
    return freeze({id:row.id,bone:row.bone,...basis(row)});
  });
  return freeze({version,preset,contacts:freeze(contacts),anchors:freeze(points)});
}
