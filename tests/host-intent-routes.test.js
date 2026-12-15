import test from 'node:test';
import assert from 'node:assert/strict';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import {
  computeFnv1a32Hex, createNetworkCommandEnvelope, validateNetworkCommandEnvelope, MAX_PARTY_PEERS,
} from '../src/network/WireProtocol.js';
import { createHostIntentRoutes } from '../src/network/routes/HostIntentRoutes.js';
import { projectReceipt } from '../src/network/routes/ReceiptProjection.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { AtomicTransfer } from '../src/world/interaction/AtomicTransfer.js';
import { rackExample } from '../src/world/interaction/AtomicTemplates.js';
import { portVerbs, readAtomicSpec } from '../src/world/interaction/AtomicSpec.js';

const sessionId = 'room_1';
const peerId = 'guest';
const actorId = 'traveller';
const type = 'interaction/port';
const hostId = 'shop/3/rack';
const item = {itemId:'gear',instanceId:'unique_1',quantity:1};
const place = {hostId,portId:'left',verb:'place',args:item};

function packet(payload = place,options = {}) {
  return createNetworkCommandEnvelope({
    roomId:sessionId,clientId:peerId,actorId,clientSeq:7,expectedRevision:0,
    commandId:'put_7',issuedAtMs:100,type,payload,...options,
  });
}

function success({commandId,sequence}) {
  return {ok:true,commandId,sequence,revision:1,replay:false};
}

function setup(overrides = {}) {
  const calls = [];
  const routes = createHostIntentRoutes({
    sessionId,actorFor:peer => peer === peerId ? actorId : null,
    validate:validateNetworkCommandEnvelope,execute(cmd) { calls.push(cmd); return success(cmd); },
    ...overrides,
  });
  return {...routes,calls,send:env => routes.dispatch(peerId,env)};
}

test('invalid host definitions fail before the first command',()=>{
  for (const sessionId of ['',null,' bad',1]) assert.throws(()=>setup({sessionId}),TypeError);
  for (const key of ['validate','execute','actorFor']) {
    for (const value of [undefined,null,{},true,async()=>true,function*(){}])
      assert.throws(()=>setup({[key]:value}),TypeError);
  }
});

test('a real v1 envelope becomes exactly one detached authority command',()=>{
  const env = packet();
  const before = structuredClone(env);
  const seen = [];
  const {send,calls} = setup({validate(e) { seen.push(e); return validateNetworkCommandEnvelope(e); }});
  assert.deepEqual(send(env),{ok:true,commandId:'put_7',sequence:7,revision:1,replay:false});
  assert.deepEqual(seen,[before]);
  assert.deepEqual(calls,[{actorId,...place,commandId:'put_7',sequence:7,expectedRevision:0}]);
  assert.deepEqual(env,before);
  assert.notEqual(calls[0].args,env.payload.args);
  assert.ok(Object.isFrozen(calls[0]) && Object.isFrozen(calls[0].args));
  assert.ok(Object.isFrozen(seen[0].payload) && Object.isFrozen(seen[0].payload.args));
  env.payload.args.quantity = 4;
  assert.equal(calls[0].args.quantity,1);
  assert.equal(send(env).ok,false);
  assert.equal(calls.length,1);
});

test('the host submit path keeps wire order across command types and passes inventory revision explicitly',async t=>{
  // Exercise only the proposed branch in memory. Existing commands still use the base class.
  class Room extends HostAuthoritativeSession {
    _executeDomainCommandOnHost(env) {
      if (env.type !== type) return super._executeDomainCommandOnHost(env);
      const receipt = this.routes.dispatch(this.localPeerId,env);
      return receipt.ok ? this._makeSuccessResult(env.commandId,[],receipt) :
        this._wrapFailure(env.commandId,'BLOCKED',receipt.reason);
    }
  }
  const transport = {state:'CONNECTED',onMessage(){},onTransportReconnected(){},notifySessionPhase(){},send(){}};
  const room = new Room({transport,localPeerId:peerId,localActorId:actorId,sessionId:'world_1'});
  t.after(async()=>{ room.routes?.dispose(); await room.dispose(); });
  await room.joinRoom(sessionId,{role:'host'});
  const calls = [];
  room.routes = createHostIntentRoutes({
    sessionId:room.roomId,validate:validateNetworkCommandEnvelope,
    actorFor:peer => room.getPeers().find(p => p.peerId === peer),
    execute(cmd) { calls.push(cmd); return success(cmd); },
  });
  assert.equal(MAX_PARTY_PEERS,4);
  assert.equal((await room.submitCommand('time/advance',{seconds:1})).ok,true);
  const options = {commandId:'place_2',expectedRevision:room.inventoryService.getRevision()};
  const result = await room.submitCommand(type,place,options);
  assert.deepEqual(result.data,{ok:true,commandId:'place_2',sequence:2,revision:1,replay:false});
  assert.deepEqual(calls,[{actorId,...place,...options,sequence:2}]);
  assert.equal((await room.submitCommand(type,place,options)).idempotentReplay,true);
  assert.equal(calls.length,1);
  await room.leaveRoom();
  assert.equal(room.routes.dispatch(peerId,packet()).ok,false);
});

test('binding is checked for each sender, including preserved offline peers and reassigned roles',()=>{
  let member;
  const {send,dispatch,calls} = setup({actorFor:()=>member});
  const env = packet();
  for (member of [null,undefined,'',false,{},'other',Promise.resolve(actorId),
    {peerId,actorId,connected:false},{peerId,actorId},{peerId:'other',actorId,connected:true}]) {
    assert.deepEqual(send(env),{ok:false,reason:'unauthorized_actor'});
  }
  member = {peerId,actorId,connected:true};
  assert.equal(dispatch('other',env).ok,false);
  assert.equal(send(packet(place,{clientId:'other'})).ok,false);
  assert.equal(send(packet(place,{actorId:'other'})).ok,false);
  member = 'port/private';
  assert.equal(send(packet(place,{actorId:member})).ok,false);
  member = 'replacement';
  assert.equal(send(env).ok,false);
  assert.ok(send(packet(place,{actorId:member})).ok);
  assert.deepEqual(calls.map(c=>c.actorId),['replacement']);
});

test('disconnect, retry and conflicting resends use the same authoritative transfer and never duplicate stock',t=>{
  const {rack,prop} = rackExample();
  const spec = readAtomicSpec(prop).item;
  const inventory = new InventoryService({sessionId});
  const unique = {id:item.itemId,quantity:1,instanceId:item.instanceId,durability:42,metadata:{dye:'indigo'}};
  inventory.ensureActor(actorId,[unique]);
  const authority = new AtomicTransfer({inventory,lookupItem:key=>key === item.itemId ? spec : null,
    authorize:cmd=>cmd.actorId === actorId && cmd.hostId === hostId});
  const unbind = authority.bind(hostId,rack);
  t.after(()=>{ unbind(); inventory.dispose(); });
  const member = {peerId,actorId,connected:true};
  const attempts = [];
  const {send} = setup({actorFor:()=>member,execute(cmd) {
    attempts.push(cmd);
    const {args,...base} = cmd;
    return authority.execute({...base,...args});
  }});
  const env = packet();
  assert.equal(send(env).replay,false);
  member.connected = false;
  assert.equal(send(env).ok,false);
  assert.equal(attempts.length,1);
  member.connected = true;
  assert.equal(send(structuredClone(env)).replay,true);
  assert.equal(send(packet({...place,portId:'right'})).reason,'sequence_conflict');
  assert.equal(send(packet(place,{clientSeq:8})).reason,'command_conflict');
  assert.equal(send(packet(place,{clientSeq:6,commandId:'older'})).reason,'sequence_conflict');
  assert.deepEqual(attempts.map(c=>[c.commandId,c.sequence]),[
    ['put_7',7],['put_7',7],['put_7',7],['put_7',8],['older',6],
  ]);
  assert.equal(inventory.getRevision(),1);
  assert.deepEqual(authority.inspect(hostId,'left').items,[unique]);
  assert.deepEqual(authority.inspect(hostId,'right').items,[]);
  assert.deepEqual(inventory.getInventory(actorId),[]);
  const next = {clientSeq:9,commandId:'take_9'};
  const take = {...place,verb:'take'};
  assert.equal(send(packet(take,next)).reason,'stale');
  assert.equal(send(packet(take,{...next,expectedRevision:1})).revision,2);
  assert.equal(send(env).reason,'sequence_conflict');
  assert.deepEqual(inventory.getInventory(actorId),[unique]);
  assert.deepEqual(authority.inspect(hostId,'left').items,[]);
});

test('the wire digest, both versions, room and safe integers remain mandatory under a permissive callback',()=>{
  const {send,calls} = setup({validate:()=>true});
  const env = packet();
  const {digest,...body} = env;
  const {protocolVersion,...missingProtocol} = env;
  const {expectedRevision,...missingRevision} = env;
  // These wire defaults alone would accept an incomplete interaction command.
  assert.ok(validateNetworkCommandEnvelope(missingProtocol).ok);
  assert.ok(validateNetworkCommandEnvelope(missingRevision).ok);
  for (const bad of [null,[],body,missingProtocol,missingRevision,
    {...env,digest:digest+'0'},{...env,payload:{...place,portId:'right'}},
    {...env,expectedRevision:'0'},packet(place,{type:'inventory/transfer'}),
    packet(place,{type:'interaction/unknown'}),packet(place,{commandId:' '.repeat(4)})]) {
    assert.deepEqual(send(bad),{ok:false,reason:'invalid_envelope'});
  }
  for (const patch of [{contractVersion:2},{protocolVersion:protocolVersion+'2'},
    {issuedAtMs:Infinity},{issuedAtMs:0.5},{commandId:' extra'},{clientSeq:0},{clientSeq:1.5},
    {clientSeq:Number.MAX_SAFE_INTEGER+1},{expectedRevision:-1},{expectedRevision:Number.MAX_SAFE_INTEGER+1}]) {
    const changed = {...body,...patch};
    assert.equal(send({...changed,digest:computeFnv1a32Hex(changed)}).ok,false);
  }
  assert.deepEqual(send(packet(place,{roomId:'old'})),{ok:false,reason:'session_mismatch'});
  assert.equal(calls.length,0);
});

test('unknown envelope, intent and argument fields cannot select identities, authority or outcomes',()=>{
  const {send,calls} = setup();
  const env = packet();
  for (const key of ['sessionId','sequence','owner','ownerId','fromActorId','toActorId','authorize',
    'canInspect','permission','cost','output','produced','events','worldEvent','maxRangeM','result',
    'revision','replay','inventory','constructor','__proto__']) {
    assert.equal(send({...env,[key]:true}).ok,false);
  }
  for (const key of ['actorId','clientId','owner','fromActorId','toActorId','peerId','sessionId',
    'commandId','sequence','clientSeq','expectedRevision','canInspect','authorize','price','cost',
    'permission','maxRangeM','output','events','produced','worldEvent','simMs','locked','root']) {
    assert.equal(send(packet({...place,[key]:1})).ok,false);
    assert.equal(send(packet({...place,args:{...item,[key]:1}})).ok,false);
    assert.equal(send(packet({...place,verb:'craft',args:{recipeId:'bread',[key]:1}})).ok,false);
  }
  for (const payload of [null,[],{},'place',{hostId,portId:'left',verb:'place'},
    {...place,hostId:' '},{...place,portId:' padded'},
    {...place,verb:'constructor'},{...place,verb:'grant'},{...place,itemId:'gear'},
    {...place,verb:'read',args:item},{...place,verb:'trade',args:{price:1}},
    {...place,verb:'fill',args:{itemId:'gear'}},{...place,verb:'gather',args:{quantity:1}}]) {
    assert.equal(send(packet(payload)).ok,false);
  }
  for (const args of [null,[],{}, {itemId:'gear'},{quantity:1},{...item,quantity:2},
    {...item,quantity:1.5},{...item,quantity:0},{...item,quantity:Number.MAX_SAFE_INTEGER+1},
    {...item,itemId:[]},{...item,instanceId:''},{...item,itemId:'x'.repeat(257)}]) {
    assert.equal(send(packet({...place,args})).ok,false);
  }
  assert.equal(calls.length,0);
});

test('non-data properties and cyclic arguments are rejected before canonicalization',()=>{
  let reads = 0;
  const {send,calls} = setup();
  const env = packet();
  const cyclic = {...item};
  cyclic.itemId = cyclic;
  for (const args of [Object.create(item),{...item,[Symbol('extra')]:true},cyclic,
    {...item,instanceId:undefined},{...item,quantity:NaN},{...item,quantity:Infinity},
    Object.defineProperty({...item},'extra',{value:1}),
    {...item,get quantity(){ reads++; return 1; }}]) {
    assert.equal(send({...env,payload:{...place,args}}).ok,false);
  }
  assert.equal(send({...env,get payload(){ reads++; return place; }}).ok,false);
  assert.equal(send({...env,payload:{...place,get verb(){ reads++; return 'place'; }}}).ok,false);
  assert.equal(reads,0);
  assert.equal(calls.length,0);
});

test('all declared verbs route only their own input choices, with optional args kept distinct',()=>{
  const {send,calls} = setup();
  const choices = {place:item,take:item,deposit:{itemId:'grain',quantity:4},
    withdraw:{itemId:'grain',quantity:2},craft:{recipeId:'bread',quantity:1},
    trade:{offerId:'bread_1',quantity:1},fill:{instanceId:'cup_1'}};
  for (const verb of new Set(Object.values(portVerbs).flat())) {
    const intent = {hostId,portId:'front',verb};
    if (choices[verb]) intent.args = choices[verb];
    const clientSeq = calls.length + 1;
    const commandId = 'choice_'+clientSeq;
    assert.ok(send(packet(intent,{commandId,clientSeq})).ok,verb);
    assert.deepEqual(calls.at(-1),{actorId,...intent,commandId,sequence:clientSeq,expectedRevision:0});
  }
  assert.ok(send(packet({...place,verb:'inspect',args:{}})).ok);
  assert.deepEqual(calls.at(-1).args,{});
});

test('host validation fails closed and a changed source packet cannot rewrite the validated intent',()=>{
  const env = packet();
  let verdict;
  const {send,calls} = setup({validate() {
    if (verdict === true) env.payload.portId = 'right';
    return verdict;
  }});
  for (verdict of [undefined,null,0,1,{},false,{ok:false},{ok:1},Promise.resolve(true),
    {ok:true,then(){}}]) assert.equal(send(env).ok,false);
  assert.equal(calls.length,0);
  verdict = true;
  assert.ok(send(env).ok);
  assert.equal(calls[0].portId,'left');
});

test('synchronous reentry is refused and a callback failure does not poison the next attempt',()=>{
  const nested = [];
  const env = packet();
  let attempts = 0;
  const {send} = setup({
    validate(e) { nested.push(send(e)); return true; },
    actorFor() { nested.push(send(env)); return actorId; },
    execute(cmd) {
      nested.push(send(env));
      if (++attempts === 1) throw Error('private details');
      return success(cmd);
    },
  });
  assert.deepEqual(send(env),{ok:false,reason:'interaction_failed'});
  assert.ok(send(env).ok);
  assert.equal(attempts,2);
  assert.deepEqual(nested,Array(6).fill({ok:false,reason:'busy'}));
});

test('asynchronous, inconsistent and malformed results cannot become successful receipts',()=>{
  const env = packet();
  for (const result of [null,undefined,[],Promise.resolve({ok:true}),{ok:1},{ok:true,then(){}},
    {ok:true,sequence:8},{ok:true,commandId:'other'}]) {
    assert.deepEqual(setup({execute:()=>result}).send(env),{ok:false,reason:'invalid_result'});
  }
});

test('teardown is idempotent, stops in-flight lookup and isolates replacement sessions',()=>{
  const old = setup({actorFor(){ old.dispose(); return actorId; }});
  assert.equal(old.send(packet()).reason,'disposed');
  old.dispose();
  assert.equal(old.send(packet()).reason,'disposed');
  assert.equal(old.calls.length,0);
  const next = setup({sessionId:'room_2'});
  assert.equal(next.send(packet()).reason,'session_mismatch');
  const env = packet(place,{roomId:'room_2',clientSeq:1});
  assert.equal(old.send(env).reason,'disposed');
  assert.ok(next.send(env).ok);
  assert.equal(next.calls.length,1);
  next.dispose();
  next.dispose();
  assert.equal(next.send(env).reason,'disposed');
});

test('only the authenticated sender sees command details, never host inventory, events or scene objects',()=>{
  const root = {isObject3D:true};
  root.parent = root;
  const inventory = {owner:'private',items:[item]};
  const result = Object.freeze({...success({commandId:'put_7',sequence:7}),root,inventory,
    value:{root,inventory},events:[{payload:inventory}],data:inventory,canInspect:true,
    get privateStash(){ throw Error('must not read'); }});
  const own = {viewerId:actorId,actorId,canInspect:true};
  const expected = {ok:true,commandId:'put_7',sequence:7,revision:1,replay:false};
  const visible = {ok:true,revision:1};
  assert.deepEqual(setup({execute:()=>result}).send(packet()),expected);
  assert.deepEqual(projectReceipt(result,own),expected);
  assert.deepEqual(projectReceipt(result,{...own,canInspect:(v,a)=>v === actorId && a === actorId}),expected);
  for (const view of [{},{...own,viewerId:'spectator'},{...own,viewerId:'spectator',canInspect:()=>true},
    {...own,actorId:'',viewerId:''},{...own,actorId:'port/private',viewerId:'port/private'},
    ...[false,1,null,()=>Promise.resolve(true),()=>{throw Error('no');}].map(canInspect=>({...own,canInspect}))]) {
    assert.deepEqual(projectReceipt(result,view),visible);
  }
  const copy = projectReceipt(result,own);
  copy.sequence++;
  assert.deepEqual(projectReceipt(result,own),expected);
  assert.deepEqual(JSON.parse(JSON.stringify(copy)),copy);
});

test('failure details and incorrectly typed scalar fields cannot leak through the projection',()=>{
  const own = {viewerId:actorId,actorId,canInspect:true};
  const denied = {ok:false,reason:'denied'};
  const failure = {ok:false,reason:'sequence_conflict',items:[item],events:[{}],revision:1};
  assert.deepEqual(projectReceipt(failure,own),{ok:false,reason:'sequence_conflict'});
  assert.deepEqual(projectReceipt(failure,{...own,viewerId:'other'}),denied);
  for (const reason of ['inventory = private',{},['secret'],()=>true,undefined]) {
    assert.deepEqual(projectReceipt({...failure,reason},own),denied);
  }
  const bad = {ok:true,commandId:{items:[item]},sequence:Infinity,revision:NaN,replay:1};
  assert.deepEqual(projectReceipt(bad,own),{ok:true});
  const getter = {ok:true,get commandId(){ throw Error('private'); }};
  assert.deepEqual(projectReceipt(getter,own),{ok:true});
  assert.deepEqual(projectReceipt(Object.create({ok:true}),own),{ok:false,reason:'invalid_result'});
});
