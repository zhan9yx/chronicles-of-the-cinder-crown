import { Matrix4, Quaternion, Vector3 } from 'three';

// World heights are metres. Keep the solver rigid even for a uniformly resized
// placement by sampling around the actor origin in its original metre scale.
export function motionTerrain(root,heightAt) {
  const p=new Vector3(),q=new Quaternion(),s=new Vector3(),m=new Matrix4();
  function sampleGround([x,,z]) {
    const wx=p.x+(x-p.x)*s.x,wz=p.z+(z-p.z)*s.x;
    const y=heightAt(wx,wz),h=.05*s.x;
    if (!Number.isFinite(y)) return null;
    const dx=heightAt(wx+h,wz)-heightAt(wx-h,wz);
    const dz=heightAt(wx,wz+h)-heightAt(wx,wz-h);
    if (!Number.isFinite(dx+dz)) return null;
    const normal=new Vector3(-dx,2*h,-dz).normalize().toArray();
    return {at:[x,p.y+(y-p.y)/s.x,z],normal};
  }
  return params=>{
    root.updateWorldMatrix(true,false);
    root.matrixWorld.decompose(p,q,s);
    const ok=s.x>0 && Math.max(Math.abs(s.x-s.y),Math.abs(s.z-s.x))<1e-5;
    params.actorWorld=m.makeRotationFromQuaternion(q.normalize()).setPosition(p).elements;
    params.sampleGround=ok && heightAt?sampleGround:null;
    return params;
  };
}
