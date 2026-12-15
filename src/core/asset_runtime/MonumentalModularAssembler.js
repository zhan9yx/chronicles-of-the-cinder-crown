import * as THREE from 'three';
import { vector } from './PartTransform.js';

/**
 * @typedef {{module:string, position:number[], yaw?:number, count?:number, step?:number[],
 *            scale?:number[], tint?:number}} Bay
 * @typedef {{geometry:THREE.BufferGeometry,channel?:string}} ModuleLOD
 * @typedef {{id:string,bays:Bay[],entrance?:number[],surfaces?:object}} Monument
 */
function compileBays(bays, library) {
  const batches = new Map();
  const rotation = new THREE.Quaternion();
  const up = new THREE.Vector3(0,1,0);
  for (const bay of bays) {
    const {module:name,count=1,yaw=0} = bay;
    const lods = library.get(name);
    if (lods?.length!==3 || lods.some(l=>!l.geometry?.attributes?.position))
      throw Error('Missing module or LOD '+name);
    if (!Number.isInteger(count) || count<1 || !Number.isFinite(yaw)) throw RangeError(name);
    rotation.setFromAxisAngle(up,yaw);
    const p = vector(bay.position,name);
    const step = vector(bay.step??[0,0,0],name).applyQuaternion(rotation);
    const scale = vector(bay.scale??[1,1,1],name);
    if (Math.min(scale.x,scale.y,scale.z)<=0 || (count>1 && !step.lengthSq()))
      throw RangeError('Invalid bay transform '+name);
    if (!batches.has(name)) batches.set(name,[]);
    const batch = batches.get(name);
    for (let i=0;i<count;i++) {
      batch.push({matrix:new THREE.Matrix4().compose(p,rotation,scale),
        tint:new THREE.Color(bay.tint??0xffffff)});
      p.add(step);
    }
  }
  return batches;
}

/** Library-owned module geometry can serve many monuments. Instance buffers belong to this handle. */
export function assembleMonument(spec,library,{driver,budget,createInterior}) {
  if (!spec.bays?.length) throw Error('Empty monument');
  const batches = compileBays(spec.bays,library);
  const root = new THREE.Group();
  root.name = spec.id;
  const instances = [];
  const levels = [0,1,2].map(lod=>{
    const group = new THREE.Group();
    group.name = spec.id+'_lod'+lod;
    for (const [name,items] of batches) {
      const {geometry,channel='opaque_voxel'} = library.get(name)[lod];
      const mesh = new THREE.InstancedMesh(geometry,driver.materials.get(channel),items.length);
      mesh.name = name;
      mesh.castShadow = lod===0 && channel==='opaque_voxel';
      mesh.receiveShadow = lod<2;
      items.forEach(({matrix,tint},i)=>{
        mesh.setMatrixAt(i,matrix);
        mesh.setColorAt(i,tint);
      });
      mesh.computeBoundingSphere();
      instances.push(mesh);
      group.add(mesh);
    }
    root.add(group);
    return group;
  });
  let binding,unregister,disposed=false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    unregister?.();
    binding?.dispose();
    for (const mesh of instances) mesh.dispose();
    root.removeFromParent();
    root.clear();
  }
  try {
    binding = driver.bind(levels[0],spec.surfaces);
    const entrance = spec.entrance ? vector(spec.entrance,'entrance') : null;
    unregister = budget.register({root,levels,createInterior,entrance});
    return {root,levels,dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
