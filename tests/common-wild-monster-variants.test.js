import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { pack as corePack } from '../src/content/packs/fauna/creature_families_core/index.js';
import { pack as hostilesPack } from '../src/content/packs/fauna/creature_families_hostiles/index.js';
import { pack as expansionPack } from '../src/content/packs/fauna/creature_families_expansion/index.js';
import { pack as faunaPack } from '../src/content/packs/fauna/index.js';
import { pack as ambientPack } from '../src/content/packs/fauna/ambient_wildlife_and_critters/index.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { familyLook } from '../src/ai/ecology/FamilyProfile.js';
import { appearance } from '../src/ai/ecology/VariantSpawner.js';
import { declaredLooks } from '../src/core/creature_motion/FamilyCoverage.js';
import { FamilyVisuals } from '../src/core/creature_motion/FamilyVisuals.js';
import { SpecialMaterialChannels } from '../src/core/asset_runtime/SpecialMaterialChannels.js';
import {
  loadSemanticMaterialTable,
  resolveDeclaredMaterial,
} from '../scripts/export/lib/semantic-materials.mjs';

const TABLE = loadSemanticMaterialTable();
const REPO_ROOT = process.cwd();
const ALL_FAMILY_ENTRIES = [...corePack.entries, ...hostilesPack.entries, ...expansionPack.entries];

const CANONICAL_MONSTER_SPECS = Object.freeze([
  // Core Wild Monsters (4 families, 12 canonical rank/form/biome morphs)
  {
    pack: corePack,
    id: 'cfam_wolf_grey_pack',
    family: 'wolf',
    baseCtx: { look: { familyId: 'wolf', rank: 'adult', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'forest' } },
    cases: [
      { label: 'dire_alpha', look: { familyId: 'wolf', rank: 'adult', specialty: null, form: 'high_ruff', regional: null }, biomeId: 'forest' },
      { label: 'frostfang_stalker', look: { familyId: 'wolf', rank: 'adult', specialty: null, form: 'high_ruff', regional: null }, biomeId: 'alpine_pine_ridge' },
      { label: 'ash_mane_howler', look: { familyId: 'wolf', rank: 'adult', specialty: null, form: 'high_ruff', regional: null }, biomeId: 'rolling_hills' },
    ],
  },
  {
    pack: corePack,
    id: 'cfam_bear_mossback_wild',
    family: 'bear',
    baseCtx: { look: { familyId: 'bear', rank: 'adult', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'forest' } },
    cases: [
      { label: 'elder_grizzly', look: { familyId: 'bear', rank: 'elder', specialty: null, form: 'base', regional: null }, biomeId: 'forest' },
      { label: 'mossback_bruin', look: { familyId: 'bear', rank: 'elder', specialty: null, form: 'broad_back', regional: null }, biomeId: 'forest' },
      { label: 'rime_claw_matriarch', look: { familyId: 'bear', rank: 'elder', specialty: null, form: 'broad_back', regional: null }, biomeId: 'alpine_pine_ridge' },
    ],
  },
  {
    pack: corePack,
    id: 'cfam_boar_bramble_wild',
    family: 'wild_boar',
    baseCtx: { look: { familyId: 'wild_boar', rank: 'adult', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'forest' } },
    cases: [
      { label: 'bramble_mane_tusker', look: { familyId: 'wild_boar', rank: 'adult', specialty: null, form: 'wide_snout', regional: null }, biomeId: 'forest' },
      { label: 'iron_tusk_razorback', look: { familyId: 'wild_boar', rank: 'adult', specialty: null, form: 'wide_snout', regional: null }, biomeId: 'alpine_pine_ridge' },
    ],
  },
  {
    pack: corePack,
    id: 'cfam_slime_mire_gel',
    family: 'slime',
    baseCtx: { look: { familyId: 'slime', rank: 'mature', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'swamp' } },
    cases: [
      { label: 'acid_mire', look: { familyId: 'slime', rank: 'massive', specialty: null, form: 'base', regional: null }, biomeId: 'swamp' },
      { label: 'magma_core', look: { familyId: 'slime', rank: 'massive', specialty: null, form: 'base', regional: null }, biomeId: 'subterranean' },
      { label: 'crystal_spire', look: { familyId: 'slime', rank: 'mature', specialty: null, form: 'base', regional: null }, biomeId: 'subterranean' },
      { label: 'split_gel_brood', look: { familyId: 'slime', rank: 'massive', specialty: null, form: 'double_lobe', regional: null }, biomeId: 'swamp' },
    ],
  },

  // Core Hostile Monsters (5 families, 17 canonical looks)
  {
    pack: hostilesPack,
    id: 'cfam_lizardfolk_marsh_stalker',
    family: 'lizardfolk',
    cases: [
      { label: 'marsh_stalker', look: { familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'broad_crest', regional: 'reed_frill' } },
      { label: 'reed_blowgunner', look: { familyId: 'lizardfolk', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_frill' } },
    ],
  },
  {
    pack: hostilesPack,
    id: 'cfam_lizardfolk_marsh_hierarchy',
    family: 'lizardfolk',
    cases: [
      { label: 'sun_crest_chieftain', look: { familyId: 'lizardfolk', rank: 'chief', specialty: null, form: 'broad_crest', regional: null } },
      { label: 'spine_frill_shaman', look: { familyId: 'lizardfolk', rank: 'specialist', specialty: 'shaman', form: 'broad_crest', regional: 'reed_frill' } },
    ],
  },
  {
    pack: hostilesPack,
    id: 'cfam_spider_cave_weaver',
    family: 'cave_spider',
    baseCtx: { look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'subterranean' } },
    cases: [
      { label: 'venomsilk_weaver', look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'long_spinneret', regional: null }, biomeId: 'forest' },
      { label: 'broodmother_matriarch', look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'long_spinneret', regional: null }, biomeId: 'subterranean' },
      { label: 'chitin_ambush_lurker', look: { familyId: 'cave_spider', rank: 'adult', specialty: null, form: 'base', regional: null }, biomeId: 'alpine_pine_ridge' },
    ],
  },
  {
    pack: hostilesPack,
    id: 'cfam_bat_echo_giant',
    family: 'giant_bat',
    baseCtx: { look: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'base', regional: null }, appearance: { biomeId: 'subterranean' } },
    cases: [
      { label: 'bloodwing_colony_lord', look: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'base', regional: null }, biomeId: 'abyssal_crag' },
      { label: 'echo_screech_stalker', look: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'long_ear', regional: null }, biomeId: 'abyssal_crag' },
      { label: 'pale_cavern_swooper', look: { familyId: 'giant_bat', rank: 'adult', specialty: null, form: 'long_ear', regional: null }, biomeId: 'subterranean' },
    ],
  },
  {
    pack: hostilesPack,
    id: 'cfam_zombie_crypt_shambler',
    family: 'zombie',
    cases: [
      { label: 'grave_crawler', look: { familyId: 'zombie', rank: 'common', specialty: null, form: 'sunken_jaw', regional: 'reed_tangles' } },
      { label: 'plague_hulk', look: { familyId: 'zombie', rank: 'veteran', specialty: null, form: 'base', regional: 'reed_tangles' } },
      { label: 'crypt_grappler', look: { familyId: 'zombie', rank: 'veteran', specialty: null, form: 'sunken_jaw', regional: null } },
      { label: 'rusted_militia_revenant', look: { familyId: 'zombie', rank: 'veteran', specialty: null, form: 'base', regional: null } },
    ],
  },
  {
    pack: hostilesPack,
    id: 'cfam_ogre_crag_brute',
    family: 'ogre',
    cases: [
      { label: 'iron_club_tyrant', look: { familyId: 'ogre', rank: 'veteran', specialty: null, form: 'base', regional: null } },
      { label: 'boulder_heaver', look: { familyId: 'ogre', rank: 'veteran', specialty: null, form: 'broad_shoulders', regional: null } },
      { label: 'bone_trophy_chieftain', look: { familyId: 'ogre', rank: 'veteran', specialty: null, form: 'broad_shoulders', regional: 'thick_ruff' } },
    ],
  },

  // Expansion Elementals & Common Hostiles (7 families, 30 canonical looks including ALL branched elite specialties & ranks)
  {
    pack: expansionPack,
    id: 'cfam_fire_elemental_base',
    family: 'fire_elemental',
    cases: [
      { label: 'cinder_colossus', look: { familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'base', regional: null } },
      { label: 'solar_inferno', look: { familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'solar_flare', regional: null } },
      { label: 'sulfur_pyre', look: { familyId: 'fire_elemental', rank: 'veteran', specialty: null, form: 'solar_flare', regional: 'blue_sulfur' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_ice_elemental_base',
    family: 'ice_elemental',
    cases: [
      { label: 'glacier_spire', look: { familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: null } },
      { label: 'aurora_archon', look: { familyId: 'ice_elemental', rank: 'glacial', specialty: null, form: 'crystal_crown', regional: 'aurora_violet' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_ice_elemental_elite',
    family: 'ice_elemental',
    cases: [
      { label: 'lord_sovereign', look: { familyId: 'ice_elemental', rank: 'lord', specialty: null, form: 'glacier_spire', regional: 'abyssal_glacier' } },
      { label: 'permafrost_warden', look: { familyId: 'ice_elemental', rank: 'specialist', specialty: 'permafrost_warden', form: 'base', regional: null } },
      { label: 'glacier_reaver', look: { familyId: 'ice_elemental', rank: 'specialist', specialty: 'glacier_reaver', form: 'glacier_spire', regional: null } },
      { label: 'rime_archon', look: { familyId: 'ice_elemental', rank: 'specialist', specialty: 'rime_archon', form: 'base', regional: 'abyssal_glacier' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_bandit_base',
    family: 'bandit',
    cases: [
      { label: 'highwayman', look: { familyId: 'bandit', rank: 'veteran', specialty: null, form: 'hooded_dagger', regional: null } },
      { label: 'crossbow_lookout', look: { familyId: 'bandit', rank: 'veteran', specialty: null, form: 'masked_axe', regional: 'canyon_raider' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_bandit_elite',
    family: 'bandit',
    cases: [
      { label: 'raider_captain', look: { familyId: 'bandit', rank: 'raider_captain', specialty: null, form: 'plumed_tricorne', regional: null } },
      { label: 'highway_king', look: { familyId: 'bandit', rank: 'highway_king', specialty: null, form: 'plumed_tricorne', regional: 'night_cloak' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_giant_rat_base',
    family: 'giant_rat',
    cases: [
      { label: 'plague_gnawer', look: { familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: 'sewer_soot' } },
      { label: 'mangy_scavenger', look: { familyId: 'giant_rat', rank: 'veteran', specialty: null, form: 'gnawfang', regional: null } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_giant_rat_elite',
    family: 'giant_rat',
    cases: [
      { label: 'sewer_brood_alpha', look: { familyId: 'giant_rat', rank: 'plague_king', specialty: null, form: 'spined_hump', regional: 'blight_brindle' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_troll_base',
    family: 'troll',
    cases: [
      { label: 'moss_regen_troll', look: { familyId: 'troll', rank: 'brute', specialty: null, form: 'mossback', regional: null } },
      { label: 'crag_hide_brute', look: { familyId: 'troll', rank: 'brute', specialty: null, form: 'base', regional: 'frost_troll' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_troll_elite',
    family: 'troll',
    cases: [
      { label: 'lord_war_troll', look: { familyId: 'troll', rank: 'lord', specialty: null, form: 'crag_spines', regional: 'cavern_slate' } },
      { label: 'frostscar_brute', look: { familyId: 'troll', rank: 'specialist', specialty: 'frostscar_brute', form: 'crag_spines', regional: null } },
      { label: 'bog_regenerator', look: { familyId: 'troll', rank: 'specialist', specialty: 'bog_regenerator', form: 'base', regional: 'cavern_slate' } },
      { label: 'chain_breaker', look: { familyId: 'troll', rank: 'specialist', specialty: 'chain_breaker', form: 'base', regional: null } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_goatman_base',
    family: 'goatman',
    cases: [
      { label: 'ram_horn_charger', look: { familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: 'crag_ash' } },
      { label: 'horn_cleaver', look: { familyId: 'goatman', rank: 'veteran', specialty: null, form: 'great_horns', regional: null } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_goatman_elite',
    family: 'goatman',
    cases: [
      { label: 'lord_cliff_shaman', look: { familyId: 'goatman', rank: 'lord', specialty: null, form: 'quad_horns', regional: 'ash_crag' } },
      { label: 'hex_shaman', look: { familyId: 'goatman', rank: 'specialist', specialty: 'hex_shaman', form: 'base', regional: 'ash_crag' } },
      { label: 'crag_stalker', look: { familyId: 'goatman', rank: 'specialist', specialty: 'crag_stalker', form: 'base', regional: null } },
      { label: 'hornlord', look: { familyId: 'goatman', rank: 'specialist', specialty: 'hornlord', form: 'quad_horns', regional: null } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_werewolf_base',
    family: 'werewolf',
    cases: [
      { label: 'bloodmoon_stalker', look: { familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: null } },
      { label: 'pack_render_alpha', look: { familyId: 'werewolf', rank: 'alpha', specialty: null, form: 'heavy_mane', regional: 'frost_pelt' } },
    ],
  },
  {
    pack: expansionPack,
    id: 'cfam_werewolf_elite',
    family: 'werewolf',
    cases: [
      { label: 'bloodmoon_alpha', look: { familyId: 'werewolf', rank: 'lord', specialty: null, form: 'bloodmoon_mane', regional: null } },
      { label: 'frost_stalker', look: { familyId: 'werewolf', rank: 'specialist', specialty: 'frost_stalker', form: 'base', regional: 'snow_pass' } },
      { label: 'chainbreaker', look: { familyId: 'werewolf', rank: 'specialist', specialty: 'chainbreaker', form: 'bloodmoon_mane', regional: 'snow_pass' } },
    ],
  },
]);

const CLEANED_FAUNA_EXTRAS = Object.freeze([
  { pack: faunaPack, id: 'c2_fauna_coastal_humpback_whale' },
  { pack: ambientPack, id: 'c10_amb_lotus_pond_frogs' },
]);

function synthesizeAppearance(spec, targetLook, preferredBiomeId = null) {
  const table = spec.family.lookTable ?? null;
  if (table) {
    const tier = table.tiers.findIndex((slot) => slot && slot.rank === targetLook.rank);
    assert.ok(tier >= 0, `Rank ${targetLook.rank} missing on ${targetLook.familyId} lookTable`);
    const biomeId = (preferredBiomeId && spec.biomes.includes(preferredBiomeId))
      ? preferredBiomeId
      : spec.biomes[0];
    assert.ok(biomeId, `Missing biome for ${targetLook.familyId}`);
    const selection = {
      form: targetLook.form,
      regional: targetLook.regional,
      ...(targetLook.specialty !== null ? { specialty: targetLook.specialty } : {}),
    };
    const app = appearance(`wild_${targetLook.familyId}_${tier}`, spec.speciesId, biomeId, tier, '00000000', []);
    const resolved = familyLook(spec, app, selection);
    assert.deepEqual(resolved, targetLook, `familyLook mismatch for ${JSON.stringify(targetLook)}`);
    return { app, selection };
  }

  const tier = spec.family.ranks.indexOf(targetLook.rank);
  assert.ok(tier >= 0, `Rank ${targetLook.rank} missing on ${targetLook.familyId}`);
  const forms = spec.family.forms;
  const formIdx = forms.indexOf(targetLook.form);
  assert.ok(formIdx >= 0, `Form ${targetLook.form} missing on ${targetLook.familyId}`);
  const morphHash = formIdx.toString(16).padStart(8, '0');
  const matchingBiomes = spec.biomes.filter((b) => {
    const r = Object.hasOwn(spec.family.regional, b) ? spec.family.regional[b] : null;
    return r === targetLook.regional;
  });
  const biomeId = (preferredBiomeId && matchingBiomes.includes(preferredBiomeId))
    ? preferredBiomeId
    : matchingBiomes[0];
  assert.ok(biomeId, `Missing biome for ${targetLook.familyId} regional=${String(targetLook.regional)}`);
  for (let i = 0; i < 128; i += 1) {
    const app = appearance(`wild_${targetLook.familyId}_${tier}_${i}`, spec.speciesId, biomeId, tier, morphHash, []);
    const resolved = familyLook(spec, app);
    if (
      resolved.familyId === targetLook.familyId &&
      resolved.rank === targetLook.rank &&
      resolved.specialty === targetLook.specialty &&
      resolved.form === targetLook.form &&
      resolved.regional === targetLook.regional
    ) {
      return { app, selection: undefined };
    }
  }
  throw new Error(`Unreachable look tuple: ${JSON.stringify(targetLook)}`);
}

function collectMeshBuffers(handle) {
  const bufs = [];
  if (Array.isArray(handle?.meshData)) {
    for (const m of handle.meshData) {
      if (m?.positions) bufs.push(m);
    }
  }
  if (Array.isArray(handle?.buffers)) {
    for (const m of handle.buffers) {
      if (m?.positions) bufs.push(m);
    }
  }
  if (handle?.joints && typeof handle.joints === 'object') {
    for (const joint of Object.values(handle.joints)) {
      if (Array.isArray(joint?.buffers)) {
        for (const m of joint.buffers) {
          if (m?.positions) bufs.push(m);
        }
      }
    }
  }
  if (handle?.bones && typeof handle.bones === 'object') {
    for (const bone of Object.values(handle.bones)) {
      if (Array.isArray(bone?.meshes)) {
        for (const m of bone.meshes) {
          if (m?.positions) bufs.push(m);
        }
      }
      if (Array.isArray(bone?.buffers)) {
        for (const m of bone.buffers) {
          if (m?.positions) bufs.push(m);
        }
      }
    }
  }
  const visit = (node) => {
    if (!node || typeof node !== 'object') return;
    const posAttr = node.geometry?.attributes?.position?.array;
    if (posAttr && posAttr.length > 0) bufs.push({ positions: posAttr });
    if (Array.isArray(node.children)) {
      for (const ch of node.children) visit(ch);
    }
  };
  visit(handle?.object3D);
  visit(handle?.root);
  return bufs;
}

function buildAndInspect(entry, ctx = {}, label = 'base') {
  const badMaterials = new Set();
  const handle = entry.buildVisual({
    lodLevel: 0,
    ...ctx,
    inspectGrid(g, boneName) {
      const cells = g.packedCells ?? g.cells;
      const seenIds = new Set();
      for (let i = 0; i < cells.length; i += 1) {
        if (cells[i]) seenIds.add((cells[i] >>> 24) & 0xff);
      }
      for (const mid of seenIds) {
        const key = g.materialKeys?.[mid - 1];
        const resolved = key ? resolveDeclaredMaterial(key, TABLE) : null;
        if (!key || key === 'matte_voxel' || !resolved || resolved.id === TABLE.unknownSolid.id) {
          badMaterials.add(`${boneName}:${String(key)}`);
        }
      }
    },
  });
  assert.ok(handle, `${entry.id} (${label}) failed to return a handle`);
  assert.ok(handle.bounds?.min && handle.bounds?.max, `${entry.id} (${label}) missing bounds`);
  assert.ok(
    Number.isFinite(handle.bounds.min.y) && handle.bounds.min.y >= -0.02,
    `${entry.id} (${label}) invalid grounding minY=${handle.bounds.min.y}`,
  );
  assert.equal(
    badMaterials.size,
    0,
    `${entry.id} (${label}) emitted disallowed/unknown materials: ${[...badMaterials].join(', ')}`,
  );

  const buffers = collectMeshBuffers(handle);
  assert.ok(buffers.length > 0, `${entry.id} (${label}) produced zero mesh buffers`);
  let totalPositions = 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    assert.ok(pos && pos.length > 0, `${entry.id} (${label}) has empty positions buffer`);
    totalPositions += pos.length;
    for (let i = 0; i < pos.length; i += 1) {
      assert.ok(Number.isFinite(pos[i]), `${entry.id} (${label}) has non-finite vertex coord at index ${i}`);
    }
  }
  assert.ok(totalPositions > 0, `${entry.id} (${label}) has 0 total position floats`);

  const summary = {
    solidVoxels: handle.stats?.solidVoxels ?? 0,
    drawCalls: handle.stats?.drawCalls ?? 0,
    totalPositions,
    minY: handle.bounds.min.y,
  };
  handle.dispose?.();
  return summary;
}

function walkJsFiles(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, ent.name);
    if (ent.isDirectory()) walkJsFiles(abs, out);
    else if (ent.isFile() && ent.name.endsWith('.js')) out.push(abs);
  }
  return out;
}

function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:\\])\/\/.*$/gm, '$1');
}

test('all 62 canonical look/biome variants across 14+ wild, hostile, and expansion monster families build cleanly with 0 matte_voxel, distinct 3D geometry, and FamilyVisuals.mount parity', () => {
  const totalCases = CANONICAL_MONSTER_SPECS.reduce((sum, spec) => sum + spec.cases.length, 0);
  assert.equal(totalCases, 62, `Expected 62 canonical variant cases, got ${totalCases}`);

  const channels = new SpecialMaterialChannels();
  const visuals = new FamilyVisuals({
    channels,
    resolveEntry: (look) => {
      const spec = families.byCard[look.familyId];
      const candidates = ALL_FAMILY_ENTRIES.filter((e) => e.creatureFamily?.id === look.familyId);
      return candidates.find((e) => declaredLooks(spec, e)(look)) ?? null;
    },
  });

  try {
    for (const specCfg of CANONICAL_MONSTER_SPECS) {
      const entry = specCfg.pack.entries.find((e) => e.id === specCfg.id);
      assert.ok(entry, `Missing pack entry for ${specCfg.id}`);
      const catalogSpec = families.byCard[specCfg.family];
      assert.ok(catalogSpec, `Missing FamilyCatalog spec for ${specCfg.family}`);

      const base = buildAndInspect(entry, specCfg.baseCtx ?? {}, 'base');
      assert.ok(base.solidVoxels > 0, `${specCfg.id} base solidVoxels must be > 0`);

      for (const c of specCfg.cases) {
        assert.equal(declaredLooks(catalogSpec, entry)(c.look), true, `${specCfg.id}::${c.label} must be declared in FamilyCoverage`);
        const { app, selection } = synthesizeAppearance(catalogSpec, c.look, c.biomeId ?? null);
        const mounted = visuals.mount(catalogSpec, app, 0, selection);
        assert.ok(mounted, `FamilyVisuals.mount failed for ${specCfg.id}::${c.label}`);
        mounted.dispose();

        const v = buildAndInspect(
          entry,
          { look: c.look, appearance: app },
          c.label,
        );
        assert.ok(v.solidVoxels > 0, `${specCfg.id}::${c.label} solidVoxels must be > 0`);
        assert.notEqual(
          v.solidVoxels,
          base.solidVoxels,
          `${specCfg.id}::${c.label} must have distinct sculpted 3D voxel geometry from default base (both ${base.solidVoxels})`,
        );
      }
    }
  } finally {
    channels.dispose();
  }
});

test('cleaned humpback whale and lotus pond frogs emit zero matte_voxel and finite grounded geometry', () => {
  for (const { pack, id } of CLEANED_FAUNA_EXTRAS) {
    const entry = pack.entries.find((e) => e.id === id);
    assert.ok(entry, `Missing pack entry for ${id}`);
    const res = buildAndInspect(entry, {}, 'base');
    assert.ok(res.solidVoxels > 0, `${id} solidVoxels must be > 0`);
  }
});

test('static code-only hygiene: zero real matte_voxel and zero ad-hoc HIGH_TIER_VARIANTS/ctx.variant side-channels across core/hostile/expansion monster packs', () => {
  const strictZeroDirs = [
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_core'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_hostiles'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion'),
    path.join(REPO_ROOT, 'src/content/packs/fauna/ambient_wildlife_and_critters'),
  ];
  const strictFiles = [
    ...strictZeroDirs.flatMap((d) => walkJsFiles(d)),
    ...fs
      .readdirSync(path.join(REPO_ROOT, 'src/content/packs/fauna'), { withFileTypes: true })
      .filter((e) => e.isFile() && e.name.endsWith('.js'))
      .map((e) => path.join(REPO_ROOT, 'src/content/packs/fauna', e.name)),
  ];

  const strictViolations = [];
  for (const abs of strictFiles) {
    const codeOnly = stripJsComments(fs.readFileSync(abs, 'utf8'));
    if (/['"]matte_voxel['"]/.test(codeOnly)) {
      strictViolations.push(path.relative(REPO_ROOT, abs));
    }
  }
  assert.deepEqual(
    strictViolations,
    [],
    `Found real 'matte_voxel' in monster/core/expansion/ambient fauna files: ${strictViolations.join(', ')}`,
  );

  // Confirm zero ad-hoc variant side-channels across core/hostiles/expansion family packs
  const familyFiles = [
    ...walkJsFiles(path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_core')),
    ...walkJsFiles(path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_hostiles')),
    ...walkJsFiles(path.join(REPO_ROOT, 'src/content/packs/fauna/creature_families_expansion')),
  ];
  const sideChannelViolations = [];
  const sideChannelRe = /\b(?:HIGH_TIER_VARIANTS|highTierVariants|botwRoleVariants|_apply\w*BotwClip)\b|ctx\.variant\b|ctx\.specialty\b/;
  for (const abs of familyFiles) {
    const codeOnly = stripJsComments(fs.readFileSync(abs, 'utf8'));
    const match = codeOnly.match(sideChannelRe);
    if (match) {
      sideChannelViolations.push(`${path.relative(REPO_ROOT, abs)}:${match[0]}`);
    }
  }
  assert.deepEqual(
    sideChannelViolations,
    [],
    `Found ad-hoc variant side-channels in fauna family packs: ${sideChannelViolations.join(', ')}`,
  );

  // Across ALL of src/content/packs/fauna/, confirm zero runtime voxel-sculpt bindings pass 'matte_voxel'
  const allFaunaFiles = walkJsFiles(path.join(REPO_ROOT, 'src/content/packs/fauna'));
  const sculptViolations = [];
  for (const abs of allFaunaFiles) {
    const codeOnly = stripJsComments(fs.readFileSync(abs, 'utf8'));
    const nonMetadataLines = codeOnly
      .split('\n')
      .filter((line) => !/sharedMaterialKeys\s*:/.test(line))
      .join('\n');
    if (/['"]matte_voxel['"]/.test(nonMetadataLines)) {
      sculptViolations.push(path.relative(REPO_ROOT, abs));
    }
  }
  assert.deepEqual(
    sculptViolations,
    [],
    `Found voxel-sculpt 'matte_voxel' binding in src/content/packs/fauna/: ${sculptViolations.join(', ')}`,
  );
});
