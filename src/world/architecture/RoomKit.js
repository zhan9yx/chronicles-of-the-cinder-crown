import { fits, overlaps } from '../interior/InteriorCirculation.js';

const EPS = 1e-8;
const kinds = ['plan', 'stair', 'door', 'window', 'floor', 'wall', 'column', 'sign'];
const key = s => typeof s === 'string' && s.trim() === s && s.length > 0;
const portIdentifier = s => typeof s === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(s);
const finite = Number.isFinite;
const positive = n => finite(n) && n > 0;
const byId = (a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0;

function check(ok, why) {
  if (!ok) throw new TypeError('Room kit: ' + why);
}

// Read only dense arrays and plain data properties. In particular never invoke
// asset accessors, iterators or toJSON hooks during validation or hashing.
function fields(obj, names) {
  check(obj && Object.getPrototypeOf(obj) === Object.prototype, 'expected record');
  for (const name of Reflect.ownKeys(obj)) {
    const d = Object.getOwnPropertyDescriptor(obj, name);
    check(names.includes(name) && d.enumerable && d.value !== undefined, 'unexpected field ' + String(name));
  }
}

function list(rows, label, min = 0) {
  check(Array.isArray(rows) && Object.getPrototypeOf(rows) === Array.prototype &&
    rows.length >= min && Reflect.ownKeys(rows).length === rows.length + 1, label);
  for (let i = 0; i < rows.length; i++) {
    const d = Object.getOwnPropertyDescriptor(rows, i);
    check(d?.enumerable && 'value' in d, label);
  }
  return rows;
}

function vector(v, n = 3) {
  check(list(v, 'vector').length === n && v.every(finite), 'vector');
  return [...v];
}

function size(v) {
  const dims = vector(v);
  check(dims.every(positive), 'sizeM');
  return dims;
}

function index(rows, label, min = 0) {
  const map = new Map();
  for (const row of list(rows, label, min)) {
    const id = Object.getOwnPropertyDescriptor(row ?? {}, 'id')?.value;
    check(key(id) && !map.has(id), 'invalid or duplicate ' + label);
    map.set(id, row);
  }
  return map;
}

function choices(ids, allowed, label) {
  const out = list(ids, 'options for ' + label, 1);
  check(out.every(id => key(id) && allowed(id)) && new Set(out).size === out.length,
    'incompatible or duplicate option for ' + label);
  return [...out].sort();
}

function freeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freeze);
    Object.freeze(value);
  }
  return value;
}

// A slot origin is at the base, centred in XZ. The plan is the parent of
// every other slot. Retain exact cardinal coordinates for floor/cell boundaries.
function frame([x,y,z], yaw) {
  check(finite(yaw), 'yaw');
  const snap = v => Math.abs(v) < 1e-14 ? 0 : v;
  const c = snap(Math.cos(yaw)), s = snap(Math.sin(yaw));
  const point = ([u,v,w]) => {
    const p = [x + (c*u + s*w), y + v, z + (c*w - s*u)];
    check(p.every(finite), 'transform overflow');
    return p;
  };
  function rect(box) {
    const [rx,,rz] = point([box.x,0,box.z]);
    const hx = Math.abs(c)*box.hx + Math.abs(s)*box.hz;
    const hz = Math.abs(s)*box.hx + Math.abs(c)*box.hz;
    check(positive(hx) && positive(hz), 'rectangle');
    const result = {x:rx, z:rz, hx, hz};
    if (box.polygon || (c && s)) {
      const ring = box.polygon ?? [[-1,-1],[1,-1],[1,1],[-1,1]]
        .map(([i,j]) => [box.x + i*box.hx, box.z + j*box.hz]);
      result.polygon = ring.map(([a,b]) => {
        const [px,,pz] = point([a,0,b]);
        return [px,pz];
      });
    }
    return result;
  }
  return {point, rect};
}

function bounds(box) {
  const {x,z,hx,hz} = box;
  check(finite(x) && finite(z) && positive(hx) && positive(hz), 'room rectangle');
  return {x,z,hx,hz};
}

function roomData(r, parent, planSize) {
  fields(r, ['roomId','floorId','floorY','ceiling','kind','x','z','hx','hz','polygon',
    'doors','windows','stairs','fixed','obstacles','flue']);
  const {roomId,floorId,floorY,ceiling,kind} = r;
  check((key(roomId) || Number.isSafeInteger(roomId)) && Number.isSafeInteger(floorId) &&
    finite(floorY) && positive(ceiling) && key(kind), 'room identity or level');
  const box = bounds(r);
  check(Math.abs(box.x)+box.hx <= planSize[0]/2+EPS && Math.abs(box.z)+box.hz <= planSize[2]/2+EPS &&
    floorY >= -EPS && floorY+ceiling <= planSize[1]+EPS, 'room outside plan ' + roomId);
  if (Object.hasOwn(r, 'polygon')) {
    box.polygon = list(r.polygon, 'polygon', 3).map(p => vector(p,2));
    let area = 0;
    for (const [i,[x,z]] of box.polygon.entries()) {
      const [u,v] = box.polygon[(i+1)%box.polygon.length];
      check(Math.abs(x-box.x) <= box.hx+EPS && Math.abs(z-box.z) <= box.hz+EPS &&
        (x !== u || z !== v), 'polygon bounds or edge');
      area += x*v - z*u;
    }
    check(finite(area) && Math.abs(area) > EPS, 'polygon area');
  }
  const zones = name => (Object.hasOwn(r,name) ? list(r[name],name) : []).map(b => {
    fields(b, ['x','z','hx','hz']);
    return parent.rect(bounds(b));
  });
  check(!Object.hasOwn(r,'stairs') || !list(r.stairs,'stairs').length, 'stairs belong to connectors');
  const room = {roomId, floorId, floorY:parent.point([0,floorY,0])[1], ceiling, kind,
    ...parent.rect(box), doors:zones('doors'), windows:zones('windows'), stairs:[],
    fixed:zones('fixed'), obstacles:zones('obstacles')};
  if (Object.hasOwn(r,'flue')) {
    check(key(r.flue), 'flue');
    room.flue = r.flue;
  }
  return room;
}

function onFloor(room, [x,y,z]) {
  return Math.abs(y-room.floorY) <= EPS && fits(room, {x,z,hx:0,hz:0}, 0);
}

// Points are centres of level square pads, including the two approaches.
// Trim half a pad off each run. Cut the upper slab over the runs and turns
// only, leaving both approaches supported and out of the furniture exclusion.
function flight(v, pose) {
  fields(v, ['id','kind','widthM','points']);
  const {widthM} = v;
  check(positive(widthM), 'stair width');
  const h = widthM/2, [w,height,d] = pose.sizeM;
  const local = list(v.points,'stair points',2).map(p => vector(p));
  const transform = frame(pose.at,pose.yaw);
  const pads = [], cuts = [], rails = [];
  for (const [i,[x,y,z]] of local.entries()) {
    const pad = {x,z,hx:h,hz:h};
    check(Math.abs(x)+h <= w/2+EPS && Math.abs(z)+h <= d/2+EPS && y >= 0 && y <= height+EPS,
      'stair outside slot ' + pose.id);
    pads.push(pad);
    if (!i) continue;
    const [a,b,c] = local[i-1], dx = x-a, dz = z-c;
    const length = Math.hypot(dx,dz);
    check(y > b && (dx === 0 || dz === 0) && length > widthM, 'stair rise or run ' + v.id);
    const u = Math.sign(dx)*h, t = Math.sign(dz)*h;
    cuts.push({x:(x+a)/2, z:(z+c)/2, hx:dx ? length/2-h : h, hz:dz ? length/2-h : h});
    for (const side of [-1,1]) {
      rails.push([transform.point([a+u+side*t,b,c+t-side*u]), transform.point([x-u+side*t,y,z-t-side*u])]);
    }
  }
  // Continue both rails around exposed pad edges, leaving the incoming
  // and outgoing sides open. End pads lead into rooms and stay unobstructed.
  for (let i = 1; i < local.length-1; i++) {
    const [x,y,z] = local[i];
    const exits = [local[i-1],local[i+1]];
    for (const [dx,dz] of [[h,0],[-h,0],[0,h],[0,-h]]) {
      if (exits.some(([a,,b]) => (a-x)*dx + (b-z)*dz > 0)) continue;
      rails.push([transform.point([x+dx-dz,y,z+dz+dx]),transform.point([x+dx+dz,y,z+dz-dx])]);
    }
  }
  const footprint = [...cuts, ...pads];
  for (let i = 0; i < footprint.length; i++) {
    for (let j = 0; j < i; j++) {
      check(!overlaps(footprint[i],footprint[j],-EPS), 'overlapping stair ' + v.id);
    }
  }
  const landings = local.map(transform.point);
  const opening = [...cuts,...pads.slice(1,-1)].map(r => ({...transform.rect(r), floorY:landings.at(-1)[1]}));
  return {widthM, landings, opening, rails};
}

function option(slot, variant, parent, planYaw) {
  const {id,kind,at,yaw,sizeM} = slot;
  const pose = {id,kind,variantId:variant.id,at:parent.point(at),yaw:planYaw+yaw,sizeM};
  check(finite(pose.yaw), 'composed yaw');
  if (kind === 'stair') return {...pose, ...flight(variant,pose)};
  if (kind === 'window' || kind === 'door') {
    fields(variant, kind === 'window' ? ['id','kind','frame','sizeM','infill','material','portId','node']
      : ['id','kind','frame','sizeM','portId','node']);
    const dims = size(variant.sizeM);
    check(key(variant.frame) && dims.every((m,i) => m <= sizeM[i]), kind + ' fit ' + variant.id);
    if (variant.infill !== undefined) {
      check(['open','glass','shutter','louver','bars'].includes(variant.infill), 'window infill ' + variant.id);
      pose.infill = variant.infill;
    }
    if (variant.material !== undefined) {
      check(['shutter','louver','bars'].includes(variant.infill) && key(variant.material),
        'window material ' + variant.id);
      pose.material = variant.material;
    }
    if (Object.hasOwn(variant, 'portId')) {
      check(portIdentifier(variant.portId), kind + ' portId ' + variant.id);
      pose.portId = variant.portId;
    }
    if (Object.hasOwn(variant, 'node')) {
      check(key(variant.node), kind + ' node ' + variant.id);
      pose.node = variant.node;
    }
    const zone = frame(pose.at,pose.yaw).rect({x:0,z:0,hx:dims[0]/2,hz:dims[2]/2});
    return {...pose,frame:variant.frame,opening:{at:pose.at,yaw:pose.yaw,sizeM:dims},zone};
  }
  fields(variant, kind === 'sign' ? ['id','kind','material','motif'] : ['id','kind','material']);
  if (kind === 'sign') {
    check(key(variant.motif), 'sign motif ' + variant.id);
    pose.motif = variant.motif;
  }
  check(key(variant.material), 'finish ' + variant.id);
  return {...pose,material:variant.material};
}

// Both jambs must reach the same wall segment within the opening depth.
// Work in the window's frame so an angled facade is treated like an axial one.
function meetsWall(room, {at,yaw,sizeM}) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const ring = room.polygon ?? [[-1,-1],[1,-1],[1,1],[-1,1]]
    .map(([i,j]) => [room.x+i*room.hx,room.z+j*room.hz]);
  const local = ring.map(([x,z]) => [c*(x-at[0])-s*(z-at[2]),s*(x-at[0])+c*(z-at[2])]);
  return local.some(([x,z],i) => {
    const [u,v] = local[(i+1)%local.length];
    if (x === u) return false;
    return [-sizeM[0]/2,sizeM[0]/2].every(jamb => {
      const t = (jamb-x)/(u-x);
      return t >= -EPS && t <= 1+EPS && Math.abs(z+t*(v-z)) <= sizeM[2]/2+EPS;
    });
  });
}

function fitOption(part, room, to) {
  const {at,yaw,kind,sizeM,variantId} = part;
  if (kind === 'stair') {
    const {landings,widthM} = part;
    for (const [level,p] of [[room,landings[0]],[to,landings.at(-1)]]) {
      const h = widthM/2;
      const pad = frame(p,yaw).rect({x:0,z:0,hx:h,hz:h});
      check(onFloor(level,p) && fits(level,pad,-EPS), 'stair endpoints ' + variantId);
    }
    return part;
  }
  const dims = part.opening?.sizeM ?? sizeM;
  const area = part.zone ?? frame(at,yaw).rect({x:0,z:0,hx:dims[0]/2,hz:dims[2]/2});
  check(overlaps(room,area,EPS) && at[1] >= room.floorY-EPS &&
    at[1]+dims[1] <= room.floorY+room.ceiling+EPS &&
    (!['floor','door','column'].includes(kind) || Math.abs(at[1]-room.floorY) <= EPS),
    'part outside room ' + part.id);
  if (part.opening) check(meetsWall(room,part.opening), 'unsupported ' + kind + ' ' + part.id);
  if (kind === 'column') {
    check(fits(room,area,-EPS), 'column outside room ' + part.id);
    return {...part,roomId:room.roomId,zone:area};
  }
  return {...part,roomId:room.roomId};
}

// Compare actual oriented aperture volumes, not their furnishing AABBs.
// Alternative sizes in two independent slots can always be drawn together.
function intersect(a,b) {
  if (a.at[1]+a.sizeM[1] <= b.at[1]+EPS || b.at[1]+b.sizeM[1] <= a.at[1]+EPS) return false;
  const dx=b.at[0]-a.at[0], dz=b.at[2]-a.at[2];
  const span = (p,axis) => (Math.abs(Math.cos(p.yaw-axis))*p.sizeM[0] +
    Math.abs(Math.sin(p.yaw-axis))*p.sizeM[2])/2;
  return [a.yaw,b.yaw,a.yaw+Math.PI/2,b.yaw+Math.PI/2].every(axis =>
    Math.abs(dx*Math.cos(axis)-dz*Math.sin(axis)) < span(a,axis)+span(b,axis)-EPS);
}

function reservedZone({x,z,hx,hz,polygon},{floorY,ceiling}) {
  const [a,b,c]=polygon ?? [];
  const yaw=a ? Math.atan2(a[1]-b[1],b[0]-a[0]) : 0;
  const sizeM=a ? [Math.hypot(a[0]-b[0],a[1]-b[1]),ceiling,Math.hypot(b[0]-c[0],b[1]-c[1])]
    : [2*hx,ceiling,2*hz];
  return {at:[x,floorY,z],sizeM,yaw};
}

function checkOpenings(rooms,parts) {
  for (const room of rooms.values()) for (const door of room.doors) for (const window of room.windows)
    check(!intersect(reservedZone(door,room),reservedZone(window,room)),'door/window conflict ' + room.roomId);
  const openings = parts.filter(p=>p.kind==='door' || p.kind==='window');
  for (const [i,part] of openings.entries()) for (const choice of part.options) {
    const room=rooms.get(choice.roomId);
    // Older door/window rectangles reserve approach and furniture space. They
    // don't identify wall depth. Only the aperture plane is comparable here.
    const plane={...choice.opening,sizeM:[...choice.opening.sizeM.slice(0,2),0]};
    for (const zone of part.kind==='door' ? room.windows : room.doors) {
      check(!intersect(plane,reservedZone(zone,room)), 'door/window conflict ' + part.id);
    }
    for (let j=0;j<i;j++) for (const other of openings[j].options) {
      check(!intersect(choice.opening,other.opening), 'overlapping openings ' + part.id + ' / ' + other.id);
    }
  }
}

function checkFixtureLinks(parts) {
  const ports = new Map();
  const nodes = new Map();
  for (const part of parts) {
    if (part.kind !== 'door' && part.kind !== 'window') continue;
    for (const choice of part.options) {
      if (choice.portId !== undefined) {
        const owner = ports.get(choice.portId);
        check(!owner || owner === part.id, 'duplicate fixture portId ' + choice.portId);
        ports.set(choice.portId, part.id);
      }
      if (choice.node !== undefined) {
        const owner = nodes.get(choice.node);
        check(!owner || owner === part.id, 'duplicate fixture node ' + choice.node);
        nodes.set(choice.node, part.id);
      }
    }
  }
}

function checkConnected(rooms, edges) {
  const adjacent = new Map([...rooms.keys()].map(id => [id,[]]));
  for (const {from,to} of edges) {
    adjacent.get(from).push(to);
    adjacent.get(to).push(from);
  }
  const seen = new Set([rooms.keys().next().value]);
  for (const id of seen) for (const other of adjacent.get(id)) seen.add(other);
  check(seen.size === rooms.size, 'disconnected rooms');
}

function compilePlan(v, root, slots, parent) {
  fields(v, ['id','kind','use','rooms','connectors','targets','parts']);
  const {use = 'residential', parts = []} = v;
  check(['residential','landmark','legacy'].includes(use), 'plan use');
  const rooms = new Map();
  for (const row of list(v.rooms,'rooms',1)) {
    const room = roomData(row,parent,root.sizeM);
    check(!rooms.has(room.roomId), 'duplicate room ' + room.roomId);
    rooms.set(room.roomId,room);
  }
  const active = new Map();
  function bind(binding, room, to) {
    check(key(binding.id), 'binding id');
    const slot = slots.get(binding.id);
    check(slot && room && slot.kind !== 'plan' && (slot.kind === 'stair') === !!to &&
      !active.has(slot.id), 'invalid binding ' + binding.id);
    const ids = Object.hasOwn(binding,'options')
      ? choices(binding.options, id => slot.catalog.has(id), slot.id) : slot.options;
    check(ids.length === 1 || (use !== 'legacy' && (!to || use !== 'landmark')),
      'unpinned ' + use + ' slot ' + slot.id);
    const options = ids.map(id => fitOption(slot.catalog.get(id),room,to));
    active.set(slot.id, {id:slot.id,kind:slot.kind,options});
  }

  const connectors = [];
  for (const edge of index(v.connectors,'connector').values()) {
    fields(edge, ['id','kind','from','to','points','options']);
    const {id,kind,from,to} = edge;
    const a = rooms.get(from), b = rooms.get(to);
    check(key(kind) && a && b && a !== b, 'connector endpoints ' + id);
    if (kind === 'stair') {
      check(!Object.hasOwn(edge,'points'), 'stale stair points ' + id);
      bind(edge,a,b);
      connectors.push({id,kind,from,to});
    } else {
      check(!Object.hasOwn(edge,'options'), 'unexpected connector options');
      const points = list(edge.points,'connector points',2).map(p => parent.point(vector(p)));
      check(onFloor(a,points[0]) && onFloor(b,points.at(-1)) &&
        points.every((p,i) => Math.abs(p[1]-a.floorY) <= EPS &&
          (!i || p.some((n,j) => n !== points[i-1][j]))), 'connector path ' + id);
      connectors.push({id,kind,from,to,points});
    }
  }
  checkConnected(rooms,connectors);
  const covered = new Set(), targets = [];
  for (const t of index(v.targets,'target',1).values()) {
    fields(t, ['id','kind','at']);
    const point = parent.point(vector(t.at));
    const matches = [...rooms.values()].filter(room => onFloor(room,point));
    check(key(t.kind) && matches.length === 1, 'unassigned or ambiguous target ' + t.id);
    covered.add(matches[0].roomId);
    targets.push({id:t.id,at:point,kind:t.kind});
  }
  check(covered.size === rooms.size, 'missing room target');
  for (const part of list(parts,'parts')) {
    fields(part, ['id','roomId','options']);
    bind(part,rooms.get(part.roomId));
  }
  const ordered = [...active.values()].sort((a,b) => kinds.indexOf(a.kind)-kinds.indexOf(b.kind) || byId(a,b));
  checkOpenings(rooms,ordered);
  checkFixtureLinks(ordered);
  return {id:v.id,use,rooms:[...rooms.values()],connectors:connectors.sort(byId),targets:targets.sort(byId),parts:ordered};
}

/**
 * One plan slot owns the local frame. Slot sizes are full XYZ extents. Each
 * variant has a unique id and kind. A plan lists InteriorShellSpec rooms
 * (with roomId), a target {id,at,kind} per usable room, fixed
 * same-level connectors and stair edges whose id names the stair slot.
 * A stair gives widthM and ascending points in its slot frame. A door or
 * window gives frame and clear sizeM at floor/sill. A sign adds a motif to
 * its material. Floor, wall and column variants specify material only.
 * Its parts [{id,roomId,options?}] bind the selected fixed assemblies.
 * A binding (including a stair edge) can narrow the slot's options. Landmark
 * stairs and all legacy bindings are singletons. Legacy plans are opt-in.
 */
export function compileRoomKit(spec) {
  fields(spec, ['slots','variants']);
  const variants = index(spec.variants,'variant',1);
  const slots = index(spec.slots,'slot',1);
  let root;
  for (const row of slots.values()) {
    fields(row, ['id','kind','at','yaw','sizeM','options']);
    const {id,kind,yaw} = row;
    check(kinds.includes(kind) && finite(yaw), 'kind or yaw ' + id);
    const options = choices(row.options, name =>
      Object.getOwnPropertyDescriptor(variants.get(name) ?? {},'kind')?.value === kind, id);
    const slot = {id,kind,at:vector(row.at),yaw,sizeM:size(row.sizeM),options};
    slots.set(id,slot);
    if (kind === 'plan') {
      check(!root, 'multiple plan slots');
      root = slot;
    }
  }
  check(root, 'missing plan slot');
  // Validate the entire slot catalog once, even when a saved plan pins just
  // one of its alternatives. Room-specific constraints apply after narrowing.
  const parent = frame(root.at,root.yaw);
  const used = new Set(root.options);
  for (const slot of slots.values()) {
    if (slot === root) continue;
    slot.catalog = new Map(slot.options.map(id => {
      used.add(id);
      return [id,option(slot,variants.get(id),parent,root.yaw)];
    }));
  }
  const plans = root.options.map(id => compilePlan(variants.get(id),root,slots,parent));
  const current = plans.filter(p => p.use !== 'legacy');
  check(!current.some(p => p.use === 'landmark') || current.length === 1, 'mixed landmark plans');
  const bound = new Set(plans.flatMap(p => p.parts.map(s => s.id)));
  check(bound.size === slots.size-1 && used.size === variants.size, 'unused slot or variant');
  const {id,kind,at,yaw,sizeM} = root;
  return freeze({root:{id,kind,at,yaw,sizeM},plans});
}
