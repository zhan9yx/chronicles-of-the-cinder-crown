// Cells are half open. A stance [x,y,z] is centred on the top of cell [x,y-1,z].
// Only the host's solid and blocked probes use grid indices. All public points use metres.
const SOLID = 1, BLOCKED = 2;
const EPS = 1e-9;
const positive = n => Number.isFinite(n) && n > 0;
const point = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(Number.isFinite);

// One pass over the bounded probe. Retain vertical runs, including non-load-bearing
// door/furniture collisions, never a JS object per voxel or a live host callback.
function columns(grid, blocked) {
  const {dimX: w, dimY: h, dimZ: d} = grid;
  const offset = new Int32Array(w*d+1), bottom = [], top = [], kind = [];
  for (let z=0; z<d; z++) for (let x=0; x<w; x++) {
    let previous = 0;
    for (let y=0; y<h; y++) {
      const wall = grid.solid(x,y,z);
      // VoxelCraftGrid.isSolid returns integer bits.
      if (wall!==null && typeof wall!=='boolean' && wall!==0 && wall!==1)
        throw new TypeError('Invalid solid cell');
      if (wall===null) return {unknown:[x,y,z]};
      const obstacle = !wall && blocked ? blocked(x,y,z) : false;
      if (obstacle===null) return {unknown:[x,y,z]};
      if (typeof obstacle!=='boolean' && obstacle!==0 && obstacle!==1)
        throw new TypeError('Invalid blocked cell');
      const next = wall ? SOLID : obstacle ? BLOCKED : 0;
      if (next === previous) continue;
      if (previous) top.push(y);
      if (next) {
        kind.push(next);
        bottom.push(y);
      }
      previous = next;
    }
    if (previous) top.push(h);
    offset[z*w+x+1] = kind.length;
  }
  return {offset, bottom:Int32Array.from(bottom), top:Int32Array.from(top), kind:Uint8Array.from(kind)};
}

export function stanceCell(origin,cellM,at) {
  if (!point(at)) throw new TypeError('Invalid local point');
  return at.map((v,i) => {
    const f = (v-origin[i])/cellM;
    if (!Number.isSafeInteger(Math.floor(f))) throw new RangeError('Invalid grid coordinate');
    return i===1 ? Math.round(f) : Math.floor(f+EPS);
  });
}

// Exact disk vs unit squares. Tangency to a jamb is allowed. Test the centre first
// so the reported obstruction is stable even for a wide actor.
export function footprint(radius, w, d) {
  const reach = Math.ceil(radius-.5-EPS);
  if (reach*2+1 > Math.min(w,d)) return null;
  const offsets = [[0,0]];
  for (let dz=-reach; dz<=reach; dz++) for (let dx=-reach; dx<=reach; dx++) {
    if (!dx && !dz) continue;
    const distance = Math.hypot(Math.max(0,Math.abs(dx)-.5), Math.max(0,Math.abs(dz)-.5));
    if (distance < radius-EPS) offsets.push([dx,dz]);
  }
  return offsets;
}

/**
 * Snapshot a local grid. blocked(x,y,z) is an optional extra occupancy probe,
 * in the same integer cells as solid. null denotes an unknown sample.
 * Node IDs are dense, ordered by z, x, then height. Edges are reciprocal and
 * directions 0..3 are +X, -X, +Z, -Z. Rebuild on a change of collision state.
 */
export function walkSurface(grid, {radiusM, heightM, maxStepM, blocked} = {}) {
  const {dimX:w, dimY:h, dimZ:d, cellM, origin:base} = grid ?? {};
  if (![w,h,d].every(n => Number.isSafeInteger(n) && n>0) || w*h*d > 0x7fffffff ||
      !positive(cellM) || !point(base) || typeof grid.solid !== 'function' ||
      ![w,h,d].every((n,i) => Number.isFinite(base[i]+n*cellM) && base[i]+cellM > base[i]))
    throw new TypeError('Invalid walk grid');
  if (!positive(radiusM) || !positive(heightM) || !Number.isFinite(maxStepM) ||
      maxStepM<0 || maxStepM>=heightM || (blocked !== undefined && typeof blocked !== 'function'))
    throw new TypeError('Invalid walk profile');

  const origin = Object.freeze([...base]);
  const head = Math.max(1,Math.ceil(heightM/cellM-EPS)), step = Math.floor(maxStepM/cellM+EPS);
  const disk = footprint(radiusM/cellM,w,d);
  const runs = columns(grid,blocked);
  if (runs.unknown) {
    const cell = runs.unknown;
    const at = cell.map((n,i) => origin[i]+(n+.5)*cellM);
    return {status:'unverified', findings:[{code:'unknown_cell',subjectId:'grid',at,measured:{cell}}]};
  }
  const {offset,bottom,top,kind} = runs;
  const inside = (x,z) => x>=0 && x<w && z>=0 && z<d;
  function firstAbove(col,y) {
    let i = offset[col];
    while (i<offset[col+1] && top[i]<=y) i++;
    return i;
  }
  function support(col,y) {
    const i = firstAbove(col,y-1);
    return i<offset[col+1] && kind[i]===SOLID && top[i]===y;
  }

  // A riser under the forward rim raises the stance, but never supplies missing
  // centre support. Hanging blocks, closed leaves and furniture cannot be climbed.
  // Record the lowest ceiling over the *whole* disk for the subsequent step sweep.
  function clearance(x,y,z, raised=y) {
    if (!disk || !inside(x,z) || y<1 || y>=h) return {code:'bounds',cell:[x,y,z]};
    let floor = y, ceiling = h, hit = -1, hitX = x, hitZ = z;
    for (const [dx,dz] of disk) {
      const u = x+dx, v = z+dz;
      if (!inside(u,v)) return {code:'bounds',cell:[u,y,v]};
      const col = v*w+u, end = offset[col+1];
      let i = firstAbove(col,y);
      if (i<end && bottom[i]<=y) {
        if (kind[i]===BLOCKED) return {code:'blocked',cell:[u,y,v]};
        if ((!dx && !dz) || top[i]>y+step) return {code:'solid',cell:[u,y,v]};
        floor = Math.max(floor,top[i++]);
      }
      if (i<end && bottom[i]<ceiling) {
        ceiling = bottom[i];
        hit = i;
        hitX = u;
        hitZ = v;
      }
    }
    const required = Math.max(raised,floor)+head;
    if (required>ceiling) {
      const code = hit<0 ? 'bounds' : kind[hit]===BLOCKED ? 'blocked' : 'headroom';
      return {code,cell:[hitX,ceiling,hitZ],clearanceM:(ceiling-Math.max(raised,floor))*cellM};
    }
    return {floor,ceiling};
  }

  const start = new Int32Array(w*d+1);
  const cols = [], levels = [], soles = [], lids = [];
  for (let col=0; col<w*d; col++) {
    for (let i=offset[col]; i<offset[col+1]; i++) {
      if (kind[i]!==SOLID || top[i]+head>h) continue;
      const space = clearance(col%w,top[i],Math.floor(col/w));
      if (space.code) continue;
      cols.push(col);
      levels.push(top[i]);
      soles.push(space.floor);
      lids.push(space.ceiling);
    }
    start[col+1] = cols.length;
  }
  const size = cols.length, column = Int32Array.from(cols), level = Int32Array.from(levels);
  const links = new Int32Array(4*size).fill(-1);
  const xOf = i => column[i]%w, zOf = i => Math.floor(column[i]/w);
  const dx = [1,-1,0,0], dz = [0,0,1,-1];

  // Between adjacent cardinal centres each voxel's nearest point on the
  // horizontal segment lies in an endpoint footprint (grid-aligned squares).
  // Sweep both disks at the higher sole, including the vertical lift at the
  // lower end. The upper stance must also be safe in reverse.
  for (let a=0; a<size; a++) for (let dir=0; dir<4; dir+=2) {
    const x = xOf(a)+dx[dir], z = zOf(a)+dz[dir];
    if (!inside(x,z)) continue;
    const col = z*w+x;
    for (let b=start[col]; b<start[col+1]; b++) {
      if (Math.abs(level[a]-level[b])>step || Math.abs(soles[a]-soles[b])>step ||
          Math.max(soles[a],soles[b])+head>Math.min(lids[a],lids[b])) continue;
      links[4*a+dir] = b;
      links[4*b+(dir^1)] = a;
    }
  }

  function locate([x,y,z]) {
    if (!inside(x,z)) return -1;
    const col = z*w+x;
    for (let i=start[col]; i<start[col+1]; i++) if (level[i]===y) return i;
    return -1;
  }
  function obstruction([x,y,z], from=-1) {
    if (!inside(x,z) || y<1 || y>=h) return {code:'bounds',cell:[x,y,z]};
    const col = z*w+x;
    // For a frontier edge prefer a real nearby tread over an imaginary level
    // continuation. Never snap a declared destination onto a different floor.
    if (from>=0 && !support(col,y)) {
      let distance = Infinity;
      for (let i=offset[col]; i<offset[col+1]; i++) {
        const delta = Math.abs(top[i]-level[from]);
        if (kind[i]===SOLID && delta<distance && delta<=step) {
          distance = delta;
          y = top[i];
        }
      }
    }
    const space = clearance(x,y,z);
    if (space.code) return space;
    if (!support(col,y)) return {code:'missing_support',cell:[x,y-1,z]};
    if (from>=0) {
      const high = Math.max(space.floor,soles[from]);
      if (high+head>lids[from]) return clearance(xOf(from),level[from],zOf(from),high);
      if (high+head>space.ceiling) return clearance(x,y,z,high);
      return {code:'step',cell:[x,y,z],riseM:Math.abs(space.floor-soles[from])*cellM};
    }
    return null;
  }

  // Diagnostic only. Trace bare support tops backwards to the reached set,
  // temporarily ignoring body clearance. This locates a closed door even if
  // the target is geometrically closer to a different part of the facade.
  // No such relaxed edge is ever put in the walk graph.
  function firstBlock(goal, prev, limit=step) {
    const seen = new Uint8Array(top.length);
    const queue = new Int32Array(top.length), queuedColumn = new Int32Array(top.length);
    const col = column[goal];
    queue[0] = firstAbove(col,level[goal]-1);
    queuedColumn[0] = col;
    seen[queue[0]] = 1;
    let end = 1, bestRise = Infinity, ledge = null;
    for (let k=0; k<end; k++) {
      const x = queuedColumn[k]%w, z = Math.floor(queuedColumn[k]/w), y = top[queue[k]];
      for (let dir=0; dir<4; dir++) {
        const u = x+dx[dir], v = z+dz[dir];
        if (!inside(u,v)) continue;
        const c = v*w+u;
        for (let i=offset[c]; i<offset[c+1]; i++) {
          const rise = Math.abs(top[i]-y);
          if (seen[i] || kind[i]!==SOLID || rise>limit) continue;
          const node = locate([u,top[i],v]);
          if (node>=0 && prev[node]>=0) {
            if (rise>step) {
              if (rise<bestRise) {
                bestRise = rise;
                ledge = {code:'step',cell:[x,y,z],riseM:rise*cellM,from:world(cell(node))};
              }
              continue;
            }
            return {...obstruction([x,y,z],node),from:world(cell(node))};
          }
          seen[i] = 1;
          queue[end] = i;
          queuedColumn[end++] = c;
        }
      }
    }
    // When the treads themselves are too tall, prefer the smallest excessive
    // rise at the frontier to a nearby wall. Never jump a storey in this trace.
    return limit<head-1 ? firstBlock(goal,prev,head-1) : ledge;
  }

  // Structural cross-section at body height. A padded crop is not a wall.
  // Ignore transient occupancy when distinguishing a door frame from a wardrobe.
  function wallDistance(id,dir,x=xOf(id),z=zOf(id)) {
    const y = level[id]+Math.min(head-1,Math.max(step,Math.floor(head/2)));
    for (let n=1; ; n++) {
      x+=dx[dir];
      z+=dz[dir];
      if (!inside(x,z)) return 0;
      const col = z*w+x, i = firstAbove(col,y);
      if (i<offset[col+1] && bottom[i]<=y && kind[i]===SOLID) return n;
    }
  }

  // Require at least one approach from the edge of the probe that doesn't
  // itself cross a frame. Four aligned open doors can otherwise make a room
  // centre look like a street. A canopy over an outside step is harmless.
  function facesStreet(id) {
    for (let dir=0; dir<4; dir++) {
      if (wallDistance(id,dir)) continue;
      const side = (dir & 2)^2;
      let x=xOf(id), z=zOf(id);
      while (inside(x,z)) {
        if (wallDistance(id,side,x,z) && wallDistance(id,side+1,x,z)) break;
        x+=dx[dir];
        z+=dz[dir];
      }
      if (!inside(x,z)) return true;
    }
    return false;
  }

  // A post or horizontal trim can narrow a single cross section. Look for
  // uninterrupted masonry beside the opening from shin to head height.
  function jamb(id,dir,distance) {
    const y = level[id];
    for (let i=0; i<Math.ceil(radiusM/cellM-EPS); i++) {
      const x = xOf(id)+dx[dir]*(distance+i), z = zOf(id)+dz[dir]*(distance+i);
      if (!inside(x,z)) return false;
      const col = z*w+x, k = firstAbove(col,y+step);
      if (k===offset[col+1] || kind[k]!==SOLID || bottom[k]>y+step || top[k]<y+head) return false;
    }
    return true;
  }

  const toCell = at => stanceCell(origin,cellM,at);
  const cell = i => [xOf(i),level[i],zOf(i)];
  const world = ([x,y,z]) => [origin[0]+(x+.5)*cellM,origin[1]+y*cellM,origin[2]+(z+.5)*cellM];
  return Object.freeze({size, cellM, origin, radiusM, heightM, maxStepM,
    cell, world, toCell, locate, obstruction, firstBlock, wallDistance, jamb, facesStreet,
    at: i => world(cell(i)), level: i => level[i],
    neighbor: (i,dir) => links[4*i+dir] ?? -1,
  });
}
