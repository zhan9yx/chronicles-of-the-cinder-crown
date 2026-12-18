// Optional, bone-local, metre-based observations. A contact is a point on the
// emitted surface, never permission to interact, move an actor or deal damage.
const supports = {
  ungulate:['FL','FR','BL','BR'],canid:['FL','FR','BL','BR'],
  heavy:['FL','FR','BL','BR'],plantigrade:['FL','FR','BL','BR'],
  humanoid:['L','R'],avian:['L','R'],digitigrade_biped:['L','R'],gel:['base'],
};
const freeze=Object.freeze;
const eps=1e-9;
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
function isBendSign(v) {
  return v===-1 || v===1;
}
function parseFitBendSign(raw,allowedIds) {
  if (raw===undefined) return undefined;
  if (isBendSign(raw)) return raw;
  expect(raw && Object.getPrototypeOf(raw)===Object.prototype,'bendSign');
  const out={};
  for (const [k,v] of Object.entries(raw)) {
    expect(allowedIds.includes(k) && isBendSign(v),'bendSign');
    out[k]=v;
  }
  return freeze(out);
}
function pivotVec(j) {
  const p=j?.pivotLocal;
  if (!p) return null;
  if (Array.isArray(p) && p.length===3 && p.every(Number.isFinite)) return p;
  if (Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z)) return [p.x,p.y,p.z];
  return null;
}
function inferRestBendSign(preset,id,chain,at,joints) {
  if (preset==='avian' || preset==='digitigrade_biped') return -1;
  if (preset==='gel' || chain.length<2) return undefined;
  const a=pivotVec(joints[chain[1]]);
  if (!a) return undefined;
  const b=chain.length>=3 ? pivotVec(joints[chain[2]]) : at;
  if (!b) return undefined;
  // Arched arachnid/insect legs whose femur rises above the hip (a[1] > 0.05) flex positively.
  if (a[1]>0.05) return 1;
  const rest=a[2]*(-b[1])-b[2]*(-a[1]);
  let sign=Math.abs(rest)>eps ? Math.sign(rest) : id.startsWith('F') ? -1 : 1;
  const lim=joints[chain[1]]?.limits?.rx;
  if (lim) {
    if (lim[0]===0) sign=1;
    if (lim[1]===0) sign=-1;
  }
  return sign;
}

export function readMotionFit(data,joints,context=null) {
  fields(data,['version','preset','contacts','anchors','bendSign']);
  let {preset}=data;
  const {anchors=[],version}=data;
  expect(version===1 && typeof preset==='string' && Object.hasOwn(supports,preset),'preset');
  if (joints && typeof joints==='object') {
    const names=Object.keys(joints);
    const hasWing=names.some(k=>/^wing_/i.test(k));
    const hasArm=names.some(k=>/^arm_/i.test(k));
    const isAvianCtx=context?.archetype==='avian' || context?.archetype==='avian_winged';
    if (preset==='humanoid' && (isAvianCtx || (hasWing && !hasArm))) {
      preset='avian';
    } else if (preset==='heavy') {
      const hasHornOrHoof=names.some(k=>/^(?:horn|antler|tusk)_/i.test(k));
      if (hasHornOrHoof || context?.idle==='graze') preset='ungulate';
    }
  }
  const bendSign=parseFitBendSign(data.bendSign,supports[preset]);
  const bone=k=>typeof k==='string' && Object.hasOwn(joints,k) && k!=='root';
  const missing=new Set(supports[preset]),ends=new Set(),names=new Set();
  expect(Array.isArray(data.contacts) && Array.isArray(anchors),'lists');
  const contacts=Array.from(data.contacts,row=>{
    fields(row,['id','chain','at','up','forward','bendSign']);
    const {id,chain}=row;
    if (row.bendSign!==undefined) expect(isBendSign(row.bendSign),'bendSign');
    expect(missing.delete(id),'support id');
    expect(Array.isArray(chain) && (preset==='gel' ? chain.length===1 : chain.length>=2) &&
      new Set(chain).size===chain.length && Array.from(chain).every((k,i)=>
        bone(k) && (!i || joints[k].parentId===chain[i-1])),'contiguous chain');
    expect(!ends.has(chain.at(-1)),'shared endpoint');
    ends.add(chain.at(-1));
    const frame=basis(row);
    const contact={
      id,
      chain:freeze([...chain]),
      ...frame,
      ...(row.bendSign!==undefined ? {bendSign:row.bendSign} : {}),
    };
    const restSign=inferRestBendSign(preset,id,chain,frame.at,joints);
    if (restSign!==undefined) {
      Object.defineProperty(contact,'_restBendSign',{value:restSign,enumerable:false});
    }
    return freeze(contact);
  });
  expect(!missing.size,'missing contact');
  const points=Array.from(anchors,row=>{
    fields(row,['id','bone','at','up','forward']);
    expect(typeof row.id==='string' && /^[a-z][a-z0-9_]*$/.test(row.id) &&
      !names.has(row.id) && bone(row.bone),'anchor');
    names.add(row.id);
    return freeze({id:row.id,bone:row.bone,...basis(row)});
  });
  return freeze({
    version,
    preset,
    ...(bendSign!==undefined ? {bendSign} : {}),
    contacts:freeze(contacts),
    anchors:freeze(points),
  });
}
