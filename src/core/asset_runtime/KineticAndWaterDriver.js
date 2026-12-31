import * as THREE from 'three';
import { animationDue } from './DesktopRenderBudgetManager.js';
import { bindPart } from './PartTransform.js';
import { inspectSurfaceSpec } from './SurfaceSpec.js';
import { isArchitecturalCategory, isXpbdGarmentCloth, sanitizeBuildingClothParts } from './clothPlacementSanitizer.js';

import { resolveFixtureWater } from '../water/FixtureLayout.js';
import { buildWaterGeometry } from '../water/WaterGeometry.js';
import { bindWaterBatch } from '../water/WaterBatch.js';
import { normalizeShaderQualityTier } from '../../engine/ShaderQuality.js';
import { sampleDrive } from '../../domain/world/ContactRules.js';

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

const modes = ['rotate','oscillate','clock','gear','actuator','wind'];
const tau = Math.PI * 2;
const calmWind = Object.freeze({x:0,z:0});

function finite(n) {
  if (!Number.isFinite(n)) throw RangeError('Invalid motion parameter');
  return n === 0 ? 0 : n;
}

function validateWindSource(wind) {
  if (wind === null || wind === undefined) return null;
  if (typeof wind === 'function' || typeof wind === 'object') return wind;
  throw TypeError('Invalid wind source');
}

function train(root, parts) {
  const nodes = new Map();
  for (const p of parts) {
    if (nodes.has(p.node) || !modes.includes(p.mode)) throw Error('Invalid kinetic part '+p.node);
    const windDriven = p.mode === 'wind' || (p.mode === 'rotate' && p.wind === true);
    if (p.wind !== undefined && !(windDriven && p.wind === true) && !(p.mode === 'rotate' && p.wind === false))
      throw TypeError('Invalid wind binding '+p.node);
    if (p.travel!==undefined && (p.mode!=='actuator' || !['slide','rotate'].includes(p.travel)))
      throw TypeError('Invalid actuator travel '+p.node);
    if (p.cycleSeconds!==undefined && (p.mode!=='actuator' || !(finite(p.cycleSeconds)>0)))
      throw TypeError('Invalid actuator period '+p.node);
    if (windDriven) {
      let matches = 0;
      root.traverse(obj => { if (obj !== root && obj.name === p.node) matches += 1; });
      if (matches !== 1) throw Error('Ambiguous or missing wind child '+p.node);
    }
    // inspectSurfaceSpec normalizes legacy non-wind rotate amplitude and periodSec once before train().
    const phase = p.phase !== undefined ? finite(p.phase) : 0;
    const speed = p.speed !== undefined ? finite(p.speed) : 1;
    const amplitude = p.amplitude !== undefined ? finite(p.amplitude)
      : (p.mode === 'rotate' && !windDriven ? undefined : 1);
    const part = {apply:bindPart(root,p,p.travel==='slide'), angle:0, phase, mode:p.mode,
      amplitude, speed, target:0, progress:0};
    if (windDriven) {
      const target = root.getObjectByName(p.node);
      part.node = p.node;
      part.windDriven = true;
      part.angle = part.phase;
      part.angularVelocity = 0;
      part.localAxis = new THREE.Vector3(...p.axis);
      part.parent = target.parent;
    }
    if (p.mode==='actuator') part.motion={node:p.node,mode:p.mode,axis:[...p.axis],
      pivot:p.pivot?[...p.pivot]:root.getObjectByName(p.node).position.toArray(),
      phase:part.phase,amplitude:part.amplitude,speed:part.speed,
      ...(p.travel ? {travel:p.travel} : {}),...(p.cycleSeconds ? {cycleSeconds:p.cycleSeconds} : {})};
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
  const cloth = channel==='cloth_wind';
  const material=materials.get(channel);
  const geo = new THREE.PlaneGeometry(1,1,cloth?10:1,cloth?12:1);
  const mesh = new THREE.InstancedMesh(geo,material,parts.length);
  const flow = cloth && new THREE.InstancedBufferAttribute(new Float32Array(parts.length*4),4);
  // MeshStandardMaterial multiplies RGBA vertex colour by its own opacity.
  // A per-instance white RGBA multiplier keeps one batch and the shared glass
  // material, including when adjacent panes have different authored alpha.
  const alpha = !cloth && parts.some(p=>p.opacity!==undefined)
    && new THREE.InstancedBufferAttribute(new Float32Array(parts.length*4).fill(1),4);
  const matrix = new THREE.Object3D();
  for (const [i,p] of parts.entries()) {
    const [w,h] = p.size;
    matrix.position.fromArray(p.position);
    matrix.rotation.set(...p.rotation);
    matrix.scale.set(w,h,1);
    matrix.updateMatrix();
    mesh.setMatrixAt(i,matrix.matrix);
    mesh.setColorAt(i,new THREE.Color(p.tint));
    if (alpha && p.opacity!==undefined && material.opacity>0) alpha.setW(i,p.opacity/material.opacity);
    if (flow) flow.setXYZW(i,0,p.pin==='left'?1:0,p.amplitude??0.12,p.phase??i*0.71);
  }
  geo.setAttribute('color',alpha || new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));
  if (flow) geo.setAttribute('aFlow',flow);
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
    this.worldAxis = new THREE.Vector3();
    this.worldQuat = new THREE.Quaternion();
    this.axisTuple = [0,0,0];
  }

  bind(root,spec={},options={}) {
    const {normalized:{clothParts,glassPanes,kineticParts=[]},findings}=inspectSurfaceSpec(spec);
    // Preserve the legacy survey for a tilted pool. It withholds the water
    // layout but still lets the rest of the assembly render for inspection.
    const bad=findings.find(f=>f.severity==='error' && f.code!=='surface_tilted');
    if (bad) {
      const Err=bad.channel==='kineticParts' && bad.code!=='invalid_channel' && bad.code!=='invalid_kinetic_part'
        ? RangeError : TypeError;
      throw new Err(bad.channel+'['+bad.index+'].'+bad.field+' '+bad.message);
    }
    const {lod=0,handle,tier,entry}=options;
    const category = options.category ?? entry?.category ?? root?.userData?.packEntry?.category ?? handle?.spec?.category ?? handle?.category ?? null;
    const shouldSanitizeCloth =
      clothParts.length > 0 &&
      options.sanitizeCloth !== false &&
      (options.sanitizeBuildingCloth === true || isArchitecturalCategory(category));
    const effectiveClothParts = shouldSanitizeCloth
      ? sanitizeBuildingClothParts(clothParts, handle ?? root, {
          category,
          force: options.sanitizeBuildingCloth === true,
          glassPanes,
          buildingMeta: entry?.buildingMeta ?? handle?.buildingMeta,
          interactionSockets: entry?.interactionSockets ?? handle?.interactionSockets,
          furnishingMeta: entry?.furnishingMeta ?? handle?.furnishingMeta,
        })
      : clothParts;
    const planarClothParts = effectiveClothParts.filter((p) => !isXpbdGarmentCloth(p));
    const initialWind = validateWindSource(options.wind);
    const fixture=options.fixture??resolveFixtureWater(handle,spec);
    const nodes = train(root,kineticParts);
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
      for (const [key,parts] of [['cloth_wind',planarClothParts],['glass_window',glassPanes]]) {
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
    const state = {root,nodes,last:-Infinity,point:new THREE.Vector3(),meshes,water,fixture,surfaceFindings:findings,
      clothParts:effectiveClothParts,
      wind:initialWind,
      setOpen(name,open) {
        const n = nodes.get(name);
        if (n?.mode!=='actuator') throw Error('Unknown actuator '+name);
        n.target = open ? 1 : 0;
      },
      setWind(wind) {
        state.wind = validateWindSource(wind);
      },
      dispose:()=>{
        if (!this.bindings.delete(state)) return;
        state.wind = null;
        release();
        for (const n of nodes.values()) {
          if (n.windDriven) n.angularVelocity = 0;
          n.apply(0);
        }
        nodes.clear();
      }};
    this.bindings.add(state);
    return state;
  }

  update(seconds,hour,focus={x:0,y:0,z:0},clockHour=hour,wind) {
    this.materials.update(seconds,hour,focus);
    // All roles borrow the very same clock cells. No per-mesh frame writes.
    for (const b of this.bindings) {
      if (!b.nodes.size || !b.root.visible) continue;
      const p = b.root.getWorldPosition(b.point);
      const distance = Math.hypot(p.x-focus.x,p.y-(focus.y??0),p.z-focus.z);
      if (!animationDue(distance,seconds,b.last)) continue;
      const prev = b.last;
      const dt = Math.max(0,Math.min(seconds-prev,0.25));
      const windDt = Number.isFinite(prev) && Number.isFinite(seconds) ? dt : 0;
      b.last = seconds;
      for (const n of b.nodes.values()) {
        if (n.windDriven) {
          if (!n.parent) { n.angularVelocity = 0; continue; }
          const source = b.wind !== null ? b.wind : wind;
          let sample = calmWind;
          if (typeof source === 'function') {
            try { sample = source(p,b,n.node) ?? calmWind; }
            catch { sample = null; }
          } else if (source !== null && source !== undefined) {
            sample = source;
          }
          n.parent.updateWorldMatrix(true,false);
          n.parent.getWorldQuaternion(this.worldQuat);
          this.worldAxis.copy(n.localAxis).applyQuaternion(this.worldQuat);
          this.axisTuple[0] = this.worldAxis.x;
          this.axisTuple[1] = this.worldAxis.y;
          this.axisTuple[2] = this.worldAxis.z;
          const omega = sample !== null ? sampleDrive({wind:sample,axis:this.axisTuple}) : null;
          const rate = typeof omega === 'number' ? omega * n.speed : 0;
          n.angularVelocity = Number.isFinite(rate) && rate !== 0 ? rate : 0;
          n.angle += n.angularVelocity * windDt;
        } else {
          switch (n.mode) {
            case 'rotate': n.angle = n.phase + n.speed*seconds; break;
            case 'oscillate': n.angle = n.amplitude===0 ? 0 : n.amplitude*Math.sin(n.phase + n.speed*seconds); break;
            case 'clock': n.angle = n.phase + n.rate*clockHour; break;
            case 'gear': n.angle = n.phase + n.source.angle*n.ratio; break;
            case 'actuator':
              n.progress = THREE.MathUtils.damp(n.progress,n.target,Math.abs(n.speed),dt);
              // Only a projected, active host control can energize the swing.
              // Its envelope is exactly the travel checked by the host sweep.
              n.angle = n.phase + n.amplitude*n.progress*(n.motion.cycleSeconds ?
                (1-Math.cos(tau*((seconds%n.motion.cycleSeconds)/n.motion.cycleSeconds)))/2 : 1);
          }
        }
        n.apply(n.angle);
      }
    }
  }

  dispose() {
    for (const b of this.bindings) b.dispose();
  }
}
