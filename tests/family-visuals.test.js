import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { pack } from '../src/content/packs/monsters/mh_monster_ecology_parts/index.js';
import { familyExamples } from '../src/ai/ecology/FamilyExamples.js';
import { bindFamily, familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance, specialtyFor } from '../src/ai/ecology/VariantSpawner.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import { actionNames } from '../src/core/creature_motion/CreatureActions.js';
import { buildSlimeExemplar } from '../src/core/creature_motion/SlimeExemplar.js';
import { familyCoverage } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';

const families = familyExamples(worldRegistry);
const { goblin, bear, slime } = families;
const [bearPack, bearId] = worldRegistry.get('bear').asset;
const bearAsset = pack.entries.find(e => e.id === bearId);
const saved = (spec, actor = 'mob/1', tier = 0, biome = spec.biomes[0], hash = '00000000', gear = []) =>
  appearance(actor, spec.speciesId, biome, tier, hash, gear);

// Test-only opt-in. The real pack remains unregistered until its family review.
function model(spec, binding = {}, asset = { id:'fixture', buildVisual:buildFigure }) {
  const { id, ranks, forms, archetype } = spec.family;
  return { ...asset, motionProfile:{ archetype }, availableActions:spec.availableActions,
    creatureFamily:{ version:1, id, ranks, forms, ...binding } };
}

function prop(name, channels, size = .1) {
  const group = new THREE.Group();
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(size, .1, .1), channels.get('opaque_voxel'));
  mesh.name = name;
  group.add(mesh);
  return { group, dispose() { mesh.geometry.dispose(); } };
}

// Native Three handle with independently visible shape, role, coat and one fitted socket.
function buildFigure({ look, channels, phase }) {
  const figure = prop('ear', channels, look.form === 'short_ear' ? .08 : .16);
  const head = new THREE.Group();
  head.name = 'head';
  head.position.y = look.rank === 'veteran' ? 1.3 : 1;
  figure.group.add(head);
  head.add(figure.group.getObjectByName('ear'));
  const decorations = [];
  if (look.specialty) {
    const crest = prop(look.specialty, channels, .1 + .03 * goblin.specialistRoles.indexOf(look.specialty));
    crest.group.position.y = .12;
    decorations.push(crest);
  }
  if (look.regional) {
    const coat = prop(look.regional, channels, .3);
    coat.group.position.y = -.15;
    decorations.push(coat);
  }
  for (const d of decorations) head.add(d.group);
  return {
    group:figure.group, sockets:new Map([['hat', head]]), availableActions:this.availableActions,
    animate(time, clip, params) {
      assert.equal(this.group, figure.group);
      head.rotation.y = Math.sin(time + phase);
      head.rotation.x = params.actionElapsed ?? 0;
      head.userData.clip = clip;
    },
    dispose() {
      for (const d of decorations) d.dispose();
      figure.dispose();
    },
  };
}

test('all five bound profiles enumerate only reachable tiers, roles, saved forms and biomes', () => {
  const counts = { goblin:32, skeleton:20, lizardfolk:28, slime:6, bear:4 };
  for (const [id, spec] of Object.entries(families)) {
    const { covered, missing } = familyCoverage(spec, []);
    assert.deepEqual(covered, []);
    assert.equal(missing.length, counts[id]);
    assert.equal(new Set(missing.map(row => JSON.stringify(row))).size, counts[id]);
    const reachable = new Set();
    for (const [tier] of spec.family.ranks.entries()) {
      for (const [i] of spec.family.forms.entries()) {
        for (const biome of spec.biomes) {
          for (let actor = 0; actor < 16; actor++) {
            const a = saved(spec, 'mob/' + actor, tier, biome, i.toString(16).padStart(8, '0'));
            reachable.add(JSON.stringify(familyLook(spec, a)));
          }
        }
      }
    }
    assert.deepEqual(new Set(missing.map(row => JSON.stringify(row))), reachable);
    assert.deepEqual(familyCoverage(spec, [model(spec, { looks:missing })]), { covered:missing, missing:[] });
  }
});

test('a shared regional marking counts once and a neutral coat requires a reachable biome', () => {
  const spec = bindFamily(goblin, { ...goblin.family, regional:{ forest:'dust_coat', ruin:'dust_coat' } }, worldRegistry);
  const { covered, missing } = familyCoverage(spec, [model(spec)]);
  assert.equal(covered.length, 0);
  assert.equal(missing.length, 16);
  assert.ok(missing.every(row => row.regional === 'dust_coat'));
  assert.equal(familyCoverage(slime, [model(slime)]).covered.filter(r => r.rank === 'massive').length, 2);
});

test('ranks and forms cover ordinary looks only, exact tuples never cross-pair their fields', () => {
  const plain = model(goblin);
  const { covered, missing } = familyCoverage(goblin, [plain]);
  assert.equal(covered.length, 8);
  assert.ok(covered.every(row => row.specialty === null && row.regional === null));
  assert.equal(missing.length, 24);
  const mage = { familyId:'goblin', rank:'specialist', specialty:'mage', form:'base', regional:'dust_coat' };
  const heavy = { ...mage, specialty:'heavy', form:'short_ear', regional:null };
  const first = model(goblin, { looks:[mage] }), second = model(goblin, { looks:[heavy] });
  const rows = familyCoverage(goblin, [first, second, first]);
  assert.deepEqual(rows, familyCoverage(goblin, [second, first]));
  assert.equal(rows.covered.length, 10);
  assert.deepEqual(rows.covered.filter(r => r.specialty), [heavy, mage]);
  assert.ok(rows.missing.some(r => r.specialty === 'mage' && r.form === 'short_ear' && r.regional === null));
});

test('invalid metadata and impossible tuples never close gaps or build catalog models', () => {
  const base = model(goblin);
  const row = familyLook(goblin, saved(goblin));
  let built = 0;
  const entries = [
    model(bear), model(goblin, { version:2 }), model(goblin, { ranks:['common','other'] }),
    model(goblin, { forms:['base','base'] }), { ...base, buildVisual:null },
    { ...base, motionProfile:{ archetype:'biped', strideHz:0 } },
    { ...base, availableActions:['idle'] }, { ...base, availableActions:[...base.availableActions, 'fake'] },
    ...[{ familyId:'bear' }, { rank:'absent' }, { specialty:'mage' }, { regional:'desert' },
      { form:'wide' }, { regional:undefined }].map(patch => model(goblin, { looks:[{ ...row, ...patch }] })),
    model(goblin, { looks:[{ rank:'common', form:'base' }] }),
    model(goblin, { forms:['base'], looks:[{ ...row, form:'short_ear' }] }),
  ];
  assert.deepEqual(familyCoverage(goblin, entries), familyCoverage(goblin, []));
  assert.equal(familyCoverage(goblin, [{ ...base, buildVisual() { built++; } }]).covered.length, 8);
  assert.equal(built, 0);
});

test('the registry bear drives real geometry, jaw, paws and stable poses at both LODs', t => {
  assert.equal(pack.packId, bearPack);
  assert.equal(familyCoverage(bear, [bearAsset]).covered.length, 0);
  const entry = model(bear, { ranks:['adult'], forms:['base'] }, bearAsset);
  const a = saved(bear);
  const counts = [], poses = [], handles = [];
  const visuals = new FamilyVisuals({
    resolveEntry:() => entry,
    build(e, ctx) {
      assert.equal(ctx.instanceId, a.actorId);
      assert.equal(ctx.motionProfile, e.motionProfile);
      assert.equal(ctx.availableActions, e.availableActions);
      const h = e.buildVisual(ctx);
      handles.push(h);
      return h;
    },
  });
  for (const lod of [0, 1]) {
    const view = visuals.mount(bear, a, lod);
    t.after(view.dispose);
    const { group, animate, availableActions } = view;
    const handle = handles[lod];
    assert.equal(handle.lodStep, lod + 1);
    assert.deepEqual(availableActions, bear.availableActions);
    let vertices = 0;
    group.traverse(node => {
      if (node.isMesh) vertices += node.geometry.attributes.position.count;
    });
    assert.equal(vertices, handle.stats.vertexCount);
    counts.push(vertices);
    for (const key of availableActions) {
      assert.ok(Object.hasOwn(actionNames, key));
      assert.equal(animate(2, key, { actionElapsed:.2 }), true);
      assert.equal(group.userData.clip, key);
    }
    const jaw = group.getObjectByName('jaw'), paw = group.getObjectByName('foot_FL');
    assert.equal(jaw.parent.name, 'head');
    assert.equal(paw.parent.name, 'leg_FL_lower');
    animate(3, 'attack_bite', { actionElapsed:0 });
    const closed = jaw.rotation.x;
    animate(3.4, 'attack_bite', { actionElapsed:.4 });
    assert.ok(jaw.rotation.x > closed + .5);
    animate(3.59, 'attack_bite', { actionElapsed:.59 });
    assert.ok(jaw.rotation.x < closed + .01);
    animate(4, 'walk', { resetMotion: true });
    const pose = paw.getWorldPosition(new THREE.Vector3());
    // The kernel centers each reduced lattice independently. Compare in bind-root space.
    const root = group.getObjectByName('root');
    assert.deepEqual({ ...root.position }, handle.joints.root.pivotLocal);
    poses.push(root.worldToLocal(pose.clone()));
    assert.equal(animate(4.1, 'walk', { distance:95 }), false);
    assert.deepEqual(paw.getWorldPosition(new THREE.Vector3()), pose);
    animate(4.15, 'walk', { distance:35 });
    assert.notDeepEqual(paw.getWorldPosition(new THREE.Vector3()), pose);
    assert.equal(animate(4.16, 'walk', { distance:35 }), false);
    animate(4, 'walk');
    assert.deepEqual(paw.getWorldPosition(new THREE.Vector3()), pose);
    assert.deepEqual(group.position.toArray(), [0, 0, 0]);
    assert.throws(() => animate(4, 'bite'), /Unsupported/);
    view.dispose();
    assert.equal(handle.disposed, true);
    assert.equal(animate(5, 'walk'), false);
  }
  assert.equal(handles.length, 2);
  assert.ok(counts[0] > counts[1] && counts[1] > 0);
  assert.ok(poses[0].distanceTo(poses[1]) < 1e-12);
});

test('specialists with the same appearance hash keep distinct visible roles in reverse load order', () => {
  const actors = [0, 1, 2, 3].map(i => saved(goblin, 'mob/' + i, 2, 'ruin', 'f0000001'));
  assert.equal(new Set(actors.map(a => a.appearanceHash)).size, 1);
  const looks = actors.map(a => familyLook(goblin, a));
  assert.equal(new Set(looks.map(row => row.specialty)).size, 4);
  const entry = model(goblin, { ranks:['specialist'], forms:['short_ear'], looks });
  const visuals = new FamilyVisuals({ resolveEntry(look) {
    assert.ok(Object.isFrozen(look));
    assert.ok(looks.some(row => row.specialty === look.specialty));
    return entry;
  } });
  function sample(a) {
    const view = visuals.mount(goblin, a, 1);
    try {
      const { group } = view;
      view.animate(8.2, 'attack', { actionElapsed:.37 });
      const head = group.getObjectByName('head');
      const role = specialtyFor(goblin, a.tier, a.actorId);
      assert.equal(head.userData.clip, 'attack');
      assert.equal(head.rotation.x, .37);
      const crest = head.getObjectByName(role), coat = head.getObjectByName('dust_coat');
      assert.ok(crest.parent.position.y > 0 && coat.parent.position.y < 0);
      return [a.actorId, { look:group.userData.familyLook, yaw:head.rotation.y, width:crest.geometry.parameters.width }];
    } finally { view.dispose(); }
  }
  const forward = new Map(actors.map(sample));
  assert.equal(new Set([...forward.values()].map(row => row.width)).size, 4);
  assert.deepEqual(new Map(JSON.parse(JSON.stringify(actors)).reverse().map(sample)), forward);
});

test('changing body shape, rank or outfit replaces only that instance on the next mount', t => {
  const entry = model(goblin);
  let projected = 0, released = 0;
  const visuals = new FamilyVisuals({
    resolveEntry:() => entry,
    wear(itemId, ctx) {
      assert.equal(ctx.mode, 'wearable');
      assert.equal(ctx.archetype, 'biped');
      assert.deepEqual(ctx.socketIds, ['hat']);
      assert.ok(Object.isFrozen(ctx.appearance.equippedIds));
      const cap = prop(itemId, ctx.channels);
      projected++;
      return { itemId, socketId:'hat', group:cap.group, dispose() { released++; cap.dispose(); } };
    },
  });
  const alice = saved(goblin, 'a', 0, 'forest', '00000000', ['cap']);
  const bob = saved(goblin, 'b', 0, 'forest', '00000000', ['cap']);
  const a = visuals.mount(goblin, alice, 0), b = visuals.mount(goblin, bob, 0);
  t.after(a.dispose);
  t.after(b.dispose);
  const cap = b.group.getObjectByName('cap');
  assert.notEqual(a.group.getObjectByName('cap'), cap);
  assert.equal(cap.parent.parent.parent, b.group.getObjectByName('head'));
  b.animate(3, 'walk');
  const direction = cap.getWorldQuaternion(new THREE.Quaternion());
  b.animate(4, 'walk');
  assert.notDeepEqual(cap.getWorldQuaternion(new THREE.Quaternion()), direction);
  a.dispose();
  a.dispose();
  assert.equal(released, 1);
  const changed = saved(goblin, 'a', 1, 'forest', '00000001');
  const next = visuals.mount(goblin, changed, 1);
  t.after(next.dispose);
  assert.notEqual(alice.appearanceHash, changed.appearanceHash);
  assert.equal(next.group.getObjectByName('cap'), undefined);
  assert.equal(next.group.getObjectByName('head').position.y, 1.3);
  assert.equal(next.group.getObjectByName('ear').geometry.parameters.width, .08);
  assert.equal(b.group.getObjectByName('ear').geometry.parameters.width, .16);
  assert.equal(b.group.getObjectByName('cap'), cap);
  assert.equal(projected, 2);
  b.dispose();
  assert.equal(released, 2);
});

test('a beast uses its own live parent bone and local socket, never an absent human spine', t => {
  const entry = model(bear, {}, bearAsset);
  const a = saved(bear, 'bear/1', 0, 'forest', '00000000', ['badge', 'collar']);
  const released = [];
  const view = new FamilyVisuals({
    resolveEntry:() => entry,
    wear(itemId, ctx) {
      assert.equal(ctx.archetype, 'quadruped');
      assert.deepEqual(ctx.socketIds, ['head']);
      assert.equal(ctx.lodLevel, 1);
      const item = prop(itemId, ctx.channels);
      return { itemId, group:item.group, socketId:itemId === 'badge' ? 'chest' : 'head',
        dispose() { released.push(itemId); item.dispose(); } };
    },
  }).mount(bear, a, 1);
  t.after(view.dispose);
  const { group } = view, head = group.getObjectByName('head');
  const collar = group.getObjectByName('collar');
  assert.equal(collar.parent.parent.parent, head);
  assert.equal(group.getObjectByName('badge'), undefined);
  assert.deepEqual(released, ['badge']);
  assert.deepEqual(group.userData.missingEquipment.map(x => x.itemId), ['badge']);
  group.scale.set(1.1, .9, 1.2);
  view.animate(.4, 'attack_bite', { actionElapsed:.4 });
  const socket = entry.creatureMeta.sockets.find(s => s.socketId === 'head');
  const world = head.localToWorld(new THREE.Vector3().copy(socket.position));
  assert.ok(collar.getWorldPosition(new THREE.Vector3()).distanceTo(world) < 1e-10);
  assert.ok(collar.getWorldScale(new THREE.Vector3()).distanceTo(new THREE.Vector3(1, 1, 1)) < 1e-10);
  view.dispose();
  assert.deepEqual(released, ['badge', 'collar']);
});

test('a missing form can use the same rank, specialty and region without claiming coverage', t => {
  const a = saved(goblin, 'mob/1', 2, 'ruin', 'ffffffff');
  const requested = familyLook(goblin, a), base = { ...requested, form:'base' };
  const entry = model(goblin, { forms:['base'], looks:[base] });
  const calls = [];
  const view = new FamilyVisuals({ resolveEntry(look) {
    calls.push(look);
    return look.form === 'base' ? entry : null;
  } }).mount(goblin, a, 0);
  t.after(view.dispose);
  assert.deepEqual(calls, [requested, base]);
  assert.deepEqual(view.group.userData.requestedLook, requested);
  assert.deepEqual(view.group.userData.familyLook, base);
  assert.equal(view.group.getObjectByName('ear').geometry.parameters.width, .16);
  assert.ok(familyCoverage(goblin, [entry]).missing.some(row => row.form === requested.form &&
    row.specialty === requested.specialty && row.regional === requested.regional));
  assert.deepEqual(familyLook(goblin, a), requested);
});

test('unresolved looks, wrong families, ranks, specialties and regions fail before building', () => {
  let builds = 0;
  const a = saved(goblin, 'mob/1', 2, 'ruin');
  const look = familyLook(goblin, a);
  for (const entry of [null, model(bear), model(goblin), model(goblin, { ranks:['veteran'] }),
    model(goblin, { looks:[{ ...look, regional:null }] }),
    model(goblin, { looks:[{ ...look, specialty:'heavy' }] }),
    model(goblin, { looks:[{ ...look, form:'short_ear' }] }),
    model(goblin, { looks:[{ ...look, rank:'common' }] })]) {
    const visuals = new FamilyVisuals({ resolveEntry:() => entry, build() { builds++; } });
    assert.throws(() => visuals.mount(goblin, a, 0), /family model|family mismatch|tuple/);
  }
  assert.equal(builds, 0);
});

test('an incompatible save, duplicate equipment or unsupported LOD never reaches selection', () => {
  const a = saved(goblin);
  let resolutions = 0;
  const visuals = new FamilyVisuals({ resolveEntry() { resolutions++; } });
  for (const change of [{ speciesId:bear.speciesId }, { tier:5 }, { biomeId:'ocean' }, { morphHash:'1' },
    { paletteId:'invented' }, { appearanceHash:'bad' }, { equippedIds:['cap'] }, { equippedIds:null }]) {
    assert.throws(() => visuals.mount(goblin, { ...a, ...change }, 0), /appearance/);
  }
  assert.throws(() => visuals.mount(goblin, saved(goblin, 'a', 0, 'forest', '00000000', ['x','x'])), /equipment/);
  for (const lod of [-1, 2, '1', NaN]) assert.throws(() => visuals.mount(goblin, a, lod), /LOD/);
  assert.equal(resolutions, 0);
});

test('missing gear, an adapter error, wrong identity and a display stand degrade without granting actions', t => {
  const gear = ['absent', 'broken', 'cap', 'display', 'extra'];
  const a = { ...saved(goblin, 'player', 0, 'forest', '00000000', gear), privateOwner:'keep' };
  const before = structuredClone(a);
  let disposed = 0;
  const calls = [];
  const entry = { ...model(goblin), availableActions:[...goblin.availableActions, 'swim'] };
  const view = new FamilyVisuals({
    resolveEntry:() => entry,
    wear(itemId, ctx) {
      calls.push([itemId, Object.keys(ctx.appearance), Object.isFrozen(ctx.appearance.equippedIds)]);
      if (itemId === 'absent') return null;
      if (itemId === 'broken') throw Error('Unavailable costume');
      if (itemId === 'extra') ctx.appearance.equippedIds.push('other');
      const item = prop(itemId === 'display' ? '__display_stand' : 'cap', ctx.channels);
      return { itemId:itemId === 'cap' ? 'wrong' : itemId, group:item.group, socketId:'hat',
        availableActions:['swim'], dispose() { disposed++; item.dispose(); } };
    },
  }).mount(goblin, a, 0);
  t.after(view.dispose);
  assert.deepEqual(a, before);
  assert.deepEqual(calls, gear.map(id => [id, Object.keys(saved(goblin)), true]));
  assert.deepEqual(view.group.userData.missingEquipment.map(row => row.itemId), gear);
  assert.equal(disposed, 2);
  assert.deepEqual(view.availableActions, goblin.availableActions);
  assert.ok(Object.isFrozen(view.availableActions));
  assert.throws(() => view.animate(1, 'swim'), /Unsupported/);
  assert.equal(view.animate(2, 'walk'), true);
  assert.equal(view.group.getObjectByName('__display_stand'), undefined);
  assert.equal(view.group.getObjectByName('cap'), undefined);
});

test('missing declarations, missing actual clips and unusable rigs release the rejected handle exactly once', () => {
  const valid = model(goblin);
  const less = valid.availableActions.filter(key => key !== 'death');
  for (const [patch, change, reason] of [
    [{ availableActions:less }, {}, /declared clip/],
    [{ availableActions:[...valid.availableActions, 'invented'] }, {}, /declared clip/],
    [{}, { availableActions:less }, /model clip/],
    [{}, { animate:null }, /locomotor/],
    [{ motionProfile:{ archetype:'aquatic' } }, {}, /locomotor/],
    [{}, { archetype:'quadruped' }, /locomotor/],
    [{}, { motionProfile:{ archetype:'aquatic' } }, /locomotor/],
    [{}, { assetId:'unrelated' }, /model instance/],
    [{}, { group:null }, /group/],
    [{}, { group:new THREE.Group() }, /group/],
    [{}, { bindMotion:() => ({}) }, /pose binding/],
  ]) {
    let disposed = 0, projections = 0;
    const visuals = new FamilyVisuals({
      resolveEntry:() => ({ ...valid, ...patch }),
      build(entry, ctx) {
        const h = entry.buildVisual(ctx);
        return { ...h, ...change, dispose() { h.dispose(); disposed++; } };
      },
      wear() { projections++; },
    });
    assert.throws(() => visuals.mount(goblin, saved(goblin, 'a', 0, 'forest', '00000000', ['cap']), 0), reason);
    assert.equal(disposed, 1);
    assert.equal(projections, 0);
  }
});

test('the legacy gel exemplar cannot stand in for missing routine clips at either detail level', t => {
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const entry = model(slime, {}, { id:'exemplar_slime', buildVisual:buildSlimeExemplar });
  const visuals = new FamilyVisuals({ resolveEntry:() => entry, channels });
  for (const lod of [0, 1]) {
    assert.throws(() => visuals.mount(slime, saved(slime), lod), /missing model clip/);
    assert.equal(channels.disposed, false);
  }
});

test('unloading one actor releases its copied buffers while another keeps the same shared materials', t => {
  const channels = new SpecialMaterialChannels();
  t.after(() => channels.dispose());
  const entry = model(bear, { ranks:['adult'], forms:['base'] }, bearAsset);
  const visuals = new FamilyVisuals({ resolveEntry:() => entry, channels });
  const a = visuals.mount(bear, saved(bear, 'one'), 0);
  const b = visuals.mount(bear, saved(bear, 'two'), 1);
  t.after(a.dispose);
  t.after(b.dispose);
  const scene = new THREE.Group();
  scene.add(a.group, b.group);
  const first = a.group.getObjectByName('jaw').children[0];
  const second = b.group.getObjectByName('jaw').children[0];
  assert.notEqual(first.geometry, second.geometry);
  assert.equal(first.material, second.material);
  let mat = 0, near = 0, far = 0;
  first.material.addEventListener('dispose', () => mat++);
  first.geometry.addEventListener('dispose', () => near++);
  second.geometry.addEventListener('dispose', () => far++);
  a.dispose();
  a.dispose();
  assert.deepEqual([mat, near, far], [0, 1, 0]);
  assert.equal(a.group.parent, null);
  assert.equal(b.group.parent, scene);
  assert.equal(b.animate(1, 'attack_bite', { actionElapsed:.4 }), true);
  assert.equal(channels.get('opaque_voxel'), second.material);
  b.dispose();
  assert.equal(scene.children.length, 0);
  assert.deepEqual([mat, near, far], [0, 1, 1]);
  channels.dispose();
  assert.equal(mat, 1);
});

test('malformed, detached and ambiguous sockets skip the item without guessing a new anchor', t => {
  const anchor = { socketId:'pin', parentBoneId:'head', position:{ x:0, y:0, z:.1 } };
  const entry = { ...model(goblin), creatureMeta:{ sockets:[null, anchor, anchor,
    { ...anchor, socketId:'blank', position:null }, { ...anchor, socketId:'bad', localMatrix:[1] }] } };
  let calls = 0;
  const view = new FamilyVisuals({
    resolveEntry:() => entry,
    build(e, ctx) {
      const handle = e.buildVisual(ctx);
      handle.sockets = { hat:new THREE.Group(), other:handle.group };
      return handle;
    },
    wear() { calls++; },
  }).mount(goblin, saved(goblin, 'a', 0, 'forest', '00000000', ['cap']));
  t.after(view.dispose);
  assert.equal(calls, 0);
  assert.equal(view.group.userData.missingEquipment[0].itemId, 'cap');
  assert.equal(view.animate(1, 'idle'), true);
});

test('WildernessStream consumes the mounted group, timeline seconds, idle guard and disposal directly', t => {
  const entry = model(goblin);
  const visuals = new FamilyVisuals({ resolveEntry:() => entry });
  const game = {
    seed:7, combat:{ inCombat:false }, worldEntities:[],
    _spawnUnitEntity(unit) {
      const ent = { id:unit.id, unit, mesh:new THREE.Group() };
      this.worldEntities.push(ent);
      return ent;
    },
  };
  const stream = new WildernessStream(game, {
    makeMonster:() => ({ maxHp:10, position:new THREE.Vector3() }),
    buildMonster:a => visuals.mount(goblin, a, 0),
  });
  t.after(() => stream.dispose());
  const a = saved(goblin);
  stream.spawn({ actorId:a.actorId, appearance:a, hpRatio:1, availableActions:goblin.availableActions,
    parts:goblin.parts, brokenParts:[], equippedIds:[] });
  const [entity] = game.worldEntities;
  const view = entity.campVisual, head = view.group.getObjectByName('head');
  assert.equal(view.group.parent, entity.mesh);
  assert.equal(head.userData.entity, entity);
  stream.animate(.016, 1, [{ actorId:a.actorId, clip:'attack_charge', elapsedMs:375 }]);
  assert.equal(head.userData.clip, 'attack_charge');
  assert.equal(head.rotation.x, .375);
  stream.animate(.016, 2, [{ actorId:a.actorId, clip:'fly_glide', elapsedMs:0 }]);
  assert.equal(head.userData.clip, 'idle');
  entity.unit.hp = 0;
  stream.animate(.016, 3, []);
  assert.equal(head.userData.clip, 'death');
  stream.remove(a.actorId);
  assert.equal(view.group.parent, null);
  assert.equal(game.worldEntities.length, 0);
  assert.equal(view.animate(4), false);
});
