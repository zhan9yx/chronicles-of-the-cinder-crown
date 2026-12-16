export const overlaps = (a,b,pad=0) => Math.abs(a.x-b.x)<a.hx+b.hx+pad && Math.abs(a.z-b.z)<a.hz+b.hz+pad;

function inside(x,z,polygon) {
  let hit=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
    const [ax,az]=polygon[i], [bx,bz]=polygon[j];
    if ((az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax) hit=!hit;
  }
  return hit;
}
export function fits(room,b,margin=.06) {
  if(Math.abs(room.x-b.x)+b.hx+margin>room.hx || Math.abs(room.z-b.z)+b.hz+margin>room.hz) return false;
  if(!room.polygon) return true;
  const u=b.hx+margin, v=b.hz+margin;
  for(const sx of [-1,1]) for(const sz of [-1,1]) if(!inside(b.x+sx*u,b.z+sz*v,room.polygon)) return false;
  // A concave notch can enter a rectangle with all four corners still inside.
  return !room.polygon.some(([x,z],i,p)=>{
    const [x2,z2]=p[(i+1)%p.length];
    let lo=0,hi=1;
    for(const [a,d,r] of [[x-b.x,x2-x,u],[z-b.z,z2-z,v]]) {
      if(!d) { if(Math.abs(a)>r) return false; continue; }
      const t=(-r-a)/d,s=(r-a)/d;
      lo=Math.max(lo,Math.min(t,s)); hi=Math.min(hi,Math.max(t,s));
    }
    return lo<=hi;
  });
}

export function circulation(room) {
  const landings=room.stairs.map(s=>s.approach || {x:s.x,z:s.z+(s.landing==='north'?-1:1)*(s.hz+.44)});
  const entries=[...room.doors,...landings];
  const start=entries[0] || room;
  const exclusions=[...room.windows,...room.obstacles,...room.stairs];
  for(const door of room.doors) {
    // Bounding sector around the inward sweep, with a widened turn at the hinge.
    const side=Math.abs(door.x-room.x)/room.hx>Math.abs(door.z-room.z)/room.hz;
    exclusions.push({...door,hx:door.hx+.12,hz:door.hz+.12});
    const length=side?room.x-door.x:room.z-door.z;
    exclusions.push(side ? {x:door.x+length/2,z:door.z,hx:Math.abs(length)/2,hz:.57}
      : {x:door.x,z:door.z+length/2,hx:.57,hz:Math.abs(length)/2});
  }
  return { start,entries,exclusions };
}

/** Four-neighbour flood through free space eroded by the actor radius. No diagonal corner cuts. */
export function floodRoom(room,items,step=.1,radius=.23) {
  if (!(Number.isFinite(radius) && radius>0)) throw RangeError('Invalid actor radius');
  if (!(Number.isFinite(step) && step>0)) throw RangeError('Invalid circulation pitch');
  if (room.walkBounds) room={...room,...room.walkBounds};
  // Some shell rectangles stop at the inside of the wall while their portal
  // is measured on its outer face. Project only the wall-normal coordinate,
  // only across the jamb depth plus one grid cell. Never move a goal or stair.
  const entries=circulation(room).entries.map((door,i)=>{
    if (i>=room.doors.length) return door;
    const side=Math.abs(door.x-room.x)/room.hx>Math.abs(door.z-room.z)/room.hz;
    const axis=side?'x':'z',half=side?'hx':'hz';
    const offset=door[axis]-room[axis],extent=room[half];
    const inside=extent-radius-step;
    if (inside<0 || Math.abs(offset)<=inside || Math.abs(offset)>extent+door[half]+step ||
        (side?door.hz:door.hx)<radius) return door;
    return {...door,[axis]:room[axis]+Math.sign(offset)*inside};
  });
  const start=entries[0] ?? room;
  const width=Math.ceil(room.hx*2/step),height=Math.ceil(room.hz*2/step);
  const x0=room.x-room.hx+step/2, z0=room.z-room.hz+step/2;
  const state=new Uint8Array(width*height), queue=new Int32Array(state.length);
  for(let j=0;j<height;j++) for(let i=0;i<width;i++) {
    if(!fits(room,{x:x0+i*step,z:z0+j*step,hx:radius,hz:radius},0)) state[j*width+i]=1;
  }
  for(const b of [...room.obstacles,...room.stairs,...items]) {
    if(b.decorative && (b.parentId || b.role==='wall'||b.role==='rug')) continue;
    const u=b.hx+radius,v=b.hz+radius;
    const first=Math.max(0,Math.ceil((b.x-u-x0)/step)),last=Math.min(width-1,Math.floor((b.x+u-x0)/step));
    if(first>last) continue;
    for(let j=Math.max(0,Math.ceil((b.z-v-z0)/step));j<height && z0+j*step<=b.z+v;j++)
      state.fill(1,j*width+first,j*width+last+1);
  }
  const index=p=>{
    const i=Math.round((p.x-x0)/step),j=Math.round((p.z-z0)/step);
    return i<0||j<0||i>=width||j>=height?-1:j*width+i;
  };
  let head=0,end=0;
  function visit(k){if(state[k]===0){state[k]=2;queue[end++]=k;}}
  function nearest(p,allowed) {
    const k=index(p);
    if(k<0) return -1;
    if(state[k]===allowed) return k;
    for(const n of [k-width,k+width,k-1,k+1]) {
      if(state[n]===allowed && Math.hypot(x0+n%width*step-p.x,z0+Math.floor(n/width)*step-p.z)<=.24) return n;
    }
    return -1;
  }
  visit(nearest(start,0));
  while(head<end) {
    const k=queue[head++];
    if(k%width)visit(k-1);
    if(k%width<width-1)visit(k+1);
    visit(k-width); visit(k+width);
  }
  const goals=[...entries,...items.filter(p=>p.interactionType).map(p=>p.access)];
  const canReach=p=>Boolean(end && p && nearest(p,2)>=0);
  return {canReach,walkable:goals.every(canReach)};
}

export function reachable(room,items,step=.1) {
  return floodRoom(room,items,step).walkable;
}
