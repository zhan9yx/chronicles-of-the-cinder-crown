import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { Group } from 'three';
import { createRuntimePackLoader } from '../src/core/asset_runtime/RuntimePackLoader.js';
import { KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { inspectSurfaceSpec } from '../src/core/asset_runtime/SurfaceSpec.js';

const TARGET_PACKS = Object.freeze([
  'pack_c11_carriages_ships_and_airships',
  'pack_c2_maritime_vessels_islands',
  'pack_c3_culture_greyharbor_south',
  'pack_c3_culture_pelagic_eight_isles',
  'pack_c6_wow_mounts_caravans_companions',
]);

const EXPECTED_FIXED_ENTRIES = Object.freeze([
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_gilded_noble_carriage', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_gilded_noble_carriage.js', ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_double_row_stagecoach', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_double_row_stagecoach.js', ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_northern_dog_timber_sled', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_northern_dog_timber_sled.js', ['kp_sled_runner_l', 'kp_sled_runner_r', 'kp_harness_yoke']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_ironthorn_heavy_caisson', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_ironthorn_heavy_caisson.js', ['kp_wheel_fl', 'kp_wheel_fr', 'kp_wheel_rl', 'kp_wheel_rr']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_greysail_brigantine_clipper', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_greysail_brigantine_clipper.js', ['rudder_blade', 'helm_wheel', 'capstan_wheel']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_oceangoing_threemast_galleon', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_oceangoing_threemast_galleon.js', ['galleon_helm_wheel', 'galleon_rudder']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_northland_keel_longship', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_northland_keel_longship.js', ['steering_oar_node']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_catamaran_coral_fishingboat', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_catamaran_coral_fishingboat.js', ['helm_wheel_node', 'rudder_port', 'rudder_starboard']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_canopied_blackawn_ferry', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_canopied_blackawn_ferry.js', ['stern_sweep_oar', 'rudder_blade']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_lighthouse_patrol_cutter', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_lighthouse_patrol_cutter.js', ['kp_cutter_rudder', 'kp_cutter_helm_wheel']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_steam_paddlewheel_riverboat', 'src/content/packs/maritime/carriages_ships_and_airships/p3a_steam_paddlewheel_riverboat.js', ['stern_paddlewheel']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_twinprop_magitech_airship', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_twinprop_magitech_airship.js', ['port_magitech_propeller', 'starboard_magitech_propeller', 'aft_magitech_rudder']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_striped_silk_aerostat', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_striped_silk_aerostat.js', ['aft_silk_rudder', 'ballast_winch_drum']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_biplane_balsa_patrolcraft', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_biplane_balsa_patrolcraft.js', ['nose_propeller', 'helm_yoke', 'tail_rudder']],
  ['pack_c11_carriages_ships_and_airships', 'c11_veh_highalt_sounding_aerostat', 'src/content/packs/maritime/carriages_ships_and_airships/standalone/w7_vessel_c11_veh_highalt_sounding_aerostat.js', ['aft_wind_rudder', 'sounding_winch_drum']],
  ['pack_c2_maritime_vessels_islands', 'c2_sea_vessel_river_twin_oar_skiff', 'src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_river_twin_oar_skiff.js', ['oar_port', 'oar_starboard', 'rudder_tiller']],
  ['pack_c2_maritime_vessels_islands', 'c2_sea_vessel_greyharbor_lateen_caravel', 'src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_greyharbor_lateen_caravel.js', ['kp_caravel_helm', 'kp_caravel_hatch']],
  ['pack_c2_maritime_vessels_islands', 'c2_sea_vessel_morningstar_royal_square_brig', 'src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_morningstar_royal_square_brig.js', ['kp_brig_helm_wheel', 'kp_brig_cargo_hatch']],
  ['pack_c2_maritime_vessels_islands', 'c2_sea_vessel_emeraldbough_heartwood_trimaran', 'src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_emeraldbough_heartwood_trimaran.js', ['kp_tri_rudder', 'kp_tri_hatch']],
  ['pack_c2_maritime_vessels_islands', 'c2_sea_vessel_ironthorn_icebreaker_longship', 'src/content/packs/maritime/standalone/w7_vessel_c2_sea_vessel_ironthorn_icebreaker_longship.js', ['kp_longship_rudder', 'kp_longship_hatch']],
  ['pack_c3_culture_greyharbor_south', 'c3_gh_vessel_spice_clipper_schooner', 'src/content/packs/cultures/kingdom_greyharbor_south/standalone/w7_vessel_c3_gh_vessel_spice_clipper_schooner.js', ['clipper_helm_wheel', 'clipper_rudder']],
  ['pack_c3_culture_pelagic_eight_isles', 'c3_pi_vessel_outrigger_crabclaw_proa', 'src/content/packs/cultures/pelagic_eight_isles/standalone/w7_vessel_c3_pi_vessel_outrigger_crabclaw_proa.js', ['proa_steering_paddle']],
  ['pack_c6_wow_mounts_caravans_companions', 'c6_mnt_aether_sky_skiff', 'src/content/packs/pets/wow_mounts_caravans_companions/standalone/w7_vessel_c6_mnt_aether_sky_skiff.js', ['aether_stern_rudder', 'aether_capstan_winch']],
]);

function readPosOffset(pos) {
  if (!pos) return [0, 0, 0];
  if (Array.isArray(pos)) return [pos[0] ?? 0, pos[1] ?? 0, pos[2] ?? 0];
  return [pos.x ?? 0, pos.y ?? 0, pos.z ?? 0];
}

function hydrateNodeTree(node) {
  const g = new Group();
  g.name = node?.name || '';
  const [px, py, pz] = readPosOffset(node?.position);
  g.position.set(px, py, pz);
  for (const ch of node?.children ?? []) {
    if (!ch || typeof ch !== 'object') continue;
    g.add(hydrateNodeTree(ch));
  }
  return g;
}

function countNonRootNamed(root, name) {
  let count = 0;
  let last = null;
  root.traverse((obj) => {
    if (obj !== root && obj.name === name) {
      count += 1;
      last = obj;
    }
  });
  return { count, node: last };
}

function measureWorldTree(node, ox = 0, oy = 0, oz = 0, seen = new Set(), out = null) {
  const acc = out || {
    minX: Infinity, minY: Infinity, minZ: Infinity,
    maxX: -Infinity, maxY: -Infinity, maxZ: -Infinity,
    uniqueVerts: 0,
    vertsByName: new Map(),
    boundsByName: new Map(),
  };
  if (!node || typeof node !== 'object') return acc;
  const [lx, ly, lz] = readPosOffset(node.position);
  const wx = ox + lx;
  const wy = oy + ly;
  const wz = oz + lz;
  let localVerts = 0;
  let nMinX = Infinity, nMinY = Infinity, nMinZ = Infinity;
  let nMaxX = -Infinity, nMaxY = -Infinity, nMaxZ = -Infinity;
  const hasBuffers = Array.isArray(node.buffers) && node.buffers.length > 0;
  if (hasBuffers) {
    for (const buf of node.buffers) {
      const arr = buf?.positions ?? buf?.position;
      if (!arr || seen.has(arr)) continue;
      seen.add(arr);
      const vc = Math.floor(arr.length / 3);
      acc.uniqueVerts += vc;
      localVerts += vc;
      for (let i = 0; i < arr.length; i += 3) {
        const x = arr[i] + wx;
        const y = arr[i + 1] + wy;
        const z = arr[i + 2] + wz;
        if (x < acc.minX) acc.minX = x;
        if (x > acc.maxX) acc.maxX = x;
        if (y < acc.minY) acc.minY = y;
        if (y > acc.maxY) acc.maxY = y;
        if (z < acc.minZ) acc.minZ = z;
        if (z > acc.maxZ) acc.maxZ = z;
        if (x < nMinX) nMinX = x;
        if (x > nMaxX) nMaxX = x;
        if (y < nMinY) nMinY = y;
        if (y > nMaxY) nMaxY = y;
        if (z < nMinZ) nMinZ = z;
        if (z > nMaxZ) nMaxZ = z;
      }
    }
  }
  if (node.name && localVerts > 0) {
    acc.vertsByName.set(node.name, (acc.vertsByName.get(node.name) || 0) + localVerts);
    acc.boundsByName.set(node.name, {
      min: { x: nMinX, y: nMinY, z: nMinZ },
      max: { x: nMaxX, y: nMaxY, z: nMaxZ },
    });
  }
  for (const ch of node.children ?? []) {
    if (!ch || typeof ch !== 'object') continue;
    const chGeo = ch.geometry || ch.geometryData;
    const chArr = chGeo?.attributes?.position?.array ?? chGeo?.positions;
    const isMirror = Boolean(hasBuffers && chArr && seen.has(chArr) && !(ch.buffers?.length) && !(ch.children?.length));
    if (isMirror) continue;
    if (chArr && !seen.has(chArr) && !(ch.buffers?.length)) {
      seen.add(chArr);
      const vc = Math.floor(chArr.length / 3);
      acc.uniqueVerts += vc;
      const [cx, cy, cz] = readPosOffset(ch.position);
      for (let i = 0; i < chArr.length; i += 3) {
        const x = chArr[i] + wx + cx;
        const y = chArr[i + 1] + wy + cy;
        const z = chArr[i + 2] + wz + cz;
        if (x < acc.minX) acc.minX = x;
        if (x > acc.maxX) acc.maxX = x;
        if (y < acc.minY) acc.minY = y;
        if (y > acc.maxY) acc.maxY = y;
        if (z < acc.minZ) acc.minZ = z;
        if (z > acc.maxZ) acc.maxZ = z;
      }
      continue;
    }
    measureWorldTree(ch, wx, wy, wz, seen, acc);
  }
  return acc;
}

test('all 23 previously missing vehicle/vessel entries (55 kinetic parts) bind uniquely, match pivots/bounds/stats, and articulate via KineticAndWaterDriver', async () => {
  const loader = createRuntimePackLoader();
  const packCache = new Map();
  for (const packId of TARGET_PACKS) {
    packCache.set(packId, await loader.loadPack(packId));
  }

  let verifiedParts = 0;
  for (const [packId, entryId, moduleRelPath, expectedNodes] of EXPECTED_FIXED_ENTRIES) {
    const pack = packCache.get(packId);
    assert.ok(pack, `Loaded pack ${packId}`);
    const entry = pack.entries.find((item) => item.id === entryId);
    assert.ok(entry, `Found entry ${entryId} in ${packId}`);
    const mod = await import(pathToFileURL(path.resolve(moduleRelPath)).href);
    const modKp = mod.kineticParts ?? [];

    const handle = entry.buildVisual({ lodLevel: 0 });
    assert.ok(handle?.object3D, `${entryId} emitted handle.object3D`);
    const kp = handle.kineticParts ?? entry.kineticParts ?? [];
    assert.equal(kp.length, expectedNodes.length, `${entryId} kineticParts length`);
    assert.deepEqual(kp.map((p) => p.node), expectedNodes, `${entryId} kinetic node names`);

    const { findings } = inspectSurfaceSpec({ kineticParts: kp });
    const kpErrors = findings.filter((f) => f.channel === 'kineticParts' && f.severity === 'error');
    assert.deepEqual(kpErrors, [], `${entryId} inspectSurfaceSpec kinetic errors`);

    // Assert module-level static kineticParts pivots match runtime handle pivots within 1e-3m
    assert.equal(modKp.length, kp.length, `${entryId} module-level kineticParts length`);
    for (let i = 0; i < kp.length; i += 1) {
      assert.equal(modKp[i].node, kp[i].node, `${entryId}[${i}] module node matches runtime node`);
      const mp = modKp[i].pivot;
      const hp = kp[i].pivot;
      assert.ok(Array.isArray(mp) && mp.length === 3, `${entryId}.${kp[i].node} module pivot must be vec3`);
      assert.ok(Array.isArray(hp) && hp.length === 3, `${entryId}.${kp[i].node} handle pivot must be vec3`);
      const pivotDrift = Math.hypot(mp[0] - hp[0], mp[1] - hp[1], mp[2] - hp[2]);
      assert.ok(
        pivotDrift <= 1e-3,
        `${entryId}.${kp[i].node} module pivot [${mp}] drifted ${pivotDrift.toFixed(4)}m from runtime pivot [${hp}]`
      );
    }

    // Assert non-empty child buffers, bounds enclosure, world min.y >= -1e-4, and stats.vertexCount parity
    const measured = measureWorldTree(handle.object3D);
    assert.ok(measured.minY >= -1e-4, `${entryId} world min.y ${measured.minY} must be >= -1e-4`);
    assert.ok(measured.minX >= handle.bounds.min.x - 1e-3, `${entryId} minX ${measured.minX} outside handle.bounds.min.x ${handle.bounds.min.x}`);
    assert.ok(measured.minY >= handle.bounds.min.y - 1e-3, `${entryId} minY ${measured.minY} outside handle.bounds.min.y ${handle.bounds.min.y}`);
    assert.ok(measured.minZ >= handle.bounds.min.z - 1e-3, `${entryId} minZ ${measured.minZ} outside handle.bounds.min.z ${handle.bounds.min.z}`);
    assert.ok(measured.maxX <= handle.bounds.max.x + 1e-3, `${entryId} maxX ${measured.maxX} outside handle.bounds.max.x ${handle.bounds.max.x}`);
    assert.ok(measured.maxY <= handle.bounds.max.y + 1e-3, `${entryId} maxY ${measured.maxY} outside handle.bounds.max.y ${handle.bounds.max.y}`);
    assert.ok(measured.maxZ <= handle.bounds.max.z + 1e-3, `${entryId} maxZ ${measured.maxZ} outside handle.bounds.max.z ${handle.bounds.max.z}`);
    assert.ok(
      (handle.stats?.vertexCount ?? 0) >= measured.uniqueVerts,
      `${entryId} handle.stats.vertexCount ${handle.stats?.vertexCount} omits child verts (measured ${measured.uniqueVerts})`
    );

    const root = hydrateNodeTree(handle.object3D);
    for (const p of kp) {
      const { count, node } = countNonRootNamed(root, p.node);
      assert.equal(count, 1, `${entryId} must contain exactly 1 movable child named ${p.node}, got ${count}`);
      assert.ok(Array.isArray(p.axis) && p.axis.length === 3, `${entryId}.${p.node} axis must be vec3`);
      assert.ok(Array.isArray(p.pivot) && p.pivot.length === 3, `${entryId}.${p.node} pivot must be vec3`);
      const childVerts = measured.vertsByName.get(p.node) || 0;
      assert.ok(childVerts >= 12, `${entryId}.${p.node} must have non-empty buffers (got ${childVerts} verts)`);
      const cb = measured.boundsByName.get(p.node);
      assert.ok(cb, `${entryId}.${p.node} must have measured world bounds`);
      assert.ok(cb.min.y >= -1e-4, `${entryId}.${p.node} world min.y ${cb.min.y} must be >= -1e-4`);
      assert.ok(cb.min.x >= handle.bounds.min.x - 1e-3 && cb.max.x <= handle.bounds.max.x + 1e-3, `${entryId}.${p.node} X bounds outside handle.bounds`);
      assert.ok(cb.min.y >= handle.bounds.min.y - 1e-3 && cb.max.y <= handle.bounds.max.y + 1e-3, `${entryId}.${p.node} Y bounds outside handle.bounds`);
      assert.ok(cb.min.z >= handle.bounds.min.z - 1e-3 && cb.max.z <= handle.bounds.max.z + 1e-3, `${entryId}.${p.node} Z bounds outside handle.bounds`);
      const dist = Math.hypot(
        node.position.x - p.pivot[0],
        node.position.y - p.pivot[1],
        node.position.z - p.pivot[2]
      );
      assert.ok(dist <= 1e-3, `${entryId}.${p.node} child position must match pivot (dist=${dist})`);
    }

    const channels = new MaterialChannels();
    const driver = new KineticAndWaterDriver(channels);
    const binding = driver.bind(root, { kineticParts: kp }, { entry, handle, sanitizeCloth: false });
    try {
      const restPos = new Map();
      const restQuat = new Map();
      for (const p of kp) {
        const obj = root.getObjectByName(p.node);
        restPos.set(p.node, obj.position.clone());
        restQuat.set(p.node, obj.quaternion.clone());
        if (p.mode === 'actuator') binding.setOpen(p.node, true);
      }
      let t = 0;
      driver.update(t, 12);
      for (let i = 0; i < 20; i += 1) {
        t += 0.2;
        driver.update(t, 12);
      }
      for (const p of kp) {
        const obj = root.getObjectByName(p.node);
        const moved =
          obj.quaternion.angleTo(restQuat.get(p.node)) > 1e-4 ||
          obj.position.distanceTo(restPos.get(p.node)) > 1e-4;
        assert.equal(moved, true, `${entryId}.${p.node} must move when driven`);
        if (p.mode === 'actuator') binding.setOpen(p.node, false);
        verifiedParts += 1;
      }
      for (let i = 0; i < 60; i += 1) {
        t += 0.2;
        driver.update(t, 12);
      }
      for (const p of kp) {
        if (p.mode !== 'actuator') continue;
        const obj = root.getObjectByName(p.node);
        assert.ok(obj.quaternion.angleTo(restQuat.get(p.node)) <= 1e-3, `${entryId}.${p.node} must return to rest orientation`);
        assert.ok(obj.position.distanceTo(restPos.get(p.node)) <= 1e-3, `${entryId}.${p.node} must return to rest position`);
      }
    } finally {
      binding.dispose();
      driver.dispose();
      channels.dispose();
      handle.dispose?.();
    }
  }

  assert.equal(verifiedParts, 55, 'Expected all 55 previously missing kinetic parts to bind and move');
});
