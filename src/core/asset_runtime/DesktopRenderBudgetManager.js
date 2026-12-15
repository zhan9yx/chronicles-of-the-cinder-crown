import { distanceLevel, animationDue, wantsInterior } from './AssetCadence.js';
import { DoubleSide, Vector3, Box3, Sphere, Matrix4 } from 'three';
export { distanceLevel, animationDue, wantsInterior };

const profile = (name,vertices,calls,shadows,rigs,mib) =>
  Object.freeze({name,vertices,triangles:vertices/2,calls,shadows,rigs,bytes:mib*1024*1024});

export const desktopProfiles = Object.freeze({
  balanced:profile('Apple Silicon Balanced',900_000,88,36,32,160),
  high:profile('Desktop High',1_500_000,150,60,56,256),
  low:profile('Low Power',460_000,64,20,16,96),
});

function empty() {
  return {vertices:0, triangles:0, calls:0, shadows:0, rigs:0, bytes:0};
}

/** Single colour pass. Count instance work separately from attribute storage, even for indexed geometry. */
export function measureRenderCost(root) {
  const cost = {...empty(), buffers:new Set()};
  function add(attr) {
    const buffer = attr?.array?.buffer;
    if (buffer && !cost.buffers.has(buffer)) {
      cost.bytes += buffer.byteLength;
      cost.buffers.add(buffer);
    }
  }
  root.traverse(node => {
    if (!node.isMesh) return;
    const g = node.geometry;
    const count = node.isInstancedMesh ? node.count : 1;
    cost.vertices += g.attributes.position.count * count;
    cost.triangles += Math.floor((g.index?.count??g.attributes.position.count)/3)*count;
    const passes = m => m?.transparent && m.side === DoubleSide && !m.forceSinglePass ? 2 : 1;
    if (Array.isArray(node.material)) {
      for (const group of g.groups) cost.calls += passes(node.material[group.materialIndex]);
    } else cost.calls += passes(node.material);
    if (node.castShadow) cost.shadows++;
    for (const a of Object.values(g.attributes)) add(a);
    add(g.index);
    add(node.instanceMatrix);
    add(node.instanceColor);
  });
  return cost;
}

function admit(frame, cost, caps, buffers, reserve) {
  if (frame.vertices+cost.vertices+reserve.vertices > caps.vertices ||
      frame.triangles+cost.triangles+reserve.triangles > caps.triangles ||
      frame.calls+cost.calls+reserve.calls > caps.calls ||
      frame.shadows+cost.shadows > caps.shadows) return false;
  let bytes = 0;
  for (const b of cost.buffers) if (!buffers.has(b)) bytes += b.byteLength;
  if (frame.bytes+bytes > caps.bytes) return false;
  for (const b of cost.buffers) buffers.add(b);
  frame.bytes += bytes;
  frame.calls += cost.calls;
  frame.shadows += cost.shadows;
  frame.vertices += cost.vertices;
  frame.triangles += cost.triangles;
  return true;
}

function releaseRoom(record) {
  if (!record.room) return;
  record.room.root.removeFromParent();
  record.room.dispose();
  record.room = null;
}

const byDistance = (a,b) => a.distance-b.distance;

/**
 * A registration borrows three already-built exterior levels. The room factory transfers ownership.
 * update() returns a reused frame snapshot. Copy it when recording a trace.
 */
export class DesktopRenderBudgetManager {
  constructor(preset='balanced') {
    this.caps = typeof preset === 'string' ? desktopProfiles[preset] : preset;
    if (!this.caps || Object.keys(empty()).some(k=>!Number.isFinite(this.caps[k]) || this.caps[k]<0))
      throw RangeError('Invalid desktop budget');
    this.records = [];
    this.buffers = new Set();
    this.frame = empty();
    this.reserve = empty();
    this.point = new Vector3();
    this.sphere = new Sphere();
  }

  register({root,levels,animate,rig=false,createInterior,entrance,enter=8,leave=13}) {
    if (levels?.length !== 3 || new Set(levels).size !== 3 ||
        levels.some(level=>level.parent!==root) || !(leave>enter && enter>=0))
      throw Error('Expected three distinct child levels and valid interior radii');
    root.updateWorldMatrix(true,true);
    const sphere = new Box3().setFromObject(root).getBoundingSphere(new Sphere());
    sphere.applyMatrix4(new Matrix4().copy(root.matrixWorld).invert());
    const r = {sphere,root,levels,animate,rig,createInterior,entrance,enter,leave,
      costs:levels.map(measureRenderCost), distance:0, last:-Infinity, level:0, room:null};
    levels[0].visible = true;
    levels[1].visible = levels[2].visible = false;
    this.records.push(r);
    return () => {
      const i = this.records.indexOf(r);
      if (i<0) return;
      this.records.splice(i,1);
      releaseRoom(r);
    };
  }

  update(focus,time,frustum=null) {
    const f = this.frame;
    const reserve = this.reserve;
    reserve.vertices = reserve.triangles = reserve.calls = 0;
    f.profile = this.caps.name;
    f.vertices = f.triangles = f.calls = f.shadows = f.rigs = f.bytes = 0;
    f.lod0 = f.lod1 = f.lod2 = f.culled = f.demoted = f.interiors = f.frozen = 0;
    this.buffers.clear();
    for (const r of this.records) {
      const p = r.root.getWorldPosition(this.point);
      r.distance = Math.hypot(p.x-focus.x,p.y-(focus.y??0),p.z-focus.z);
      if (frustum && !frustum.intersectsSphere(this.sphere.copy(r.sphere).applyMatrix4(r.root.matrixWorld)))
        r.distance = Infinity;
      if (r.distance<=240) {
        reserve.vertices += r.costs[2].vertices;
        reserve.triangles += r.costs[2].triangles;
        reserve.calls += r.costs[2].calls;
      }
    }
    // If even all silhouettes cannot fit, prioritise nearer streets over distant ones.
    const protect = reserve.vertices<=this.caps.vertices && reserve.triangles<=this.caps.triangles &&
      reserve.calls<=this.caps.calls;
    if (!protect) reserve.vertices = reserve.triangles = reserve.calls = 0;
    this.records.sort(byDistance);
    for (const r of this.records) {
      const target = distanceLevel(r.distance);
      if (protect && target<3) {
        reserve.vertices -= r.costs[2].vertices;
        reserve.triangles -= r.costs[2].triangles;
        reserve.calls -= r.costs[2].calls;
      }
      let i = target;
      while (i<3 && !admit(f,r.costs[i],this.caps,this.buffers,reserve)) i++;
      if (i>target) f.demoted++;
      if (i===3) f.culled++;
      else if (i===0) f.lod0++;
      else if (i===1) f.lod1++;
      else f.lod2++;
      if (r.level!==i) {
        if (r.level<3) r.levels[r.level].visible = false;
        if (i<3) r.levels[i].visible = true;
        r.last = -Infinity;
        r.level = i;
      }
      if (r.createInterior) this.updateRoom(r,focus);
      if (r.animate && i<2) {
        if (r.rig && f.rigs>=this.caps.rigs) { f.frozen++; continue; }
        if (r.rig) f.rigs++;
        const d = i===1 ? Math.max(35,r.distance) : r.distance;
        if (animationDue(d,time,r.last)) {
          r.animate(time,d);
          r.last = time;
        }
      }
    }
    return f;
  }

  updateRoom(r,focus) {
    let d = r.distance;
    if (r.entrance) {
      const p = r.root.localToWorld(this.point.copy(r.entrance));
      d = Math.hypot(p.x-focus.x,p.y-(focus.y??0),p.z-focus.z);
    }
    if (r.level===3 || !wantsInterior(d,!!r.room,r.enter,r.leave)) return releaseRoom(r);
    if (!r.room) {
      r.room = r.createInterior();
      r.room.cost = measureRenderCost(r.room.root);
      r.root.add(r.room.root);
    }
    r.room.root.visible = admit(this.frame,r.room.cost,this.caps,this.buffers,this.reserve);
    if (r.room.root.visible) this.frame.interiors++;
  }

  dispose() {
    for (const r of this.records) releaseRoom(r);
    this.records.length = 0;
    this.buffers.clear();
  }
}
