import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createPlayableAvatar } from '../src/avatar/PlayableAvatarRig.js';
import { AVATAR_ACTIONS, sampleAvatarPose } from '../src/avatar/AvatarActions.js';
import { WearableMounts } from '../src/avatar/WearableMounts.js';
import { createFirstPersonView } from '../src/avatar/FirstPersonViewmodel.js';
import { buildWearableAvatarExemplar } from '../src/avatar/WearableAvatarExemplar.js';
import { buildSlimeExemplar } from '../src/core/creature_motion/SlimeExemplar.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import {
  SPECIAL_CHANNELS, SpecialMaterialChannels, resolveMaterialChannel,
} from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import {
  CANONICAL_BONE_IDS, buildCanonicalSocketDefinitions, validateAttachmentMatrix, RigAttachmentResolver,
} from '../src/physics/RigAttachmentResolver.js';
import {
  PLAYABLE_17_RACE_IDS, STATURE_SLIDER_TIERS, GarmentFitResolver, ALWAYS_PROTECTED_PARTITIONS,
} from '../src/physics/GarmentFitResolver.js';

const near = (a,b,eps = 1e-6) => assert.ok(Math.abs(a-b) < eps, a+' != '+b);
function sameMatrix(a,b) {
  a.elements.forEach((v,i) => near(v,b.elements[i]));
}
function find(root,filter) {
  const found = [];
  root.traverse(n => { if (filter(n)) found.push(n); });
  return found;
}
const proxies = root => find(root,n => n.userData.isShadowProxy);
const stands = root => find(root,n => n.name === '__display_stand' || n.userData.isDisplayStand);
const entry = (preview,slot) => preview.mounts.equipped.get(slot);
const descriptor = (preview,slot) => preview.descriptors.find(d => d.garmentMeta.slot === slot);
const meshAt = (preview,slot,id) => entry(preview,slot).nodes.find(n => n.mesh.userData.socketId === id).mesh;

test('51 real bind and shell fits retain the standard pivots, socket transforms, protected regions and joint margins', () => {
  const example = buildWearableAvatarExemplar();
  const coat = descriptor(example,'upper_outfit');
  const guards = descriptor(example,'arm_armor');
  const protectedTest = {...coat,garmentMeta:{...coat.garmentMeta,preserveMask:[],
    coverageMask:[...coat.garmentMeta.coverageMask,...ALWAYS_PROTECTED_PARTITIONS]}};
  const resolver = new GarmentFitResolver();
  const keys = new Set();
  for (const raceId of PLAYABLE_17_RACE_IDS) for (const heightScale of STATURE_SLIDER_TIERS) {
    const avatar = createPlayableAvatar({actorId:'tailor',raceId,heightScale});
    const {root,bones,sockets,bodyProfile} = avatar;
    const mounts = new WearableMounts({avatar,fitResolver:resolver});
    assert.deepEqual(Object.keys(bones).sort(),[...CANONICAL_BONE_IDS].sort());
    assert.equal(find(root,n => n.userData.isCanonicalBoneNode).length,20);
    assert.equal(sockets.size,27);
    const defs = buildCanonicalSocketDefinitions(bodyProfile);
    for (const id of ['grip.L','grip.R','belt.L','belt.R','back.high','back.low','cape.root']) {
      assert.equal(sockets[id].parent,bones[defs[id].parentBoneId]);
      sameMatrix(sockets[id].matrix,new THREE.Matrix4().fromArray(defs[id].localMatrix));
    }
    const box = new THREE.Box3().setFromObject(root);
    near(box.min.y,0);
    near(box.max.y,bodyProfile.stature);
    assert.equal(mounts.equip(protectedTest).ok,true);
    assert.equal(mounts.equip(guards).ok,true);
    const {regionNodes} = root.userData;
    assert.equal(Object.keys(regionNodes).length,18);
    for (const region of ALWAYS_PROTECTED_PARTITIONS) assert.ok(regionNodes[region].visible);
    assert.equal(regionNodes.CHEST.visible,false);
    assert.equal(regionNodes.FOREARM_R.visible,false);
    assert.ok(mounts.mask.jointOverlapPairs.length > 0);
    for (const pair of mounts.mask.jointOverlapPairs)
      assert.ok(pair.overlapRingMeters >= 0.008 && pair.overlapRingMeters <= 0.015);
    const arm = meshAt({mounts},'upper_outfit','upperArm.R');
    const bracer = meshAt({mounts},'arm_armor','forearm.R');
    keys.add(arm.geometry.userData.cacheKey);
    assert.ok(arm.geometry.userData.fittedShellOffsetMeters < bracer.geometry.userData.fittedShellOffsetMeters);
    assert.ok(bracer.geometry.boundingBox.max.y > 0.015);
    assert.ok(arm.geometry.boundingBox.min.y <= bones['forearm.R'].position.y+0.001);
    assert.ok(bracer.geometry.attributes.position.array.every(Number.isFinite));
    assert.equal(bracer.scale.x,1);
    assert.equal(mounts.unequip('upper_outfit'),true);
    assert.ok(regionNodes.CHEST.visible && !regionNodes.FOREARM_R.visible);
    mounts.dispose();
    assert.ok(Object.values(regionNodes).every(n => n.visible));
    avatar.dispose();
    avatar.dispose();
  }
  assert.equal(keys.size,51);
  assert.equal(resolver.getStats().sdfRebuildsDuringAnimation,0);
  resolver.dispose();
  example.dispose();
});

test('wearable and exhibit switch without stand residue and both avatar LODs keep a genuine wardrobe', () => {
  const costs = [];
  for (const lodLevel of [0,1]) {
    const p = buildWearableAvatarExemplar({mode:'exhibit',lodLevel});
    assert.equal(p.assetId,'exemplar_wearable_avatar');
    assert.equal(stands(p.group).length,1);
    p.setMode('exhibit');
    assert.equal(stands(p.group).length,1);
    p.setMode('wearable');
    assert.equal(stands(p.group).length,0);
    assert.equal(stands(p.view.viewmodel).length,0);
    assert.ok(p.stats.drawCalls && p.stats.vertexCount);
    costs.push(p.stats.vertexCount);
    for (const slot of ['upper_outfit','arm_armor','main_hand','cloak_backpiece','headwear_hat']) {
      assert.equal(p.mounts.unequip(slot),true);
      assert.equal(p.mounts.unequip(slot),false);
    }
    assert.equal(find(p.group,n => n.userData.itemId).length,0);
    assert.equal(find(p.view.viewmodel,n => n.userData.itemId).length,0);
    p.dispose();
    p.dispose();
  }
  assert.ok(costs[1] < costs[0]);
});

test('near cloth follows the moving thighs, pins the top row and switches at 12 and 95 metres', () => {
  const p = buildWearableAvatarExemplar();
  const panel = entry(p,'cloak_backpiece').cloth[0];
  const {position,uv,aFlow} = panel.geometry.attributes;
  const {cols,rows,bodyCapsules} = panel.sim;
  assert.ok(cols >= 6 && cols <= 10 && rows >= 8 && rows <= 12);
  const edge = position.array.slice(0,3*cols), rest = position.array.slice();
  const left = bodyCapsules.find(c => c.id === 'thigh_L');
  p.animate(0.04,'run',{distanceM:11.99});
  const z = left.bz;
  p.animate(0.09,'run');
  assert.notEqual(z,left.bz);
  assert.notDeepEqual(position.array,rest);
  for (const [distanceM,mode] of [[0,'near'],[12,'wind'],[94.99,'wind'],[95,'frozen'],[0,'near']]) {
    p.mounts.update(0.016,distanceM);
    assert.equal(panel.mode,mode);
    assert.deepEqual(position.array.slice(0,3*cols),edge);
    for (let i = 0; i < cols; i++) {
      assert.equal(uv.getY(i),1);
      assert.equal(aFlow.getX(i),0);
    }
    assert.equal(aFlow.getX(cols),Number(mode === 'wind'));
    assert.equal(panel.sim.countNonFiniteValues(),0);
  }
  p.mounts.update(0,1);
  assert.deepEqual(panel.sim.prev,panel.sim.pos);
  p.dispose();
});

test('two actors borrow a prototype and cache without sharing pose, palette or mutable geometry', () => {
  const p = buildWearableAvatarExemplar();
  const d = descriptor(p,'upper_outfit');
  const channels = new SpecialMaterialChannels(), fitResolver = new GarmentFitResolver();
  const actors = ['human','dwarf','human'].map((raceId,i) => {
    const avatar = createPlayableAvatar({actorId:'actor'+i,raceId,channels});
    const mounts = new WearableMounts({avatar,fitResolver});
    assert.ok(mounts.equip(d).ok);
    return {avatar,mounts};
  });
  const [a,b,c] = actors.map(actor => meshAt(actor,'upper_outfit','chest'));
  assert.notEqual(a.geometry,b.geometry);
  assert.notEqual(a.geometry,c.geometry);
  assert.ok(fitResolver.getStats().cacheHits >= 4);
  assert.notEqual(a.geometry.boundingBox.max.x,b.geometry.boundingBox.max.x);
  const before = c.geometry.attributes.color.getX(0);
  a.geometry.attributes.color.setX(0,0.123);
  assert.equal(c.geometry.attributes.color.getX(0),before);
  sampleAvatarPose(actors[0].avatar,{clip:'raise_arms',elapsedMs:360});
  assert.equal(actors[1].avatar.bones['upperArm.L'].rotation.x,0);
  actors[0].mounts.unequip('upper_outfit');
  assert.ok(b.parent && c.parent);
  for (const {avatar} of actors) avatar.dispose();
  fitResolver.dispose();
  channels.dispose();
  p.dispose();
});

test('100 equipment cycles free each instance buffer exactly once, including cloth and view references', () => {
  const example = buildWearableAvatarExemplar();
  const avatar = createPlayableAvatar({actorId:'runner'});
  const mounts = new WearableMounts({avatar}), view = createFirstPersonView(avatar);
  view.setFirstPerson(true);
  const baseline = proxies(avatar.root).length;
  const live = new Set();
  let released = 0, allocated = 0;
  for (let i = 0; i < 100; i++) {
    const d = example.descriptors[i%example.descriptors.length];
    const slot = d.garmentMeta.slot;
    assert.deepEqual(mounts.equip(d),{ok:true,value:{slot,itemId:d.garmentMeta.id}});
    const mounted = mounts.equipped.get(slot);
    for (const {mesh} of mounted.nodes) {
      const g = mesh.geometry;
      live.add(g);
      allocated++;
      g.addEventListener('dispose',() => { assert.ok(live.delete(g)); released++; });
    }
    assert.ok(mounts.unequip(slot));
    assert.equal(mounted.cloth.length,0);
    assert.equal(proxies(avatar.root).length,baseline);
    assert.equal(live.size,0);
    assert.equal(find(view.viewmodel,n => n.userData.itemId).length,0);
  }
  assert.equal(allocated,released);
  assert.ok(allocated >= 100);
  assert.ok(mounts.fitResolver.getStats().cacheHits > 0);
  avatar.dispose();
  view.dispose();
  mounts.dispose();
  assert.equal(mounts.fitResolver.getStats().fitCacheSize,0);
  example.dispose();
});

test('appearance is validated as a whole, with conflicts, missing sockets and failed fits rolled back', () => {
  const p = buildWearableAvatarExemplar();
  const hand = descriptor(p,'main_hand'), coat = descriptor(p,'upper_outfit');
  const conflict = {...hand,garmentMeta:{...hand.garmentMeta,id:'other',slot:'second_hand'}};
  const before = entry(p,'main_hand'), mask = p.mounts.mask;
  const appearance = {actorId:p.avatar.actorId,speciesId:'human',biomeId:'shore',tier:0,
    morphHash:'morph',paletteId:'teal',equippedIds:['other','beacon'],appearanceHash:'before'};
  const lookup = new Map([['other',conflict],['beacon',hand],['harbor_coat',coat]]);
  assert.equal(p.mounts.equip(conflict).code,'CHANNEL_CONFLICT');
  assert.equal(p.mounts.applyAppearance(appearance,lookup).code,'CHANNEL_CONFLICT');
  assert.equal(p.mounts.applyAppearance({...appearance,equippedIds:['missing']},lookup).code,'UNKNOWN_ITEM');
  assert.equal(p.mounts.equip({...hand,attachmentProfile:{...hand.attachmentProfile,stowSocket:'absent'}}).code,'MISSING_SOCKET');
  assert.equal(p.mounts.equip({...coat,wearableParts:{chest:[new THREE.Group()]}}).ok,false);
  assert.equal(p.mounts.equip({...coat,garmentMeta:{...coat.garmentMeta,requiredBones:['tail']}}).code,'MISSING_BONE');
  const resolver = p.mounts.fitResolver;
  resolver.beginAnimationFrame();
  assert.equal(p.mounts.equip({...coat,garmentMeta:{...coat.garmentMeta,id:'unfitted'}}).ok,false);
  resolver.endAnimationFrame();
  assert.equal(entry(p,'main_hand'),before);
  assert.equal(p.mounts.mask,mask);
  assert.equal(p.mounts.equipped.size,5);
  assert.deepEqual(p.mounts.applyAppearance({...appearance,equippedIds:['harbor_coat','beacon']},id => lookup.get(id)),
    {ok:true,value:['beacon','harbor_coat']});
  assert.equal(p.mounts.equipped.size,2);
  p.dispose();
});

test('31 clip mappings, 10 attacks and defensive actions sample from bind with a stable world grip and phase', () => {
  const p = buildWearableAvatarExemplar({raceId:'dwarf',heightScale:0.88});
  const {avatar,view,group} = p;
  const hand = descriptor(p,'main_hand');
  const grip = new THREE.Matrix4().fromArray(hand.attachmentProfile.primaryGrip);
  group.rotation.y = 0.73;
  group.position.set(2,4,-7);
  assert.equal(Object.keys(actionNames).length,31);
  assert.equal(Object.keys(actionNames).filter(c => c.startsWith('attack_')).length,10);
  const attacks = new Set();
  for (const clip of [...Object.keys(actionNames),'raise_arms','crouch','turn','guard','dodge','parry','cast']) {
    assert.ok(Object.hasOwn(AVATAR_ACTIONS,clip));
    const timeline = {commandId:'beat',actorId:avatar.actorId,skillId:'technique',actionId:'move',
      clip,startMs:1000,activeAtMs:1430,recoverAtMs:1600,endMs:2040,phase:'WINDUP',settled:false,elapsedMs:320};
    view.sample(timeline);
    const at = avatar.sockets['grip.R'].matrixWorld.clone();
    if (clip.startsWith('attack_')) attacks.add(AVATAR_ACTIONS[clip]);
    for (const enabled of [true,false,true]) {
      view.setFirstPerson(enabled);
      assert.equal(view.viewmodel.userData.elapsedMs,320);
      assert.equal(view.viewmodel.userData.clip,clip);
      assert.equal(view.viewmodel.visible,enabled);
      assert.equal(group.userData.elapsedMs,320);
      sameMatrix(at,avatar.sockets['grip.R'].matrixWorld);
      for (const {mesh} of entry(p,'main_hand').nodes) {
        assert.ok(validateAttachmentMatrix(mesh.matrixWorld).ok);
        sameMatrix(mesh.matrixWorld.clone().multiply(grip),at);
      }
      const pos = new THREE.Vector3().setFromMatrixPosition(at);
      assert.deepEqual(view.gripWorld(),{x:pos.x,y:pos.y,z:pos.z});
      assert.ok(Object.values(view.eyeWorld()).every(Number.isFinite));
    }
    for (const [id,bone] of avatar.bones) {
      if (!['root','pelvis'].includes(id)) assert.ok(bone.position.equals(avatar.bindPose[id].position));
      assert.ok(bone.matrixWorld.elements.every(Number.isFinite));
    }
    view.sample({...timeline,clip:'stagger',elapsedMs:90});
    view.sample(timeline);
    sameMatrix(at,avatar.sockets['grip.R'].matrixWorld);
  }
  assert.equal(attacks.size,10);
  p.animate(0.42,'raise_arms');
  assert.ok(view.gripWorld().y > view.eyeWorld().y);
  const shoulder = avatar.bones['shoulder.R'], upper = avatar.bones['upperArm.R'];
  near(shoulder.quaternion.angleTo(new THREE.Quaternion()),0.45*upper.quaternion.angleTo(new THREE.Quaternion()));
  // Compare in neck space. World AABBs overlap when the entire actor is turned diagonally.
  const neck = avatar.root.userData.regionNodes.NECK;
  const plate = meshAt(p,'arm_armor','shoulder.R');
  const relative = neck.matrixWorld.clone().invert().multiply(plate.matrixWorld);
  const bounds = plate.geometry.boundingBox.clone().applyMatrix4(relative);
  assert.ok(bounds.min.x > neck.geometry.boundingBox.max.x + 0.003);
  const eye = view.eyeWorld().y;
  p.animate(0.5,'crouch');
  assert.ok(view.eyeWorld().y < eye-0.1);
  p.animate(0.1,'run');
  const stride = avatar.bones['thigh.L'].rotation.x;
  p.animate(0.4,'run');
  assert.ok(stride*avatar.bones['thigh.L'].rotation.x < 0);
  p.animate(0.6,'turn');
  assert.ok(avatar.bones.pelvis.rotation.y > 1);
  p.dispose();
});

test('r170 shadow proxies share only geometry, track the masked sources, and switch with the local view', () => {
  const p = buildWearableAvatarExemplar();
  const {group,view} = p;
  const camera = new THREE.PerspectiveCamera();
  const head = group.userData.regionNodes.HEAD;
  const helmet = meshAt(p,'headwear_hat','head');
  const remote = createPlayableAvatar({actorId:'remote'});
  assert.ok(proxies(group).every(n => !n.visible && !n.castShadow));
  view.setFirstPerson(true);
  for (const clip of ['raise_arms','run','turn','attack','crouch']) {
    view.sample({clip,elapsedMs:452});
    group.updateMatrixWorld(true);
    assert.ok(head.parent.visible && !head.layers.test(camera.layers));
    assert.ok(!helmet.layers.test(camera.layers));
    assert.ok(remote.root.userData.regionNodes.HEAD.layers.test(camera.layers));
    const visible = proxies(group).filter(n => n.visible);
    for (const source of [head,helmet,meshAt(p,'arm_armor','forearm.L'),group.userData.regionNodes.HAND_R]) {
      const matching = visible.filter(n => n.userData.sourceId === source.uuid);
      assert.equal(matching.length,1);
      const [proxy] = matching;
      assert.ok(proxy.layers.test(camera.layers) && proxy.castShadow);
      assert.equal(proxy.material.colorWrite,false);
      assert.equal(proxy.material.depthWrite,false);
      assert.ok(proxy.customDepthMaterial.isMeshDepthMaterial && proxy.customDepthMaterial.depthWrite);
      assert.equal(proxy.geometry,source.geometry);
      sameMatrix(proxy.matrixWorld,source.matrixWorld);
    }
    assert.equal(visible.some(n => n.userData.sourceId === group.userData.regionNodes.FOREARM_R.uuid),false);
  }
  const hand = group.userData.regionNodes.HAND_R;
  const copy = view.viewmodel.getObjectByName(hand.name);
  assert.equal(copy.geometry,hand.geometry);
  assert.notEqual(copy.parent,hand.parent);
  const original = hand.parent.quaternion.clone();
  copy.parent.rotation.y = 0.7;
  assert.ok(hand.parent.quaternion.equals(original));
  assert.ok(view.viewmodel.getObjectByName('beacon/grip.R'));
  p.mounts.unequip('headwear_hat');
  assert.ok(!proxies(group).some(n => n.geometry === helmet.geometry));
  view.setFirstPerson(false);
  assert.ok(head.layers.test(camera.layers));
  assert.ok(proxies(group).every(n => !n.visible && !n.castShadow));
  view.setFirstPerson(true);
  view.dispose();
  view.dispose();
  assert.equal(proxies(group).length,0);
  assert.ok(head.layers.test(camera.layers));
  remote.dispose();
  p.dispose();
});

test('nine canonical materials, exact legacy aliases, transparent ordering and borrowed lifetimes', () => {
  const base = new MaterialChannels(), table = new SpecialMaterialChannels({base});
  assert.equal(SPECIAL_CHANNELS.length,9);
  const materials = SPECIAL_CHANNELS.map(k => table.get(k));
  assert.equal(new Set(materials).size,9);
  assert.deepEqual(table.stats(),{channels:9,owned:6,borrowed:3});
  for (const [name,keys] of [
    ['opaque_voxel','matte_voxel timber skin brass_glass_glaze_gloss not_glass_water'],
    ['metallic_forged','iron brass forged_metal blade_steel'],
    ['iridescent_scale','silk_irid carapace_irid'],
    ['emissive_rune','emissive_eye emissive_glow emissive_gem emissive_core'],
    ['translucent_gel','slime_gel ooze_gel'],
    ['translucent_crystal','ice_crystal amber_gem stained_glass frost_web'],
    ['glass_window','emissive_glass'],['cloth_wind','cloth_wearable'],['water_surface','water_surface_jet'],
  ]) for (const key of keys.split(' ')) {
    assert.equal(resolveMaterialChannel(key),name);
    assert.equal(table.get(key),table.get(name));
  }
  const g = new THREE.BoxGeometry(1,2,1);
  const mesh = new THREE.Mesh(g,materials[0]);
  for (const key of SPECIAL_CHANNELS) {
    table.bind(mesh,key);
    const expected = {translucent_crystal:1,glass_window:1,translucent_gel:2,water_surface:2}[key] ?? 0;
    assert.equal(mesh.renderOrder,expected);
    assert.equal(mesh.material.transparent,expected > 0);
    assert.equal(mesh.castShadow,expected === 0);
    assert.equal(mesh.material.depthWrite,!expected || key === 'translucent_crystal');
    assert.equal(mesh.material.forceSinglePass,true);
  }
  assert.equal(table.get('cloth_wearable').side,THREE.DoubleSide);
  assert.equal(table.get('ice_crystal').side,THREE.FrontSide);
  assert.equal(table.get('gel').side,THREE.FrontSide);
  assert.equal(table.get('iron').metalness,0.86);
  assert.equal(table.get('iron').roughness,0.26);
  assert.equal(table.get('carapace_irid').metalness,0.28);
  assert.equal(table.get('carapace_irid').roughness,0.36);
  assert.equal(table.get('skin').roughness,0.87);
  assert.equal(table.get('emissive_eye').color.getHex(),0xffffff);
  for (const key of ['gel','ice_crystal','emissive_core','carapace_irid']) {
    const shader = {...THREE.ShaderLib.standard,uniforms:{}};
    table.get(key).onBeforeCompile(shader);
    assert.equal(shader.uniforms.uTime,base.uniforms.uTime);
    assert.match(shader.fragmentShader,/rim|1\.85/);
    if (key === 'gel') assert.match(shader.vertexShader,/inversesqrt/);
  }
  table.update(7,0,{x:3,y:2,z:1});
  assert.equal(base.uniforms.uTime.value,7);
  assert.ok(base.get('glass_window').emissiveIntensity > 1);
  table.update(8,12);
  assert.equal(base.get('glass_window').emissiveIntensity,0);
  let count = 0;
  for (const m of materials) m.addEventListener('dispose',() => count++);
  table.dispose();
  table.dispose();
  assert.equal(count,6);
  assert.equal(base.get('opaque_voxel'),materials[0]);
  assert.deepEqual(table.stats(),{channels:0,owned:0,borrowed:0});
  base.dispose();
  assert.equal(count,9);
  g.dispose();
});

test('a 3x3x3 gel envelope exposes 54 boundary and six internal faces, solid occlusion removes the six', () => {
  for (const key of ['translucent_gel','opaque_voxel']) {
    const grid = new VoxelCraftGrid(3,3,3);
    grid.box(0,0,0,2,2,2,0x62ae80,key);
    grid.set(1,1,1,0xffa730,'emissive_rune');
    const {stats,buffers} = grid.meshWithBakedAO();
    const core = buffers.find(b => b.materialKey === 'emissive_rune');
    assert.equal(stats.rawExposedFaceCount,key === 'opaque_voxel' ? 54 : 60);
    if (key === 'opaque_voxel') assert.equal(core,undefined);
    else {
      assert.equal(core.vertexCount,24);
      assert.equal(core.quadCount,6);
      assert.equal(new Set(Array.from({length:6},(_,i) => core.normals.slice(i*12,i*12+3).join())).size,6);
    }
  }
});

test('both slime LODs retain a luminous core, enclosed bubbles, ground contact and three draws', () => {
  const costs = [];
  for (const lodLevel of [0,1]) {
    const p = buildSlimeExemplar({lodLevel});
    assert.equal(p.assetId,'exemplar_slime');
    assert.equal(p.stats.drawCalls,3);
    costs.push(p.stats.vertexCount);
    const gel = p.group.getObjectByName('gel');
    const core = p.group.getObjectByName('nucleus');
    const bubbles = p.group.getObjectByName('bubbles_and_eyes');
    assert.ok(core.material.depthWrite && !core.material.transparent && core.renderOrder < gel.renderOrder);
    assert.equal(core.material.name,'emissive_rune');
    assert.equal(bubbles.material.name,'opaque_voxel');
    assert.ok(bubbles.geometry.attributes.position.count >= 8*24);
    assert.ok(core.geometry.attributes.position.count >= 24);
    const shell = new THREE.Box3().setFromObject(gel), inside = new THREE.Box3().setFromObject(core);
    const ratio = (inside.max.x-inside.min.x)/(shell.max.x-shell.min.x);
    assert.ok(ratio >= 0.2 && ratio <= 0.35);
    assert.ok(inside.min.y >= 2*p.stats.voxelSizeMeters);
    const {aGel,position} = gel.geometry.attributes;
    assert.equal(aGel.count,position.count);
    let pinned = 0;
    for (let i = 0; i < position.count; i++) if (position.getY(i) === 0) {
      near(aGel.getX(i),0);
      assert.ok(aGel.getY(i) > 0);
      pinned++;
    }
    assert.ok(pinned);
    for (const clip of p.availableActions) for (const time of [0.13,0.34,0.74,1.5]) {
      p.animate(time,clip);
      p.group.updateMatrixWorld(true);
      const outer = new THREE.Box3().setFromObject(gel);
      near(outer.min.y,0);
      assert.ok(outer.containsBox(new THREE.Box3().setFromObject(core)));
      assert.ok(outer.containsBox(new THREE.Box3().setFromObject(bubbles)));
    }
    let freed = 0;
    for (const n of [gel,core,bubbles]) n.geometry.addEventListener('dispose',() => freed++);
    p.dispose();
    p.dispose();
    assert.equal(freed,3);
  }
  assert.ok(costs[1] < costs[0]);
});

test('100 concurrent instances retain exactly nine scene materials with independent vertex colors', () => {
  const channels = new SpecialMaterialChannels();
  const materials = new Set(SPECIAL_CHANNELS.map(k => channels.get(k)));
  let freed = 0;
  for (const m of materials) m.addEventListener('dispose',() => freed++);
  const list = Array.from({length:100},(_,i) => buildSlimeExemplar({
    channels,lodLevel:i%2,coreColor:i === 0 ? 0x168aff : 0xff5322,
  }));
  for (const p of list) p.group.traverse(n => { if (n.isMesh) assert.ok(materials.has(n.material)); });
  const core = i => list[i].group.getObjectByName('nucleus');
  assert.equal(core(0).material,core(2).material);
  assert.notDeepEqual(core(0).geometry.attributes.color.array,core(2).geometry.attributes.color.array);
  assert.deepEqual(channels.stats(),{channels:9,owned:9,borrowed:0});
  for (const p of list) p.dispose();
  assert.equal(freed,0);
  channels.dispose();
  channels.dispose();
  assert.equal(freed,9);
});

test('rigid draw and stow survive nonuniform scene ancestors and reserve a declared second hand', () => {
  const p = buildWearableAvatarExemplar({raceId:'goliath'});
  const hand = descriptor(p,'main_hand');
  const parent = new THREE.Group();
  parent.scale.set(1.42,0.75,1.16);
  parent.rotation.y = 0.52;
  parent.add(p.group);
  const profile = hand.attachmentProfile;
  const both = {...hand,attachmentProfile:{...profile,secondarySocket:'grip.L',secondaryGrip:profile.primaryGrip}};
  assert.ok(p.mounts.attachmentResolver instanceof RigAttachmentResolver);
  assert.ok(p.mounts.equip(both).ok);
  const left = {...hand,garmentMeta:{...hand.garmentMeta,id:'lamp_left',slot:'off_hand'},
    attachmentProfile:{...profile,primarySocket:'grip.L',exclusiveChannels:['HAND_L']}};
  assert.equal(p.mounts.equip(left).code,'CHANNEL_CONFLICT');
  const grip = new THREE.Matrix4().fromArray(profile.primaryGrip);
  for (const t of [0.12,0.49,0.72]) {
    p.animate(t,'attack');
    for (const {mesh} of entry(p,'main_hand').nodes) {
      assert.ok(validateAttachmentMatrix(mesh.matrixWorld).ok);
      const center = new THREE.Vector3().setFromMatrixPosition(mesh.matrixWorld.clone().multiply(grip));
      near(center.distanceTo(p.avatar.sockets['grip.R'].getWorldPosition(new THREE.Vector3())),0);
    }
  }
  p.view.setFirstPerson(true);
  const copy = p.view.viewmodel.getObjectByName('beacon/grip.R');
  sameMatrix(copy.matrix.clone().multiply(grip),new THREE.Matrix4());
  assert.ok(p.mounts.equip({...hand,mode:'stowed'}).ok);
  assert.ok(p.mounts.equip(left).ok);
  assert.equal(p.view.viewmodel.getObjectByName('beacon/grip.R'),undefined);
  assert.ok(p.view.viewmodel.getObjectByName('lamp_left/grip.L'));
  for (const {mesh} of entry(p,'main_hand').nodes) {
    assert.equal(mesh.parent,p.avatar.sockets['belt.R']);
    assert.ok(validateAttachmentMatrix(mesh.matrixWorld).ok);
  }
  p.dispose();
});

test('solid 3x3x3 nucleus retains 54 unit faces in six directions inside a complete gel layer', () => {
  const grid = new VoxelCraftGrid(5,5,5,{voxelSizeMeters:0.01});
  grid.box(0,0,0,4,4,4,0x80aa98,'translucent_gel');
  grid.box(1,1,1,3,3,3,0xee824a,'opaque_voxel');
  const {buffers,stats} = grid.meshWithBakedAO({heightGroundShade:0});
  const core = buffers.find(b => b.materialKey === 'opaque_voxel');
  assert.equal(stats.rawExposedFaceCount,6*(25+9));
  const areas = new Map();
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let i = 0; i < core.indices.length; i += 3) {
    const offset = core.indices[i]*3;
    const key = core.normals.slice(offset,offset+3).join();
    a.fromArray(core.positions,offset);
    b.fromArray(core.positions,core.indices[i+1]*3);
    c.fromArray(core.positions,core.indices[i+2]*3);
    areas.set(key,(areas.get(key) ?? 0)+b.sub(a).cross(c.sub(a)).length()/2);
  }
  assert.equal(areas.size,6);
  for (const area of areas.values()) near(area,0.03*0.03,1e-9);
});

test('authored cloth vertices retain their curved collar and reject malformed replacement buffers', () => {
  const p = buildWearableAvatarExemplar();
  const original = descriptor(p,'cloak_backpiece');
  const panel = original.clothPanels[0];
  const positions = entry(p,'cloak_backpiece').cloth[0].sim.rest.slice();
  positions[1] += 0.014;
  const withBuffer = data => ({...original,clothPanels:[{...panel,buffer:{...panel.buffer,positions:data}}]});
  assert.ok(p.mounts.equip(withBuffer(positions)).ok);
  const fitted = entry(p,'cloak_backpiece');
  for (const distance of [4,13,102,2]) {
    p.animate(distance,'run',{distance});
    near(fitted.cloth[0].sim.pos[1],positions[1]);
  }
  assert.equal(p.mounts.equip(withBuffer(positions.slice(3))).code,'INVALID_PANEL');
  assert.equal(entry(p,'cloak_backpiece'),fitted);
  p.dispose();
});
