import {fits} from '../interior/InteriorCirculation.js';

// This survey consumes one immutable collision snapshot. Connector points are
// evidence to check and never contribute edges to the measured graph.
const validId = id => Number.isSafeInteger(id) || (typeof id==='string' && id.trim().length>0);
const vector = (p,n) => Array.isArray(p) && p.length===n && Array.from(p).every(Number.isFinite);
const validPoint = p => vector(p,3);

function records(rows, label, valid, idOf = r => r.id) {
  if (!Array.isArray(rows)) throw new TypeError('Expected '+label);
  const seen = new Set();
  for (const row of rows) {
    if (!row || Object.getPrototypeOf(row)!==Object.prototype || !valid(row) ||
        !validId(idOf(row)) || seen.has(idOf(row))) throw new TypeError('Invalid or duplicate '+label);
    seen.add(idOf(row));
  }
}

function validate({entrances,targets,connectors,rooms,stories,floors}) {
  const named = r => typeof r.kind==='string' && r.kind.trim().length>0;
  const goal = r => named(r) && validPoint(r.at);
  records(entrances,'entrance',goal);
  records(targets,'target',goal);
  records(connectors,'connector',r => named(r) && validId(r.from) && validId(r.to) &&
    r.from!==r.to && Array.isArray(r.points) && r.points.length>=2 && Array.from(r.points).every(validPoint));
  if (rooms!==undefined) records(rooms,'room',r => [r.x,r.z,r.floorY,r.hx,r.hz].every(Number.isFinite) &&
    r.hx>0 && r.hz>0 && (r.floorId===undefined || validId(r.floorId)) &&
    (r.polygon===undefined || (Array.isArray(r.polygon) && r.polygon.length>=3 &&
      Array.from(r.polygon).every(p=>vector(p,2)))), r => r.roomId ?? r.id);
  if (stories!==undefined && (!Number.isSafeInteger(stories) || stories<1)) throw new TypeError('Invalid stories');
  if (floors!==undefined && (!Array.isArray(floors) ||
      !Array.from(floors).every(f => Number.isFinite(f) || (Number.isFinite(f?.topY) &&
        (f.floorId===undefined || validId(f.floorId))))))
    throw new TypeError('Invalid floors');
}

// Find actual constrictions, including multi-cell wall thickness. A gate has
// masonry on BOTH sides and opens wider at both ends along its normal. A long
// hall, an isolated post, a room label or an open patch alone proves no entry.
function sections(s) {
  const open = new Uint8Array(s.size), gate = new Uint8Array(s.size);
  const left = new Int32Array(s.size), right = new Int32Array(s.size);
  const reveal = Math.max(1,Math.ceil(s.radiusM/s.cellM-1e-9));
  const wider = (i,j) => j>=0 && (!left[j] || left[j]>=left[i]+reveal) &&
    (!right[j] || right[j]>=right[i]+reveal);
  for (const axis of [0,2]) {
    const side = axis^2;
    for (let i=0; i<s.size; i++) {
      const a = s.wallDistance(i,side), b = s.wallDistance(i,side+1);
      open[i] += Number(!a)+Number(!b);
      left[i] = a;
      right[i] = b;
    }
    for (let i=0; i<s.size; i++) {
      if (!left[i] || !right[i] || !wider(i,s.neighbor(i,axis+1))) continue;
      let after = i;
      let framed = false;
      while (after>=0 && left[after]===left[i] && right[after]===right[i]) {
        framed ||= s.jamb(after,side,left[i]) && s.jamb(after,side+1,right[i]);
        after = s.neighbor(after,axis);
      }
      if (!framed || !wider(i,after)) continue;
      for (let j=i; j!==after; j=s.neighbor(j,axis)) gate[j] |= 1<<axis;
    }
  }
  return {open,gate};
}

// A flat patch must have room for a body-width square of stances to count as
// independent floor evidence. Keep smaller fragments for navigation and probes.
function flatAreas(s, {open,gate}) {
  const area = new Int32Array(s.size).fill(-1), square = new Int32Array(s.size);
  const queue = new Int32Array(s.size), platforms = new Map();
  const side = Math.max(2,Math.ceil(2*s.radiusM/s.cellM-1e-9));
  for (let root=0; root<s.size; root++) {
    if (area[root]>=0 || gate[root]) continue;
    let end=1, up=0, down=0, indoor=-1;
    queue[0] = root;
    area[root] = root;
    for (let k=0; k<end; k++) {
      const i = queue[k];
      if (open[i]<=1) indoor = i;
      for (let dir=0; dir<4; dir++) {
        const j = s.neighbor(i,dir);
        if (j<0) continue;
        if (s.level(j)>s.level(i)) up++;
        else if (s.level(j)<s.level(i)) down++;
        else if (!gate[j] && area[j]<0) {
          area[j] = root;
          queue[end++] = j;
        }
      }
    }
    // On an intermediate level, look for floor space beyond the narrower
    // flight. A turning landing alone does not create another storey.
    if (end>=side*side) platforms.set(root,{indoor,flight:Math.min(up,down)});
  }
  // Node order is row major. Find supported squares without filling any voids
  // between disjoint layers or between opposite sides of a wall.
  const measured = new Map(), landings = new Set();
  for (let i=0; i<s.size; i++) {
    const root = area[i];
    if (!platforms.has(root) || measured.has(root)) continue;
    const left = s.neighbor(i,1), back = s.neighbor(i,3);
    const corner = left<0 ? -1 : s.neighbor(left,3);
    square[i] = 1;
    if (area[left]===root && area[back]===root && area[corner]===root)
      square[i] += Math.min(square[left],square[back],square[corner]);
    if (square[i]<side) continue;
    landings.add(root);
    const {indoor,flight} = platforms.get(root);
    if (indoor>=0 && square[i]>flight) measured.set(root,indoor);
  }
  return {area,measured,landings};
}

function traverse(s, starts, {gate,open}) {
  const prev = new Int32Array(s.size).fill(-1), door = new Int32Array(s.size).fill(-1);
  const entering = new Uint8Array(s.size);
  const queue = new Int32Array(s.size);
  let end = 0;
  for (const i of starts.keys()) {
    prev[i] = i;
    queue[end++] = i;
  }
  for (let k=0; k<end; k++) {
    const i = queue[k];
    for (let dir=0; dir<4; dir++) {
      const j = s.neighbor(i,dir);
      if (j<0 || prev[j]>=0) continue;
      prev[j] = i;
      door[j] = door[i];
      // Credit the crossing only on exiting the far side of the frame into
      // shelter. Brushing a jamb or circling a free-standing arch is insufficient.
      const mask = 1<<(dir & 2);
      if (gate[j]) entering[j] = gate[i] ? entering[i] : (gate[j]&mask) ? dir+1 : 0;
      if (door[j]<0 && entering[i]===dir+1 && !(gate[j]&mask) && open[j]<=2) door[j] = i;
      queue[end++] = j;
    }
  }
  return {prev,door,visited:queue.subarray(0,end)};
}

// Choose the nearest reached frontier facing the goal. Report the actual
// offending voxel (which may be above or beside the feet), plus the last
// reachable stance so an inspector can replay the failed step.
function frontier(s, visited, goal) {
  let best = Infinity, hit;
  for (const i of visited) {
    const [x,y,z] = s.cell(i);
    for (let dir=0; dir<4; dir++) {
      if (s.neighbor(i,dir)>=0) continue;
      const u = x+(dir===0 ? 1 : dir===1 ? -1 : 0);
      const v = z+(dir===2 ? 1 : dir===3 ? -1 : 0);
      const distance = (u-goal[0])**2+(y-goal[1])**2+(v-goal[2])**2;
      if (distance>=best) continue;
      best = distance;
      hit = {...s.obstruction([u,y,v],i),from:s.at(i)};
    }
  }
  return hit ?? {code:'disconnected',cell:goal};
}

function route(s, id, starts, {prev,door}) {
  const path = [];
  let i = id;
  while (true) {
    path.push(s.at(i));
    if (prev[i]===i) break;
    i = prev[i];
  }
  // Edges were proven reciprocal at construction, including head clearance
  // on descent. A reversed path therefore witnesses an actual return trip.
  return {entranceId:starts.get(i),threshold:door[id]<0 ? null : s.at(door[id]),
    outbound:path.slice().reverse(),returnPath:path};
}

function contains(s, room, at) {
  return fits(room,{x:at[0],z:at[2],hx:0,hz:0},0) &&
    s.toCell(at)[1]===s.toCell([room.x,room.floorY,room.z])[1];
}

// Two wings may each have a street door. A claimed internal connection still
// needs a route between its waypoints without coming back out to the street.
function interiorComponents(s, search) {
  const component = new Int32Array(s.size).fill(-1), queue = new Int32Array(s.size);
  for (const root of search.visited) {
    if (component[root]>=0 || search.door[root]<0) continue;
    component[root] = root;
    queue[0] = root;
    let end = 1;
    for (let k=0; k<end; k++) for (let dir=0; dir<4; dir++) {
      const j = s.neighbor(queue[k],dir);
      if (j>=0 && component[j]<0 && search.door[j]>=0) {
        component[j] = root;
        queue[end++] = j;
      }
    }
  }
  return component;
}

// Optional independent building evidence is the resolved shell's rooms, the
// building's stories and its floors (topY rows or local metre elevations).
// With just the J handoff, check the measured chambers and connector endpoints.
function auditLayout(s, spec, goals, {area,measured,landings}, search, gate, report) {
  const {rooms,stories,floors,targets} = spec;
  const byRoom = new Map(), covered = new Set(), levels = new Set(), decorative = new Set();
  for (const t of targets) if (t.kind==='decorative') {
    const i = s.locate(s.toCell(t.at));
    if (i>=0) decorative.add(area[i]);
  }
  for (const {node,id,at} of goals) if (node>=0) {
    covered.add(area[node]);
    if (landings.has(area[node])) levels.add(s.level(node));
    else if (search.door[node]>=0 && s.level(node)!==s.level(search.door[node]))
      report('missing_landing',id,at,{cell:s.cell(node)});
  }
  for (const [root,node] of measured) {
    if (decorative.has(root) && !covered.has(root)) continue;
    levels.add(s.level(node));
    if (!covered.has(root)) report('unlisted_room','surface',s.at(node),{cell:s.cell(node)});
  }
  for (const room of rooms ?? []) {
    const id = room.roomId ?? room.id;
    byRoom.set(id,room);
    const inside=goals.filter(g=>g.node>=0 && contains(s,room,g.at));
    if (!inside.length)
      report('room_without_target',id,[room.x,room.floorY,room.z]);
    if (room.kind==='balcony') {
      if (!spec.connectors.some(c=>c.kind==='door' && (c.from===id || c.to===id) &&
        rooms.some(r=>(r.roomId ?? r.id)===(c.from===id ? c.to : c.from) && r.kind!=='balcony')))
        report('balcony_connection',id,[room.x,room.floorY,room.z]);
      if (inside.length && !inside.some(g=>turningPad(s,room,g.node,area)))
        report('balcony_clearance',id,inside[0].at,{radiusM:s.radiusM});
    }
  }
  if (rooms) for (const g of goals) {
    if (!rooms.some(r => contains(s,r,g.at))) report('target_outside_rooms',g.id,g.at);
  }
  if (floors) {
    const declared = new Set(), floorById = new Map();
    for (const [index,floor] of floors.entries()) {
      const y = typeof floor==='number' ? floor : floor.topY;
      const id = floor.floorId ?? index;
      const layer = s.toCell([s.origin[0],y,s.origin[2]])[1];
      if (declared.has(layer) || floorById.has(id)) report('duplicate_floor',id,undefined,{floorY:y});
      floorById.set(id,layer);
      declared.add(layer);
      if (!levels.has(layer)) report('missing_floor',id,undefined,{floorY:y});
    }
    for (const [id,r] of byRoom) {
      const at = [r.x,r.floorY,r.z];
      if (r.floorId!==undefined && floorById.get(r.floorId)!==s.toCell(at)[1])
        report('room_floor_mismatch',id,at,{floorId:r.floorId});
    }
    for (const g of goals) if (g.node>=0 && !declared.has(s.level(g.node)))
      report('undeclared_floor',g.id,g.at);
  }
  if (stories!==undefined && (stories!==levels.size || (floors && stories!==floors.length)))
    report('story_count','building',undefined,{declared:stories,observed:levels.size});

  for (const part of spec.slots ?? []) if (part.kind==='door')
    auditDoor(s,part,search,gate,report);
  if (spec.connectors.length) auditConnectors(s,spec,goals,byRoom,area,search,gate,report);
}

// The room beyond the door cannot supply the balcony's turning space.
// As in flatAreas, require a body-wide square of supported, level stances.
function turningPad(s,room,node,area) {
  if (area[node]<0) return false;
  const [x,y,z]=s.cell(node);
  const side=Math.max(2,Math.ceil(2*s.radiusM/s.cellM-1e-9));
  if (side*side>s.size) return false;
  for (let i=0;i<side;i++) for (let j=0;j<side;j++) {
    const cell=[x+i-Math.floor(side/2),y,z+j-Math.floor(side/2)];
    const [u,,v]=s.world(cell);
    if (area[s.locate(cell)]!==area[node] || !fits(room,{x:u,z:v,hx:s.radiusM,hz:s.radiusM},0)) return false;
  }
  return true;
}

// A route elsewhere on the same floor (or by a different staircase) cannot
// certify this connector. Search only the declared segment and its two pads.
function passage(s, start, end, a, b, widthM, gate) {
  const dx=b[0]-a[0], dz=b[2]-a[2], distance2=dx*dx+dz*dz;
  if (!distance2 || (gate ? s.level(start)!==s.level(end) : s.level(start)>=s.level(end))) return null;
  const seen=new Map([[start,false]]);
  for (const [i,framed] of seen) {
    if (i===end) return {framed};
    for (let dir=0;dir<4;dir++) {
      const j=s.neighbor(i,dir);
      if (j<0 || seen.has(j) || s.level(j)<s.level(i) || s.level(j)>s.level(end)) continue;
      const [x,,z]=s.at(j);
      const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[2])*dz)/distance2));
      if (Math.hypot(x-a[0]-t*dx,z-a[2]-t*dz)<=widthM/2+s.cellM/2)
        seen.set(j,framed || Boolean(gate && (gate[i]|gate[j]) & (1<<(dir&2))));
    }
  }
  return null;
}

// Test the selected opening even when the room has another working entrance.
// Sample beyond both wall faces. The capsule must have real ground, clearance
// and a measured frame between the two approaches in this collision snapshot.
function auditDoor(s,{id,opening:{at,yaw,sizeM}},search,gate,report) {
  const [width,height,depth]=sizeM;
  if (width<2*s.radiusM || height<s.heightM) {
    report('door_clearance',id,at,{width,height});
    return;
  }
  const offset=depth/2+s.radiusM+s.cellM/2;
  const [a,b]=[-offset,offset].map(d=>[at[0]+Math.sin(yaw)*d,at[1],at[2]+Math.cos(yaw)*d]);
  const [start,end]=[a,b].map(p=>s.locate(s.toCell(p)));
  for (const [i,p] of [[start,a],[end,b]]) if (i<0 || search.prev[i]<0) {
    const cell=s.toCell(p);
    report('door_approach',id,p,s.obstruction(cell) ?? {cell});
    return;
  }
  const crossing=passage(s,start,end,a,b,width-2*s.radiusM,gate);
  if (!crossing?.framed) report(crossing?'missing_door_frame':'door_obstructed',id,at,{from:a,to:b});
}

function auditConnectors(s, {connectors,rooms,slots}, goals, byRoom, area, search, gate, report) {
  const component = interiorComponents(s,search);
  for (const {id,from,to,points,kind} of connectors) {
    for (const [roomId,at] of [[from,points[0]],[to,points.at(-1)]]) {
      if (rooms && !byRoom.has(roomId)) report('unknown_room',id,at,{roomId});
      else if (rooms && !contains(s,byRoom.get(roomId),at)) report('wrong_room',id,at,{roomId});
      else if (!rooms) {
        const node = s.locate(s.toCell(at));
        if (!goals.some(g => g.id===roomId || (node>=0 && area[node]>=0 && area[g.node]===area[node])))
          report('unlisted_room',id,at,{roomId});
      }
    }
    const flight=kind==='stair' && slots?.find(slot=>slot.kind==='stair' && slot.id===id);
    // An exterior flight can reach the balcony before any doorway. Its
    // interior endpoint must still have crossed a measured frame, and the
    // local connector itself must pass the same gate test as any other door.
    const outsideFrom=kind==='door' && byRoom.get(from)?.kind==='balcony';
    const outsideTo=kind==='door' && byRoom.get(to)?.kind==='balcony';
    const balcony=outsideFrom || outsideTo;
    let first = -1, previous = -1, framed=false;
    for (const [index,at] of points.entries()) {
      const cell = s.toCell(at), i = s.locate(cell);
      const indoor=!balcony || (!index && !outsideFrom) || (index===points.length-1 && !outsideTo);
      if (i<0 || search.prev[i]<0 || (indoor && search.door[i]<0)) {
        report('connector_blocked',id,at,s.obstruction(cell) ?? {cell});
        break;
      }
      if (first<0) first = component[i];
      else if (!balcony && component[i]!==first) {
        report('connector_disconnected',id,at,{cell});
        break;
      }
      if (index && (kind==='stair' || kind==='door')) {
        const path=passage(s,previous,i,points[index-1],at,flight?.widthM ?? 2*s.radiusM,
          kind==='door' ? gate : null);
        if (!path) {
          report(kind==='door'?'door_obstructed':'missing_flight',id,at,{cell,from:points[index-1]});
          break;
        }
        framed ||= path.framed;
        if (kind==='door' && index===points.length-1 && !framed) report('missing_door_frame',id,at,{cell});
      }
      previous=i;
    }
  }
}

/**
 * Survey local foot points {id,kind,at}. Only kind "decorative" expressly
 * excludes a non-functional target. Names and model IDs have no semantics.
 * The report is plain, finite JSON. No graph state survives between surveys.
 */
export function surveyAccess(surface, options = {}) {
  const findings = [], routes = [], exempt = [];
  const report = (code,subjectId,at,measured) => findings.push({code,subjectId,
    ...(at ? {at:[...at]} : {}), ...(measured ? {measured} : {})});
  const finish = status => ({status,findings,routes,exempt});
  if (!surface || surface.status==='unverified') {
    if (surface) findings.push(...surface.findings);
    else report('missing_surface','grid');
    return finish('unverified');
  }
  const s = surface;
  if (!Number.isSafeInteger(s.size) || s.size<0 || typeof s.neighbor!=='function')
    throw new TypeError('Invalid walk surface');
  const {entrances=[],targets=[],connectors=[]} = options;
  const spec = {...options,entrances,targets,connectors};
  validate(spec);
  const goals = [];
  for (const t of targets) {
    if (t.kind==='decorative') exempt.push(t.id);
    else goals.push({id:t.id,at:t.at,node:s.locate(s.toCell(t.at))});
  }
  if (!entrances.length) report('missing_entrances','building');
  if (!goals.length) report('missing_targets','building');
  if (findings.length) return finish('unverified');

  const shape = sections(s), starts = new Map();
  for (const {id,at} of entrances) {
    const cell = s.toCell(at), i = s.locate(cell);
    // A street stance must see the exterior in at least three horizontal
    // directions. Looking out through a doorway from a room is insufficient.
    if (i<0) report('invalid_entrance',id,at,s.obstruction(cell));
    else if (shape.open[i]<3 || shape.gate[i] || !s.facesStreet(i)) report('indoor_start',id,at,{cell});
    else starts.set(i,id);
  }
  const search = traverse(s,starts,shape);
  for (const {id,at,node} of goals) {
    const cell = s.toCell(at);
    let hit;
    if (node<0) hit = s.obstruction(cell);
    else if (!starts.size) hit = {code:'no_exterior_start',cell};
    else if (search.prev[node]<0) hit = s.firstBlock(node,search.prev) ?? frontier(s,search.visited,cell);
    else if (search.door[node]<0 && !spec.rooms?.some(r=>r.kind==='balcony' && contains(s,r,at)))
      hit = {code:'no_door_crossing',cell};
    if (hit) {
      const {code,...measured} = hit;
      const firstBlock = {code,at:s.world(hit.cell),measured};
      report(code,id,firstBlock.at,measured);
      routes.push({targetId:id,firstBlock});
    } else {
      routes.push({targetId:id,...route(s,node,starts,search)});
    }
  }
  auditLayout(s,spec,goals,flatAreas(s,shape),search,shape.gate,report);
  return finish(findings.length ? 'failed' : 'passed');
}
