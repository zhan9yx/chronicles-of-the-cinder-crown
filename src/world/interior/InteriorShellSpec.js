import { reachable } from './InteriorCirculation.js';
import { roomKind } from './RoomArchetypeGrammar.js';

/** @typedef {{x:number,z:number,hx:number,hz:number}} Rect
 * @typedef {Rect & {floorId:number,floorY:number,ceiling:number,kind:string,doors:Rect[],
 *   stairs:Rect[],windows:Rect[],fixed:Rect[],polygon?:number[][],flue?:string}} Room
 * @typedef {{scope:string,target:string|null,assetId:string|null,reason:string,detail:string,
 *   floorCount?:number,measuredCount?:number}} ShellGap
 * @typedef {{rooms: Room[],mode:string,culture:string,wealthTier:number,gaps?:ReadonlyArray<ShellGap>}} InteriorShellSpec
 */
const isFiniteNumber = value => typeof value === 'number' && Number.isFinite(value);

function firstId(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return null;
}

function readHeightArray(value) {
  if (!Array.isArray(value)) return null;
  const heights = [];
  for (let i = 0; i < value.length; i += 1) {
    if (!Object.hasOwn(value, i) || !isFiniteNumber(value[i])) return null;
    heights.push(value[i] === 0 ? 0 : value[i]);
  }
  return heights;
}

function parseFloors(raw) {
  if (raw == null) return { kind: 'missing', count: null, heights: null, reason: null, detail: '' };
  if (Array.isArray(raw)) {
    const heights = readHeightArray(raw);
    if (heights) return { kind: 'heights', count: heights.length, heights, reason: null, detail: '' };
    return {
      kind: 'invalid',
      count: null,
      heights: null,
      reason: 'invalid_floor_heights',
      detail: 'interiorMeta.floors array must contain only finite floor elevations',
    };
  }
  if (typeof raw === 'number' && Number.isSafeInteger(raw) && raw >= 0) {
    return { kind: 'count', count: raw, heights: null, reason: 'numeric_floor_count', detail: '' };
  }
  return {
    kind: 'invalid',
    count: null,
    heights: null,
    reason: 'invalid_floors',
    detail: 'interiorMeta.floors must be an array of finite elevations or a non-negative integer count',
  };
}

function hasGridPlan(plan) {
  if (!plan || typeof plan !== 'object' || Array.isArray(plan)) return false;
  const { a, b, c, d, mid } = plan;
  return isFiniteNumber(a) && isFiniteNumber(b) && isFiniteNumber(c) &&
    isFiniteNumber(d) && isFiniteNumber(mid);
}

function measuredFloors(meta) {
  const arch = meta?.architecture;
  if (!arch || arch.status !== 'passed') return null;
  return readHeightArray(arch.floors);
}

function floorGap(assetId, parsed, measured) {
  if (parsed.kind === 'count' && measured && measured.length !== parsed.count) {
    return Object.freeze({
      scope: 'shell',
      target: assetId,
      assetId,
      reason: 'floor_count_mismatch',
      floorCount: parsed.count,
      measuredCount: measured.length,
      detail: `interiorMeta.floors count ${parsed.count} does not match ${measured.length} measured floor elevations`,
    });
  }
  if (parsed.kind === 'count') {
    return Object.freeze({
      scope: 'shell',
      target: assetId,
      assetId,
      reason: 'numeric_floor_count',
      floorCount: parsed.count,
      detail: `interiorMeta.floors count ${parsed.count} has no measured floor elevations`,
    });
  }
  return Object.freeze({
    scope: 'shell',
    target: assetId,
    assetId,
    reason: parsed.reason,
    detail: parsed.detail,
  });
}

function planRooms(meta, building, heights) {
  const {a,b,c,d,mid} = meta.plan;
  const pitch = building.pitch || 1/16;
  const portal = (building.portals || building.buildingMeta?.portals)?.[0]?.center;
  const X = i => (i-mid-.5)*pitch+(portal?.x || 0);
  const Z = i => (i-d-1)*pitch+(portal?.z ?? (d-c)*pitch/2);
  const st = meta.stairwell;
  const storyHeights = Array.isArray(meta.storyHeightsMeters) ? meta.storyHeightsMeters : null;
  return heights.map((floorY,i) => ({
    x:X((a+b+1)/2), z:Z((c+d+1)/2), hx:(b-a-9)*pitch/2,hz:(d-c-9)*pitch/2,
    floorY,floorId:i,ceiling:storyHeights?.[i],
    stairs:st ? [{x:X(st.x+st.width/2),z:Z(st.z-st.run*st.treads/2),hx:st.width*pitch/2+.12,
      hz:st.run*st.treads*pitch/2,landing:i?'north':'south'}] : [],
    fixed:meta.furnitureZones?.filter(f=>f.floor===i).map(f=>({x:X(f.x),z:Z(f.z),hx:1.25,hz:.85})),
  }));
}

export function extractShell(building, legacy = {}) {
  const explicit = building.shellSpec, meta = building.interiorMeta;
  const mode = building.shellOnly ? 'procedural' : building.interiorMode || explicit?.mode ||
    meta?.interiorMode || (meta?.furnitureZones?.length ? 'hybrid' : 'procedural');
  if (!['baked','hybrid','procedural'].includes(mode)) throw Error('Unknown interior mode');
  const label = building.interiorRoomType || building.assetId || building.archetypeId || '';
  const assetId = firstId(building.assetId, building.archetypeId, building.id, meta?.assetId, meta?.id);
  const layout = meta?.layout;
  let source = layout?.rooms ?? explicit?.rooms ?? meta?.shellRooms;
  const gaps = [];
  if (source === meta?.shellRooms && Array.isArray(meta?.gaps) && meta.gaps.length) {
    for (const gap of meta.gaps) {
      if (!gap || typeof gap !== 'object') continue;
      if (assetId && gap.assetId == null) {
        gaps.push(Object.freeze({ ...gap, target: gap.target ?? assetId, assetId }));
      } else {
        gaps.push(gap);
      }
    }
  } else if (!source) {
    const parsed = parseFloors(meta?.floors);
    if (parsed.kind === 'heights') {
      if (hasGridPlan(meta?.plan)) source = planRooms(meta, building, parsed.heights);
      else if (Array.isArray(meta?.shellSpec?.rooms)) source = meta.shellSpec.rooms;
    } else if (parsed.kind === 'missing') {
      if (Array.isArray(meta?.shellSpec?.rooms)) source = meta.shellSpec.rooms;
    } else if (Array.isArray(meta?.shellSpec?.rooms)) {
      source = meta.shellSpec.rooms;
    } else {
      const measured = measuredFloors(meta);
      if (measured && hasGridPlan(meta?.plan) &&
          (parsed.kind !== 'count' || measured.length === parsed.count)) {
        source = planRooms(meta, building, measured);
      } else {
        gaps.push(floorGap(assetId, parsed, measured));
        source = [];
      }
    }
  }
  source ||= legacy.roomRects || building.rooms || [];
  const rooms = source.map((r,i)=>{
    const center = r.bounds?.center, half = r.bounds?.halfExtents;
    const x=r.x??r.cx??center?.x??0, z=r.z??r.cz??center?.z??0;
    const hx=r.hx??r.halfX??half?.x, hz=r.hz??r.halfZ??half?.z;
    if (!(hx>0 && hz>0)) throw Error('Missing room dimensions');
    const floorId = r.floorId ?? 0;
    const portals = (building.portals || building.buildingMeta?.portals || []).filter(p=>(p.floorId??0)===floorId &&
      (!r.adjacentPortals?.length || r.adjacentPortals.includes(p.id)));
    const doors = r.doors ? [...r.doors] : portals.map(p=>{
      const side = Math.abs(p.normal?.x || 0)>.5;
      const w = Math.max(.72,(p.width || 1.5)/2);
      return { x:side?x+Math.sign(p.center.x-x)*(hx-.78):p.center.x,
        z:side?p.center.z:z+Math.sign(p.center.z-z)*(hz-.78),hx:side ? .8 : w,hz:side?w:.8 };
    });
    if (!layout && !doors.length && (!floorId || !r.stairs?.length)) doors.push({x,z:z+hz-.8,hx:.85,hz:.8});
    const fixed = layout || mode==='hybrid' ? (r.fixed || []) : [];
    // A clipped or octagonal hall may specify only its rectangular placement
    // core. Use the measured perimeter for walking while furniture stays inside
    // the core. Never join independent rooms or override a surveyed room kit.
    const floorY=r.floorY??floorId*3.2;
    const outer=!layout && !r.polygon && source===explicit?.rooms &&
      source.filter(row=>(row.floorId??0)===floorId).length===1 &&
      meta?.shellRooms?.find(row=>row.floorId===floorId && Math.abs(row.floorY-floorY)<.001);
    const extended=outer && Array.isArray(outer.obstacles) &&
      outer.hx>hx+Math.abs(outer.x-x) && outer.hz>hz+Math.abs(outer.z-z);
    const stairs=(r.stairs||[]).map((stair,j)=>{
      const measured=extended && outer.stairs?.[j];
      if (!measured || stair.approach || stair.landing ||
          Math.hypot(stair.x-measured.x,stair.z-measured.z)>.01) return stair;
      return {...stair,landing:measured.landing,approach:measured.approach};
    });
    return { ...r,x,z,hx,hz,roomId:r.roomId??i+1,floorId,floorY,
      ...(extended?{walkBounds:{x:outer.x,z:outer.z,hx:outer.hx,hz:outer.hz}}:{}),
      // Keep the authored room ID. Unknown local names inherit the site's use.
      grammarKind:roomKind(r.kind || r.roomType,roomKind(label)),
      ceiling:r.ceiling??3,kind:r.kind || roomKind(r.roomType||label),doors,windows:r.windows||[],
      stairs,fixed, obstacles:[...fixed,...(r.obstacles||[]),...(extended?outer.obstacles:[])] };
  });
  return { rooms,mode,culture:explicit?.culture||building.culture||'',wealthTier:explicit?.wealthTier??building.wealthTier??1,
    ...(layout || meta?.architecture ? {layout,architecture:meta.architecture} : {}),
    ...(gaps.length ? {gaps:Object.freeze(gaps)} : {}) };
}

/** Reduce the actual baked grid to merged horizontal obstacle runs, then discard the grid. */
export function captureShellRooms(meta, grid) {
  if (!meta || typeof meta !== 'object') return meta;
  const parsed = parseFloors(meta.floors);
  if (parsed.kind === 'count' || parsed.kind === 'invalid') {
    if (Array.isArray(meta.layout?.rooms) || Array.isArray(meta.shellSpec?.rooms) ||
        Array.isArray(meta.shellRooms)) return meta;
    const measured = measuredFloors(meta);
    const canUseMeasured = measured && hasGridPlan(meta.plan) &&
      (parsed.kind !== 'count' || measured.length === parsed.count);
    if (!canUseMeasured) {
      const assetId = firstId(meta.assetId, meta.id);
      return { ...meta, shellRooms: Object.freeze([]), gaps: Object.freeze([floorGap(assetId, parsed, measured)]) };
    }
  } else if (parsed.kind === 'missing') {
    return meta;
  }
  if (!hasGridPlan(meta.plan) || !isFiniteNumber(meta.plan.grade) || !grid?.cells ||
      !isFiniteNumber(grid.voxelSizeMeters) || grid.voxelSizeMeters <= 0) return meta;
  const {dimX:w,dimZ:d,dimY:h,cells,voxelSizeMeters:v}=grid;
  let minX=w,maxX=0,minZ=d,maxZ=0;
  for(let i=0;i<cells.length;i++) if(cells[i]){
    const x=i%w,z=Math.floor(i/w)%d;
    minX=Math.min(minX,x); maxX=Math.max(maxX,x); minZ=Math.min(minZ,z); maxZ=Math.max(maxZ,z);
  }
  const X=i=>(i-(minX+maxX+1)/2)*v, Z=i=>(i-(minZ+maxZ+1)/2)*v;
  const {a,b,c,d:end,mid,grade} = meta.plan;
  const glass = grid.materialKeys?.indexOf('emissive_glass')+1;
  function windows(room,y0) {
    const out=[];
    if(!glass) return out;
    for(const side of [-1,1]) for(const lateral of [true,false]) {
      const border=lateral?(side<0?a:b):(side<0?c:end);
      const lo=lateral?c:a,hi=lateral?end:b;
      let start=null,last;
      for(let col=lo;col<=hi+4;col++) {
        let lit=false;
        for(let depth=0;depth<5&&!lit;depth++) {
          const line=border-side*depth;
          const offset=lateral?col*w+line:line*w+col;
          for(let y=y0+6;y<Math.min(h,y0+room.ceiling/v-4);y++) {
            if((cells[y*w*d+offset]>>>24)===glass){lit=true;break;}
          }
        }
        if(lit && col<=hi){start??=col;last=col;}
        if(start===null||col-last<=2) continue;
        const mid=(last+start+1)/2,span=(last-start+1)*v/2;
        out.push(lateral?{x:room.x+side*(room.hx-.43),z:Z(mid),hx:.43,hz:span}:
          {x:X(mid),z:room.z+side*(room.hz-.43),hx:span,hz:.43});
        start=null;
      }
    }
    return out;
  }
  const shell = extractShell({interiorMeta:meta, pitch:v,portals:[{center:{x:X(mid+.5),z:Z(end+1)},width:meta.doorClearanceMeters?.width}]});
  for (const room of shell.rooms) {
    const y0=grade+Math.round(room.floorY/v), fixed=[];
    const block=(x,z)=>{
      for(let y=y0+1;y<Math.min(h,y0+Math.floor(Math.min(2.3,room.ceiling)/v));y++)
        if(cells[y*w*d+z*w+x]) return true;
      return false;
    };
    // Merge only equal horizontal runs. Rounding depth out to a block of four
    // voxels can close a narrow landing by projecting the wall into the room.
    let active=new Map();
    for(let z=c+5;z<=end-5;z++) {
      let start=null;
      const next=new Map();
      for(let x=a+5;x<=b-4;x++) {
        const occupied=x<=b-5 && block(x,z);
        if(occupied && start===null) start=x;
        if(!occupied && start!==null) {
          const key=start*w+x;
          let run=active.get(key);
          if(run) {
            run.z+=v/2;
            run.hz+=v/2;
          } else {
            run={x:X((start+x)/2),z:Z(z+.5),hx:(x-start)*v/2,hz:v/2};
            fixed.push(run);
          }
          next.set(key,run);
          start=null;
        }
      }
      active=next;
    }
    delete room.kind; // Resolve function from the placed building, not the bare prototype.
    room.windows=windows(room,y0);
    room.fixed=[];
    room.obstacles=fixed;
    const stair=room.stairs[0];
    if(stair && !reachable(room,[])) {
      const side=stair.landing==='north'?-1:1;
      const offset=Math.max(0,stair.hx-.34);
      // Stay within the width of the stair, testing alternate approaches beside the newel.
      const candidates=[0,-offset,offset].flatMap(dx=>[.32,.44,.56].map(dz=>({
        x:stair.x+dx,z:stair.z+side*(stair.hz+dz),
      })));
      stair.approach=candidates.find(approach=>reachable({...room,stairs:[{...stair,approach}]},[]));
    }
  }
  return {...meta,shellRooms:shell.rooms};
}
