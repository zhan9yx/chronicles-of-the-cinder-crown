import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { pack as lights } from '../src/content/packs/props/city_and_road_lighting_fixtures/index.js';
import { pack as companions } from '../src/content/packs/props/wilderness_town_edge_companions/index.js';
import { extractFixtureSidecars } from '../scripts/export/lib/fixture-sidecars.mjs';

const read = name => JSON.parse(readFileSync(new URL('../godot/data/' + name + '.json', import.meta.url)));
const city = read('round5_city');
const index = read('prop_surface_index').entries;
const rules = read('prop_placement_rules').role_pools;
const placed = new Set(Object.values(city.districts).flatMap(d => Object.keys(d.assets)));

test('all 20 fixtures are baked and consumed, and only wall mounts enter the sconce pool', () => {
  assert.equal(lights.entries.length, 20);
  for (const e of lights.entries) {
    const wall = e.mountMode === 'wall_mount_flush_z0';
    assert.equal(placed.has(e.id), !wall, e.id);
    assert.equal(rules.wall_decor_sconce_lamp.includes(e.id), wall, e.id);
  }
  const plan = read('capital_site_plan');
  for (const [district, spec] of Object.entries(city.districts)) {
    const spawn = plan.district_spawns[district];
    assert.ok(plan.terraces.some(t => t.id === spec.terrace && t.zone_id === spawn.zone_id));
    const fallback = spec.whenTerraceRemoved;
    if (fallback) {
      assert.ok(city.districts[fallback.district] && fallback.district !== district);
      assert.deepEqual(Object.keys(fallback.assets).sort(), Object.keys(spec.assets).sort());
      for (const [id, slots] of Object.entries(fallback.assets)) {
        assert.equal(slots.length, spec.assets[id].length, id);
        assert.ok(slots.every(slot => slot.length === 3 && slot.every(Number.isFinite)), id);
      }
    }
    for (const [id, slots] of Object.entries(spec.assets)) {
      assert.ok(index[id]?.is_baked, id);
      assert.ok(slots.every(slot => slot.length === 3 && slot.every(Number.isFinite)), id);
    }
  }
  for (const [role, id] of [
    ['shop_display_shelf', 'c9_exh_draped_cloak_mannequin'],
    ['smithy_weapon_rack', 'c9_exh_carved_twinblade_rack'],
    ['alchemist_bench', 'c6_home_copper_alembic_still'],
    ['smithy_anvil', 'c1_furn_dwarven_bellows_forge_anvil'],
  ]) assert.ok(rules[role].includes(id) && index[id]?.is_baked, id);
});

test('30 production sockets normalize without source changes and land on emissive chambers', () => {
  let count = 0;
  let adjusted = 0;
  for (const entry of [...lights.entries, ...companions.entries]) {
    if (!entry.lightSockets?.length) continue;
    const original = JSON.stringify(entry.lightSockets);
    const handle = entry.buildVisual({ lodLevel: 0 });
    try {
      const { lightSockets, vfxAnchors } = extractFixtureSidecars(handle, entry);
      assert.equal(JSON.stringify(entry.lightSockets), original);
      assert.equal(lightSockets.length, entry.lightSockets.length);
      const cores = handle.object3D.buffers.filter(buffer => buffer.materialKey === 'emissive_rune');
      for (const socket of lightSockets) {
        assert.match(socket.color, /^#[0-9a-f]{6}$/i);
        assert.ok(socket.radius > 0 && socket.energy > 0);
        const pair = city.socketCorrections[entry.id]?.[socket.id];
        if (pair) {
          assert.deepEqual(pair[0], socket.position, entry.id + ' obsolete correction');
          adjusted++;
        }
        const [x, y, z] = pair?.[1] ?? socket.position;
        let nearest = Infinity;
        for (const { positions: p } of cores) {
          for (let i = 0; i < p.length; i += 3) {
            nearest = Math.min(nearest, Math.hypot(x - p[i], y - p[i + 1], z - p[i + 2]));
          }
        }
        // Fully enclosed lamps can expose only the outer lens rim.
        assert.ok(nearest <= 0.18, entry.id + '/' + socket.id + ' gap ' + nearest);
        count++;
      }
      for (const anchor of vfxAnchors) assert.equal(anchor.radius, anchor.radiusM);
    } finally {
      handle.dispose();
    }
  }
  assert.equal(count, 30);
  assert.equal(adjusted, 10);
});

test('canonical fields stay authoritative when aliases exist, including invalid values', () => {
  const lamp = { id: 'wick', position: [0, 1, 0], colorHex: 0x0055ff, radiusM: 3, intensity: 2 };
  const extract = extra => extractFixtureSidecars({ lightSockets: [{ ...lamp, ...extra }] }).lightSockets[0];
  assert.equal(extract({}).color, '#0055ff');
  assert.equal(extract({ energy: 1.5 }).energy, 1.5);
  for (const invalid of [{ color: -1 }, { color: 0x1000000 }, { radius: 0 }, { energy: 0 }]) {
    assert.throws(() => extract(invalid), /lightSockets/);
  }
});
