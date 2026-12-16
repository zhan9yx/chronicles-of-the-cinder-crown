import { walkSurface } from '../architecture/WalkSurface.js';
import { surveyAccess } from '../architecture/AccessSurvey.js';
import { indexComplex } from './CellIndex.js';
import { pairBoundaries, cellBounds } from './BoundaryPairs.js';
import { verifyPortal, walkProfile, endpointKey } from './PortalProof.js';
import { traceComplex } from './RouteGraph.js';
import { surveyComplexSite, sitePoint } from './SiteFit.js';
import { restoreSiteChanges } from './SiteChanges.js';

const same=(p,q)=>p.every((v,i)=>Math.abs(v-q[i])<1e-8);
const address=row=>JSON.stringify([row.group,row.index]);
const inside=({minM,maxM},p)=>p.every((v,i)=>v>=minM[i]-1e-8 && v<maxM[i]-1e-8);

function connect(edges,from,to) {
  edges.push({from,to},{from:to,to:from});
}

// The survey grid includes a collision gutter across the seam. Restrict room
// paths to the lot so they cannot bypass a door by walking around its exterior.
function connectRooms(surface,bounds,ports,edges) {
  const components=new Map();
  for (const {node} of ports) {
    if (components.has(node)) continue;
    const queue=[node];
    components.set(node,node);
    for (const i of queue) for (let d=0;d<4;d++) {
      const n=surface.neighbor(i,d);
      if (n<0 || components.has(n) || !inside(bounds,surface.at(n))) continue;
      components.set(n,node);
      queue.push(n);
    }
  }
  for (const [i,a] of ports.entries()) for (const b of ports.slice(i+1))
    if (components.get(a.node)===components.get(b.node)) connect(edges,a.id,b.id);
}

function measureRoom(room,bounds,streets,profile,state) {
  const {cellId,grid,ports,blocked}=room;
  if (!bounds || !grid) return state.missing('missing_interior',cellId);
  if (!ports?.length) return state.missing('missing_ports',cellId);
  const s=walkSurface(grid,{...profile,blocked});
  if (s.status==='unverified') return state.missing('unknown_cell',cellId);
  const entrances=[],targets=[];
  for (const {port,at} of ports) {
    const id=endpointKey(cellId,port),node=s.locate(s.toCell(at));
    if (state.anchors.has(id)) throw TypeError('Duplicate room port');
    const street=streets.has(id);
    if (node<0 || (!street && !inside(bounds,s.at(node)))) {
      state.failed=true;
      state.findings.push({code:'invalid_stance',subjectId:id,at:[...at]});
      continue;
    }
    const row={id,at:s.at(node),node,kind:street?'outside':'room'};
    state.anchors.set(id,{surface:s,node,bounds});
    (street?entrances:targets).push(row);
  }
  connectRooms(s,bounds,targets,state.edges);
  // Only observed exterior-to-interior crossings create street edges.
  for (const entry of entrances) {
    const result=surveyAccess(s,{entrances:[entry],targets});
    state.access.push({cellId,...result});
    if (result.status!=='passed') {
      state.findings.push(...result.findings);
      if (result.status==='unverified') state.incomplete=true;
      else state.failed=true;
      continue;
    }
    for (const route of result.routes) {
      const crossing=route.outbound.findIndex(p=>same(p,route.threshold));
      if (crossing<0 || !route.outbound.slice(crossing+1).every(p=>inside(bounds,p))) {
        state.failed=true;
        state.findings.push({code:'off_lot_approach',subjectId:route.targetId});
      } else connect(state.edges,entry.id,route.targetId);
    }
  }
}

// Bind every declared step to actual adjacent capsule stances. Both grids
// must witness the shared step; a missing seam sample cannot be interpolated.
function checkSteps({surface:s,node,bounds},side,other) {
  let previous=node;
  for (const [index,p] of [...side.walkCells,other.walkCells.at(-1)].entries()) {
    if (index<side.walkCells.length && !inside(bounds,p)) return 'off_lot';
    const cell=s.toCell(p),n=s.locate(cell);
    if (n<0) return s.obstruction(cell)?.code==='bounds'?'missing_seam':'blocked_step';
    if (!same(p,s.at(n))) return 'unmeasured_stance';
    if (!index ? n!==node : n!==previous && ![0,1,2,3].some(d=>s.neighbor(previous,d)===n))
      return 'disconnected_step';
    previous=n;
  }
}

function measureRoutes({cells,portals=[],interiors=[],targets=[],closed=[],profile},streets,pairs,boxes) {
  const capsule=walkProfile(profile),activeStreets=new Set(streets);
  const state={edges:[],proofs:[],access:[],findings:[],anchors:new Map(),incomplete:false,failed:false,
    missing(code,subjectId) {
      this.incomplete=true;
      this.findings.push({code,subjectId});
    }};
  if (!cells.length || !interiors.length) state.missing('missing_interiors','site');
  const seen=new Set();
  for (const room of interiors) {
    if (seen.has(room.cellId)) throw TypeError('Duplicate interior');
    seen.add(room.cellId);
    measureRoom(room,boxes.get(room.cellId),activeStreets,capsule,state);
  }
  const seams=new Map();
  for (const p of pairs) seams.set(JSON.stringify([p.a,p.b].sort()),p);
  for (const {left,right} of portals) {
    const pair=seams.get(JSON.stringify([left?.cellId,right?.cellId].sort()));
    if (!pair) {
      state.missing('missing_boundary',left?.cellId ?? 'site');
      continue;
    }
    const proof=verifyPortal({pair,left,right,profile:capsule});
    if (proof.edge) {
      const {from,to}=proof.edge,a=state.anchors.get(from),b=state.anchors.get(to);
      const code=activeStreets.has(from) || activeStreets.has(to)?'street_as_portal':
        a && b ? checkSteps(a,left,right) ?? checkSteps(b,right,left) : 'missing_anchor';
      if (code) {
        proof.edge=null;
        proof.status=code.startsWith('missing_')?'unverified':'failed';
        proof.findings.push({code,subjectId:from});
      } else connect(state.edges,from,to);
    }
    if (proof.status==='unverified') state.incomplete=true;
    if (proof.status==='failed') state.failed=true;
    state.proofs.push(proof);
    state.findings.push(...proof.findings);
  }
  for (const id of targets) if (!state.anchors.has(id) && !state.findings.some(f=>f.subjectId===id))
    state.missing('missing_target',id);
  const roots=streets.filter(id=>state.anchors.has(id));
  const route=traceComplex({streets:roots,targets,closed,edges:state.edges});
  // A viable alternative is useful diagnostic evidence, but cannot certify
  // a failed or unresolved opening elsewhere in this submitted journey.
  if (state.failed) route.status='failed';
  else if (state.incomplete) route.status='unverified';
  return {...route,findings:[...state.findings,...route.findings],edges:state.edges,
    proofs:state.proofs,access:state.access};
}

// A site owns only addresses and sparse references. Terrain, grids, service
// state, render leases and temporary walk graphs never enter its save slice.
export function createComplexSite({plan,siteId,seed,transform={at:[0,0,0],turn:0},
  sample,protectedAreas=[],snapshot:initial}) {
  const header={siteId,planId:plan.id,revision:plan.revision};
  const validate=snapshot=>restoreSiteChanges({plan,siteId,seed,snapshot});
  let current;
  function restore(snapshot) {
    const result=validate(snapshot);
    if (!result.ok) return result;
    const index=indexComplex(plan,{siteId,seed,pins:result.pins});
    current={index,changes:result.changes};
    return {ok:true};
  }
  const loaded=restore(initial===undefined?{...header,changes:[]}:initial);
  if (!loaded.ok) return loaded;
  const survey=Object.freeze(surveyComplexSite({plan,transform,sample,protectedAreas}));
  if (survey.status==='failed') return {ok:false,reason:'unsuitable_site',survey};
  const frame=Object.freeze({turn:transform.turn,at:Object.freeze([...transform.at])});
  const get=(group,index)=>current.index.get(group,index);
  const query=box=>current.index.query(box);
  const streets=Object.freeze(plan.streets.map(s=>endpointKey(get(s.group,s.index).id,s.port)).sort());
  function apply(change) {
    const check=validate({...header,changes:[change]});
    if (!check.ok) return check;
    const [row]=check.changes,key=address(row);
    const previous=current.changes.find(c=>address(c)===key);
    if (previous && row.revision<=previous.revision)
      return JSON.stringify(row)===JSON.stringify(previous)?{ok:true,changed:false}:{ok:false,reason:'stale_change'};
    const result=restore({...header,changes:[...current.changes.filter(c=>c!==previous),row]});
    return result.ok?{ok:true,changed:true}:result;
  }
  function rotated(cell) {
    const actual=get(cell.group,cell.index);
    if (cell.id!==actual.id || cell.module!==actual.module) throw TypeError('Stale or foreign site cell');
    return {...actual,position:sitePoint({at:[0,0,0],turn:frame.turn},actual.position),
      yaw:actual.yaw+frame.turn*Math.PI/2,sizeM:frame.turn%2?[...actual.sizeM].reverse():actual.sizeM};
  }
  function worldCell(cell) {
    const local=rotated(cell);
    return {...local,position:local.position.map((v,i)=>v+frame.at[i])};
  }
  function boundaries(cells) {
    return pairBoundaries(cells.map(rotated)).map(pair=>{
      const axes=[0,1,2].filter(i=>i!==pair.axis);
      return {...pair,atM:pair.atM+frame.at[pair.axis],
        spanM:pair.spanM.map((span,i)=>span.map(v=>v+frame.at[axes[i]]))};
    });
  }
  function travel(options) {
    const pairs=boundaries(options.cells);
    const boxes=new Map(options.cells.map(c=>{
      const bounds=cellBounds(rotated(c));
      const shift=p=>p.map((v,i)=>v+frame.at[i]);
      return [c.id,{minM:shift(bounds.minM),maxM:shift(bounds.maxM)}];
    }));
    return measureRoutes(options,streets,pairs,boxes);
  }
  const snapshot=()=>structuredClone({...header,changes:current.changes});
  return {ok:true,site:Object.freeze({siteId,plan,transform:frame,survey,streets,
    get,query,worldCell,boundaries,travel,apply,validate,restore,snapshot})};
}
