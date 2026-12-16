import * as THREE from 'three';
import { animationDue } from './DesktopRenderBudgetManager.js';
import { bindPart, vector } from './PartTransform.js';

import { resolveFixtureWater } from '../water/FixtureLayout.js';
import { buildWaterGeometry } from '../water/WaterGeometry.js';
import { bindWaterBatch } from '../water/WaterBatch.js';
import { normalizeShaderQualityTier } from '../../engine/ShaderQuality.js';

export const featureChannels = Object.freeze(['kineticParts','clothParts','glassPanes','waterFeatures']);

// A build may intentionally suppress a descriptor channel with an empty array at a distant LOD.
export function featureSpec(handle, entry = {}) {
  const spec = {};
  for (const key of featureChannels) {
    const list = handle?.[key] ?? entry[key] ?? [];
    if (!Array.isArray(list)) throw TypeError('Expected array for '+key);
    if (list.length) spec[key] = list;
  }
  const layout=handle?.waterLayout ?? (handle?.waterFeatures===undefined ? entry.waterLayout : null);
  if (layout) {
    spec.waterLayout=layout;
    delete spec.waterFeatures;
  }
  return spec;
}

const modes = ['rotate','oscillate','clock','gear','actuator'];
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
    if (p.mode==='actuator') part.motion={node:p.node,mode:p.mode,axis:[...p.axis],
      pivot:p.pivot?[...p.pivot]:root.getObjectByName(p.node).position.toArray(),
      phase:part.phase,amplitude:part.amplitude,speed:part.speed};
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

function sheet(channel, parts, materials) {
  const cloth = channel==='cloth_wind', glass = channel==='glass_window';
  const material=materials.get(channel);
  const geo = new THREE.PlaneGeometry(1,1,cloth?10:1,cloth?12:1);
  const mesh = new THREE.InstancedMesh(geo,material,parts.length);
  const flow = new THREE.InstancedBufferAttribute(new Float32Array(parts.length*4),4);
  const matrix = new THREE.Object3D();
  for (const [i,p] of parts.entries()) {
    const [w,h] = p.size;
    matrix.position.copy(vector(p.position,channel));
    matrix.rotation.set(...(p.rotation??[0,0,0]));
    matrix.scale.set(w,h,1);
    matrix.updateMatrix();
    mesh.setMatrixAt(i,matrix.matrix);
    mesh.setColorAt(i,new THREE.Color(p.tint??(cloth?0x962626:0xffffff)));
    flow.setXYZW(i,0,p.pin==='left'?1:0,p.amplitude??0.12,p.phase??i*0.71);
  }
  if (glass || cloth) {
    const colors = new Float32Array(geo.attributes.position.count*3).fill(1);
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
  }
  if (!glass) geo.setAttribute('aFlow',flow);
  mesh.name = channel;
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

  bind(root,spec={},options={}) {
    const {kineticParts=[],clothParts=[],glassPanes=[]}=spec;
    const {lod=0,handle,tier}=options;
    const fixture=options.fixture??resolveFixtureWater(handle,spec);
    const nodes = train(root,kineticParts);
    for (const p of [...clothParts,...glassPanes]) {
      vector(p.position,'position');
      if (p.rotation) vector(p.rotation,'rotation');
      if (p.size?.length!==2 || !p.size.every(n=>Number.isFinite(n)&&n>0) ||
          finite(p.amplitude??0)<0 || !['top','left'].includes(p.pin??'top'))
        throw RangeError('Invalid surface');
      finite(p.phase??0);
    }
    const sheets=[], meshes=[];
    let water;
    function release() {
      water?.dispose();
      for (const mesh of sheets) {
        mesh.removeFromParent();
        mesh.dispose();
        mesh.geometry.dispose();
      }
    }
    try {
      for (const [key,parts] of [['cloth_wind',clothParts],['glass_window',glassPanes]]) {
        if (!parts.length) continue;
        const m = sheet(key,parts,this.materials);
        sheets.push(m);
        meshes.push(m);
        root.add(m);
      }
      if (fixture?.layout) {
        const parts=buildWaterGeometry(fixture.layout,{lod});
        const registry=this.materials.base??this.materials;
        water=bindWaterBatch(root,parts,{tier:normalizeShaderQualityTier(tier),
          materialFor:(role,quality)=>registry.fixture(role,quality,fixture.tint)});
        meshes.push(...water.meshes);
      }
    } catch (error) {
      release();
      throw error;
    }
    const state = {root,nodes,last:-Infinity,point:new THREE.Vector3(),meshes,water,fixture,
      setOpen(name,open) {
        const n = nodes.get(name);
        if (n?.mode!=='actuator') throw Error('Unknown actuator '+name);
        n.target = open ? 1 : 0;
      },
      dispose:()=>{
        if (!this.bindings.delete(state)) return;
        release();
        for (const n of nodes.values()) n.apply(0);
        nodes.clear();
      }};
    this.bindings.add(state);
    return state;
  }

  update(seconds,hour,focus={x:0,y:0,z:0}) {
    this.materials.update(seconds,hour,focus);
    // All roles borrow the very same clock cells. No per-mesh frame writes.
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
