import { DeterministicPrngStream } from '../generation/WorldRngStreams.js';
import { roomGrammar } from './RoomArchetypeGrammar.js';
import { circulation, fits, floodRoom, overlaps } from './InteriorCirculation.js';
import { furnitureStances, surveyFurnishedLayout } from '../architecture/BuildingSurvey.js';

const halfTurn=Math.PI, quarter=halfTurn/2;
function at(asset,x,z,yaw,room,y=room.floorY) {
  const s=Math.sin(yaw),c=Math.cos(yaw);
  const hx=Math.abs(c)*asset.hx+Math.abs(s)*asset.hz;
  const hz=Math.abs(s)*asset.hx+Math.abs(c)*asset.hz;
  const p=asset.approach || {x:0,z:asset.hz+.5};
  const transform=q=>q && ({x:x+c*q.x+s*q.z,z:z-s*q.x+c*q.z});
  return {...asset,x,z,hx,hz,y:y-asset.base,yaw,roomId:room.roomId,floorId:room.floorId,
    access:transform(p),socketPoints:(asset.approaches||[]).map(transform)};
}

function candidates(asset,room,rng) {
  const out=[];
  if(asset.role==='table') {
    for(const dx of [-1,1]) for(const dz of [-1,1]) {
      out.push(at(asset,room.x+dx*(room.hx*.5+rng.range(-.17,.17)),room.z+dz*room.hz*.28,0,room));
    }
    return rng.shuffle(out);
  }
  const door=room.doors[0]||{x:room.x,z:room.z+room.hz};
  for(const [side,yaw] of [['north',0],['south',halfTurn],['west',quarter],['east',-quarter]]) {
    const lateral=side==='west'||side==='east';
    const span=(lateral?room.hz:room.hx)-asset.hx-.16;
    for(let i=-2;i<=2;i++){
      const shift=span*(i*.44+rng.range(-.06,.06));
      const back=(lateral?room.hx:room.hz)-asset.hz-(asset.role==='wall'?0:.13);
      const x=room.x+(lateral?-Math.sin(yaw)*back:shift);
      const z=room.z+(lateral?shift:-Math.cos(yaw)*back);
      const b=at(asset,x,z,yaw,room,asset.role==='wall'?room.floorY+room.ceiling-asset.height-.14:room.floorY);
      let score=rng.nextFloat()*2;
      if(asset.role==='bed') score+=Math.hypot(door.x-x,door.z-z);
      if(['bar','counter','tailor'].includes(asset.role)) score+=Math.sin(yaw)*(door.x-x)+Math.cos(yaw)*(door.z-z)-Math.abs(shift);
      if(['hearth','forge','anvil'].includes(asset.role) && side===room.flue) score+=20;
      if(['shelf','books'].includes(asset.role)&&lateral) score+=2;
      out.push({...b,score});
    }
  }
  return out.sort((a,b)=>b.score-a.score);
}

function planRoom(shell,room,catalog,key,stances) {
  const flood=items=>floodRoom(room,items,.1,shell.architecture?.profile?.radiusM);
  function approaches(items) {
    const clear=stances?.(items);
    return (p,item)=>!clear || clear(p,item.y+item.base);
  }
  const rng=new DeterministicPrngStream(key);
  const {exclusions}=circulation(room);
  if (shell.architecture?.status==='passed') {
    // Keep the measured street-to-target route and both landing centres
    // clear. Rasterisation of a hull can extend into the next cell.
    const {access,profile,cellM}=shell.architecture;
    const radius=profile.radiusM+cellM;
    const reserve=([x,y,z])=>{
      if (y+profile.heightM>room.floorY && y<room.floorY+room.ceiling)
        exclusions.push({x,z,hx:radius,hz:radius});
    };
    for (const route of access.routes) route.outbound.forEach(reserve);
    for (const connector of shell.layout?.connectors ?? []) connector.points.forEach(reserve);
  }
  const placed=[];
  if(!flood([]).walkable) return {room,items:[],walkable:false};
  function select(role) {
    const options=(catalog.get(role)||[]).filter(a=>a.height<=room.ceiling && a.wealthTier<=shell.wealthTier &&
      (!room.furnishingAssetIds?.length || room.furnishingAssetIds.includes(a.assetId)));
    const local=options.filter(a=>a.culture && a.culture===shell.culture);
    const item=rng.pick(local.length?local:options);
    return stances && item?.liveApproach ?
      {...item,approach:item.liveApproach,approaches:item.liveApproaches}:item;
  }
  function accept(b) {
    const wall=b.role==='wall';
    if(!fits(room,b,wall?-.00001:.08)||exclusions.some(e=>overlaps(b,e,.055))) return false;
    const intersects=p=>overlaps(b,p,.09) && b.y+b.base<p.y+p.base+p.height+.03 && p.y+p.base<b.y+b.base+b.height+.03;
    if(placed.some(intersects)) return false;
    b.decorative=!b.interactionType;
    const next=[...placed,b];
    if(!wall && !flood(next).walkable) return false;
    if(stances) {
      const clear=approaches(next);
      if(next.some(i=>i.interactionType && !clear(i.access,i))) return false;
    }
    b.id=room.roomId+'_'+placed.length;
    placed.push(b);
    return true;
  }
  const grammar=roomGrammar[room.grammarKind ?? room.kind] || roomGrammar.cottage;
  const roles=room.furnishingAssetIds?.length ? [...catalog].filter(([,list])=>list.some(a=>room.furnishingAssetIds.includes(a.assetId))).map(([k])=>k) : grammar;
  for (const role of [...roles,'wall']) {
    if (role==='clutter' || role==='rug') continue;
    const asset=select(role);
    if(!asset) continue;
    const primary=candidates(asset,room,rng).find(accept);
    if(!primary || !['table','desk'].includes(role)) continue;
    for(const side of role==='desk'?[1]:[-1,1]){
      const seat=select('chair');
      if(!seat) continue;
      const angle=primary.yaw+(side===1?halfTurn:0)+rng.range(-.045,.045);
      for(const gap of [.89,1.07,1.24]) {
        const r=side*(asset.hz+seat.hz+gap);
        if(accept(at(seat,primary.x+Math.sin(primary.yaw)*r+rng.range(-.09,.09),
          primary.z+Math.cos(primary.yaw)*r,angle,room))) break;
      }
    }
  }
  for(const parent of placed.slice()) {
    if(!parent.supportsClutter) continue;
    for(const surface of parent.supports) {
      const clutter=rng.pick((catalog.get('clutter')||[]).filter(a=>a.hx<=surface.hx && a.hz<=surface.hz &&
        (!room.furnishingAssetIds?.length || room.furnishingAssetIds.includes(a.assetId)) &&
        a.wealthTier<=shell.wealthTier &&
        parent.surfaceTopY+a.height<=room.ceiling));
      if(!clutter) continue;
      const c=Math.cos(parent.yaw),s=Math.sin(parent.yaw);
      const child=at(clutter,parent.x+c*surface.x+s*surface.z,parent.z-s*surface.x+c*surface.z,
        parent.yaw,room,parent.y+parent.surfaceTopY);
      child.parentId=parent.id;
      child.id=room.roomId+'_'+placed.length;
      child.decorative=true;
      if(fits(room,child) && !placed.some(p=>p!==parent && overlaps(p,child,.01))) placed.push(child);
    }
  }
  // Keep secondary seats only if the final layout still has a path to that specific socket.
  const {walkable,canReach}=flood(placed),clear=approaches(placed);
  for(const item of placed) {
    // Placement above consumes asset-local patches. Publish offsets and half-extents
    // in the same room axes as the placed footprint, including off-centre counters.
    if (item.supportsClutter && item.yaw) {
      const c=Math.cos(item.yaw),s=Math.sin(item.yaw);
      item.supports=item.supports.map(r=>({...r,x:c*r.x+s*r.z,z:c*r.z-s*r.x,
        hx:Math.abs(c)*r.hx+Math.abs(s)*r.hz,hz:Math.abs(c)*r.hz+Math.abs(s)*r.hx}));
    }
    if(!item.decorative && item.socketPoints.length) {
      item.socketIndices=item.socketPoints.flatMap((point,i)=>canReach(point) && clear(point,item)?[i]:[]);
    }
  }
  return {room,items:placed,walkable};
}

/**
 * Pure diagnostic hook and live planner share the same local-space result.
 * @param {import('./InteriorShellSpec.js').InteriorShellSpec} shell
 * @param {ReturnType<typeof import('./InteriorAssetCatalogIndex.js').indexInteriorAssets>} catalog
 * @param {{worldSeed:string|number,buildingId:string,blocked?:Function}} options
 */
export function furnishInterior(shell,catalog,{ worldSeed,buildingId,blocked }) {
  const stances=furnitureStances(shell.layout ?? shell.architecture,blocked);
  const rooms=shell.rooms.map(room=>planRoom(shell,room,shell.mode==='baked'?new Map():catalog,
    JSON.stringify([worldSeed,buildingId,room.kind,shell.wealthTier,room.roomId]),stances));
  const items=rooms.flatMap(r=>r.items), walkable=rooms.every(r=>r.walkable);
  const source=shell.layout ?? shell.architecture;
  if (!source) return {rooms,items,walkable};
  const access=surveyFurnishedLayout(source,items,blocked);
  if (walkable && access.status==='passed') return {rooms,items,walkable,access};
  // No item or socket from an obstructed batch may be mounted. Verify the
  // empty shell again since a closed door can also block the unfurnished route.
  const empty=items.length ? surveyFurnishedLayout(source,[],blocked) : access;
  const cleared=rooms.map(({room})=>({room,items:[],walkable:floodRoom(room,[],.1,shell.architecture?.profile?.radiusM).walkable}));
  return {rooms:cleared,items:[],walkable:empty.status==='passed' && cleared.every(r=>r.walkable),
    access:empty,rejectedAccess:access};
}
