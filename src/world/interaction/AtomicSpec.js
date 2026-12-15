// Asset declarations are opt-in. An actor approach socket is never an item attachment.
import { composeRigidMat4, invertRigidMat4, multiplyMat4 } from '../../physics/InteractionSocket.js';

const operations = {
  display:['place','take'], surface:['place','take'], cargo:['place','take'],
  storage:['open','close','deposit','withdraw'], input:['deposit','withdraw'],
  output:['withdraw'], fuel:['deposit','withdraw'],
  seat:['sit','leave'], rest:['rest','leave'], station:['begin','craft','leave'],
  counter:['trade','leave'], text:['read'], light:['light','extinguish'],
  control:['activate','reset'], door:['open','close'], water:['draw','fill'],
  resource:['gather'], passenger:['board','leave'], helm:['pilot','leave'], clue:['inspect'],
};
for (const verbs of Object.values(operations)) Object.freeze(verbs);
export const portVerbs = Object.freeze(operations);
export const visibleKinds = Object.freeze(['display','surface','cargo']);
export const stockKinds = Object.freeze(['storage','input','output','fuel']);

const identifier = v=>typeof v==='string' && /^[a-z][a-z0-9_]{0,95}$/.test(v);
const vector = (a,n=3)=>Array.isArray(a) && a.length===n && Array.from(a).every(Number.isFinite);
const size = a=>vector(a) && a.every(n=>n>0);
const distinct = a=>Array.isArray(a) && a.length && new Set(a).size===a.length && Array.from(a).every(identifier);
function check(ok,reason) {
  if (!ok) throw TypeError('atomicSpec: '+reason);
}

function fields(data,keys) {
  check(data && Object.getPrototypeOf(data)===Object.prototype &&
    Object.keys(data).every(k=>keys.includes(k)), 'unexpected fields or record');
}

function pose(p) {
  check(vector(p.at),'expected at in local metres');
  if ('rotation' in p) check(vector(p.rotation,4) && Math.abs(Math.hypot(...p.rotation)-1)<1e-5,'unit quaternion');
}

function validateItem(item) {
  fields(item,['tags','mounts']);
  check(distinct(item.tags),'item tags');
  const seen=new Set();
  check(Array.isArray(item.mounts),'item mounts');
  for (const m of item.mounts) {
    fields(m,['kind','at','rotation','sizeM']);
    check(visibleKinds.includes(m.kind) && !seen.has(m.kind) && size(m.sizeM),'invalid mount');
    pose(m);
    seen.add(m.kind);
  }
}

function validatePorts(ports,entry) {
  const fm=entry.furnishingMeta??{};
  const sockets=fm.interactionSockets??entry.interactionSockets??[];
  const parts=[...(fm.articulations??[]),...(entry.kineticParts??[])];
  const seen=new Set();
  let storageSlots=0;
  check(Array.isArray(ports) && ports.length,'empty ports');
  for (const port of ports) {
    const {id,kind,node,socket,slots,domain}=port;
    const visible=visibleKinds.includes(kind), stock=stockKinds.includes(kind);
    const keys=['id','kind','socket','node','at','rotation'];
    if (visible || stock) keys.push('accepts');
    if (visible) keys.push('clearanceM');
    if (stock) keys.push('slots');
    if (kind==='station') keys.push('domain');
    fields(port,keys);
    check(identifier(id) && !seen.has(id),'duplicate or invalid port '+id);
    seen.add(id);
    check(typeof kind==='string' && Object.hasOwn(portVerbs,kind),'unknown kind '+kind);
    pose(port);
    const refs=sockets.filter(s=>s.id===socket);
    check(typeof socket==='string' && !!socket.trim() && refs.length===1,'missing or ambiguous socket '+socket);
    for (const key of ['approachLocal','contactLocal','exitLocal']) {
      const point=refs[0][key]?.position;
      check(point && [point.x,point.y,point.z].every(Number.isFinite),'invalid '+key+' '+socket);
    }
    if ('node' in port) check(typeof node==='string' && !!node.trim() &&
      parts.filter(p=>p.node===node).length===1,'missing or ambiguous node '+node);
    if (refs[0].part) check(refs[0].part===node,'socket part mismatch '+socket);
    if (visible || stock) check(distinct(port.accepts),'accepts must list item tags');
    if (visible) check(size(port.clearanceM),'expected positive clearanceM');
    if (stock) check(Number.isSafeInteger(slots) && slots>0,'invalid slot count');
    if (kind==='storage') storageSlots+=slots;
    if (kind==='station') check(identifier(domain),'station domain');
  }
  if (fm.storageProfile) check(storageSlots===fm.storageProfile.slots,'storage capacity mismatch');
}

function freeze(data) {
  if (data && typeof data==='object') {
    Object.values(data).forEach(freeze);
    Object.freeze(data);
  }
  return data;
}

/** Validate at import/bind time. Never infer interactions from a legacy name. */
export function readAtomicSpec(entry) {
  if (entry.atomicSpec===undefined) return null;
  const spec=structuredClone(entry.atomicSpec);
  fields(spec,['version','ports','item']);
  check(spec.version===1 && ('ports' in spec)!==('item' in spec),'expected v1 host or portable item');
  if ('item' in spec) validateItem(spec.item);
  else validatePorts(spec.ports,entry);
  return freeze(spec);
}

function matrix({at:[x,y,z],rotation:[a,b,c,d]=[0,0,0,1]}) {
  return composeRigidMat4({x,y,z},{x:a,y:b,z:c,w:d});
}

/** The returned matrix belongs under the port's moving parent, never the scene root. */
export function fitItem(port,item) {
  if (!item || !port.accepts?.some(tag=>item.tags.includes(tag))) return {ok:false,reason:'tag'};
  if (stockKinds.includes(port.kind)) return {ok:true,localMatrix:null};
  const grip=item.mounts.find(m=>m.kind===port.kind);
  if (!grip) return {ok:false,reason:'mount'};
  if (grip.sizeM.some((n,i)=>n>port.clearanceM[i])) return {ok:false,reason:'clearance'};
  return {ok:true,localMatrix:multiplyMat4(matrix(port),invertRigidMat4(matrix(grip)))};
}
