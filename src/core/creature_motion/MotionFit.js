// Optional, bone-local, metre-based observations. A contact is a point on the
// emitted surface, never permission to interact, move an actor or deal damage.
const supports = {
  ungulate:['FL','FR','BL','BR'],canid:['FL','FR','BL','BR'],
  heavy:['FL','FR','BL','BR'],plantigrade:['FL','FR','BL','BR'],
  arachnid:['FL','FR','BL','BR'],amphibian:['FL','FR','BL','BR'],
  humanoid:['L','R'],avian:['L','R'],digitigrade_biped:['L','R'],
  gel:['base'],aquatic:['base'],
};
const QUADRUPED_FIT_PRESETS = new Set(['ungulate','canid','heavy','plantigrade','arachnid','amphibian']);
const CANID_FELID_ID_RE = /(?:wolf|dog|hound|fox|husky|coyote|jackal|hyena|warg|feline|tabby|kitten|lion|tiger|leopard|panther|lynx|cougar|cheetah|bobcat|wildcat|catfolk)|(?:^|_)cat(?:_|$)/i;
const SMALL_MAMMAL_ID_RE = /(?:squirrel|hare|rabbit|bunny|mouse|rat|hamster|ferret|weasel|otter|beaver|chipmunk|marmot|rodent)/i;
const AMPHIBIAN_ID_RE = /(?:frog|toad|newt|salamander|axolotl|tadpole)/i;
const AQUATIC_ID_RE = /(?:trout|salmon|carp|bass|pike|perch|catfish|koi|eel|shark|whale|dolphin|tuna|cod|herring|minnow|goldfish|piranha|barracuda|seahorse|jellyfish|squid|octopus|nautilus|lobster|fish)/i;
const ARACHNID_ID_RE = /(?:spider|arachnid|tarantula|weaver|scorpion|scorpking|crab|mantis|beetle|scarab|centipede|millipede|wasp|hornet|scythebug|insect|locust|cricket|cicada|firefly|butterfly|moth)|(?:^|_)(?:ant|bee|bug)(?:_|$)/i;
const DRAKE_ID_RE = /(?:dragon|drake|wyvern|wyrm|icedrake|firedrake|stormdrake)/i;
const AVIAN_ID_RE = /(?:bird|sparrow|chicken|rooster|duck|goose|crane|eagle|hawk|falcon|crow|raven|pigeon|dove|swan|parakeet|harpy|cockatrice|strigid|raptor|fowl|pheasant|turkey|peacock|stork|heron|ibis|seagull|pelican|puffin|albatross|vulture|condor|osprey|ptarmigan|swallow|woodpecker|egret)|(?:^|_)(?:hen|owl|roc|gull)(?:_|$)/i;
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
function computeRestBendRad(id,chain,at,joints) {
  if (!Array.isArray(chain) || chain.length<2) return 0;
  const a=pivotVec(joints[chain[1]]);
  if (!a) return 0;
  const b=chain.length>=3 ? pivotVec(joints[chain[2]]) : at;
  if (!b) return 0;
  const thetaU=Math.atan2(-a[2],-a[1]);
  const thetaL=Math.atan2(-b[2],-b[1]);
  let diff=thetaL-thetaU;
  while (diff>Math.PI) diff-=2*Math.PI;
  while (diff<-Math.PI) diff+=2*Math.PI;
  return Number.isFinite(diff) ? diff : 0;
}

function inferRestBendSign(preset,id,chain,at,joints) {
  if (preset==='avian' || preset==='digitigrade_biped') return -1;
  if (preset==='gel' || preset==='aquatic' || chain.length<2) return undefined;
  const a=pivotVec(joints[chain[1]]);
  if (!a) return undefined;
  const b=chain.length>=3 ? pivotVec(joints[chain[2]]) : at;
  if (!b) return undefined;
  // Arched arachnid/insect legs whose femur rises laterally above the hip flex positively.
  if ((preset==='arachnid' || Math.abs(a[0])>0.05) && a[1]>0.04) return 1;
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
  const assetId=String(context?.id ?? context?.assetId ?? context?.speciesId ?? joints?.root?.assetId ?? '').toLowerCase();
  const ctxArch=String(context?.archetype ?? '').toLowerCase();
  if (joints && typeof joints==='object') {
    const names=Object.keys(joints);
    const hasWing=names.some(k=>/^wing_/i.test(k));
    const hasArm=names.some(k=>/^arm_/i.test(k));
    const isAvianCtx=ctxArch==='avian' || ctxArch==='avian_winged';
    const isQuadPreset=QUADRUPED_FIT_PRESETS.has(preset);
    if (preset==='gel' && (ctxArch==='aquatic' || ctxArch==='serpentine_aquatic' || AQUATIC_ID_RE.test(assetId))) {
      preset='aquatic';
    } else if (preset==='humanoid') {
      if (DRAKE_ID_RE.test(assetId) || ctxArch==='winged_drake' || ctxArch==='dragon') {
        preset='digitigrade_biped';
      } else if (isAvianCtx || (hasWing && !hasArm) || AVIAN_ID_RE.test(assetId)) {
        preset='avian';
      }
    } else if (preset==='avian' && (DRAKE_ID_RE.test(assetId) || ctxArch==='winged_drake' || ctxArch==='dragon')) {
      preset='digitigrade_biped';
    } else if (isQuadPreset) {
      if (ARACHNID_ID_RE.test(assetId) || ctxArch==='crustacean_arachnid' || ctxArch==='arachnid') {
        preset='arachnid';
      } else if (AMPHIBIAN_ID_RE.test(assetId)) {
        preset='amphibian';
      } else if (CANID_FELID_ID_RE.test(assetId) && (preset==='plantigrade' || preset==='heavy' || preset==='ungulate')) {
        preset='canid';
      } else if (SMALL_MAMMAL_ID_RE.test(assetId) && (preset==='ungulate' || preset==='heavy' || preset==='plantigrade')) {
        preset='canid';
      } else if (preset==='heavy') {
        const hasHornOrHoof=names.some(k=>/^(?:horn|antler|tusk)_/i.test(k));
        if (hasHornOrHoof || context?.idle==='graze') preset='ungulate';
      }
    }
  }
  let bendSign=parseFitBendSign(data.bendSign,supports[preset]);
  const isBasePreset=preset==='gel' || preset==='aquatic';
  const bone=k=>typeof k==='string' && Object.hasOwn(joints,k) && k!=='root';
  const missing=new Set(supports[preset]),ends=new Set(),names=new Set();
  expect(Array.isArray(data.contacts) && Array.isArray(anchors),'lists');
  let allArchedUp=true;
  const contacts=Array.from(data.contacts,row=>{
    fields(row,['id','chain','at','up','forward','bendSign']);
    const {id,chain}=row;
    if (row.bendSign!==undefined) expect(isBendSign(row.bendSign),'bendSign');
    expect(missing.delete(id),'support id');
    expect(Array.isArray(chain) && (isBasePreset ? chain.length===1 : chain.length>=2) &&
      new Set(chain).size===chain.length && Array.from(chain).every((k,i)=>
        bone(k) && (!i || joints[k].parentId===chain[i-1])),'contiguous chain');
    expect(!ends.has(chain.at(-1)),'shared endpoint');
    ends.add(chain.at(-1));
    const frame=basis(row);
    const kneePivot=chain.length>=2 ? pivotVec(joints[chain[1]]) : null;
    if (!kneePivot || kneePivot[1]<=0.04 || Math.abs(kneePivot[0])<=0.05) allArchedUp=false;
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
    const restBendRad=computeRestBendRad(id,chain,frame.at,joints);
    Object.defineProperty(contact,'_restBendRad',{value:restBendRad,enumerable:false});
    return freeze(contact);
  });
  expect(!missing.size,'missing contact');
  // Auto-detect laterally splayed arched-femur arachnid/insect rigs even when context id is omitted.
  if (QUADRUPED_FIT_PRESETS.has(preset) && preset!=='arachnid' && allArchedUp && contacts.length===4) {
    preset='arachnid';
  }
  // Prevent conflicting scalar bendSign: 1 on quadrupeds (which breaks BL/BR into +85 deg
  // knee whiplash inversion), -1 on arachnids, and +1 on avians/digitigrade bipeds.
  if (typeof bendSign==='number') {
    if ((preset==='avian' || preset==='digitigrade_biped') && bendSign>0) {
      bendSign=-1;
    } else if (preset==='arachnid' && bendSign<0) {
      bendSign=1;
    } else if (QUADRUPED_FIT_PRESETS.has(preset) && preset!=='arachnid' && !allArchedUp) {
      bendSign=undefined;
    }
  }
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
