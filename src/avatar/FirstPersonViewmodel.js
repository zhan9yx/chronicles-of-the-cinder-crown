import * as THREE from 'three';
import { sampleAvatarPose } from './AvatarActions.js';

const sides = ['L','R'];
const replaced = /^(head|(?:shoulder|upperArm|forearm|hand)\.[LR])$/;

function worldPoint(node) {
  const {x,y,z} = node.getWorldPosition(new THREE.Vector3());
  return {x,y,z};
}

export function createFirstPersonView(avatar, channels = avatar.channels) {
  const {root,bones,sockets} = avatar;
  const viewmodel = new THREE.Group();
  viewmodel.name = 'first_person';
  viewmodel.visible = false;
  const shadow = new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
  const depth = new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});
  const pairs = [], arms = {};
  let enabled = false, disposed = false;
  // Camera-local coordinates. Each sleeve has a separate elbow and wrist, sharing immutable buffers.
  for (const side of sides) {
    const elbow = new THREE.Group(), wrist = new THREE.Group(), grip = new THREE.Group();
    elbow.name = 'forearm.'+side;
    wrist.name = 'hand.'+side;
    grip.name = 'grip.'+side;
    wrist.position.copy(bones[wrist.name].position);
    grip.applyMatrix4(sockets[grip.name].matrix);
    viewmodel.add(elbow);
    elbow.add(wrist);
    wrist.add(grip);
    arms[side] = {elbow,wrist,grip,swayGain:0.3};
  }
  viewmodel.add(new THREE.HemisphereLight(0xfff5de,0x9ab1c2,1.8));

  function sync() {
    const t = (root.userData.elapsedMs ?? 0)/1000;
    viewmodel.userData.elapsedMs = root.userData.elapsedMs ?? 0;
    viewmodel.userData.clip = root.userData.clip ?? 'idle';
    for (const side of sides) {
      const {elbow,wrist,swayGain} = arms[side], sign = side === 'L' ? -1 : 1;
      const upper = bones['upperArm.'+side].rotation;
      const forearm = bones['forearm.'+side].rotation;
      const sway = Math.sin(t*9)*Math.min(0.025,(root.userData.speed ?? 0)*0.016*swayGain);
      elbow.position.set(sign*0.235,-0.255+sway,-0.12);
      elbow.rotation.set(1.5-0.29*(upper.x+forearm.x),-upper.y*0.55,sign*0.05-upper.z*0.32);
      const palm = bones[wrist.name].rotation;
      wrist.rotation.set(-palm.x,-palm.y,palm.z);
    }
    for (const {source,proxy,copy} of pairs) {
      if (proxy) {
        proxy.visible = enabled && source.visible;
        proxy.castShadow = proxy.visible;
        proxy.matrix.copy(source.matrix);
        proxy.matrixWorldNeedsUpdate = true;
      }
      if (copy) copy.visible = source.visible;
    }
    viewmodel.updateMatrixWorld(true);
  }

  function clear() {
    for (const {source,proxy,copy,mask} of pairs) {
      source.layers.mask = mask;
      proxy?.removeFromParent();
      copy?.removeFromParent();
    }
    pairs.length = 0;
  }

  function refresh() {
    clear();
    for (const side of sides) arms[side].swayGain = 0.3;
    const sources = [];
    root.traverse(node => {
      if (node.isMesh && replaced.test(node.userData.boneId)) sources.push(node);
    });
    for (const source of sources) {
      const {boneId,socketId,firstPersonViewmodel:settings} = source.userData;
      let proxy = null, copy = null;
      if (source.castShadow) {
        // r170 tests the main camera's layers even during the shadow pass.
        proxy = new THREE.Mesh(source.geometry,shadow);
        proxy.name = 'shadow/'+source.name;
        proxy.userData.isShadowProxy = true;
        proxy.userData.sourceId = source.uuid;
        proxy.layers.set(0);
        proxy.matrixAutoUpdate = false;
        proxy.customDepthMaterial = depth;
        proxy.raycast = () => {};
        source.parent.add(proxy);
      }
      if (/^(hand|forearm)\./.test(boneId)) {
        const {elbow,wrist,grip} = arms[boneId.at(-1)];
        const parent = socketId === grip.name ? grip : boneId === elbow.name ? elbow : wrist;
        copy = new THREE.Mesh(source.geometry,channels.get(source.material.name));
        copy.name = source.name;
        copy.userData = {...source.userData};
        copy.renderOrder = source.renderOrder;
        const inverse = source.userData.gripInverse;
        copy.applyMatrix4(inverse ? new THREE.Matrix4().fromArray(inverse) : source.matrix);
        if (settings) {
          arms[boneId.at(-1)].swayGain = settings.swayGain ?? 0.3;
          const holder = new THREE.Group();
          holder.position.fromArray(settings.offset ?? [0,0,0]);
          holder.rotation.fromArray(settings.euler ?? [0,0,0]);
          holder.scale.setScalar(settings.scale ?? 1);
          holder.add(copy);
          parent.add(holder);
          copy = holder;
        } else parent.add(copy);
      }
      pairs.push({source,proxy,copy,mask:source.layers.mask});
      if (enabled) source.layers.disableAll();
    }
    sync();
  }

  function setFirstPerson(value) {
    if (disposed) return;
    enabled = Boolean(value);
    viewmodel.visible = enabled;
    for (const {source,mask} of pairs) source.layers.mask = enabled ? 0 : mask;
    sync();
    root.updateWorldMatrix(true,true);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    root.removeEventListener('avatar-outfit',refresh);
    root.removeEventListener('avatar-pose',sync);
    root.removeEventListener('avatar-dispose',dispose);
    clear();
    viewmodel.visible = false;
    viewmodel.removeFromParent();
    viewmodel.clear();
    shadow.dispose();
    depth.dispose();
  }

  refresh();
  root.addEventListener('avatar-outfit',refresh);
  root.addEventListener('avatar-pose',sync);
  root.addEventListener('avatar-dispose',dispose);
  return {
    eyeWorld:() => worldPoint(avatar.eye),
    gripWorld:() => worldPoint(sockets['grip.R']),
    viewmodel,setFirstPerson,dispose,
    sample(timeline) {
      if (disposed) return;
      if (timeline.clip === root.userData.clip && timeline.elapsedMs === root.userData.elapsedMs &&
          timeline.aimYaw == null && timeline.aimPitch == null && timeline.speed == null) sync();
      else sampleAvatarPose(avatar,timeline);
    },
  };
}
