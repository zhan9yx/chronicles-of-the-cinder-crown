import test from 'node:test';
import assert from 'node:assert/strict';

import { expansionLooks } from '../src/ai/ecology/families/ExpansionLooks.js';
import { ENTRIES as EXPANSION_ENTRIES } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { ASSET_ENTRY as SILVERSILK_SPIDER } from '../src/content/packs/monsters/mh_monster_ecology_parts/b6_p2_silversilk_spider.js';
import { ASSET_ENTRY as BIOLUME_SPIDER } from '../src/content/packs/monsters/mh_ecosystem_mid_tier_beasts/b6_p2_biolume_venomsilk_spider.js';
import { ASSET_ENTRY as UMBRAL_SPIDER } from '../src/content/packs/labyrinth_structures/deepwell_secret_floors_and_bosses/b6_p2_umbral_scythe_spider.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';

const TABLE = loadSemanticMaterialTable();

const ASSIGNED_EXPANSION_SPECS = Object.freeze([
  ['antfolk', 'base'],
  ['antfolk', 'elite'],
  ['crow', 'base'],
  ['dragonkin', 'base'],
  ['dragonkin', 'elite'],
  ['dryad', 'base'],
  ['dryad', 'elite'],
  ['fire_elemental', 'elite'],
  ['ghost', 'base'],
  ['ghost', 'elite'],
  ['ghoul', 'base'],
  ['ghoul', 'elite'],
  ['giant_rat', 'base'],
  ['giant_rat', 'elite'],
  ['goatman', 'base'],
  ['goatman', 'elite'],
  ['griffin', 'base'],
  ['griffin', 'elite'],
  ['harpy', 'base'],
  ['harpy', 'elite'],
  ['man_eating_plant', 'base'],
  ['man_eating_plant', 'elite'],
  ['snow_leopard', 'base'],
  ['snow_leopard', 'elite'],
  ['treant', 'base'],
  ['treant', 'elite'],
  ['vampire', 'base'],
  ['vampire', 'elite'],
  ['wind_sprite', 'base'],
]);

const STANDALONE_SPIDERS = Object.freeze([
  ['silversilk_spider', SILVERSILK_SPIDER],
  ['biolume_venomsilk_spider', BIOLUME_SPIDER],
  ['umbral_scythe_spider', UMBRAL_SPIDER],
]);

function inspectVisual(entry, look) {
  const badMaterials = [];
  let voxelCount = 0;
  let colorHash = 2166136261 >>> 0;
  let geomHash = 2166136261 >>> 0;
  const ctx = {
    lodLevel: 0,
    ...(look ? { look } : {}),
    inspectGrid(g, boneName) {
      const cells = g.packedCells ?? g.cells;
      const keys = g.materialKeys ?? [];
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        if (!cell) continue;
        voxelCount += 1;
        geomHash = Math.imul(geomHash ^ ((i + 1) * 31 + boneName.length), 16777619) >>> 0;
        colorHash = Math.imul(colorHash ^ (cell & 0x00ffffff), 16777619) >>> 0;
        const matIdx = ((cell >>> 24) & 0xff) - 1;
        const matKey = keys[matIdx];
        const resolved = matKey ? resolveDeclaredMaterial(matKey, TABLE) : null;
        if (
          !matKey ||
          matKey === 'matte_voxel' ||
          matKey === '[object Object]' ||
          !resolved ||
          resolved.id === TABLE.unknownSolid.id
        ) {
          badMaterials.push(`${boneName}:${String(matKey)}`);
        }
      }
    },
  };

  const handle = entry.buildVisual(ctx);
  try {
    const bounds = handle.bounds;
    const minY = bounds?.min?.y ?? NaN;
    const maxY = bounds?.max?.y ?? NaN;
    const drawCalls = handle.stats?.drawCalls ?? NaN;
    const vertexCount = handle.stats?.vertexCount ?? NaN;
    return {
      voxelCount,
      geomHash,
      colorHash,
      minY,
      maxY,
      drawCalls,
      vertexCount,
      badMaterials: [...new Set(badMaterials)],
    };
  } finally {
    handle.dispose?.();
  }
}

test('all 29 assigned expansion monster entries emit 0 matte_voxel, 0 [object Object], valid grounding, <= 24 default draws, and distinct 3D geometry across canonical looks', () => {
  const entryById = new Map(EXPANSION_ENTRIES.map((e) => [e.id, e]));

  for (const [familyId, tier] of ASSIGNED_EXPANSION_SPECS) {
    const assetId = `cfam_${familyId}_${tier}`;
    const entry = entryById.get(assetId);
    assert.ok(entry, `Missing expansion entry ${assetId}`);

    // Default look admission check: 0 bad materials, grounded, <= 24 drawCalls
    const defMetrics = inspectVisual(entry, null);
    assert.deepEqual(
      defMetrics.badMaterials,
      [],
      `${assetId} default look emitted invalid materials: ${defMetrics.badMaterials.join(', ')}`
    );
    assert.ok(
      Number.isFinite(defMetrics.minY) && Math.abs(defMetrics.minY) <= 0.02,
      `${assetId} default look not grounded: minY=${defMetrics.minY}`
    );
    assert.ok(
      defMetrics.drawCalls <= 24,
      `${assetId} default look exceeded 24 drawCalls admission ceiling: ${defMetrics.drawCalls}`
    );

    const famCfg = expansionLooks[familyId];
    const allLooks = famCfg.models[tier].looks;
    assert.ok(allLooks.length >= 2, `${assetId} should expose canonical looks`);

    const byGeom = new Map();
    const byColor = new Map();
    const uncoatedLooks = allLooks.filter((l) => l.regional === null);
    const coatedSample = allLooks.find((l) => l.regional !== null);
    const sampledLooks = coatedSample ? [...uncoatedLooks, coatedSample] : uncoatedLooks;

    for (const lk of sampledLooks) {
      const m = inspectVisual(entry, lk);
      const label = `${lk.rank}/${lk.specialty}/${lk.form}/${lk.regional}`;
      assert.deepEqual(
        m.badMaterials,
        [],
        `${assetId} (${label}) emitted invalid materials: ${m.badMaterials.join(', ')}`
      );
      assert.ok(
        Number.isFinite(m.minY) && Math.abs(m.minY) <= 0.02,
        `${assetId} (${label}) not grounded: minY=${m.minY}`
      );
      assert.ok(m.voxelCount > 0 && m.vertexCount > 0, `${assetId} (${label}) built empty mesh`);
      byGeom.set(label, `${m.voxelCount}:${m.geomHash}`);
      byColor.set(label, `${m.voxelCount}:${m.geomHash}:${m.colorHash}`);
    }

    // Every uncoated canonical look (rank / specialty / form combination) must have distinct 3D geometry
    const uncoatedGeomSignatures = new Set(
      uncoatedLooks.map((lk) => byGeom.get(`${lk.rank}/${lk.specialty}/${lk.form}/${lk.regional}`))
    );
    assert.equal(
      uncoatedGeomSignatures.size,
      uncoatedLooks.length,
      `${assetId} has duplicate 3D geometry across uncoated canonical looks: ${JSON.stringify(Object.fromEntries(byGeom))}`
    );

    // Every sampled look including regional coat sample must have a distinct visual/geometry signature
    const totalSignatures = new Set(byColor.values());
    assert.equal(
      totalSignatures.size,
      sampledLooks.length,
      `${assetId} has duplicate look signature including regional coat`
    );
  }
});

test('all 3 standalone spider bosses emit 0 matte_voxel, 0 [object Object], and valid grounding', () => {
  for (const [label, entry] of STANDALONE_SPIDERS) {
    const m = inspectVisual(entry, null);
    assert.deepEqual(
      m.badMaterials,
      [],
      `${label} emitted invalid materials: ${m.badMaterials.join(', ')}`
    );
    assert.ok(
      Number.isFinite(m.minY) && Math.abs(m.minY) <= 0.02,
      `${label} not grounded: minY=${m.minY}`
    );
    assert.ok(m.voxelCount > 5000 && m.vertexCount > 5000, `${label} mesh unexpectedly small`);
  }
});
