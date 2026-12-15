import * as THREE from 'three';
import { animationDue } from './DesktopRenderBudgetManager.js';
import { bindPart, vector } from './PartTransform.js';

export const featureChannels = Object.freeze(['kineticParts','clothParts','glassPanes','waterFeatures']);

// A build may intentionally suppress a descriptor channel with an empty array at a distant LOD.
export function featureSpec(handle, entry = {}) {
  const spec = {};
  for (const key of featureChannels) {
    const list = handle?.[key] ?? entry[key] ?? [];
    if (!Array.isArray(list)) throw TypeError('Expected array for '+key);
    if (list.length) spec[key] = list;
  }
  return spec;
}

const modes = ['rotate','oscillate','clock','gear','actuator'];
const kinds = ['surface','jet','cascade'];
const tau = Math.PI * 2;

function finite(n) {
  if (!Number.isFinite(n)) throw RangeError('Invalid motion parameter');
  return n;
}

function train(root, parts) {
  const nodes = new Map();
  for (const p of parts) {
    if (nodes.has(p.node) || !modes.includes(p.mode)) throw Error('Invalid kinetic part '+p.node);
    const part = {apply:bindPart(root,p), angle:0, phase:finite(p.phase??0), mode:p.mode,
      amplitude:finite(p.amplitude??1), speed:finite(p.speed??1), target:0, progress:0};
    if (p.mode==='gear') {
      part.source = nodes.get(p.source);
      if (!part.source) throw Error('Gear driver must precede '+p.node);
      part.ratio = finite(p.ratio);
    }
    if (p.mode==='clock') {
      if (!(finite(p.periodHours)>0)) throw RangeError('Clock period');
      part.rate = -tau/p.periodHours;
    }
    nodes.set(p.node,part);
  }
  return nodes;
}

function sheet(channel, parts, materials, jet=false) {
  const cloth = channel==='cloth_wind', glass = channel==='glass_window';
  const geo = jet ? new THREE.CylinderGeometry(0.5,0.5,1,8,1,true)
    : new THREE.PlaneGeometry(1,1,cloth?10:1,cloth?12:1);
  const mesh = new THREE.InstancedMesh(geo,materials.get(channel),parts.length);
  const flow = new THREE.InstancedBufferAttribute(new Float32Array(parts.length*4),4);
  const matrix = new THREE.Object3D();
  for (const [i,p] of parts.entries()) {
    const [w,h] = p.size;
    matrix.position.copy(vector(p.position,channel));
    matrix.rotation.set(...(p.rotation??[p.kind==='surface'?-Math.PI/2:0,0,0]));
    matrix.scale.set(w,h,jet?w:1);
    matrix.updateMatrix();
    mesh.setMatrixAt(i,matrix.matrix);
    mesh.setColorAt(i,new THREE.Color(p.tint??(cloth?0x962626:glass?0xffffff:0x429aab)));
    flow.setXYZW(i,kinds.indexOf(p.kind),p.pin==='left'?1:0,p.amplitude??0.12,p.phase??i*0.71);
  }
  if (glass || cloth) {
    const colors = new Float32Array(geo.attributes.position.count*3).fill(1);
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  }
  if (!glass) geo.setAttribute('aFlow',flow);
  mesh.name = channel+(jet?'_jet':'');
  mesh.castShadow = false;
  mesh.computeBoundingSphere();
  if (cloth) mesh.boundingSphere.radius += 1.28*Math.max(...parts.map(p=>p.amplitude??0.12));
  return mesh;
}

/** Central clock and wind field. Bind once per assembly, never allocate a material per pane. */
export class KineticAndWaterDriver {
  constructor(materials) {
    this.materials = materials;
    this.bindings = new Set();
  }

  bind(root,{kineticParts=[],clothParts=[],glassPanes=[],waterFeatures=[]}={}) {
    const nodes = train(root,kineticParts);
    for (const p of [...clothParts,...glassPanes,...waterFeatures]) {
      vector(p.position,'position');
      if (p.rotation) vector(p.rotation,'rotation');
      if (p.size?.length!==2 || !p.size.every(n=>Number.isFinite(n)&&n>0) ||
          finite(p.amplitude??0)<0 || !['top','left'].includes(p.pin??'top'))
        throw RangeError('Invalid surface');
      finite(p.phase??0);
    }
    if (waterFeatures.some(p=>!kinds.includes(p.kind))) throw Error('Unknown water feature');
    const meshes = [];
    for (const [key,parts,jet] of [
      ['cloth_wind',clothParts],['glass_window',glassPanes],
      ['water_surface',waterFeatures.filter(p=>p.kind!=='jet')],
      ['water_surface',waterFeatures.filter(p=>p.kind==='jet'),true],
    ]) {
      if (!parts.length) continue;
      const m = sheet(key,parts,this.materials,jet);
      meshes.push(m);
      root.add(m);
    }
    const state = {root,nodes,last:-Infinity,point:new THREE.Vector3(),meshes,
      setOpen(name,open) {
        const n = nodes.get(name);
        if (n?.mode!=='actuator') throw Error('Unknown actuator '+name);
        n.target = open ? 1 : 0;
      },
      dispose:()=>{
        if (!this.bindings.delete(state)) return;
        for (const mesh of meshes) {
          mesh.removeFromParent();
          mesh.dispose();
          mesh.geometry.dispose();
        }
        for (const n of nodes.values()) n.apply(0);
        nodes.clear();
      }};
    this.bindings.add(state);
    return state;
  }

  update(seconds,hour,focus) {
    this.materials.update(seconds,hour,focus);
    for (const b of this.bindings) {
      if (!b.nodes.size || !b.root.visible) continue;
      const p = b.root.getWorldPosition(b.point);
      const distance = Math.hypot(p.x-focus.x,p.y-(focus.y??0),p.z-focus.z);
      if (!animationDue(distance,seconds,b.last)) continue;
      const dt = Math.max(0,Math.min(seconds-b.last,0.25));
      b.last = seconds;
      for (const n of b.nodes.values()) {
        switch (n.mode) {
          case 'rotate': n.angle = n.phase + n.speed*seconds; break;
          case 'oscillate': n.angle = n.amplitude*Math.sin(n.phase + n.speed*seconds); break;
          case 'clock': n.angle = n.phase + n.rate*hour; break;
          case 'gear': n.angle = n.phase + n.source.angle*n.ratio; break;
          case 'actuator':
            n.progress = THREE.MathUtils.damp(n.progress,n.target,Math.abs(n.speed),dt);
            n.angle = n.phase + n.amplitude*n.progress;
        }
        n.apply(n.angle);
      }
    }
  }

  dispose() {
    for (const b of this.bindings) b.dispose();
  }
}
