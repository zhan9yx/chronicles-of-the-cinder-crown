import { Matrix3, ShaderMaterial, Vector3 } from 'three';
import { bindHearthBatch } from '../engine/effects/HearthBatch.js';
import { normalizeShaderQualityTier } from '../engine/ShaderQuality.js';
import { createActuatorProjection } from '../world/machinery/ActuatorProjection.js';

// The kinetic driver owns its nodes and damping clock. Only the batch and
// materials created below are ours to release on a stream boundary.
export class FacilitiesView {
  #materials = new Map();
  #views = new Map();

  constructor(game,materialFor) {
    this.game = game;
    this.materialFor = materialFor ?? ((kind,params)=>{
      if (!this.#materials.has(kind)) this.#materials.set(kind,new ShaderMaterial(params));
      return this.#materials.get(kind);
    });
  }

  bind({host,hearths,controls}) {
    const {id,root} = host;
    const routes = Array.from(controls,([portId,{part,binding}])=>({
      hostId:id,portId,node:part.node,binding,
    }));
    const view = {root,routes,hidden:new Set(),capacity:hearths.size*48,
      local:new Vector3(),inverse:new Matrix3(),eye:new Vector3(),origin:new Vector3()};
    const config = view.config = {bindings:routes,canSee:()=>true};
    view.actuators = createActuatorProjection(config);
    this.#views.set(id,view);
    try {
      if (hearths.size) view.batch = bindHearthBatch(root,{
        capacity:view.capacity,materialFor:this.materialFor,
      });
    } catch (error) {
      this.unbind(id);
      throw error;
    }
  }

  sync(id,controls,hearths,frame) {
    const view = this.#views.get(id);
    if (!view) return;
    const {root,routes,batch,capacity} = view;
    // A complete room snapshot can withdraw access to a previously visible
    // port. Clear that pose even if no later control command has arrived.
    const hidden = new Set(routes.filter(r=>!controls.has(r.portId)).map(r=>r.portId));
    if (Array.from(hidden).some(port=>!view.hidden.has(port))) {
      view.actuators.dispose();
      view.actuators = createActuatorProjection(view.config);
    }
    view.hidden = hidden;
    for (const {hostId,portId} of routes) {
      const row = controls.get(portId) ?? {hostId,portId,revision:0,active:false};
      const result = view.actuators.apply(row);
      if (!result.ok) throw Error('Control projection '+result.reason);
    }
    if (!batch) return;
    const world = this.game?.worldDirector, renderer = this.game?.renderer3d;
    const {simMs=0,seconds=simMs/1000,budget=capacity,inFrustum=true} = frame;
    const seed = frame.seed ?? world?.seed ?? this.game?.seed ?? 0;
    const wind = frame.wind ?? world?.chunkStreamer?.microFoliage?.plantFrame?.()?.wind ?? [0,0,0];
    const tier = normalizeShaderQualityTier(frame.tier ?? renderer?.getRenderQualityTier?.());
    const eye = renderer?.camera?.getWorldPosition?.(view.eye) ?? this.game?.party?.[0]?.position;
    // Wind arrives in world metres per second. Transform a velocity, not a
    // point or a unit normal, including the inverse parent scale.
    root.getWorldPosition(view.origin);
    const cameraDistanceM = frame.cameraDistanceM ?? (eye ? view.origin.distanceTo(eye) : 0);
    const local = view.local.fromArray(wind).applyMatrix3(view.inverse.setFromMatrix4(root.matrixWorld).invert());
    const result = batch.update({seconds,wind:local.toArray(),seed,budget,tier,cameraDistanceM,
      inFrustum:inFrustum && root.visible,hearths});
    if (!result.ok) throw Error('Hearth projection '+result.reason);
  }

  unbind(id) {
    const view = this.#views.get(id);
    if (!view) return;
    this.#views.delete(id);
    view.actuators.dispose();
    view.batch?.dispose();
    if (![...this.#views.values()].some(v=>v.batch)) {
      for (const material of this.#materials.values()) material.dispose();
      this.#materials.clear();
    }
  }

  dispose() {
    for (const id of this.#views.keys()) this.unbind(id);
  }
}
