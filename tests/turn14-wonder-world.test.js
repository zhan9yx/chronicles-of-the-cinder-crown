import test from 'node:test';
import assert from 'node:assert/strict';
import { Scene } from 'three';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import { UnifiedOpenWorldDirector, validateWonderSave } from '../src/world/UnifiedOpenWorldDirector.js';
import { SurfaceFlags } from '../src/physics/SpatialWorld.js';
import { captureServices, restoreServices } from '../src/app/SessionServices.js';
import { createWonderWorld } from '../src/world/wonders/WonderWorld.js';
import {
  buildGeologicalWonderVolume, calibrateGeologicalWondersWithMacroWorld as calibrate,
} from '../src/world/expansions/NaturalBiomesAndWonders.js';

const seed = 'CINDER-7042-GORGE';
const macroGraph = MacroWorldGraph.getShared(seed);
const opts = { seed, macroGraph, fastBoot: true, primeInitialChunks: false,
  enableFauna: false, enableNeutralEnclaves: false, enableHostileDomains: false,
  enableScenicArchitecture: false, enablePackWorldHydrator: false, enableLiveCaravanTraffic: false };
const open = (t, options = {}) => {
  const scene = new Scene();
  const director = new UnifiedOpenWorldDirector({ ...opts, scene, ...options });
  director.spatialWorld.attachSurfaceProvider(director.chunkStreamer.surfaceRegistry);
  t.after(() => director.dispose());
  return director;
};
const byKind = (director, kind) => director.wonders.find(w => w.site?.kind === kind);
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-5, a + ' != ' + b);
const tile = (w, x = w.x, z = w.z) => [Math.floor(x / 16), Math.floor(z / 16)];
const mesh = (record, name) => record.group.getObjectByName(name).geometry;

test('real director isolates worlds, rejects protected candidates and uses one seed for old-route floors', t => {
  const a = open(t);
  const before = a.serializeWonders();
  const b = open(t, { seed: 'coast', macroGraph: MacroWorldGraph.getShared('coast') });
  assert.notEqual(b.wonderIdentity.digest, a.wonderIdentity.digest);
  assert.deepEqual(a.serializeWonders(), before);
  assert.deepEqual(a.wonderWorld.rejected, [
    { id: 'wonder_azure_tide_sea_arch', reason: 'protected' },
    { id: 'wonder_redmesa_sky_arch_bridge', reason: 'settlement' },
  ]);
  assert.equal(a.wonders.length, 43);
  assert.equal(a.horizonSkirt.wonderWorld, a.wonderWorld);
  assert.equal(a.proceduralRoadside.wonders, a.wonders);
  const table = new Map(calibrate(macroGraph).map(row => [row.id, row]));
  for (const row of a.wonders) {
    assert.deepEqual(row.worldPos, table.get(row.id).worldPos);
    assert.notEqual(row.worldPos, table.get(row.id).worldPos);
    if (row.site) {
      assert.equal(row.plan.seed, row.seed);
      assert.equal(row.plan.seed, row.site.seed);
      assert.deepEqual(row.floors, []);
    } else assert.deepEqual(buildGeologicalWonderVolume(row).floors, row.floors);
  }
  const w = a.wonders.find(row => row.archetype === 'basalt_hex_pillars');
  const mounted = a._materializeWonderNow(w);
  assert.deepEqual(mounted.group.userData.floors, w.floors);
  assert.equal(a._unloadWonderNow(w.id), true);
  assert.notDeepEqual(byKind(a, 'arch').plan.features.coral, byKind(b, 'arch').plan.features.coral);
});

test('capture and reload preserve both generations and a damaged snapshot never creates a replacement site', t => {
  const a = open(t);
  const state = captureServices({ worldDirector: a }).wonders;
  assert.deepEqual(state, a.serializeWonders());
  assert.equal(state.generatorVersion, 2);
  const b = open(t, { wonderState: JSON.parse(JSON.stringify(state)) });
  assert.deepEqual(b.wonderIdentity, a.wonderIdentity);
  for (const w of a.wonders.filter(row => row.site)) {
    const other = b.wonders.find(row => row.id === w.id);
    assert.deepEqual(other.plan, w.plan);
    assert.deepEqual(other.watercourse, w.watercourse);
  }
  const reload = state => createWonderWorld({ state, macroWorld: macroGraph, worldSeed: seed, seedInt: a.seedInt });
  const old = reload(null);
  t.after(old.dispose);
  assert.deepEqual(old.placements.map(row => row.worldPos), calibrate(null).map(row => row.worldPos));
  assert.equal(old.fields.size, 0);
  const again = reload(old.serialize());
  t.after(again.dispose);
  assert.deepEqual(again.identity, old.identity);
  assert.equal(old.identity.generatorVersion, 1);
  assert.throws(() => reload({ ...state, worldSeed: 'other' }));
  assert.throws(() => reload({ ...state, generatorVersion: 3 }));
  const corrupt = structuredClone(state);
  corrupt.sites.find(row => row.kind === 'arch').seed++;
  assert.throws(() => reload(corrupt));
  validateWonderSave(seed,state);
  assert.throws(()=>validateWonderSave(seed,corrupt));
  const target={worldDirector:a,seed};
  assert.throws(()=>restoreServices(target,{wonders:corrupt}),/Session restore rejected/);
  assert.deepEqual(a.serializeWonders(),state);
  const duplicate = structuredClone(state);
  duplicate.sites[1] = duplicate.sites[0];
  assert.throws(() => reload(duplicate));
  const collision = structuredClone(state);
  collision.sites[1].center = collision.sites[0].center;
  assert.throws(() => reload(collision));
  const dry = structuredClone(state);
  dry.sites.find(row => row.kind === 'gorge').profile.waterY = null;
  assert.throws(() => reload(dry));
});

test('real sea arch spans, tidal water, capsule sweep, roof, and leased far tiles survive travel', async t => {
  const d = open(t), w = byKind(d, 'arch'), s = d.chunkStreamer;
  const { x, z, plan } = w;
  const [dx, dz] = plan.features.axisXZ;
  const y = plan.features.waterY, c = d.wonderWorld.column(x, z);
  const roof = c.runs[1];
  assert.equal(d.sampleWorldTerrainAt(x, z).waterType, 'ocean');
  assert.equal(d.samplePlantTerrain(x, z), null);
  assert.ok(roof.bottomY > y + 1.8 && c.groundY < y);
  near(d.getWalkableY(x, z, y), y);
  assert.equal(d.isWalkable(x, z, y), false);
  assert.equal(d.getWalkableY(x, z, roof.topY), roof.topY);
  const capsule = { radius: 0.30, height: 1.75, skin: 0.015 };
  assert.equal(d.spatialWorld.sweepCapsule({ x: x - 4 * dx, y, z: z - 4 * dz }, capsule,
    { x: 8 * dx, y: 0, z: 8 * dz }, 0), null);
  const wall = d.spatialWorld.sweepCapsule({ x, y, z }, capsule, { x: 6 * dz, y: 0, z: -6 * dx }, 0);
  assert.ok(wall && wall.toi > 0 && wall.toi < 1);
  assert.ok(d.spatialWorld.raycast({ x, y, z }, { x: 0, y: 1, z: 0 }, 15).colliderId.includes(w.id));
  assert.equal(d.spatialWorld.raycast({ x, y, z }, { x: 0, y: 1, z: 0 }, 15, { domainId: 1 }), null);
  d._streamTimeSlicedExpansions(x, z, 1);
  const rec = await d._materializeWonderNow(w);
  assert.equal(rec.group.parent, d.wonderGroup);
  assert.equal(rec.group.userData.seed, plan.seed);
  const key = tile(w).join(',');
  const proxy = rec.group.children.find(node => node.userData.chunkKey === key);
  assert.ok(proxy.visible);
  let released = 0;
  proxy.children[0].geometry.addEventListener('dispose', () => released++);
  const chunk = s.buildChunkNow(...tile(w));
  assert.equal(proxy.visible, false);
  assert.ok(mesh(chunk, 'chunk_solid').attributes.position.count > 0);
  const tide = mesh(chunk, 'chunk_water_and_waterfalls').attributes.uv;
  for (let i = 0; i < tide.count; i++) assert.ok(tide.getY(i) < 9.5);
  const layers = s.surfaceRegistry.getSpansAt(x, z);
  assert.equal(layers.length, 3);
  near(layers[0].topY, c.groundY);
  near(layers[1].topY, y);
  assert.equal(layers[1].flags, SurfaceFlags.WATER);
  assert.equal(layers[2].bottomY, roof.bottomY);
  assert.equal(layers[2].topY, roof.topY);
  assert.equal(d.queryWalkableSupport({ x, z, feetY: roof.topY }).surfaceY, roof.topY);
  assert.equal(d.spatialWorld._collectCandidateSurfaceSpans(x, z, 0, 0).length, 3);
  s.unloadChunk(key);
  assert.ok(proxy.visible);
  const rebuilt = d.wonderWorld.column(x, z);
  assert.notEqual(rebuilt, c);
  assert.deepEqual(rebuilt, c);
  assert.equal(d.queryWalkableSupport({ x, z, feetY: roof.topY }).surfaceY, roof.topY);
  d._unloadDistantExpansions(0, 0);
  assert.equal(d._unloadWonderNow(w.id), false);
  assert.equal(released, 1);
  const late = d._materializeWonderNow(w);
  d._unloadDistantExpansions(0, 0);
  const reenter = d._materializeWonderNow(w);
  assert.equal(await late, null);
  const again = await reenter;
  assert.notEqual(again.group, rec.group);
  assert.equal(again.group.userData.seed, plan.seed);
  assert.equal(d.wonderGroup.children.length, 1);
  const replacement = again.group.children.find(node => node.userData.chunkKey === key);
  s.buildChunkNow(...tile(w));
  assert.equal(replacement.visible, false);
  s.unloadChunk(key);
  assert.equal(replacement.visible, true);
});

test('disposing a director with pending relief cannot resurrect geometry or disturb a second session', async t => {
  const a = new UnifiedOpenWorldDirector({ ...opts, scene: new Scene() });
  const b = open(t);
  const w = byKind(a, 'mesa');
  const first = a._materializeWonderNow(w);
  const second = b._materializeWonderNow(byKind(b, 'mesa'));
  a.dispose();
  assert.equal(await first, null);
  assert.equal(a.wonderGroup.children.length, 0);
  assert.equal(a.wonderWorld.column(w.x, w.z), null);
  const rec = await second;
  assert.equal(rec.group.parent, b.wonderGroup);
  assert.equal(b.loadedWonders.size, 1);
});

function seam(chunk, xBoundary, boundary) {
  const { position, normal, uv, aWaterDepth } = mesh(chunk, 'chunk_water_and_waterfalls').attributes;
  const out = [];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i) + chunk.cx * 16, z = position.getZ(i) + chunk.cz * 16;
    if ((xBoundary ? x : z) === boundary) {
      out.push([x, position.getY(i), z, normal.getX(i), normal.getY(i), normal.getZ(i),
        uv.getX(i), uv.getY(i), aWaterDepth.getX(i)]);
    }
  }
  return out;
}

test('real gorge water reaches its outlet across reversed chunks with one matching mesh and support', t => {
  const d = open(t), s = d.chunkStreamer;
  for (const w of d.wonders.filter(row => row.site?.kind === 'gorge')) {
    const { sections, landings } = w.watercourse;
    assert.ok(landings.length >= 2);
    let previous = Infinity, crossing;
    for (const [index, { at: [x, y, z] }] of sections.entries()) {
      const current = tile(w, x, z);
      if (index > 0 && !crossing) {
        const [px,,pz] = sections[index - 1].at;
        const before = tile(w, px, pz);
        if (current.join() !== before.join()) crossing = [before, current];
      }
      assert.ok(y <= previous);
      previous = y;
      const sample = d.samplePlantTerrain(x, z);
      assert.ok(sample.groundY < sample.waterY);
      near(sample.waterY, d.sampleWorldTerrainAt(x, z).waterY);
    }
    const [a, b] = crossing;
    const field = d.wonderWorld.fields.get(w.id);
    const [dx, dz] = w.plan.features.axisXZ;
    assert.equal(field.waterVertex(w.x + dz * 8, w.z - dx * 8), null);
    const xBoundary = a[0] !== b[0], axis = xBoundary ? 0 : 1;
    const boundary = 16 * Math.max(a[axis], b[axis]);
    function build(order) {
      const results = order.map(coord => s.buildChunkNow(...coord));
      let disposed = 0;
      let steep = 0;
      for (const chunk of results) {
        const water = chunk.group.getObjectByName('chunk_water_and_waterfalls');
        assert.notEqual(water.material, s.waterMaterial);
        assert.equal(water.material.uniforms.uTime, s.waterMaterial.uniforms.uTime);
        assert.deepEqual(water.material.uniforms.uFlowDir.value.toArray(), [dx, dz]);
        water.material.addEventListener('dispose', () => disposed++);
        const { uv, normal } = water.geometry.attributes;
        for (let i = 0; i < uv.count; i++) {
          assert.ok(uv.getY(i) >= 0 && uv.getY(i) <= 1);
          if (normal.getY(i) < 0.82) steep++;
        }
      }
      assert.ok(steep > 0);
      const edges = results.map(chunk => seam(chunk, xBoundary, boundary));
      assert.ok(edges[0].length > 1);
      assert.deepEqual(edges[0], edges[1]);
      for (const { at: [x,,z] } of sections) {
        if (!s.surfaceRegistry.hasChunkAt(x, z)) continue;
        const spans = s.surfaceRegistry.getSpansAt(x, z);
        assert.equal(spans.length, 2);
        near(spans[0].topY, d.samplePlantTerrain(x, z).groundY);
        near(spans[1].topY, d.samplePlantTerrain(x, z).waterY);
      }
      for (const chunk of results) s.unloadChunk(chunk.key);
      assert.equal(disposed, 2);
      return edges[0];
    }
    assert.deepEqual(build([a, b]), build([b, a]));
  }
});

test('a grounded capsule walks the length of both gorge banks past the falls, uphill and downhill', t => {
  const d = open(t);
  for (const w of d.wonders.filter(row => row.site?.kind === 'gorge')) {
    const { halfWidthM, axisXZ: [dx, dz] } = w.plan.features;
    for (const side of [1, -1]) {
      const offset = side * 0.40 * halfWidthM;
      const path = w.watercourse.sections.map(({ at: [x,,z] }) =>
        ({ x: x + dz * offset, z: z - dx * offset }));
      if (side < 0) path.reverse();
      const first = path[0];
      const actor = { ...first, y: d.getWalkableY(first.x, first.z), grounded: true };
      const startY = actor.y;
      for (const { x, z } of path) {
        const y = d.getWalkableY(x, z, actor.y);
        assert.ok(Math.abs(y - actor.y) <= 0.30);
        assert.equal(d.wonderWorld.column(x, z).waterY, null);
        assert.ok(d.isWalkable(x, z, y));
        assert.equal(d.queryWalkableSupport({ x, z, feetY: actor.y })?.surfaceY, y);
        d.moveCharacterCapsule(actor, { x: x - actor.x, z: z - actor.z },
          { inputIsDelta: true, persistGroundingContext: false });
        assert.equal(actor.grounded, true);
        near(actor.x, x);
        near(actor.z, z);
        near(actor.y, y);
      }
      assert.ok(side * (startY - actor.y) > 1);
    }
  }
});

test('negative-coordinate mesa shares rendered terrain and walkability across detailed and reduced meshes', t => {
  const d = open(t), s = d.chunkStreamer, w = byKind(d, 'mesa');
  const [cx, cz] = tile(w);
  const x = w.x + 0.125, z = w.z + 0.125;
  const top = d.wonderWorld.column(x, z).groundY;
  assert.ok(top > w.y + 2);
  const nearTile = s.buildChunkNow(cx, cz);
  const at = Math.floor((z - cz * 16) * 4) * 64 + Math.floor((x - cx * 16) * 4);
  assert.equal(nearTile.supportData.renderedSurfaceY[at], top);
  assert.equal(d.navGrid.getWalkableY(x, z), top);
  assert.ok(d.navGrid.isWalkable(x, z, top));
  const reduced = s.buildChunkDataPure({ cx, cz, lod: 1 });
  assert.equal(reduced.surfaceSpans.topY[reduced.surfaceSpans.offsets[at]], top);
  assert.equal(reduced.surfaceSpans.flags[reduced.surfaceSpans.offsets[at]], SurfaceFlags.WALKABLE);
});

test('the streamer builds session terrain before a stale worker mesh can occupy its tile', t => {
  const d = open(t), s = d.chunkStreamer, w = byKind(d, 'arch');
  const [cx, cz] = tile(w), key = [cx, cz].join(',');
  const workerPool = { updateObserver() {}, submitChunk() { assert.fail('no placement snapshot'); } };
  s.enableWorkerStreaming({ workerPool });
  s.pendingQueue.unshift({ key, cx, cz });
  s.pendingSet.add(key);
  s._pumpAsyncWorkerStreaming(w.x, w.z);
  assert.ok(!s.pendingSet.has(key));
  assert.equal(s.surfaceRegistry.getSpansAt(w.x, w.z).length, 3);
  const real = s.loadedChunks.get(key);
  let disposed = 0;
  const stale = { dispose() { disposed++; } };
  const result = s.mountChunkFromWorkerResult({ key, cx, cz, epoch: s.streamingEpoch },
    { solidGeometry: stale, waterGeometry: stale });
  assert.equal(result, null);
  assert.equal(disposed, 2);
  assert.equal(s.loadedChunks.get(key), real);
});
