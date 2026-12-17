import { Group, Vector3 } from 'three';
import { ALL_ITEMS_CATALOG } from '../rules/UnifiedRulesAndNarrativeBridge.js';
import { worldRegistry } from '../content/world_registry/index.js';
import { sourcesFor } from '../domain/world/WorldSources.js';
import { readFrame, subjectKey } from '../domain/world/WorldContext.js';
import { computeDeterministicHash128 } from '../core/IdentityIds.js';
import { readSurfaceFrame } from '../core/asset_runtime/SurfaceFrame.js';
import { parseSiteSubjectKey } from '../ai/ecology/ForageRequests.js';
import { CHUNK_SIZE_M } from '../world/MacroWorldGraph.js';
import { terrain } from '../world/placement/PlacementCandidates.js';
import { createSiteRoll, gatherFact, knownFoodFromSites, siteSubject, siteSubjectId } from '../world/placement/SiteSubjects.js';
import { createSettlementTopology } from '../world/topology/SettlementTopology.js';
import { planRegion } from '../world/topology/WildernessPlanner.js';
import {
  aabbOverlaps, closestPointsSegmentLocalBox, computeColliderWorldAabb,
  quatInverseRotateVec3, quatRotateVec3,
} from '../physics/SpatialWorld.js';
import { runPortAction } from '../world/interaction/StationRecipes.js';
import { hostSpec } from '../core/authoring/PortDeclarations.js';
import { createPlantSource } from '../world/botany/PlantSource.js';
import { compilePlantProfile, plantDevelopment } from '../world/botany/PlantDevelopment.js';
import { buildPlant, planPlant, plantSite, plantVersion } from '../world/botany/PlantStand.js';
import { bindPlantBatch } from '../world/botany/PlantBatch.js';
import { worldSight } from './WorldSight.js';

const goods = {herb:'herb_yarrow_styptic',timber:'raw_timber_logs',resin:'herb_pine_resin_amber',
  sweet_forest_berry:'sweet_forest_berry',bog_reed_pollen_dust:'bog_reed_pollen_dust'};

// Preserve a host's own catalog and all exact model bindings. An unmapped
// crop still grows, but cannot become a source or advertise a gather prompt.
export function plantGoods(options) {
  const {registry=worldRegistry,items=[],hasItem=id=>ALL_ITEMS_CATALOG[id]?.id===id}=options;
  const added=[];
  for (const [cardId,itemId] of Object.entries(goods)) {
    if (items.some(r=>r.cardId===cardId || r.itemId===itemId) || registry.get(cardId)?.id!==cardId ||
        hasItem(itemId)!==true) continue;
    added.push({cardId,itemId,packId:null,assetId:null});
  }
  return {...options,hasItem,items:[...items,...added]};
}

const outdoor=actor=>actor?.position && !(actor.domainId??0) && !(actor.floorId??0);
const seedId=seed=>computeDeterministicHash128(String(seed));
const fail=reason=>({ok:false,reason});
const clock=g=>g.unifiedWorld?.simMs??g.pendingUnifiedWorld?.simMs??0;
const ground=(x,y,z)=>({position:{x,y,z},yaw:Math.PI});
const plainPoint=p=>p && Number.isFinite(p.x) && Number.isFinite(p.z)
  ? {x:p.x,y:Number.isFinite(p.y)?p.y:0,z:p.z} : null;
const cleanZero=n=>n===0?0:n;
const EMPTY_ARRAY=Object.freeze([]);
const DANGEROUS_KEYS=new Set(['__proto__','constructor','prototype']);
const DEV_OPTION_KEYS=new Set([
  'enabled','version','originSec','profiles','negotiated','stream','roll','checkBlocked','storageSupported',
]);
const DEV_SAVE_KEYS=new Set(['version','originSec','digest']);
const DEV_REMOTE_KEYS=new Set(['version','digest','stages']);
const NEARBY_ACTOR_KEYS=new Set(['key','position','domainId','floorId']);
const FORAGE_OPTION_KEYS=new Set([
  'enabled','stream','source','drain','report','actorFor','authorize','canSee','maxDistanceM','maxPerStep','brushes',
]);
const FORAGE_REQ_KEYS=new Set(['actorId','siteKey','observedAt','commandId']);
const HEX32_RE=/^[a-f0-9]{32}$/;
const MAX_DEV_STAGES=64;
const MAX_FORAGE_PER_STEP=256;
const MAX_FORAGE_COMMITTED=256;
const MAX_RECENT_FORAGE_ACTORS=64;
const MAX_NEARBY_ACTORS=64;
const MAX_BRUSH_INPUTS=1024;
const MAX_BRUSH_RANGE_M=48;
const DEFAULT_BRUSH_RADIUS_M=0.65;
const DEFAULT_FORAGE_DISTANCE_M=2.6;
const SAT_FACE_EPS=1e-5;
const IDENTITY_AXES=Object.freeze([
  Object.freeze({x:1,y:0,z:0}),
  Object.freeze({x:0,y:1,z:0}),
  Object.freeze({x:0,y:0,z:1}),
]);
const isTrimmedString=(v,max=256)=>typeof v==='string' && v.length>0 && v.length<=max && v.trim()===v;
const isPlainRecord=v=>v!==null && typeof v==='object' && !Array.isArray(v) &&
  (Object.getPrototypeOf(v)===Object.prototype || Object.getPrototypeOf(v)===null);

function compareCodePoint(a,b) {
  if (a===b) return 0;
  let i=0;
  while (i<a.length && i<b.length) {
    const ca=a.codePointAt(i),cb=b.codePointAt(i);
    if (ca!==cb) return ca<cb?-1:1;
    i+=ca>0xffff?2:1;
  }
  return a.length<b.length?-1:1;
}

function readOwnData(obj,key) {
  if (!obj || typeof obj!=='object' || !Object.hasOwn(obj,key)) return {present:false,valid:true,value:undefined};
  const desc=Object.getOwnPropertyDescriptor(obj,key);
  if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) return {present:true,valid:false,value:undefined};
  return {present:true,valid:true,value:desc.value};
}

function readPlainRecord(raw,allowedKeys,invalidReason,unknownReason='unknown_field') {
  if (!isPlainRecord(raw)) return fail(invalidReason);
  const out={};
  for (const key of Reflect.ownKeys(raw)) {
    if (typeof key!=='string') return fail(invalidReason);
    if (DANGEROUS_KEYS.has(key)) return fail('dangerous_property');
    const desc=Object.getOwnPropertyDescriptor(raw,key);
    if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) return fail(invalidReason);
    if (allowedKeys && !allowedKeys.has(key)) return fail(unknownReason);
    out[key]=desc.value;
  }
  return {ok:true,value:out};
}

function isThenable(value) {
  if (value===null || (typeof value!=='object' && typeof value!=='function')) return false;
  if (value instanceof Promise || Object.prototype.toString.call(value)==='[object Promise]') return true;
  let cursor=value;
  while (cursor!==null) {
    const desc=Object.getOwnPropertyDescriptor(cursor,'then');
    if (desc) return !Object.hasOwn(desc,'value') || typeof desc.value==='function';
    cursor=Object.getPrototypeOf(cursor);
  }
  return false;
}

function readPositionVec3(raw) {
  if (!raw || typeof raw!=='object' || Array.isArray(raw)) return null;
  const x=readOwnData(raw,'x');
  const y=readOwnData(raw,'y');
  const z=readOwnData(raw,'z');
  if (!x.valid || !y.valid || !z.valid || !x.present || !y.present || !z.present) return null;
  if (typeof x.value!=='number' || !Number.isFinite(x.value) ||
      typeof y.value!=='number' || !Number.isFinite(y.value) ||
      typeof z.value!=='number' || !Number.isFinite(z.value)) return null;
  return {x:cleanZero(x.value),y:cleanZero(y.value),z:cleanZero(z.value)};
}

function readRoomWorldId(room) {
  let wd;
  try { wd=room?.worldDescriptor; }
  catch { return {valid:false,value:null}; }
  if (wd===undefined || wd===null) return {valid:true,value:null};
  if (typeof wd!=='object' || Array.isArray(wd)) return {valid:false,value:null};
  const field=readOwnData(wd,'worldId');
  if (!field.valid) return {valid:false,value:null};
  return {valid:true,value:field.present && typeof field.value==='string'?field.value:null};
}

function readRoomEffectsEpoch(room) {
  try {
    const ep=room?.worldEffectsStatus?.epoch;
    return isTrimmedString(ep)?ep:null;
  } catch {
    return null;
  }
}

function parseAgreement(raw,room) {
  if (!isPlainRecord(raw)) return null;
  if (Reflect.ownKeys(raw).length!==5) return null;
  const w=readOwnData(raw,'worldId');
  const r=readOwnData(raw,'roomId');
  const e=readOwnData(raw,'epoch');
  const v=readOwnData(raw,'version');
  const d=readOwnData(raw,'digest');
  if (!w.valid || !r.valid || !e.valid || !v.valid || !d.valid ||
      !w.present || !r.present || !e.present || !v.present || !d.present) {
    return null;
  }
  if (!isTrimmedString(w.value) || !isTrimmedString(r.value) || !isTrimmedString(e.value)) return null;
  if (typeof v.value!=='number' || !Number.isSafeInteger(v.value) || v.value<1) return null;
  if (typeof d.value!=='string' || !HEX32_RE.test(d.value)) return null;
  if (room?.roomId && r.value!==room.roomId) return null;
  const roomWorld=readRoomWorldId(room);
  if (!roomWorld.valid) return null;
  if (roomWorld.value && w.value!==roomWorld.value) return null;
  return Object.freeze({worldId:w.value,roomId:r.value,epoch:e.value,version:v.value,digest:d.value});
}

function formatAgreementKey(agreement) {
  return JSON.stringify([agreement.worldId,agreement.roomId,agreement.epoch,agreement.version,agreement.digest]);
}

function readRoomAgreementRaw(room) {
  if (!room?.roomId || room.disposed===true || room._disposed===true) {
    return {ok:true,agreement:null,reason:'unnegotiated_room'};
  }
  if (room.role!=='host' && room.role!=='client') {
    return {ok:true,agreement:null,reason:'unnegotiated_room'};
  }
  if (typeof room.plantDevelopmentAgreement!=='function') {
    return {ok:true,agreement:null,reason:'unnegotiated_room'};
  }
  let raw;
  try { raw=room.plantDevelopmentAgreement(); }
  catch { return {ok:false,agreement:null,reason:'invalid_development_agreement'}; }
  if (raw===null || raw===undefined) {
    return {ok:true,agreement:null,reason:'unnegotiated_room'};
  }
  if (isThenable(raw)) {
    if (raw instanceof Promise) raw.catch(()=>{});
    return {ok:false,agreement:null,reason:'invalid_development_agreement'};
  }
  const parsed=parseAgreement(raw,room);
  if (!parsed) return {ok:false,agreement:null,reason:'invalid_development_agreement'};
  return {ok:true,agreement:parsed,reason:'negotiated'};
}

function rememberBounded(map,key,value,limit) {
  if (map.has(key)) map.delete(key);
  else if (map.size>=limit) map.delete(map.keys().next().value);
  map.set(key,value);
}

function stageIndexForAge(stages,age) {
  let lo=0,hi=stages.length-1;
  while (lo<hi) {
    const mid=(lo+hi+1)>>1;
    if (age>=stages[mid].minAge) lo=mid;
    else hi=mid-1;
  }
  return lo;
}

function clonePlacement(p) {
  return {
    regionId:p.regionId,
    placementId:p.placementId,
    species:p.species,
    at:[p.at[0],p.at[1],p.at[2]],
    yaw:p.yaw??0,
    age:p.age??1,
    ...(p.habitat!==undefined?{habitat:structuredClone(p.habitat)}:{}),
  };
}

function sameRootOffsets(a,b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length!==b.length) return false;
  for (let i=0;i<a.length;i+=1) {
    if (a[i][0]!==b[i][0] || a[i][1]!==b[i][1] || a[i][2]!==b[i][2]) return false;
  }
  return true;
}

function parseDevelopmentConfig(raw) {
  const disabled=Object.freeze({ok:true,enabled:false,active:false,reason:'disabled'});
  if (raw===undefined || raw===null || raw===false) return {config:null,status:disabled};
  const reject=reason=>({config:null,status:Object.freeze({ok:false,enabled:true,active:false,reason})});
  const checked=readPlainRecord(raw,DEV_OPTION_KEYS,'invalid_development_config','unknown_development_field');
  if (!checked.ok) return reject(checked.reason);
  const own=checked.value;
  if (own.enabled!==undefined && typeof own.enabled!=='boolean') return reject('invalid_development_config');
  if (own.enabled===false) return {config:null,status:disabled};
  if (own.storageSupported!==undefined && typeof own.storageSupported!=='boolean') {
    return reject('invalid_development_config');
  }
  if (own.storageSupported===false) return reject('unsupported_storage');
  if (own.version===undefined) return reject('missing_development_version');
  if (typeof own.version!=='number' || !Number.isSafeInteger(own.version) || own.version<1) {
    return reject('invalid_development_version');
  }
  if (own.originSec===undefined) return reject('missing_development_origin');
  if (typeof own.originSec!=='number' || !Number.isFinite(own.originSec) || own.originSec<0) {
    return reject('invalid_development_origin');
  }
  if (own.negotiated!==undefined && typeof own.negotiated!=='boolean' && typeof own.negotiated!=='function') {
    return reject('invalid_development_config');
  }
  if (own.roll!==undefined && typeof own.roll!=='function') return reject('invalid_development_config');
  if (own.checkBlocked!==undefined && typeof own.checkBlocked!=='function') {
    return reject('invalid_development_config');
  }
  const stream=own.stream===undefined?'ecology':own.stream;
  if (!isTrimmedString(stream,64)) return reject('invalid_development_stream');
  const entries=[];
  if (own.profiles instanceof Map) {
    for (const [species,spec] of own.profiles.entries()) entries.push([species,spec]);
  } else {
    const profChecked=readPlainRecord(own.profiles,null,'invalid_development_profiles');
    if (!profChecked.ok) return reject(profChecked.reason);
    for (const [species,spec] of Object.entries(profChecked.value)) entries.push([species,spec]);
  }
  if (!entries.length) return reject('empty_development_profiles');
  entries.sort((a,b)=>compareCodePoint(String(a[0]),String(b[0])));
  const profiles=new Map();
  const digestRows=[];
  for (const [species,spec] of entries) {
    if (!isTrimmedString(species,64) || profiles.has(species)) return reject('invalid_development_profiles');
    const compiled=compilePlantProfile(spec);
    if (compiled.ok===false) return reject(compiled.reason);
    profiles.set(species,compiled);
    digestRows.push([species,compiled]);
  }
  const originSec=cleanZero(own.originSec);
  const digest=computeDeterministicHash128(JSON.stringify([own.version,digestRows]));
  return {
    config:Object.freeze({
      version:own.version,
      originSec,
      digest,
      profiles,
      negotiated:own.negotiated===undefined?null:own.negotiated,
      stream,
      roll:own.roll??null,
      checkBlocked:own.checkBlocked??null,
    }),
    status:Object.freeze({ok:true,enabled:true,active:true,reason:'active'}),
  };
}

function parseSaveDevelopment(raw) {
  const checked=readPlainRecord(raw,DEV_SAVE_KEYS,'invalid_development_save','invalid_development_save');
  if (!checked.ok) throw Error('Invalid plant development save');
  const own=checked.value;
  if (Object.keys(own).length!==DEV_SAVE_KEYS.size ||
      typeof own.version!=='number' || !Number.isSafeInteger(own.version) || own.version<1 ||
      typeof own.originSec!=='number' || !Number.isFinite(own.originSec) || own.originSec<0 ||
      typeof own.digest!=='string' || !HEX32_RE.test(own.digest)) {
    throw Error('Invalid plant development save');
  }
  return Object.freeze({version:own.version,originSec:cleanZero(own.originSec),digest:own.digest});
}

function parseHybridOption(raw) {
  if (raw===undefined || raw===null || raw===false) return {value:false,error:null};
  if (raw===true) return {value:true,error:null};
  const checked=readPlainRecord(raw,null,'invalid_hybrid_options');
  if (!checked.ok) return {value:false,error:checked.reason};
  if (checked.value.enabled===false) return {value:false,error:null};
  try {
    return {value:structuredClone(checked.value),error:null};
  } catch {
    return {value:false,error:'invalid_hybrid_options'};
  }
}

function parseForageConfig(raw) {
  if (raw===undefined || raw===null || raw===false) return {enabled:false,error:null};
  if (raw===true) return {enabled:true,maxDistanceM:DEFAULT_FORAGE_DISTANCE_M,maxPerStep:16,error:null};
  const checked=readPlainRecord(raw,FORAGE_OPTION_KEYS,'invalid_forage_config','unknown_forage_field');
  if (!checked.ok) return {enabled:false,error:checked.reason};
  const own=checked.value;
  if (own.enabled!==undefined && typeof own.enabled!=='boolean') {
    return {enabled:false,error:'invalid_forage_config'};
  }
  if (own.enabled===false) return {enabled:false,error:null};
  for (const key of ['drain','report','actorFor','authorize','canSee','brushes']) {
    if (own[key]!==undefined && typeof own[key]!=='function') {
      return {enabled:false,error:'invalid_forage_config'};
    }
  }
  const stream=own.stream??own.source??null;
  if (stream!==null && typeof stream!=='object') return {enabled:false,error:'invalid_forage_config'};
  let maxDistanceM=DEFAULT_FORAGE_DISTANCE_M;
  if (own.maxDistanceM!==undefined) {
    if (typeof own.maxDistanceM!=='number' || !Number.isFinite(own.maxDistanceM) ||
        own.maxDistanceM<=0 || own.maxDistanceM>DEFAULT_FORAGE_DISTANCE_M) {
      return {enabled:false,error:'invalid_forage_config'};
    }
    maxDistanceM=own.maxDistanceM;
  }
  let maxPerStep=16;
  if (own.maxPerStep!==undefined) {
    if (typeof own.maxPerStep!=='number' || !Number.isSafeInteger(own.maxPerStep) ||
        own.maxPerStep<1 || own.maxPerStep>MAX_FORAGE_PER_STEP) {
      return {enabled:false,error:'invalid_forage_config'};
    }
    maxPerStep=own.maxPerStep;
  }
  return {
    enabled:true,
    stream,
    drain:own.drain??null,
    report:own.report??null,
    actorFor:own.actorFor??null,
    authorize:own.authorize??null,
    canSee:own.canSee??null,
    brushes:own.brushes??null,
    maxDistanceM,
    maxPerStep,
    error:null,
  };
}

function parseRemoteDevelopment(raw,states) {
  if (raw===undefined || raw===null) return {value:null,reason:null};
  const checked=readPlainRecord(raw,DEV_REMOTE_KEYS,'invalid_remote_development');
  if (!checked.ok) return {value:null,reason:'invalid_remote_development'};
  const {version,digest,stages:rows}=checked.value;
  if (typeof version!=='number' || !Number.isSafeInteger(version) || version<1) {
    return {value:null,reason:'invalid_remote_development'};
  }
  if (digest===undefined || digest===null) return {value:null,reason:'missing_remote_development_digest'};
  if (typeof digest!=='string' || !HEX32_RE.test(digest)) {
    return {value:null,reason:'invalid_remote_development_digest'};
  }
  if (!Array.isArray(rows)) return {value:null,reason:'invalid_remote_development'};
  const stages=new Map();
  for (const pair of rows) {
    if (!Array.isArray(pair) || pair.length!==2 || typeof pair[0]!=='string' ||
        !states.has(pair[0]) || stages.has(pair[0]) ||
        typeof pair[1]!=='number' || !Number.isSafeInteger(pair[1]) || pair[1]<0 || pair[1]>=MAX_DEV_STAGES) {
      return {value:null,reason:'invalid_remote_development'};
    }
    stages.set(pair[0],pair[1]);
  }
  return {value:{version,digest,stages},reason:null};
}

function parseForageRequest(raw) {
  const checked=readPlainRecord(raw,FORAGE_REQ_KEYS,'invalid_request');
  if (!checked.ok) {
    const cmdDesc=raw && typeof raw==='object'?Object.getOwnPropertyDescriptor(raw,'commandId'):null;
    const commandId=cmdDesc && cmdDesc.enumerable && Object.hasOwn(cmdDesc,'value') &&
      isTrimmedString(cmdDesc.value)?cmdDesc.value:null;
    return {ok:false,reason:checked.reason,commandId};
  }
  const {actorId,siteKey,observedAt,commandId}=checked.value;
  if (!isTrimmedString(commandId)) return {ok:false,reason:'invalid_request',commandId:null};
  if (!isTrimmedString(actorId) || actorId.startsWith('port/') ||
      !isTrimmedString(siteKey,2048) ||
      typeof observedAt!=='number' || !Number.isFinite(observedAt) || observedAt<0) {
    return {ok:false,reason:'invalid_request',commandId};
  }
  return {ok:true,value:{actorId,siteKey,observedAt:cleanZero(observedAt),commandId}};
}

const dot3=(a,b)=>a.x*b.x+a.y*b.y+a.z*b.z;

function obbFromCollider(col) {
  if (col.kind==='obb' && col.bounds?.center && col.bounds?.halfExtents && col.bounds?.orientation) {
    const q=col.bounds.orientation;
    const e=col.bounds.halfExtents;
    return {
      center:col.bounds.center,
      e:[e.x,e.y,e.z],
      axes:[quatRotateVec3(q,1,0,0),quatRotateVec3(q,0,1,0),quatRotateVec3(q,0,0,1)],
    };
  }
  if (col.kind==='aabb' && col.bounds?.min && col.bounds?.max) {
    const {min,max}=col.bounds;
    return {
      center:{x:(min.x+max.x)*0.5,y:(min.y+max.y)*0.5,z:(min.z+max.z)*0.5},
      e:[(max.x-min.x)*0.5,(max.y-min.y)*0.5,(max.z-min.z)*0.5],
      axes:IDENTITY_AXES,
    };
  }
  return null;
}

function obbOverlapsObb(a,b) {
  const R=[[0,0,0],[0,0,0],[0,0,0]];
  const AbsR=[[0,0,0],[0,0,0],[0,0,0]];
  for (let i=0;i<3;i+=1) {
    for (let j=0;j<3;j+=1) {
      R[i][j]=dot3(a.axes[i],b.axes[j]);
      AbsR[i][j]=Math.abs(R[i][j])+1e-7;
    }
  }
  const tv={x:b.center.x-a.center.x,y:b.center.y-a.center.y,z:b.center.z-a.center.z};
  const t=[dot3(tv,a.axes[0]),dot3(tv,a.axes[1]),dot3(tv,a.axes[2])];
  const ae=a.e,be=b.e;
  for (let i=0;i<3;i+=1) {
    const rb=be[0]*AbsR[i][0]+be[1]*AbsR[i][1]+be[2]*AbsR[i][2];
    if (Math.abs(t[i])>=ae[i]+rb-SAT_FACE_EPS) return false;
  }
  for (let j=0;j<3;j+=1) {
    const ra=ae[0]*AbsR[0][j]+ae[1]*AbsR[1][j]+ae[2]*AbsR[2][j];
    const proj=t[0]*R[0][j]+t[1]*R[1][j]+t[2]*R[2][j];
    if (Math.abs(proj)>=ra+be[j]-SAT_FACE_EPS) return false;
  }
  for (let i=0;i<3;i+=1) {
    const i1=(i+1)%3,i2=(i+2)%3;
    for (let j=0;j<3;j+=1) {
      const j1=(j+1)%3,j2=(j+2)%3;
      const ra=ae[i1]*AbsR[i2][j]+ae[i2]*AbsR[i1][j];
      const rb=be[j1]*AbsR[i][j2]+be[j2]*AbsR[i][j1];
      const proj=t[i2]*R[i1][j]-t[i1]*R[i2][j];
      if (Math.abs(proj)>ra+rb) return false;
    }
  }
  return true;
}

function collidersOverlap(obbCol,other) {
  const aBox=computeColliderWorldAabb(obbCol);
  const bBox=other._worldAabb??computeColliderWorldAabb(other);
  if (!aabbOverlaps(aBox,bBox)) return false;
  const a=obbFromCollider(obbCol);
  const b=obbFromCollider(other);
  if (a && b) return obbOverlapsObb(a,b);
  return true;
}
const FOOD_CATEGORIES=new Set(['food','pet_taming_food','meal','ration','fruit','berry','produce']);
function catalogIsFood(itemId,cardId) {
  const def=ALL_ITEMS_CATALOG[itemId];
  if (def && typeof def==='object') {
    if (def.edible===true || def.isFood===true) return true;
    const cat=typeof def.category==='string'?def.category.toLowerCase():'';
    const sub=typeof def.subCategory==='string'?def.subCategory.toLowerCase():'';
    if (FOOD_CATEGORIES.has(cat) || FOOD_CATEGORIES.has(sub)) return true;
    if (Array.isArray(def.tags) && def.tags.some(t=>t==='food' || t==='edible')) return true;
  }
  const card=cardId?worldRegistry.get(cardId):null;
  const tags=Array.isArray(card?.tags)?card.tags:[];
  return tags.some(t=>t==='food' || t==='edible' || t==='fruit' || t==='berry');
}
function extractMeta(p) {
  if (!p || typeof p!=='object') return null;
  const meta={};
  let any=false;
  for (const key of ['biomeId','ring','use','features','ruleIds','capabilities','edible','food',
    'moisture01','slope','siteSubjectKey','generatorVersion']) {
    if (p[key]!==undefined) { meta[key]=p[key]; any=true; }
  }
  return any?meta:null;
}

function harvestHost(plant) {
  const {id,site,fit,yaw}=plant;
  const root=new Group();
  root.position.fromArray(fit.at);
  root.rotation.y=yaw;
  const z=plant.habit.form==='tree'?.9:.6;
  const socket={id:'pick',actionId:site.requiresCut && plant.habit.form!=='reed'
    ?'work_chop_firewood':'idle_breathing_look',approachLocal:ground(0,0,z+.28),
    contactLocal:ground(0,0,z),exitLocal:ground(0,0,z+.28)};
  const port={id:site.portId,kind:'resource',socket:socket.id,at:[0,0,z]};
  const entry={interactionSockets:[socket],atomicSpec:hostSpec(port)};
  const contact=root.localToWorld(new Vector3(0,0,z));
  return {id,entry,root,contact,socket:{...socket,id:id+'::pick',entityId:id}};
}

// Use the same exact segment vs rotated box distance as the movement sweep.
// checkCapsuleOverlap deliberately ignores all trigger shapes.
function brushes(position,bounds,radius,height) {
  const {center:c,orientation:q,halfExtents:e}=bounds;
  const local=y=>quatInverseRotateVec3(q,position.x-c.x,position.y+y-c.y,position.z-c.z);
  const a=local(radius),b=local(height-radius);
  const out={};
  closestPointsSegmentLocalBox(a.x,a.y,a.z,b.x,b.y,b.z,e.x,e.y,e.z,out);
  return out.dist<radius;
}

function loadSource(site,authorize,saved) {
  const source=createPlantSource({sites:[site],authorize});
  if (saved && !source.restore(saved).ok) {
    source.dispose();
    throw Error('Invalid plant source');
  }
  return source;
}

// A stand produces one portion per generation. Validate the actual receipts
// in a single pass, without trusting a saved generation as a loop bound.
function verifyHarvests(expected,claimed,hasExternalSource) {
  const seen=new Set();
  for (const event of claimed) {
    const match=/^plant\/([a-f0-9]{32})\/(0|[1-9]\d*)\/1$/.exec(event);
    if (!match) continue;
    const [,identity,index]=match;
    const row=expected.get(identity);
    if (!row && hasExternalSource) continue;
    if (!row || seen.has(event) || !(Number(index)<row.count)) throw Error('Unexpected plant receipt');
    seen.add(event);
    row.found++;
  }
  for (const row of expected.values()) if (row.count!==row.found) throw Error('Missing plant receipt');
}

// Each chunk owns only live drawing, collisions and reservations. The save
// keeps changed placements even if no chunk has been loaded since restore.
export class PlantWorld {
  constructor(world,options={},save,claimed=[]) {
    this.world=world;
    this.game=world.game;
    this.rows=new Map();
    this.regions=new Map();
    this.changed=new Map();
    this.enabled=options?.enabled!==false;
    this.worldId=save?.worldId;
    this.seedKey=save?.seedKey;
    this.hasOwnOnFact=options!=null && Object.hasOwn(options,'onFact');
    this.onFact=typeof options?.onFact==='function'?options.onFact:null;
    this.factContext=options?.factContext??null;
    this.optionsWorldId=typeof options?.worldId==='string' && options.worldId.trim()?options.worldId.trim():null;
    this.domainId=Number.isInteger(options?.domainId)?options.domainId:0;
    this.floorId=Number.isInteger(options?.floorId)?options.floorId:0;
    this.layerY=Number.isFinite(options?.layerY)?options.layerY:0;
    this.layerMaxY=Number.isFinite(options?.layerMaxY)?options.layerMaxY:this.layerY;
    this.siteGeneration=options?.siteGeneration??null;
    this.isFoodItem=typeof options?.isFood==='function'?options.isFood:catalogIsFood;
    this.lastFactError=null;
    this.siteTopology=null;
    this.siteRolls=new Map();
    this.forageCommitted=new Map();
    this.recentForageActorIds=new Set();
    this.lastForageReport=EMPTY_ARRAY;
    this.forageBusy=false;
    this.hybridActive=false;
    this.devModeKey=null;
    this.developmentBlockedReason=null;
    this.developmentMissingClock=false;
    this.developmentPersisted=null;
    this.savedDevelopment=null;
    this.legacySave=false;
    this.lastAcceptedRoomId=null;
    this.lastAcceptedEpoch=null;
    const opts=options && typeof options==='object'?options:null;
    const devField=readOwnData(opts,'development');
    const devParsed=devField.valid?parseDevelopmentConfig(devField.value)
      :{config:null,status:Object.freeze({ok:false,enabled:true,active:false,reason:'invalid_development_config'})};
    this.devConfig=devParsed.config;
    this.developmentStatus=devParsed.status;
    if (!devParsed.status.ok) this.lastFinding=fail(devParsed.status.reason);
    const hybridField=readOwnData(opts,'hybrid');
    const hybridParsed=hybridField.valid?parseHybridOption(hybridField.value):{value:false,error:'invalid_hybrid_options'};
    this.hybridOption=hybridParsed.value;
    if (hybridParsed.error) this.lastFinding=fail(hybridParsed.error);
    const forageField=readOwnData(opts,'forage');
    this.forageConfig=forageField.valid?parseForageConfig(forageField.value):{enabled:false,error:'invalid_forage_config'};
    if (this.forageConfig.error) this.lastFinding=fail(this.forageConfig.error);
    const sfField=readOwnData(opts,'surfaceFrameAt');
    if (sfField.valid && typeof sfField.value==='function') this.surfaceFrameAt=sfField.value;
    else {
      this.surfaceFrameAt=null;
      if (!sfField.valid || (sfField.present && sfField.value!=null)) this.lastFinding=fail('invalid_surface_frame_at');
    }
    const brushField=readOwnData(opts,'brushes');
    if (brushField.valid && typeof brushField.value==='function') this.brushesProvider=brushField.value;
    else this.brushesProvider=this.forageConfig.brushes??null;
    const nearbyField=readOwnData(opts,'nearbyActors');
    if (nearbyField.valid && typeof nearbyField.value==='function') this.nearbyActorsProvider=nearbyField.value;
    else {
      this.nearbyActorsProvider=null;
      if (!nearbyField.valid || (nearbyField.present && nearbyField.value!=null)) {
        this.lastFinding=fail('invalid_nearby_actors');
      }
    }
    if (options?.placements) {
      this.placements=new Map();
      const ids=new Set();
      for (const p of structuredClone(options.placements)) {
        const {id}=plantSite('check',p.regionId,p.placementId,p.species);
        if (ids.has(id) || p.at?.length!==3 || !Array.from(p.at).every(Number.isFinite) ||
            p.regionId!==[p.at[0],p.at[2]].map(n=>Math.floor(n/CHUNK_SIZE_M)).join(','))
          throw Error('Invalid or duplicate plant placement');
        ids.add(id);
        if (!this.placements.has(p.regionId)) this.placements.set(p.regionId,[]);
        this.placements.get(p.regionId).push(p);
      }
    }
    if (save!=null) {
      if (save.version!==plantVersion || !Array.isArray(save.sites) || !save.worldId ||
          !save.seedKey || (this.game.seed && seedId(this.game.seed)!==save.seedKey))
        throw Error('Invalid plant world');
      const expected=new Map();
      for (const record of save.sites) {
        const {regionId,placementId,species,source}=record;
        const {site,id}=plantSite(this.worldId,regionId,placementId,species);
        if (!site || !source || this.changed.has(id)) throw Error('Invalid plant record');
        const restored=loadSource(site,()=>false,source);
        const {identity,generation,remaining}=restored.inspect(id,site.portId);
        restored.dispose();
        expected.set(identity,{count:generation+(remaining===0?1:0),found:0});
        this.changed.set(id,structuredClone(record));
      }
      verifyHarvests(expected,claimed,typeof world.options?.readSource==='function');
      if (Object.hasOwn(save,'development')) {
        const desc=Object.getOwnPropertyDescriptor(save,'development');
        if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) throw Error('Invalid plant development save');
        if (desc.value!==undefined) {
          const parsedDev=parseSaveDevelopment(desc.value);
          this.savedDevelopment=parsedDev;
          this.developmentPersisted=parsedDev;
          if (this.devConfig) {
            if (parsedDev.version!==this.devConfig.version || parsedDev.digest!==this.devConfig.digest) {
              this.developmentBlockedReason='development_version_mismatch';
              this.lastFinding=fail('development_version_mismatch');
            } else if (parsedDev.originSec!==this.devConfig.originSec) {
              this.developmentBlockedReason='development_origin_mismatch';
              this.lastFinding=fail('development_origin_mismatch');
            }
          }
        } else {
          this.legacySave=true;
          if (this.devConfig) this.developmentBlockedReason='legacy_save';
        }
      } else {
        this.legacySave=true;
        if (this.devConfig) this.developmentBlockedReason='legacy_save';
      }
    } else if (this.devConfig) {
      this.developmentPersisted=Object.freeze({
        version:this.devConfig.version,
        originSec:this.devConfig.originSec,
        digest:this.devConfig.digest,
      });
    }
  }

  owns(id) { return !!this.rows.get(id)?.host; }

  readSource(id,port,verb,ctx) {
    return this.rows.get(id)?.source?.readSource(id,port,verb,ctx,true);
  }

  commitSource(change) {
    return this.rows.get(change.hostId)?.source?.commitSource(change)===true;
  }

  gather(cmd,ctx) {
    const row=this.rows.get(cmd.hostId);
    if (!row?.source || this.world.client || !outdoor(ctx.actor) ||
        (ctx.actor.domainId??0)!==this.domainId || (ctx.actor.floorId??0)!==this.floorId) return fail('denied');
    if (!row.source.advance(ctx.simMs).ok) return fail('invalid_time');
    const {site}=row.plant;
    const state=row.source.inspect(cmd.hostId,cmd.portId);
    if (!state) return fail('missing_source');
    if (site.requiresCut && state.durability>1) {
      return runPortAction(this.game.transactionCoordinator,cmd,ctx,['resource'],()=>{
        const hit=row.source.damage({actorId:cmd.actorId,hostId:cmd.hostId,portId:cmd.portId,
          amount:1,generation:state.generation,expectedDurability:state.durability},ctx);
        return hit.ok?{ok:true}:hit;
      });
    }
    const revBefore=ctx.inventory?.getRevision?.();
    const result=this.world.resources.handle(cmd,ctx);
    if (result?.ok===true && result.replay!==true && result.idempotentReplay!==true) {
      const stateAfter=row.source.inspect(cmd.hostId,cmd.portId);
      if (stateAfter && (stateAfter.remaining===0 || stateAfter.remaining<state.remaining)) {
        row.lastHarvester={actorId:cmd.actorId,generation:stateAfter.generation};
      }
      this.emitGatherFact(row,cmd,ctx,result,state,revBefore);
    }
    return result;
  }

  authority() {
    const room=this.game.multiplayerRuntime?.session;
    if (room?.roomId) return room.role==='host'?'host':'guest';
    return 'solo';
  }

  subjectWorldId(frame) {
    if (this.optionsWorldId) return this.optionsWorldId;
    if (typeof frame?.worldId==='string' && frame.worldId.trim()) return frame.worldId.trim();
    if (typeof this.siteGeneration?.worldId==='string' && this.siteGeneration.worldId.trim()) {
      return this.siteGeneration.worldId.trim();
    }
    if (typeof this.game.activeWorldId==='string' && this.game.activeWorldId.trim()) {
      return this.game.activeWorldId.trim();
    }
    return this.world.client?this.remote?.worldId??null:this.worldId??null;
  }

  rowSubject(row,context={}) {
    const {plant,source,host,meta}=row;
    const {site,id,species,kind,fit}=plant;
    const worldId=context.worldId??this.subjectWorldId(context.frame);
    const regionId=site?.regionId??row.regionId;
    if (!worldId || !regionId) return fail('missing_world_id');
    const bound=Boolean(host && (this.world.client || source));
    const state=context.state!==undefined?context.state
      :(source && site?source.inspect(id,site.portId):undefined);
    const resolvedItem=site?this.world.bindings.itemsForCard(site.itemId)[0]??site.itemId:null;
    const edible=meta && (meta.edible!==undefined || meta.food!==undefined)
      ? Boolean(meta.edible??meta.food)
      : Boolean(resolvedItem && this.isFoodItem(resolvedItem,site?.itemId));
    const generatorVersion=context.generatorVersion??meta?.generatorVersion??
      (this.siteGeneration?.enabled===true?(this.siteGeneration.generatorVersion??2):(site?.generatorVersion??plantVersion));
    const at=fit?.at;
    const descriptor={
      siteId:id,
      regionId,
      domainId:this.domainId,
      floorId:this.floorId,
      generatorVersion,
      use:meta?.use??(site?'forage':'flora'),
      species,
      perennial:Boolean(kind?.perennial),
      bound,
      edible,
      ...(Array.isArray(at) && at.length===3?{center:{x:at[0],y:at[1],z:at[2]}}:{}),
      ...(site?{hostId:site.hostId,portId:site.portId,itemId:site.itemId,cardId:site.itemId,
        ...(Array.isArray(site.from)?{from:[...site.from]}:{}),
        ...(Array.isArray(site.conditions)?{conditions:[...site.conditions]}:{}),
        durability:site.durability,portions:site.portions,requiresCut:Boolean(site.requiresCut)}:{}),
      ...(meta?.biomeId?{biomeId:meta.biomeId}:{}),
      ...(meta?.ring?{ring:meta.ring}:{}),
      ...(Array.isArray(meta?.features)?{features:[...meta.features]}:{}),
      ...(Array.isArray(meta?.ruleIds)?{ruleIds:[...meta.ruleIds]}:{}),
      ...(Array.isArray(meta?.capabilities)?{capabilities:[...meta.capabilities]}:{}),
      ...(Number.isFinite(meta?.moisture01)?{moisture01:meta.moisture01}:{}),
      ...(Number.isFinite(meta?.slope)?{slope:meta.slope}:{}),
    };
    const ctx={
      worldId,
      domainId:this.domainId,
      floorId:this.floorId,
      generatorVersion,
      bound,
      edible,
      stage:context.stage??this.stage(row),
      simMs:context.simMs??clock(this.game),
      authority:context.frame?.authority??this.authority(),
      ...(state?{state}:{}),
      ...(context.frame?{frame:context.frame}:{}),
      ...(context.environment?{environment:context.environment}:{}),
      ...(context.environmentInput?{environmentInput:context.environmentInput}:{}),
    };
    return siteSubject(descriptor,ctx);
  }

  subjectFor(idOrKey,context={}) {
    if (this.disposed || typeof idOrKey!=='string' || !idOrKey.trim()) return null;
    const direct=this.rows.get(idOrKey);
    if (direct) {
      const subj=this.rowSubject(direct,context);
      return subj.ok===false?null:subj;
    }
    for (const row of this.rows.values()) {
      const subj=this.rowSubject(row,context);
      if (subj.ok!==false && (subj.key===idOrKey || row.meta?.siteSubjectKey===idOrKey)) return subj;
    }
    return null;
  }

  siteSubjects(context={}) {
    if (this.disposed) return [];
    const out=[];
    for (const row of this.rows.values()) {
      const subj=this.rowSubject(row,context);
      if (subj.ok!==false) out.push(subj);
    }
    return out.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
  }

  foodCandidates(origin,options={}) {
    const candidates=[];
    const suppressedKeys=new Set();
    const pt=!this.disposed?plainPoint(origin):null;
    if (!pt) return {candidates,suppressedKeys};
    const maxDistanceM=options.maxDistanceM??24;
    if (!Number.isFinite(maxDistanceM) || maxDistanceM<0) return {candidates,suppressedKeys};
    if (options.domainId!==undefined && options.domainId!==this.domainId) return {candidates,suppressedKeys};
    if (options.floorId!==undefined && options.floorId!==this.floorId) return {candidates,suppressedKeys};
    for (const row of this.rows.values()) {
      const at=row.plant.fit?.at;
      if (!Array.isArray(at) || at.length!==3) continue;
      if (Math.hypot(at[0]-pt.x,at[2]-pt.z)>maxDistanceM) continue;
      const subj=this.rowSubject(row,{frame:options.frame,simMs:options.simMs});
      if (subj.ok===false) continue;
      if (subj.values.food===1 && subj.values.available===1) {
        candidates.push({subject:subj,position:{x:at[0],y:at[1],z:at[2]}});
      } else {
        suppressedKeys.add(subj.key);
        if (typeof row.meta?.siteSubjectKey==='string') suppressedKeys.add(row.meta.siteSubjectKey);
      }
    }
    return {candidates,suppressedKeys};
  }

  nearbyFood(origin,options={}) {
    const pt=!this.disposed?plainPoint(origin):null;
    if (!pt) return Object.freeze({entries:Object.freeze([]),known:Object.freeze([]),cues:Object.freeze([])});
    const {candidates,suppressedKeys}=this.foodCandidates(pt,options);
    const res=knownFoodFromSites(candidates,{
      origin:pt,
      maxDistanceM:options.maxDistanceM??24,
      domainId:options.domainId??this.domainId,
      floorId:options.floorId??this.floorId,
      frame:options.frame,
      simMs:options.simMs??clock(this.game),
      observedAt:options.observedAt,
      expiresAt:options.expiresAt,
      ttlSec:options.ttlSec,
      canSee:options.canSee,
      suppressedKeys,
    });
    return res?.ok===false
      ? Object.freeze({entries:Object.freeze([]),known:Object.freeze([]),cues:Object.freeze([])})
      : res;
  }

  emitGatherFact(row,cmd,ctx,result,stateBefore,revBefore) {
    const sink=this.hasOwnOnFact?this.onFact
      :(typeof this.world?.options?.onFact==='function'?this.world.options.onFact:null);
    if (typeof sink!=='function') return;
    if (!Array.isArray(result.events) || !result.events.some(e=>e?.type==='world.yield_collected')) return;
    const stateAfter=row.source?.inspect?.(cmd.hostId,cmd.portId);
    if (!stateAfter || !(stateAfter.remaining<stateBefore.remaining || stateAfter.generation>stateBefore.generation)) {
      return;
    }
    const revAfter=ctx.inventory?.getRevision?.();
    const credited=Number.isSafeInteger(revBefore) && Number.isSafeInteger(revAfter) && revAfter>revBefore;
    const envelope={
      ok:true,
      replay:false,
      commandId:cmd.commandId,
      sequence:cmd.sequence,
      events:result.events,
      ...(Number.isSafeInteger(revAfter)?{revision:revAfter}:{}),
    };
    try {
      const extra=typeof this.factContext==='function'
        ? this.factContext(envelope,{row,plant:row.plant,cmd,ctx,stateBefore,stateAfter,credited})
        : this.factContext;
      if (this.factContext!=null && extra==null) return;
      let frame=extra?.frame;
      if (frame===undefined) {
        if (!this.game.worldClock) { this.lastFactError='missing_frame'; return; }
        const worldId=this.subjectWorldId();
        frame=readFrame({
          worldId,
          authority:this.authority(),
          clock:this.game.worldClock,
          tick:ctx.tick??0,
          simMs:ctx.simMs??0,
        });
      }
      if (!frame || frame.ok===false) { this.lastFactError=frame?.reason??'invalid_frame'; return; }
      const siteSubj=extra?.site??this.rowSubject(row,{frame,state:stateAfter,stage:stateAfter.remaining?'ready':'spent'});
      if (!siteSubj || siteSubj.ok===false) { this.lastFactError=siteSubj?.reason??'invalid_site'; return; }
      const factCtx={
        frame,
        site:siteSubj,
        actorId:cmd.actorId,
        hostId:cmd.hostId,
        portId:cmd.portId,
        cardId:row.plant.site.itemId,
        species:row.plant.species,
        credited,
        ...(extra && typeof extra==='object'?extra:{}),
      };
      if (extra?.frame===undefined) factCtx.frame=frame;
      if (extra?.site===undefined) factCtx.site=siteSubj;
      const fact=gatherFact(envelope,factCtx);
      if (fact && fact.ok!==false) sink(fact);
      else this.lastFactError=fact?.reason??'invalid_fact';
    } catch (error) {
      this.lastFactError=error?.message??'fact_subscriber_failed';
    }
  }

  planChunkSites(seed,worldId,regionId,chunk,sample,director) {
    const cfg=this.siteGeneration;
    let topology=cfg.topology??this.siteTopology;
    if (!topology && director?.macroGraph) {
      const g=director.macroGraph;
      const sites=g.getMacroSettlementPlacements?.()??[];
      topology=createSettlementTopology({
        fixed:g.getHubTopology?.()??g.fixedCoreHubs,
        secondary:[...(sites.mediumTowns??[]),...(sites.neutralEnclaves??[])],
        frontier:sites.smallVillages??[],
        roads:(g.roads??[]).filter(r=>r.points?.length>1),
      });
      this.siteTopology=topology;
    }
    if (!topology) {
      this.lastFinding=fail('missing_site_topology');
      return [];
    }
    const sampleTerrain=typeof cfg.sampleTerrain==='function'
      ? cfg.sampleTerrain
      : director?.macroGraph?.sampleMacro
        ? p=>{
          const s=director.macroGraph.sampleMacro(p.x,p.z);
          const pt=terrain({isWater:false,isLava:false,cliffiness:0,waterY:-1e4,...s});
          if (!pt) return {walkable:false};
          return {...pt,walkable:pt.walkable && !(pt.roadFactor>0.1 || pt.anchorId),
            ...(Number.isFinite(s?.moisture01)?{moisture01:s.moisture01}:{})};
        }
        : p=>{
          const s=sample(p.x,p.z);
          if (!s || !Number.isFinite(s.groundY)) return {walkable:false};
          const ny=Number.isFinite(s.normal?.[1])?s.normal[1]:1;
          return {
            biomeId:typeof s.material==='string' && s.material.trim()?s.material:'loam',
            heightM:s.groundY,
            slope:Math.max(0,1-ny),
            waterLevelM:s.waterY===null?-1e4:s.waterY,
            isWater:s.waterY!==null && s.groundY<=s.waterY,
            isLava:false,
            walkable:s.waterY===null || s.groundY>s.waterY,
            features:Array.isArray(s.features)?s.features:[],
            ...(Number.isFinite(s.moisture01)?{moisture01:s.moisture01}:{}),
          };
        };
    const region={
      regionId,
      domainId:this.domainId,
      floorId:this.floorId,
      min:{x:chunk.cx*CHUNK_SIZE_M,y:this.layerY,z:chunk.cz*CHUNK_SIZE_M},
      max:{x:(chunk.cx+1)*CHUNK_SIZE_M,y:this.layerMaxY,z:(chunk.cz+1)*CHUNK_SIZE_M},
    };
    const planned=planRegion({
      region,
      topology,
      sampleTerrain,
      ...(cfg.tide!==undefined?{tide:typeof cfg.tide==='function'?cfg.tide():cfg.tide}:{}),
      generation:{...cfg,worldId:cfg.worldId??worldId,worldSeed:cfg.worldSeed??String(seed)},
    });
    return planned.filter(s=>typeof s.species==='string' && s.species.trim()).map(s=>({
      regionId,
      placementId:s.placementId,
      species:s.species,
      at:s.at,
      yaw:s.yawRad??0,
      age:s.age??1,
      habitat:s.habitat??{},
      biomeId:s.biomeId,
      ring:s.ring,
      use:s.use,
      features:s.features,
      ruleIds:s.ruleIds,
      capabilities:s.capabilities,
      edible:s.edible,
      food:s.food,
      moisture01:s.moisture01,
      slope:s.slope,
      siteSubjectKey:s.subject?.key,
      generatorVersion:s.generatorVersion,
    }));
  }

  stage(row) {
    if (this.world.client) return this.remote?.states.get(row.plant.id)??'hidden';
    if (!row.source) return 'wild';
    const {id,site}=row.plant;
    const s=row.source.inspect(id,site.portId);
    if (!s.remaining) return 'spent';
    return s.durability<site.durability?'cut':'ready';
  }

  remember(row) {
    if (!row.source) return;
    const {id,site,species}=row.plant;
    const {regionId,placementId,durability}=site;
    const s=row.source.inspect(id,site.portId);
    if (s.generation || !s.remaining || s.durability!==durability)
      this.changed.set(id,{regionId,placementId,species,source:row.source.serialize()});
  }

  serialize() {
    for (const row of this.rows.values()) this.remember(row);
    if (!this.worldId) return null;
    const sites=[...this.changed.keys()].sort().map(id=>structuredClone(this.changed.get(id)));
    return {
      version:plantVersion,
      seedKey:this.seedKey,
      worldId:this.worldId,
      sites,
      ...(this.developmentPersisted?{development:{...this.developmentPersisted}}:{}),
    };
  }

  publicScene() {
    if (!this.worldId || this.world.client) return null;
    const out={version:plantVersion,worldId:this.worldId,seedKey:this.seedKey,
      rows:[...this.rows.values()].map(row=>[row.plant.id,this.stage(row)])};
    if (this.isDevelopmentActive() && !this.developmentMissingClock) {
      const stages=[];
      for (const row of this.rows.values()) {
        if (Number.isSafeInteger(row.devStageIndex)) stages.push([row.plant.id,row.devStageIndex]);
      }
      stages.sort((a,b)=>compareCodePoint(a[0],b[0]));
      out.development={version:this.devConfig.version,digest:this.devConfig.digest,stages};
    }
    return out;
  }

  receiveScene(scene) {
    if (!this.world.client || this.disposed) return;
    const previous=this.remote;
    this.remote=null;
    if (scene?.version===plantVersion && typeof scene.worldId==='string' && scene.worldId.length<=128 &&
        scene.worldId.trim() && Array.isArray(scene.rows)) {
      const states=new Map();
      for (const pair of scene.rows) {
        if (!Array.isArray(pair) || pair.length!==2 || typeof pair[0]!=='string' || states.has(pair[0]) ||
            !['ready','spent','cut','wild'].includes(pair[1])) break;
        states.set(pair[0],pair[1]);
      }
      if (states.size===scene.rows.length) {
        const room=this.clientRoom();
        const rawAgr=readRoomAgreementRaw(room);
        const devAgr=this.devConfig?this.readRoomDevelopmentAgreement(room):null;
        const activeAgreement=devAgr?.agreement??null;
        const activeAgreementKey=activeAgreement?formatAgreementKey(activeAgreement):null;
        const activeEpoch=rawAgr.agreement?.epoch??readRoomEffectsEpoch(room);
        const activeRoomId=room?.roomId??null;
        let development=null;
        let developmentReason=null;
        if (this.devConfig) {
          const devField=readOwnData(scene,'development');
          if (!devField.valid) {
            developmentReason='invalid_remote_development';
            this.lastFinding=fail(developmentReason);
          } else if (devField.present && devField.value!==undefined && devField.value!==null) {
            const gate=this.remoteDevelopmentCheck(null,room);
            if (!gate.allowed) {
              developmentReason=gate.reason;
              if (!gate.ok) this.lastFinding=fail(gate.reason);
            } else {
              const parsed=parseRemoteDevelopment(devField.value,states);
              if (!parsed.value) {
                developmentReason=parsed.reason;
                this.lastFinding=fail(parsed.reason);
              } else {
                const check=this.remoteDevelopmentCheck(parsed.value,room);
                if (check.mirrored) {
                  development={...parsed.value,agreementKey:activeAgreementKey};
                  this.lastAcceptedRoomId=activeRoomId;
                  this.lastAcceptedEpoch=check.agreement.epoch;
                } else {
                  developmentReason=check.reason;
                  if (!check.ok) this.lastFinding=fail(check.reason);
                }
              }
            }
          }
        }
        this.remote={
          worldId:scene.worldId,
          seedKey:scene.seedKey,
          states,
          development,
          developmentReason,
          roomId:activeRoomId,
          epoch:activeEpoch,
          agreementKey:activeAgreementKey,
        };
      }
    }
    if (previous?.worldId!==this.remote?.worldId || previous?.seedKey!==this.remote?.seedKey ||
        previous?.roomId!==this.remote?.roomId || previous?.epoch!==this.remote?.epoch ||
        previous?.agreementKey!==this.remote?.agreementKey ||
        previous?.development?.version!==this.remote?.development?.version ||
        previous?.development?.digest!==this.remote?.development?.digest) this.clear();
  }

  nearest(hero) {
    if (!outdoor(hero) || this.disposed) return null;
    let best=null;
    for (const row of this.rows.values()) {
      const {host}=row;
      if (!host || !['ready','cut'].includes(this.stage(row))) continue;
      const distanceM=host.contact.distanceTo(hero.position);
      if (!(distanceM<=2.6) || (best && best.distanceM<=distanceM)) continue;
      if (this.world.client && !worldSight(this.game,hero.position,host.contact)) continue;
      const offer=this.world.offer(hero.id,host.id,host.socket.id);
      if (offer?.verbs.includes('gather')) best={distanceM,socketId:host.socket.id,
        intent:{hostId:host.id,portId:offer.portId,verb:'gather'}};
    }
    return best;
  }

  speedScale(hero) {
    if (!outdoor(hero) || !this.rows.size || !this.spatial?.queryCollidersInAabb) return 1;
    const {x,y,z}=hero.position, radius=.3, height=1.8;
    const bounds={min:{x:x-radius,y,z:z-radius},max:{x:x+radius,y:y+height,z:z+radius}};
    const colliders=this.spatial.queryCollidersInAabb(bounds,{domainId:0,layerMask:2,includeTriggers:true});
    let scale=1;
    for (const c of colliders) {
      const row=this.rows.get(c.ownerId);
      if (row?.visible && c.tag==='flora_slow' && row.plant.shape.speedScale<scale &&
          brushes(hero.position,c.bounds,radius,height)) scale=row.plant.shape.speedScale;
    }
    return scale;
  }

  mount(plant,regionId=null,meta=null,devMeta=null) {
    const {site,id}=plant;
    const row={
      plant,
      colliders:[],
      regionId:site?.regionId??regionId,
      meta,
      ...(devMeta?{
        devProfile:devMeta.profile,
        placement:devMeta.placement,
        devSiteKey:devMeta.siteKey,
        devStageIndex:devMeta.stageIndex,
        devEvaluatedAtSec:devMeta.evaluatedAtSec,
        devBlocked:devMeta.blocked,
        devTransitionCount:0,
      }:{}),
    };
    const sockets=this.world.controller.socketRegistry;
    try {
      const bound=site && this.world.bindings.itemsForCard(site.itemId).length===1 &&
        sourcesFor({...site,via:'gather'},this.world.resources.registry).some(card=>card.id===site.itemId);
      if (bound) {
        if (!this.world.client) {
          const authorize=(cmd,ctx)=>!this.world.client && this.world.lease.current(cmd.actorId)===ctx.session &&
            ctx.session?.phase==='Active' && outdoor(ctx.actor) &&
            (ctx.actor.domainId??0)===this.domainId && (ctx.actor.floorId??0)===this.floorId &&
            (cmd.verb==='gather' || cmd.amount===1);
          row.source=loadSource(site,authorize,this.changed.get(id)?.source);
        }
        const host=harvestHost(plant);
        if (sockets.getSocket(host.socket.id) || this.world.hosts.has(id)) throw Error('Duplicate plant host');
        sockets.registerSocket(host.socket);
        row.host=host;
        row.off=this.world.bind(host);
      }
      this.rows.set(id,row);
      return row;
    } catch (error) {
      this.unmount(row);
      throw error;
    }
  }

  unmount(row,deferInvalidate=false) {
    this.remember(row);
    row.off?.();
    if (row.host) void this.world.controller.socketRegistry.unregisterEntity(row.host.id);
    const hadColliders=row.colliders.length>0;
    for (const id of row.colliders) this.spatial.unregisterCollider(id);
    row.colliders.length=0;
    row.source?.dispose();
    row.plant.wind.dispose();
    this.rows.delete(row.plant.id);
    this.dirty=true;
    if (hadColliders && !deferInvalidate) this.invalidateSpatial('plant_unmounted');
    return hadColliders;
  }

  invalidateSpatial(reason='plant_stage_changed') {
    const director=this.game.worldDirector;
    const dirEv=director?.spatialEvidence;
    const portEv=this.game.worldPorts?.spatial;
    if (typeof director?.invalidateSpatialEvidence==='function') {
      try { director.invalidateSpatialEvidence(reason); } catch { /* isolate observer faults */ }
      if (portEv && portEv!==dirEv && typeof portEv.invalidate==='function') {
        try { portEv.invalidate(reason); } catch { /* isolate observer faults */ }
      }
      return;
    }
    if (typeof dirEv?.invalidate==='function') {
      try { dirEv.invalidate(reason); } catch { /* isolate observer faults */ }
    }
    if (portEv && portEv!==dirEv && typeof portEv.invalidate==='function') {
      try { portEv.invalidate(reason); } catch { /* isolate observer faults */ }
    }
  }

  readGameSec() {
    const sec=this.game.worldClock?.getTotalGameSeconds?.();
    return typeof sec==='number' && Number.isFinite(sec) && sec>=0?cleanZero(sec):null;
  }

  isPaused() {
    if (this.game.unifiedWorld?.mode==='ACTIVE_PAUSE') return true;
    if (typeof this.game.unifiedWorld?.paused==='function') return this.game.unifiedWorld.paused()===true;
    const reasons=this.game.worldClock?.getActivePauseReasons?.();
    return Array.isArray(reasons) && reasons.some(k=>k!=='combat_freeze');
  }

  clientRoom() {
    const client=this.world.client;
    if (!client) return null;
    const room=client.roomId?client:this.game.multiplayerRuntime?.session;
    return room?.roomId && room.role==='client'?room:null;
  }

  localDevelopmentBlockReason() {
    if (this.developmentBlockedReason) return this.developmentBlockedReason;
    if (this.legacySave) return 'legacy_save';
    if (this.developmentStatus && this.developmentStatus.ok===false) {
      return this.developmentStatus.reason??'invalid_development_config';
    }
    return null;
  }

  roomSessionKey(room) {
    if (!room?.roomId || room.disposed===true || room._disposed===true) return null;
    if (room.role!=='host' && room.role!=='client') return null;
    const agr=readRoomAgreementRaw(room);
    const agrKey=!agr.ok?'invalid':(agr.agreement?formatAgreementKey(agr.agreement):null);
    const epoch=agr.agreement?agr.agreement.epoch:readRoomEffectsEpoch(room);
    const world=readRoomWorldId(room);
    return JSON.stringify([room.roomId,room.role,world.valid?world.value:'invalid',epoch,agrKey]);
  }

  readRoomDevelopmentAgreement(room) {
    if (!this.devConfig) {
      return {ok:Boolean(this.developmentStatus?.ok),agreement:null,reason:this.developmentStatus?.reason??'disabled'};
    }
    const neg=this.devConfig.negotiated;
    if (neg===false) return {ok:true,agreement:null,reason:'unnegotiated_room'};
    if (typeof neg==='function') {
      let allowed=false;
      try { allowed=neg(room)===true; }
      catch { allowed=false; }
      if (!allowed) return {ok:true,agreement:null,reason:'unnegotiated_room'};
    }
    // Production sessions must agree through session.plantDevelopmentAgreement().
    // A local `negotiated: true` boolean or stray version field never grants admission.
    const raw=readRoomAgreementRaw(room);
    if (!raw.agreement) return raw;
    if (raw.agreement.version!==this.devConfig.version) {
      return {ok:false,agreement:null,reason:'agreement_version_mismatch'};
    }
    if (raw.agreement.digest!==this.devConfig.digest) {
      return {ok:false,agreement:null,reason:'agreement_digest_mismatch'};
    }
    return raw;
  }

  isRoomDevelopmentNegotiated(room) {
    return Boolean(this.readRoomDevelopmentAgreement(room).agreement);
  }

  remoteDevelopmentCheck(candidate,room=this.clientRoom()) {
    if (!this.world.client || this.disposed) {
      return {ok:true,mirrored:false,allowed:false,reason:this.disposed?'disposed':'guest_read_only',agreement:null};
    }
    if (!this.devConfig) {
      return {ok:Boolean(this.developmentStatus?.ok),mirrored:false,allowed:false,
        reason:this.developmentStatus?.reason??'disabled',agreement:null};
    }
    const blocked=this.localDevelopmentBlockReason();
    if (blocked) return {ok:blocked==='legacy_save',mirrored:false,allowed:false,reason:blocked,agreement:null};
    const agr=this.readRoomDevelopmentAgreement(room);
    if (!agr.agreement) {
      return {ok:agr.ok,mirrored:false,allowed:false,reason:agr.reason,agreement:null};
    }
    const expectedKey=formatAgreementKey(agr.agreement);
    if (!candidate) {
      const reject=this.remote?.developmentReason;
      if (reject) {
        return {ok:reject==='unnegotiated_room',mirrored:false,allowed:false,reason:reject,agreement:agr.agreement};
      }
      return {ok:true,mirrored:false,allowed:true,reason:'guest_read_only',agreement:agr.agreement};
    }
    if (candidate.version!==this.devConfig.version || candidate.version!==agr.agreement.version) {
      return {ok:false,mirrored:false,allowed:false,reason:'remote_development_version_mismatch',agreement:agr.agreement};
    }
    if (candidate.digest!==this.devConfig.digest || candidate.digest!==agr.agreement.digest) {
      return {ok:false,mirrored:false,allowed:false,reason:'remote_development_digest_mismatch',agreement:agr.agreement};
    }
    if (candidate.agreementKey!==undefined && candidate.agreementKey!==expectedKey) {
      return {ok:true,mirrored:false,allowed:false,reason:'agreement_epoch_mismatch',agreement:agr.agreement};
    }
    return {ok:true,mirrored:true,allowed:true,reason:'remote_mirrored',agreement:agr.agreement};
  }

  isDevelopmentActive() {
    if (!this.devConfig || this.disposed || this.localDevelopmentBlockReason()) return false;
    if (this.world.client) return false;
    const room=this.game.multiplayerRuntime?.session;
    if (room?.roomId) return room.role==='host' && Boolean(this.readRoomDevelopmentAgreement(room).agreement);
    return true;
  }

  isRemoteDevelopmentActive() {
    return this.remoteDevelopmentCheck(this.remote?.development).mirrored;
  }

  getDevelopmentStatus() {
    if (!this.devConfig) return this.developmentStatus;
    const base={
      version:this.devConfig.version,
      originSec:this.devConfig.originSec,
      digest:this.devConfig.digest,
    };
    const blocked=this.localDevelopmentBlockReason();
    if (blocked) {
      return Object.freeze({ok:blocked==='legacy_save',enabled:true,active:false,
        ...(this.world.client?{mirrored:false}:{}),reason:blocked,...base});
    }
    if (this.world.client) {
      const remote=this.remoteDevelopmentCheck(this.remote?.development);
      return Object.freeze({ok:remote.ok,enabled:true,active:false,mirrored:remote.mirrored,
        reason:remote.reason,...base,...(remote.agreement?{agreement:remote.agreement}:{})});
    }
    const room=this.game.multiplayerRuntime?.session;
    if (room?.roomId) {
      if (room.role!=='host') {
        return Object.freeze({ok:true,enabled:true,active:false,reason:'unnegotiated_room',...base});
      }
      const agr=this.readRoomDevelopmentAgreement(room);
      if (!agr.agreement) {
        return Object.freeze({ok:agr.ok,enabled:true,active:false,reason:agr.reason,...base});
      }
      if (this.developmentMissingClock) {
        return Object.freeze({ok:false,enabled:true,active:false,reason:'missing_world_clock',...base,
          agreement:agr.agreement});
      }
      return Object.freeze({ok:true,enabled:true,active:!this.disposed,reason:this.disposed?'disposed':'active',
        ...base,agreement:agr.agreement});
    }
    if (this.developmentMissingClock) {
      return Object.freeze({ok:false,enabled:true,active:false,reason:'missing_world_clock',...base});
    }
    return Object.freeze({ok:true,enabled:true,active:!this.disposed,reason:this.disposed?'disposed':'active',...base});
  }

  devWorldId(worldId) {
    if (this.world.client) {
      return this.game.multiplayerRuntime?.session?.worldDescriptor?.worldId??this.remote?.worldId??worldId;
    }
    return this.subjectWorldId()??worldId;
  }

  siteKeyForPlacement(p,id,worldId) {
    if (isTrimmedString(p.siteSubjectKey,2048)) return p.siteSubjectKey;
    const swId=this.devWorldId(worldId);
    const genVer=p.generatorVersion??(this.siteGeneration?.enabled===true
      ?(this.siteGeneration.generatorVersion??2):plantVersion);
    const localId=siteSubjectId({
      generatorVersion:genVer,
      domainId:this.domainId,
      floorId:this.floorId,
      regionId:p.regionId,
      siteId:id,
    });
    if (typeof localId!=='string') return id;
    const full=subjectKey({worldId:swId,kind:'site',id:localId});
    return typeof full==='string'?full:id;
  }

  siteRollFor(regionId,seed,worldId) {
    const key=JSON.stringify([worldId,String(seed),this.devConfig.version,
      this.domainId,this.floorId,regionId,this.devConfig.stream]);
    const cached=this.siteRolls.get(key);
    if (cached) return cached;
    const created=createSiteRoll({
      worldId,
      worldSeed:String(seed),
      generatorVersion:this.devConfig.version,
      domainId:this.domainId,
      floorId:this.floorId,
      regionId,
      stream:this.devConfig.stream,
      scope:'plant.development',
    });
    if (created.ok===false) return created;
    rememberBounded(this.siteRolls,key,created.roll,128);
    return created.roll;
  }

  evaluateDevelopment(profile,siteKey,placement,gameSec,seed,worldId) {
    const initialAge=typeof placement.age==='number' && Number.isFinite(placement.age) && placement.age>=0
      ?placement.age:1;
    let rollFn;
    if (this.devConfig.roll) {
      rollFn=(purpose,ordinal)=>this.devConfig.roll(siteKey,purpose,ordinal);
    } else {
      const sr=this.siteRollFor(placement.regionId,seed,this.devWorldId(worldId));
      if (sr?.ok===false) return sr;
      rollFn=(purpose,ordinal)=>sr(siteKey,purpose,ordinal);
    }
    return plantDevelopment(profile,{
      siteKey,
      initialAge,
      originSec:this.devConfig.originSec,
      gameSec,
      ...(placement.habitat!==undefined?{habitat:placement.habitat}:{}),
      roll:rollFn,
    });
  }

  evaluateDevelopmentStage(profile,siteKey,placement,stageIndex,seed,worldId) {
    if (!Number.isSafeInteger(stageIndex) || stageIndex<0 || stageIndex>=profile.stages.length) {
      return fail('invalid_development_stage');
    }
    const initialAge=typeof placement.age==='number' && Number.isFinite(placement.age) && placement.age>=0
      ?placement.age:1;
    const targetAge=Math.max(initialAge,profile.stages[stageIndex].minAge);
    let targetSec=this.devConfig.originSec+(targetAge-initialAge)*profile.secondsPerAge;
    if (!Number.isFinite(targetSec)) return fail('time_overflow');
    let dev=this.evaluateDevelopment(profile,siteKey,placement,targetSec,seed,worldId);
    let guard=0;
    while (dev.ok!==false && dev.stageIndex<stageIndex && guard<8) {
      targetSec+=Math.max(Number.MIN_VALUE,Number.EPSILON*Math.max(1,targetSec));
      dev=this.evaluateDevelopment(profile,siteKey,placement,targetSec,seed,worldId);
      guard+=1;
    }
    if (dev.ok!==false && dev.stageIndex!==stageIndex) return fail('development_stage_mismatch');
    return dev;
  }

  isCandidateBlocked(candidate,ownerId,row,context) {
    if (this.devConfig?.checkBlocked) {
      try { if (this.devConfig.checkBlocked(candidate,row,context)===true) return true; }
      catch { return true; }
    }
    if (!this.spatial?.queryCollidersInAabb) return false;
    for (const collider of candidate.shape.colliders) {
      if (collider.isTrigger) continue;
      const bounds=computeColliderWorldAabb(collider);
      const hits=this.spatial.queryCollidersInAabb(bounds,{
        domainId:this.domainId,
        layerMask:collider.layerMask??1,
        includeTriggers:false,
        ignoreOwnerId:ownerId,
      });
      for (const hit of hits) if (collidersOverlap(collider,hit)) return true;
    }
    return false;
  }

  buildInitialPlant(seed,worldId,p,sample,ctx) {
    const profile=(ctx.devActive || ctx.remoteDevActive)?this.devConfig?.profiles.get(p.species):null;
    if (!profile) {
      const plant=buildPlant(seed,worldId,p,sample);
      return plant.ok?{ok:true,plant,devMeta:null}:plant;
    }
    const {id}=plantSite(worldId,p.regionId,p.placementId,p.species);
    const placement=clonePlacement(p);
    const siteKey=this.siteKeyForPlacement(p,id,worldId);
    if (ctx.remoteDevActive) {
      const remoteStage=this.isRemoteDevelopmentActive()?this.remote?.development?.stages.get(id):undefined;
      if (remoteStage===undefined) {
        const plant=buildPlant(seed,worldId,p,sample);
        return plant.ok?{ok:true,plant,devMeta:null}:plant;
      }
      const dev=this.evaluateDevelopmentStage(profile,siteKey,placement,remoteStage,seed,worldId);
      if (dev.ok===false) return dev;
      const plant=buildPlant(seed,worldId,{...placement,development:{...dev,profile}},sample);
      if (!plant.ok) return plant;
      return {ok:true,plant,devMeta:{profile,placement,siteKey,stageIndex:dev.stageIndex,
        evaluatedAtSec:null,blocked:null}};
    }
    const target=this.evaluateDevelopment(profile,siteKey,placement,ctx.gameSec,seed,worldId);
    if (target.ok===false) return target;
    const initialAge=typeof placement.age==='number' && Number.isFinite(placement.age) && placement.age>=0
      ?placement.age:1;
    const minStage=stageIndexForAge(profile.stages,initialAge);
    let lastFail=null;
    for (let s=target.stageIndex;s>=minStage;s-=1) {
      const dev=s===target.stageIndex?target
        :this.evaluateDevelopmentStage(profile,siteKey,placement,s,seed,worldId);
      if (dev.ok===false) { lastFail=dev; continue; }
      let candidate;
      try { candidate=buildPlant(seed,worldId,{...placement,development:{...dev,profile}},sample); }
      catch (error) { lastFail=fail(error?.message??'stage_build_failed'); continue; }
      if (!candidate.ok) { lastFail=candidate; continue; }
      if (this.isCandidateBlocked(candidate,id,null,{gameSec:ctx.gameSec,stageIndex:s,initial:true})) {
        candidate.wind.dispose();
        lastFail=fail('stage_blocked');
        continue;
      }
      const blocked=s<target.stageIndex?{
        targetStageIndex:target.stageIndex,
        spatialRevision:this.spatial?.revision??0,
        gameSec:ctx.gameSec,
        reason:lastFail?.reason??'stage_blocked',
      }:null;
      if (blocked) this.lastFinding=fail(blocked.reason);
      return {ok:true,plant:candidate,devMeta:{profile,placement,siteKey,stageIndex:s,
        evaluatedAtSec:ctx.gameSec,blocked}};
    }
    return lastFail??fail('stage_blocked');
  }

  swapRowPlant(row,candidate,nextStageIndex,gameSec) {
    const prev=row.plant;
    if (candidate.id!==prev.id ||
        candidate.fit.at[0]!==prev.fit.at[0] ||
        candidate.fit.at[2]!==prev.fit.at[2] ||
        Math.abs(candidate.fit.at[1]-prev.fit.at[1])>1e-6) {
      candidate.wind.dispose();
      return fail('stage_anchor_mismatch');
    }
    candidate.site=prev.site;
    if (sameRootOffsets(candidate.habit.rootOffsets,prev.habit.rootOffsets)) {
      candidate.fit=prev.fit;
    }
    let collisionChanged=false;
    if (this.spatial && row.visible) {
      const prevColliders=prev.shape.colliders;
      const prevIds=[...row.colliders];
      const registered=[];
      for (const cid of prevIds) this.spatial.unregisterCollider(cid);
      try {
        for (const collider of candidate.shape.colliders) {
          this.spatial.registerCollider(collider);
          registered.push(collider.id);
        }
      } catch (error) {
        for (const cid of registered) this.spatial.unregisterCollider(cid);
        const restoredIds=[];
        for (const collider of prevColliders) {
          this.spatial.registerCollider(collider);
          restoredIds.push(collider.id);
        }
        row.colliders=restoredIds;
        candidate.wind.dispose();
        return fail(error?.message??'stage_collider_failed');
      }
      row.colliders=registered;
      collisionChanged=prevIds.length>0 || registered.length>0;
    }
    prev.wind.dispose();
    row.plant=candidate;
    row.devStageIndex=nextStageIndex;
    row.devBlocked=null;
    row.devEvaluatedAtSec=gameSec;
    row.devTransitionCount=(row.devTransitionCount??0)+1;
    this.dirty=true;
    if (collisionChanged) this.invalidateSpatial('plant_stage_changed');
    return {ok:true};
  }

  updateRowDevelopment(row,ctx) {
    const profile=row.devProfile;
    if (!profile) return false;
    if (ctx.remoteDevActive) {
      if (!this.isRemoteDevelopmentActive()) return false;
      const remoteStage=this.remote?.development?.stages.get(row.plant.id);
      if (remoteStage===undefined || remoteStage===row.devStageIndex) return false;
      const dev=this.evaluateDevelopmentStage(profile,row.devSiteKey,row.placement,remoteStage,ctx.seed,ctx.worldId);
      if (dev.ok===false) { this.lastFinding=dev; return false; }
      let candidate;
      try { candidate=buildPlant(ctx.seed,ctx.worldId,{...row.placement,development:{...dev,profile}},ctx.sample); }
      catch (error) { this.lastFinding=fail(error?.message??'stage_build_failed'); return false; }
      if (!candidate.ok) { this.lastFinding=candidate; return false; }
      const swapped=this.swapRowPlant(row,candidate,dev.stageIndex,null);
      if (!swapped.ok) { this.lastFinding=swapped; return false; }
      return true;
    }
    if (!ctx.devActive || this.world.client || this.isPaused()) return false;
    const curDev=row.plant.development;
    const gameSec=ctx.gameSec;
    if (!curDev) return false;
    const spatialRev=this.spatial?.revision??0;
    if (curDev.nextGameSec===null) {
      if (gameSec<row.devEvaluatedAtSec) this.lastFinding=fail('development_clock_rewind');
      return false;
    }
    if (gameSec<curDev.nextGameSec) {
      if (gameSec<row.devEvaluatedAtSec) this.lastFinding=fail('development_clock_rewind');
      else row.devEvaluatedAtSec=gameSec;
      return false;
    }
    const nextDev=this.evaluateDevelopment(profile,row.devSiteKey,row.placement,gameSec,ctx.seed,ctx.worldId);
    if (nextDev.ok===false) { this.lastFinding=nextDev; return false; }
    if (nextDev.stageIndex<=curDev.stageIndex) {
      if (nextDev.stageIndex<curDev.stageIndex) this.lastFinding=fail('development_clock_rewind');
      else row.devEvaluatedAtSec=gameSec;
      return false;
    }
    if (row.devBlocked &&
        row.devBlocked.targetStageIndex===nextDev.stageIndex &&
        row.devBlocked.spatialRevision===spatialRev &&
        row.devBlocked.gameSec===gameSec) {
      return false;
    }
    let candidate;
    try { candidate=buildPlant(ctx.seed,ctx.worldId,{...row.placement,development:{...nextDev,profile}},ctx.sample); }
    catch (error) {
      const reason=error?.message??'stage_build_failed';
      this.lastFinding=fail(reason);
      row.devBlocked={targetStageIndex:nextDev.stageIndex,spatialRevision:spatialRev,gameSec,reason};
      return false;
    }
    if (!candidate.ok) {
      this.lastFinding=candidate;
      row.devBlocked={targetStageIndex:nextDev.stageIndex,spatialRevision:spatialRev,gameSec,
        reason:candidate.reason??'stage_build_failed'};
      return false;
    }
    if (this.isCandidateBlocked(candidate,row.plant.id,row,{gameSec,stageIndex:nextDev.stageIndex,initial:false})) {
      candidate.wind.dispose();
      this.lastFinding=fail('stage_blocked');
      row.devBlocked={targetStageIndex:nextDev.stageIndex,spatialRevision:spatialRev,gameSec,reason:'stage_blocked'};
      return false;
    }
    const swapped=this.swapRowPlant(row,candidate,nextDev.stageIndex,gameSec);
    if (!swapped.ok) {
      this.lastFinding=swapped;
      row.devBlocked={targetStageIndex:nextDev.stageIndex,spatialRevision:spatialRev,gameSec,reason:swapped.reason};
      return false;
    }
    return true;
  }

  project(row,pos,ctx=null) {
    const devChanged=ctx?this.updateRowDevelopment(row,ctx):false;
    const {plant,source}=row;
    if (source) source.advance(clock(this.game));
    const stage=this.stage(row);
    const [x,,z]=plant.fit.at;
    const dist=Math.hypot(pos.x-x,pos.z-z);
    const lod=this.hybridOption?(dist<18?0:dist<34?1:dist<54?2:3):(dist<18?0:1);
    if (!devChanged && row.stage===stage && row.lod===lod) return false;
    const visible=stage!=='hidden' && (stage!=='spent' || !!plant.kind.perennial);
    let collisionChanged=false;
    if (this.spatial && visible!==row.visible) {
      if (visible) {
        for (const collider of plant.shape.colliders) {
          this.spatial.registerCollider(collider);
          row.colliders.push(collider.id);
          collisionChanged=true;
        }
      } else {
        for (const id of row.colliders.splice(0)) {
          this.spatial.unregisterCollider(id);
          collisionChanged=true;
        }
      }
    }
    Object.assign(row,{stage,lod,visible});
    this.dirty=true;
    if (collisionChanged) this.invalidateSpatial('plant_stage_changed');
    return devChanged;
  }

  findRowBySiteKey(siteKey,parsedKey,worldId,simMs) {
    if (parsedKey.siteId) {
      const direct=this.rows.get(parsedKey.siteId);
      if (direct) return direct;
    }
    for (const row of this.rows.values()) {
      if (row.meta?.siteSubjectKey===siteKey) return row;
      const subj=this.rowSubject(row,{worldId,simMs});
      if (subj.ok!==false && subj.key===siteKey) return row;
    }
    return null;
  }

  resolveForageActor(actorId,wildStream) {
    const normalize=(raw,extra={})=>{
      if (!raw || typeof raw!=='object') return fail('invalid_actor');
      const id=raw.actorId??raw.id;
      if (id!==undefined && id!==actorId) return fail('invalid_actor');
      if (raw.removed===true) return fail('invalid_actor');
      const alive=raw.alive!==false && !(raw.hp<=0);
      if (!alive) return fail('actor_dead');
      const visible=extra.visible!==false && raw.visible!==false && raw.hidden!==true && raw.occluded!==true;
      if (!visible) return fail('not_visible');
      if (raw.inCombat===true) return fail('in_combat');
      const position=plainPoint(raw.position??extra.position);
      if (!position) return fail('invalid_actor');
      const domainId=Number.isInteger(raw.domainId)?raw.domainId:(extra.domainId??0);
      const floorId=Number.isInteger(raw.floorId)?raw.floorId:(extra.floorId??0);
      const execActor={
        id:actorId,
        actorId,
        position,
        domainId,
        floorId,
        hp:Number.isFinite(raw.hp)?raw.hp:1,
        alive:true,
        inCombat:false,
        ...(Number.isFinite(raw.heightScale)?{heightScale:raw.heightScale}:{}),
      };
      return {ok:true,actor:execActor,raw,position,domainId,floorId};
    };
    if (this.forageConfig.actorFor) {
      let raw;
      try { raw=this.forageConfig.actorFor(actorId); }
      catch { return fail('invalid_actor'); }
      return normalize(raw);
    }
    if (typeof this.world.options?.actorFor==='function') {
      try {
        const raw=this.world.options.actorFor(actorId);
        if (raw) return normalize(raw);
      } catch {
        return fail('invalid_actor');
      }
    }
    const campEnt=wildStream?.entities?.get?.(actorId);
    if (campEnt) {
      if (campEnt.removed===true || !campEnt.unit || wildStream.camps?.hasActor?.(actorId)===false) {
        return fail('invalid_actor');
      }
      return normalize(campEnt.unit,{
        position:campEnt.mesh?.position,
        visible:campEnt.visible!==false && campEnt.mesh?.visible!==false,
        domainId:Number.isInteger(campEnt.domainId)?campEnt.domainId:(wildStream.ports?.domainId??0),
        floorId:Number.isInteger(campEnt.floorId)?campEnt.floorId:(wildStream.ports?.floorId??0),
      });
    }
    if (wildStream?.population?.hasWildActor?.(actorId)===true) {
      const pos=plainPoint(wildStream.population.actorPosition(actorId)??
        this.game.worldPorts?.wildActorPos?.(actorId));
      if (!pos) return fail('invalid_actor');
      return normalize({
        id:actorId,
        position:pos,
        domainId:Number.isInteger(wildStream.ports?.domainId)?wildStream.ports.domainId:0,
        floorId:Number.isInteger(wildStream.ports?.floorId)?wildStream.ports.floorId:0,
        hp:1,
        alive:true,
      });
    }
    const resident=this.game.unifiedWorld?.residents?.visible?.get?.(actorId);
    if (resident && resident.removed!==true) {
      return normalize(resident.unit??resident,{
        position:resident.mesh?.position,
        visible:resident.visible!==false && resident.mesh?.visible!==false,
        domainId:Number.isInteger(resident.domainId)?resident.domainId:0,
        floorId:Number.isInteger(resident.floorId)?resident.floorId:0,
      });
    }
    return fail('invalid_actor');
  }

  processForageRequests(pos,projectCtx) {
    if (!this.forageConfig?.enabled || this.forageBusy || this.disposed ||
        this.world.client || this.world.disposed || this.world.busy ||
        this.authority()==='guest' || this.isPaused() ||
        this.game.combat?.inCombat || this.game.unifiedWorld?.room?.active) {
      return;
    }
    const wildStream=this.forageConfig.stream??this.game.unifiedWorld?.wild??null;
    const drain=this.forageConfig.drain??(wildStream?.drainForageRequests
      ?()=>wildStream.drainForageRequests():null);
    if (!drain) return;
    const report=this.forageConfig.report??(wildStream?.reportForageResult
      ?(commandId,result)=>wildStream.reportForageResult(commandId,result):null);
    this.forageBusy=true;
    let anyCommitted=false;
    const summary=[];
    try {
      let drained;
      try { drained=drain(); }
      catch (error) { this.lastFinding=fail(error?.message??'forage_drain_failed'); return; }
      if (!Array.isArray(drained) || !drained.length) return;
      const worldId=this.subjectWorldId();
      const simMs=clock(this.game);
      const gameSec=this.readGameSec();
      const reply=(commandId,payload,req=null,includeWorldId=false)=>{
        if (req) summary.push(Object.freeze({
          commandId,actorId:req.actorId,siteKey:req.siteKey,ok:payload.ok===true,
          ...(payload.reason?{reason:payload.reason}:{}),
        }));
        if (!report || !commandId) return;
        try {
          report(commandId,{
            ...payload,
            ...(req?{actorId:req.actorId,siteKey:req.siteKey}:{}),
            ...(includeWorldId && worldId?{worldId}:{}),
            ...(gameSec!==null?{gameSec}:{}),
          });
        } catch (error) {
          this.lastFinding=fail(error?.message??'forage_report_failed');
        }
      };
      const seenBatch=new Map();
      let processed=0;
      for (const raw of drained) {
        const parsedReq=parseForageRequest(raw);
        if (!parsedReq.ok) {
          if (parsedReq.commandId) reply(parsedReq.commandId,{ok:false,reason:parsedReq.reason});
          continue;
        }
        const req=parsedReq.value;
        if (wildStream?.population?.hasWildActor?.(req.actorId)===true) {
          if (this.recentForageActorIds.size>=MAX_RECENT_FORAGE_ACTORS && !this.recentForageActorIds.has(req.actorId)) {
            this.recentForageActorIds.delete(this.recentForageActorIds.values().next().value);
          }
          this.recentForageActorIds.add(req.actorId);
        }
        const batchPrior=seenBatch.get(req.commandId);
        if (batchPrior) {
          if (batchPrior.actorId!==req.actorId || batchPrior.siteKey!==req.siteKey) {
            reply(req.commandId,{ok:false,reason:'command_conflict'},req);
          }
          continue;
        }
        seenBatch.set(req.commandId,req);
        if (processed>=this.forageConfig.maxPerStep) {
          reply(req.commandId,{ok:false,reason:'busy',retryable:true},req);
          continue;
        }
        processed+=1;
        const priorCommitted=this.forageCommitted.get(req.commandId);
        if (priorCommitted) {
          if (priorCommitted.actorId===req.actorId && priorCommitted.siteKey===req.siteKey) {
            reply(req.commandId,{ok:true,replay:true,
              ...(priorCommitted.eventId?{eventId:priorCommitted.eventId}:{})},req,true);
          } else {
            reply(req.commandId,{ok:false,reason:'command_conflict'},req);
          }
          continue;
        }
        const parsedKey=parseSiteSubjectKey(req.siteKey);
        if (!parsedKey) { reply(req.commandId,{ok:false,reason:'invalid_site_key'},req); continue; }
        if (!worldId || parsedKey.worldId!==worldId) {
          reply(req.commandId,{ok:false,reason:'cross_world_identity'},req,false);
          continue;
        }
        if (parsedKey.domainId!==undefined && parsedKey.domainId!==this.domainId) {
          reply(req.commandId,{ok:false,reason:'domain_mismatch'},req,true);
          continue;
        }
        if (parsedKey.floorId!==undefined && parsedKey.floorId!==this.floorId) {
          reply(req.commandId,{ok:false,reason:'floor_mismatch'},req,true);
          continue;
        }
        if (gameSec!==null && req.observedAt>gameSec) {
          reply(req.commandId,{ok:false,reason:'stale_observation'},req,true);
          continue;
        }
        const resolvedActor=this.resolveForageActor(req.actorId,wildStream);
        if (!resolvedActor.ok) {
          reply(req.commandId,{ok:false,reason:resolvedActor.reason,
            ...(resolvedActor.reason==='in_combat'?{retryable:true}:{})},req,true);
          continue;
        }
        const {actor:execActor,raw:rawActor,position,domainId,floorId}=resolvedActor;
        if (domainId!==this.domainId) { reply(req.commandId,{ok:false,reason:'domain_mismatch'},req,true); continue; }
        if (floorId!==this.floorId) { reply(req.commandId,{ok:false,reason:'floor_mismatch'},req,true); continue; }
        if (!outdoor(execActor)) { reply(req.commandId,{ok:false,reason:'domain_mismatch'},req,true); continue; }
        const row=this.findRowBySiteKey(req.siteKey,parsedKey,worldId,simMs);
        if (!row?.host || !row.source || !row.plant.site || !this.world.hosts.has(row.host.id)) {
          reply(req.commandId,{ok:false,reason:'unbound'},req,true);
          continue;
        }
        const rowGenVer=row.meta?.generatorVersion??(this.siteGeneration?.enabled===true
          ?(this.siteGeneration.generatorVersion??2):(row.plant.site.generatorVersion??plantVersion));
        if (parsedKey.generatorVersion!==undefined && parsedKey.generatorVersion!==rowGenVer) {
          reply(req.commandId,{ok:false,reason:'version_mismatch'},req,true);
          continue;
        }
        if (parsedKey.regionId!==undefined && row.regionId!==parsedKey.regionId &&
            row.meta?.siteSubjectKey!==req.siteKey) {
          reply(req.commandId,{ok:false,reason:'region_mismatch'},req,true);
          continue;
        }
        if (row.meta?.siteSubjectKey!==req.siteKey) {
          const liveSubj=this.rowSubject(row,{worldId,simMs});
          if (liveSubj.ok===false || liveSubj.key!==req.siteKey) {
            reply(req.commandId,{ok:false,reason:'unbound'},req,true);
            continue;
          }
        }
        if (!row.source.advance(simMs).ok) {
          reply(req.commandId,{ok:false,reason:'invalid_time'},req,true);
          continue;
        }
        const state=row.source.inspect(row.host.id,row.plant.site.portId);
        if (!state) { reply(req.commandId,{ok:false,reason:'missing_source'},req,true); continue; }
        const winnerFor=st=>row.lastHarvester && row.lastHarvester.generation===st.generation &&
          row.lastHarvester.actorId!==req.actorId?row.lastHarvester.actorId:undefined;
        if (state.remaining<=0) {
          const winnerId=winnerFor(state);
          reply(req.commandId,{ok:false,reason:'depleted',remaining:0,readyAtMs:state.readyAtMs,
            ...(winnerId?{winnerId}:{})},req,true);
          continue;
        }
        if (simMs<state.readyAtMs) {
          reply(req.commandId,{ok:false,reason:'not_ready',remaining:state.remaining,readyAtMs:state.readyAtMs},req,true);
          continue;
        }
        if (!['ready','cut'].includes(this.stage(row))) {
          reply(req.commandId,{ok:false,reason:'depleted',remaining:state.remaining,readyAtMs:state.readyAtMs},req,true);
          continue;
        }
        if (this.world.inventory?.hasActor?.(req.actorId)!==true) {
          reply(req.commandId,{ok:false,reason:'no_inventory'},req,true);
          continue;
        }
        if (this.forageConfig.authorize) {
          let approved=false;
          try {
            approved=this.forageConfig.authorize(req,{actor:rawActor,row,host:row.host,
              site:row.plant.site,gameSec,simMs})===true;
          } catch { approved=false; }
          if (!approved) { reply(req.commandId,{ok:false,reason:'denied'},req,true); continue; }
        }
        const contact=row.host.contact;
        const dist=Math.hypot(contact.x-position.x,contact.y-position.y,contact.z-position.z);
        if (!(dist<=this.forageConfig.maxDistanceM)) {
          reply(req.commandId,{ok:false,reason:'out_of_range'},req,true);
          continue;
        }
        const targetPos={x:contact.x,y:contact.y,z:contact.z};
        let visible=false;
        try {
          visible=this.forageConfig.canSee
            ?this.forageConfig.canSee(rawActor,targetPos,row)===true
            :worldSight(this.game,position,targetPos);
        } catch { visible=false; }
        if (!visible) { reply(req.commandId,{ok:false,reason:'occluded'},req,true); continue; }
        const sockets=this.world.controller.socketRegistry;
        const socket=sockets.getSocket(row.host.socket.id);
        if (!socket || socket.disposed) {
          reply(req.commandId,{ok:false,reason:'unbound'},req,true);
          continue;
        }
        if (socket.occupancy!=='free' && socket.occupantId!==req.actorId) {
          const holderId=isTrimmedString(socket.occupantId)?socket.occupantId:undefined;
          reply(req.commandId,{ok:false,reason:'occupied',...(holderId?{holderId}:{})},req,true);
          continue;
        }
        const currentLease=this.world.lease.current(req.actorId);
        if (currentLease && (currentLease.hostId!==row.host.id || currentLease.portId!==row.plant.site.portId)) {
          reply(req.commandId,{ok:false,reason:'occupied'},req,true);
          continue;
        }
        const activeRes=sockets.getActiveReservationForActor?.(req.actorId);
        if (activeRes && activeRes.socketId!==socket.id) {
          reply(req.commandId,{ok:false,reason:'occupied'},req,true);
          continue;
        }
        const cmd={
          actorId:req.actorId,
          hostId:row.host.id,
          portId:row.plant.site.portId,
          verb:'gather',
          commandId:req.commandId,
          sequence:this.world.authority.nextSequence(req.actorId),
          expectedRevision:this.world.inventory.getRevision(),
        };
        const result=this.world.execute(cmd,execActor);
        if (result?.ok===true) {
          anyCommitted=true;
          const stateAfter=row.source?.inspect?.(row.host.id,row.plant.site.portId);
          this.project(row,pos,projectCtx);
          const eventId=Array.isArray(result.events)
            ?result.events.find(e=>e?.type==='world.yield_collected')?.eventId:undefined;
          if (stateAfter && (stateAfter.remaining===0 || stateAfter.remaining<state.remaining)) {
            row.lastHarvester={actorId:req.actorId,generation:stateAfter.generation};
          }
          rememberBounded(this.forageCommitted,req.commandId,{
            actorId:req.actorId,siteKey:req.siteKey,eventId:isTrimmedString(eventId,512)?eventId:null,
          },MAX_FORAGE_COMMITTED);
          reply(req.commandId,{
            ok:true,
            replay:result.replay===true,
            ...(stateAfter?{remaining:stateAfter.remaining,readyAtMs:stateAfter.readyAtMs}:{}),
            ...(isTrimmedString(eventId,512)?{eventId}:{}),
          },req,true);
        } else {
          let reason=isTrimmedString(result?.reason)?result.reason:'rejected';
          if (reason==='unavailable') {
            if (this.world.busy) reason='busy';
            else if (socket.occupancy!=='free' && socket.occupantId!==req.actorId) reason='occupied';
          }
          const retryable=reason==='ACTOR_BUSY' || reason==='SOCKET_OCCUPIED';
          const stateAfter=row.source?.inspect?.(row.host.id,row.plant.site.portId);
          const winnerId=stateAfter && (reason==='depleted' || reason==='already_claimed' || reason==='not_ready')
            ?winnerFor(stateAfter):undefined;
          const holderId=reason==='occupied' && isTrimmedString(socket.occupantId)?socket.occupantId:undefined;
          reply(req.commandId,{
            ok:false,
            reason,
            ...(retryable?{retryable:true}:{}),
            ...(stateAfter?{remaining:stateAfter.remaining,readyAtMs:stateAfter.readyAtMs}:{}),
            ...(winnerId?{winnerId}:{}),
            ...(holderId?{holderId}:{}),
          },req,true);
        }
      }
      if (summary.length) this.lastForageReport=Object.freeze(summary);
      if (anyCommitted) {
        const room=this.game.multiplayerRuntime?.session;
        if (room?.role==='host') room.syncPortChanges?.();
      }
    } finally {
      this.forageBusy=false;
    }
  }

  ensureBatch(parent) {
    if (this.batch) return;
    if (this.hybridOption) {
      try {
        this.batch=bindPlantBatch(parent,{hybrid:this.hybridOption,domainId:this.domainId});
        this.hybridActive=true;
        return;
      } catch (error) {
        this.lastFinding=fail(error?.message??'invalid_hybrid_options');
        this.hybridOption=false;
        this.hybridActive=false;
      }
    }
    this.hybridActive=false;
    this.batch=bindPlantBatch(parent);
  }

  collectBrushes(hero,pos) {
    if (!this.hybridActive && !this.brushesProvider) return undefined;
    const out=[];
    const seen=new Set();
    const push=(key,rawPos,radiusM,strength01,domainId)=>{
      if (out.length>=MAX_BRUSH_INPUTS || !isTrimmedString(key)) return;
      const pt=plainPoint(rawPos);
      if (!pt || Math.hypot(pt.x-pos.x,pt.z-pos.z)>MAX_BRUSH_RANGE_M) return;
      if (typeof radiusM!=='number' || !Number.isFinite(radiusM) || radiusM<=0) return;
      if (typeof strength01!=='number' || !Number.isFinite(strength01) || strength01<=0) return;
      const dom=Number.isSafeInteger(domainId)?domainId:this.domainId;
      const dedup=dom+'\0'+key;
      if (seen.has(dedup)) return;
      seen.add(dedup);
      out.push({
        key,
        position:{x:cleanZero(pt.x),y:cleanZero(pt.y),z:cleanZero(pt.z)},
        radiusM:Math.min(radiusM,1000),
        strength01:Math.min(strength01,1),
        domainId:dom,
      });
    };
    if (this.brushesProvider) {
      let rawList;
      try {
        rawList=this.brushesProvider({
          hero,
          position:{x:pos.x,y:pos.y,z:pos.z},
          domainId:this.domainId,
          floorId:this.floorId,
        });
      } catch (error) {
        this.lastFinding=fail(error?.message??'invalid_brushes');
        return EMPTY_ARRAY;
      }
      if (!Array.isArray(rawList)) {
        if (rawList!=null) this.lastFinding=fail('invalid_brushes');
        return EMPTY_ARRAY;
      }
      for (const item of rawList) {
        const rec=readPlainRecord(item,null,'invalid_brush');
        if (!rec.ok) { this.lastFinding=fail(rec.reason); continue; }
        const v=rec.value;
        push(v.key,v.position,v.radiusM,v.strength01,v.domainId);
      }
      return out;
    }
    const addActor=(raw,fallbackId,fallbackPos)=>{
      if (!raw || typeof raw!=='object' || raw.removed===true || raw.alive===false || raw.hp<=0) return;
      if ((raw.floorId??0)!==this.floorId) return;
      const id=raw.actorId??raw.id??fallbackId;
      if (!isTrimmedString(id)) return;
      const radius=Number.isFinite(raw.brushRadiusM) && raw.brushRadiusM>0
        ?raw.brushRadiusM:DEFAULT_BRUSH_RADIUS_M;
      const strength=Number.isFinite(raw.brushStrength01)?raw.brushStrength01:1;
      push(id,raw.position??fallbackPos,radius,strength,Number.isInteger(raw.domainId)?raw.domainId:this.domainId);
    };
    addActor(hero,'hero');
    if (Array.isArray(this.game.party)) {
      for (const member of this.game.party) addActor(member);
    }
    const wild=this.forageConfig?.stream??this.game.unifiedWorld?.wild;
    if (wild?.entities instanceof Map) {
      for (const ent of wild.entities.values()) {
        if (ent && ent.removed!==true && ent.visible!==false && ent.mesh?.visible!==false) {
          addActor(ent.unit??ent,ent.id,ent.mesh?.position);
        }
      }
    }
    if (wild?.population && this.recentForageActorIds.size) {
      const wildDomain=Number.isInteger(wild.ports?.domainId)?wild.ports.domainId:this.domainId;
      const wildFloor=Number.isInteger(wild.ports?.floorId)?wild.ports.floorId:this.floorId;
      for (const actorId of [...this.recentForageActorIds]) {
        if (wild.population.hasWildActor(actorId)!==true) {
          this.recentForageActorIds.delete(actorId);
          continue;
        }
        if (wildFloor!==this.floorId) continue;
        const p=wild.population.actorPosition(actorId);
        if (p) push(actorId,p,DEFAULT_BRUSH_RADIUS_M,1,wildDomain);
      }
    }
    const residents=this.game.unifiedWorld?.residents?.visible;
    if (residents instanceof Map) {
      for (const res of residents.values()) {
        if (res && res.removed!==true && res.visible!==false && res.mesh?.visible!==false) {
          addActor(res.unit??res,res.id,res.mesh?.position);
        }
      }
    }
    if (Array.isArray(this.game.worldEntities)) {
      for (const ent of this.game.worldEntities) {
        if (ent && ent.removed!==true && ent.visible!==false && ent.mesh?.visible!==false) {
          addActor(ent.unit??ent,ent.id,ent.mesh?.position);
        }
      }
    }
    if (this.nearbyActorsProvider && out.length<MAX_BRUSH_INPUTS) {
      const limit=Math.min(MAX_NEARBY_ACTORS,MAX_BRUSH_INPUTS-out.length);
      let rows=null;
      try {
        rows=this.nearbyActorsProvider({
          center:{x:cleanZero(pos.x),y:cleanZero(pos.y),z:cleanZero(pos.z)},
          domainId:this.domainId,
          floorId:this.floorId,
          limit,
        });
      } catch (error) {
        this.lastFinding=fail(error?.message??'invalid_nearby_actors');
      }
      if (isThenable(rows)) {
        if (rows instanceof Promise) rows.catch(()=>{});
        this.lastFinding=fail('invalid_nearby_actors');
      } else if (Array.isArray(rows)) {
        const cap=Math.min(rows.length,limit);
        for (let i=0;i<cap;i+=1) {
          const desc=Object.getOwnPropertyDescriptor(rows,i);
          if (!desc || !desc.enumerable || !Object.hasOwn(desc,'value')) {
            this.lastFinding=fail('invalid_nearby_actor');
            continue;
          }
          const rec=readPlainRecord(desc.value,NEARBY_ACTOR_KEYS,'invalid_nearby_actor');
          if (!rec.ok) { this.lastFinding=fail(rec.reason); continue; }
          const v=rec.value;
          if (!isTrimmedString(v.key) ||
              typeof v.domainId!=='number' || !Number.isSafeInteger(v.domainId) ||
              typeof v.floorId!=='number' || !Number.isSafeInteger(v.floorId)) {
            this.lastFinding=fail('invalid_nearby_actor');
            continue;
          }
          if (v.domainId!==this.domainId || v.floorId!==this.floorId) continue;
          const pt=readPositionVec3(v.position);
          if (!pt) { this.lastFinding=fail('invalid_nearby_actor'); continue; }
          push(v.key,pt,DEFAULT_BRUSH_RADIUS_M,1,v.domainId);
        }
      } else if (rows!=null) {
        this.lastFinding=fail('invalid_nearby_actors');
      }
    }
    return out;
  }

  buildBatchFrame(baseFrame,hero,pos) {
    let parsedSf=null;
    if (this.surfaceFrameAt) {
      try {
        const location={domainId:this.domainId,floorId:this.floorId,position:{x:pos.x,y:pos.y,z:pos.z}};
        const rawSf=this.surfaceFrameAt({x:pos.x,y:pos.y,z:pos.z},location);
        if (rawSf!=null) {
          const checked=readSurfaceFrame(rawSf);
          if (checked.ok===false) this.lastFinding=checked;
          else parsedSf=checked;
        }
      } catch (error) {
        this.lastFinding=fail(error?.message??'surface_frame_failed');
      }
    }
    const brushList=this.collectBrushes(hero,pos);
    if (parsedSf===null && brushList===undefined) return baseFrame;
    const out={...(baseFrame && typeof baseFrame==='object'?baseFrame:{})};
    out.focus={x:cleanZero(pos.x),y:cleanZero(pos.y),z:cleanZero(pos.z)};
    if (parsedSf!==null) out.surfaceFrame=parsedSf;
    if (brushList!==undefined) out.brushes=brushList;
    return out;
  }

  update(hero,underground=false) {
    if (this.disposed) return;
    const director=this.game.worldDirector,stream=director?.chunkStreamer;
    const seed=director?.seed,client=this.world.client;
    if (seed!==this.seed) {
      this.seed=seed;
      this.localKey=seedId(seed);
    }
    const clientRoom=client?this.clientRoom():null;
    const clientAgr=client && this.devConfig?this.readRoomDevelopmentAgreement(clientRoom):null;
    if (client && this.remote) {
      if (this.remote.roomId!==(clientRoom?.roomId??null) ||
          (clientAgr?.agreement && this.remote.epoch!==null && this.remote.epoch!==clientAgr.agreement.epoch)) {
        this.clear();
        this.remote=null;
      } else if (this.devConfig && !this.localDevelopmentBlockReason() && clientAgr?.agreement &&
          this.remote.development===null && this.remote.developmentReason==='unnegotiated_room' &&
          this.remote.roomId===clientAgr.agreement.roomId &&
          (this.remote.epoch===clientAgr.agreement.epoch ||
            (this.remote.epoch===null && this.lastAcceptedRoomId===clientAgr.agreement.roomId &&
              this.lastAcceptedEpoch===clientAgr.agreement.epoch))) {
        const portScene=clientRoom?.portScene;
        if (portScene && typeof portScene==='object') {
          const portPlants=readOwnData(portScene,'plants');
          if (portPlants.valid && portPlants.present && portPlants.value) this.receiveScene(portPlants.value);
        }
      }
    }
    if (!this.enabled || underground || !outdoor(hero) || !seed || !stream?.loadedChunks ||
        !director.samplePlantTerrain || (client && this.remote?.seedKey!==this.localKey)) {
      if (this.regions.size) this.clear();
      return;
    }
    if (!client) {
      this.seedKey??=this.localKey;
      this.worldId??=seedId(JSON.stringify([this.game.activeWorldId??null,seed]));
      if (this.seedKey!==this.localKey) { this.clear(); return; }
    }
    const worldId=client?this.remote.worldId:this.worldId;
    const parent=stream.microFoliage?.group??stream.rootGroup;
    if (this.parent!==parent || this.spatial!==this.game.spatialWorld || this.stream!==stream) {
      this.clear();
      this.parent=parent;
      this.stream=stream;
      this.spatial=this.game.spatialWorld;
    }
    const zones=stream.microFoliage?.dynamicArenaExclusionZones;
    const exclusionsChanged=zones!==this.zones || zones?.length!==this.zoneCount;
    this.zones=zones;
    this.zoneCount=zones?.length;
    const forbidden=p=>stream.microFoliage?.isInsideExclusionZone?.(p.at[0],p.at[2],.5);
    const hostRoom=!client?this.game.multiplayerRuntime?.session:null;
    const hostAgr=hostRoom?.roomId && hostRoom.role==='host' && this.devConfig
      ?this.readRoomDevelopmentAgreement(hostRoom):null;
    if (hostAgr && !hostAgr.ok) this.lastFinding=fail(hostAgr.reason);
    const devWanted=this.isDevelopmentActive();
    const gameSec=devWanted?this.readGameSec():null;
    this.developmentMissingClock=devWanted && gameSec===null;
    if (this.developmentMissingClock) this.lastFinding=fail('missing_world_clock');
    const devActive=devWanted && !this.developmentMissingClock;
    const remoteCheck=client?this.remoteDevelopmentCheck(this.remote?.development,clientRoom):null;
    const remoteDevActive=Boolean(remoteCheck?.mirrored);
    if (client && remoteCheck && !remoteCheck.ok) this.lastFinding=fail(remoteCheck.reason);
    if (client && !remoteDevActive && this.remote?.development) {
      this.remote={...this.remote,development:null,developmentReason:remoteCheck.reason,agreementKey:null};
    }
    const devModeKey=devActive
      ?(hostAgr?.agreement
        ?'auth:'+formatAgreementKey(hostAgr.agreement)
        :'solo:'+this.devConfig.version+':'+this.devConfig.digest)
      :(remoteDevActive?'remote:'+formatAgreementKey(remoteCheck.agreement):'legacy');
    let anySceneChanged=false;
    if (this.devModeKey!==devModeKey) {
      if (this.regions.size) { this.clear(); anySceneChanged=true; }
      this.devModeKey=devModeKey;
    }
    const sample=(x,z)=>director.samplePlantTerrain(x,z);
    const devCtx={devActive,remoteDevActive,gameSec,seed,worldId,sample};
    const pos=hero.position;
    const cx=Math.floor(pos.x/CHUNK_SIZE_M),cz=Math.floor(pos.z/CHUNK_SIZE_M);
    const nearby=new Map();
    for (const chunk of stream.loadedChunks.values()) {
      if (Math.abs(chunk.cx-cx)<=2 && Math.abs(chunk.cz-cz)<=2) nearby.set(chunk.cx+','+chunk.cz,chunk);
    }
    let unloadedColliders=false;
    for (const [key,r] of this.regions) {
      if (nearby.get(key)===r.chunk && (!exclusionsChanged ||
          (r.rows.length && !r.rows.some(row=>forbidden(row.plant.fit)) && !r.excluded))) continue;
      for (const row of r.rows) if (this.unmount(row,true)) unloadedColliders=true;
      this.regions.delete(key);
      anySceneChanged=true;
    }
    if (unloadedColliders) this.invalidateSpatial('plant_unmounted');
    for (const [regionId,chunk] of nearby) {
      if (this.regions.has(regionId)) continue;
      const rows=[];
      try {
        const placements=this.placements?this.placements.get(regionId)??[]
          :this.siteGeneration?.enabled===true
            ?this.planChunkSites(seed,this.subjectWorldId()??worldId,regionId,chunk,sample,director)
            :[planPlant(seed,chunk,sample)];
        let excluded=false;
        for (const p of placements) {
          if (!p || forbidden(p)) { excluded=true; continue; }
          const built=this.buildInitialPlant(seed,worldId,p,sample,devCtx);
          if (built.ok) rows.push(this.mount(built.plant,regionId,extractMeta(p),built.devMeta));
          else this.lastFinding=built;
        }
        this.regions.set(regionId,{chunk,rows,excluded});
        if (rows.length) anySceneChanged=true;
      } catch (error) {
        for (const row of rows) this.unmount(row);
        this.lastFinding=fail(error.message);
      }
    }
    try {
      let anyDevChanged=false;
      for (const row of this.rows.values()) {
        if (this.project(row,pos,devCtx)) anyDevChanged=true;
      }
      this.processForageRequests(pos,devCtx);
      if ((anyDevChanged || anySceneChanged) && !client) {
        const room=this.game.multiplayerRuntime?.session;
        if (room?.role==='host') room.syncPortChanges?.();
      }
      if (parent) {
        this.ensureBatch(parent);
        if (this.dirty) this.batch.sync([...this.rows.values()]);
        const baseFrame=stream.microFoliage?.plantFrame?.()??{seconds:clock(this.game)/1000,wind:[0,0,0]};
        const batchRes=this.batch.update(this.buildBatchFrame(baseFrame,hero,pos));
        if (batchRes?.ok===false) this.lastFinding=batchRes;
      }
      this.dirty=false;
    } catch (error) {
      this.lastFinding=fail(error.message);
      this.clear();
    }
  }

  clear() {
    let hadColliders=false;
    for (const row of this.rows.values()) if (this.unmount(row,true)) hadColliders=true;
    this.regions.clear();
    this.siteRolls.clear();
    this.batch?.dispose();
    this.batch=null;
    this.hybridActive=false;
    if (hadColliders) this.invalidateSpatial('plant_unmounted');
  }

  resetRoom() {
    this.clear();
    this.remote=null;
    this.lastAcceptedRoomId=null;
    this.lastAcceptedEpoch=null;
    this.forageCommitted.clear();
    this.recentForageActorIds.clear();
    this.lastForageReport=EMPTY_ARRAY;
    this.devModeKey=null;
  }
  dispose() {
    if (this.disposed) return;
    this.resetRoom();
    this.changed.clear();
    this.onFact=null;
    this.factContext=null;
    this.siteGeneration=null;
    this.siteTopology=null;
    this.devConfig=null;
    this.forageConfig={enabled:false,error:null};
    this.hybridOption=false;
    this.surfaceFrameAt=null;
    this.brushesProvider=null;
    this.nearbyActorsProvider=null;
    this.disposed=true;
  }
}
