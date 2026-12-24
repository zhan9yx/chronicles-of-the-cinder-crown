#!/usr/bin/env node
/**
 * @file scripts/engineering/verify-prop-placement-rules.mjs
 * WP-PROP-02: Deterministic Verification Gate for Procedural Prop Placement Rules,
 * Pre-Compiled Surface Index, and Biome Room-Kit Expansion.
 *
 * Validates:
 * 1. `godot/data/prop_placement_rules.json` against `godot/data/prop_placement_rules.schema.json`.
 * 2. 100% real catalog ID membership in `godot/data/full_catalog_registry.json` (0 hallucinated IDs).
 * 3. `godot/data/prop_surface_index.json` freshness & cryptographic digest integrity.
 * 4. Referential integrity across role pools, vignette templates, clutter profiles, 14 archetypes, 5 exterior zones.
 * 5. Baked fallback coverage (`prefer_baked = true`, >= 1 baked asset per required Layer 1/2 & exterior role).
 * 6. Zero `integrated_seating` chair-double-spawn conflicts.
 * 7. Zero static water voxels & 100% dry-fluid-container compliance (`closedShell: true, initialVolumeLiters: 0`).
 * 8. Usable geometry, catalog resource bindings and mountable surfaces for clutter-bearing roles.
 * 9. Backward-compatible 14-archetype expansion in `godot/data/full_catalog_biome_rules.json`.
 * 10. Character hygiene (0 spaced middle dots `' \u00b7 '`, 0 Unicode emoji).
 * 11. `--self-check` proving 10 adversarial negative counterexamples are deterministically rejected.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WORLD_GLB_ROUTE } from '../export/world-bake/routes.mjs';

import {
  DEFAULT_REGISTRY_PATH,
  DEFAULT_OUT_PATH as DEFAULT_SURFACE_INDEX_PATH,
  buildPropSurfaceIndex,
  resolveCatalogDir,
} from '../export/extract-prop-surface-index.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_RULES_PATH = path.join(REPO_ROOT, 'godot', 'data', 'prop_placement_rules.json');
export const DEFAULT_SCHEMA_PATH = path.join(REPO_ROOT, 'godot', 'data', 'prop_placement_rules.schema.json');
export const DEFAULT_BIOME_RULES_PATH = path.join(REPO_ROOT, 'godot', 'data', 'full_catalog_biome_rules.json');

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const SEAT_SLOT_RE = /(?:seat|chair|stool|bench|pew)/i;
const STATIC_WATER_ID_RE = /(?:static_water|water_plane|water_sheet|water_curtain)/i;

const CANONICAL_14_ARCHETYPES = Object.freeze([
  'tavern_inn',
  'blacksmith_forge',
  'alchemist_apothecary',
  'library_study',
  'noble_hall',
  'peasant_home',
  'kitchen_bakery',
  'shop_market_interior',
  'temple_shrine',
  'guardhouse_barracks',
  'warehouse_cellar',
  'bathhouse_courtyard',
  'guild_hall',
  'harbor_customs_dock',
]);

const LEGACY_9_ROOM_KITS = Object.freeze([
  'tavern',
  'smithy',
  'apothecary',
  'bakery',
  'guild_hall',
  'shrine',
  'residence',
  'warehouse',
  'dock',
]);

const NEW_5_ROOM_KITS = Object.freeze([
  'library_study',
  'noble_hall',
  'shop_market_interior',
  'guardhouse_barracks',
  'bathhouse_courtyard',
]);

const REQUIRED_7_DISTRICTS = Object.freeze([
  'harbor',
  'market',
  'hydro_mill',
  'guild',
  'inner_city',
  'citadel',
  'rural_outskirts',
]);

/**
 * Lightweight deterministic JSON Schema (Draft 2020-12 subset) validator with zero dependencies.
 */
export function validateAgainstSchema(value, schema, jsonPath = '$', errors = []) {
  if (!schema || typeof schema !== 'object') return errors;

  if (Object.prototype.hasOwnProperty.call(schema, 'const')) {
    if (value !== schema.const) {
      errors.push({
        code: 'SCHEMA_CONST',
        path: jsonPath,
        message: `Expected constant ${JSON.stringify(schema.const)}, got ${JSON.stringify(value)}`,
      });
      return errors;
    }
  }

  if (Array.isArray(schema.enum)) {
    if (!schema.enum.includes(value)) {
      errors.push({
        code: 'SCHEMA_ENUM',
        path: jsonPath,
        message: `Value ${JSON.stringify(value)} not in enum [${schema.enum.join(', ')}]`,
      });
      return errors;
    }
  }

  if (schema.type !== undefined) {
    const allowed = Array.isArray(schema.type) ? schema.type : [schema.type];
    const matchesType = allowed.some((t) => {
      if (t === 'null') return value === null;
      if (t === 'array') return Array.isArray(value);
      if (t === 'object') return value !== null && typeof value === 'object' && !Array.isArray(value);
      if (t === 'integer') return typeof value === 'number' && Number.isInteger(value);
      if (t === 'number') return typeof value === 'number' && Number.isFinite(value);
      if (t === 'string') return typeof value === 'string';
      if (t === 'boolean') return typeof value === 'boolean';
      return false;
    });
    if (!matchesType) {
      errors.push({
        code: 'SCHEMA_TYPE',
        path: jsonPath,
        message: `Expected type ${allowed.join('|')}, got ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`,
      });
      return errors;
    }
  }

  if (typeof value === 'string') {
    if (typeof schema.minLength === 'number' && value.length < schema.minLength) {
      errors.push({
        code: 'SCHEMA_MIN_LENGTH',
        path: jsonPath,
        message: `String length ${value.length} < minLength ${schema.minLength}`,
      });
    }
    if (typeof schema.pattern === 'string') {
      const re = new RegExp(schema.pattern);
      if (!re.test(value)) {
        errors.push({
          code: 'SCHEMA_PATTERN',
          path: jsonPath,
          message: `String "${value}" failed pattern /${schema.pattern}/`,
        });
      }
    }
  }

  if (typeof value === 'number') {
    if (typeof schema.minimum === 'number' && value < schema.minimum) {
      errors.push({
        code: 'SCHEMA_MINIMUM',
        path: jsonPath,
        message: `Number ${value} < minimum ${schema.minimum}`,
      });
    }
    if (typeof schema.maximum === 'number' && value > schema.maximum) {
      errors.push({
        code: 'SCHEMA_MAXIMUM',
        path: jsonPath,
        message: `Number ${value} > maximum ${schema.maximum}`,
      });
    }
  }

  if (Array.isArray(value)) {
    if (typeof schema.minItems === 'number' && value.length < schema.minItems) {
      errors.push({
        code: 'SCHEMA_MIN_ITEMS',
        path: jsonPath,
        message: `Array length ${value.length} < minItems ${schema.minItems}`,
      });
    }
    if (typeof schema.maxItems === 'number' && value.length > schema.maxItems) {
      errors.push({
        code: 'SCHEMA_MAX_ITEMS',
        path: jsonPath,
        message: `Array length ${value.length} > maxItems ${schema.maxItems}`,
      });
    }
    if (schema.items && typeof schema.items === 'object') {
      for (let i = 0; i < value.length; i += 1) {
        validateAgainstSchema(value[i], schema.items, `${jsonPath}[${i}]`, errors);
      }
    }
  }

  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const keys = Object.keys(value);
    if (typeof schema.minProperties === 'number' && keys.length < schema.minProperties) {
      errors.push({
        code: 'SCHEMA_MIN_PROPERTIES',
        path: jsonPath,
        message: `Object has ${keys.length} properties, requires >= ${schema.minProperties}`,
      });
    }
    if (Array.isArray(schema.required)) {
      for (const reqKey of schema.required) {
        if (!Object.prototype.hasOwnProperty.call(value, reqKey)) {
          errors.push({
            code: 'SCHEMA_REQUIRED',
            path: `${jsonPath}.${reqKey}`,
            message: `Missing required property "${reqKey}"`,
          });
        }
      }
    }
    const props = schema.properties && typeof schema.properties === 'object' ? schema.properties : {};
    for (const k of keys) {
      if (Object.prototype.hasOwnProperty.call(props, k)) {
        validateAgainstSchema(value[k], props[k], `${jsonPath}.${k}`, errors);
      } else if (schema.additionalProperties === false) {
        errors.push({
          code: 'SCHEMA_ADDITIONAL_PROP',
          path: `${jsonPath}.${k}`,
          message: `Disallowed additional property "${k}"`,
        });
      } else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
        validateAgainstSchema(value[k], schema.additionalProperties, `${jsonPath}.${k}`, errors);
      }
    }
  }

  return errors;
}

function collectExteriorRefs(obj, basePath, roleRefs, profileRefs) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i += 1) {
      collectExteriorRefs(obj[i], `${basePath}[${i}]`, roleRefs, profileRefs);
    }
    return;
  }
  for (const [k, v] of Object.entries(obj)) {
    const p = `${basePath}.${k}`;
    if (k.endsWith('_role') && typeof v === 'string') {
      roleRefs.push({ role: v, path: p, requiredBaked: true });
    } else if (k.endsWith('_roles') && Array.isArray(v)) {
      for (let i = 0; i < v.length; i += 1) {
        if (typeof v[i] === 'string') {
          roleRefs.push({ role: v[i], path: `${p}[${i}]`, requiredBaked: true });
        }
      }
    } else if (k.endsWith('_surface_clutter_profile') && typeof v === 'string') {
      profileRefs.push({ profile: v, path: p });
    } else if (v && typeof v === 'object') {
      collectExteriorRefs(v, p, roleRefs, profileRefs);
    }
  }
}

function checkHygieneText(label, rawText, errors) {
  if (typeof rawText !== 'string') return;
  if (rawText.includes(' \u00b7 ')) {
    errors.push({
      code: 'HYGIENE_SPACED_MIDDLE_DOT',
      path: label,
      message: `${label} contains forbidden spaced middle dot (' \\u00b7 ')`,
    });
  }
  if (EMOJI_RE.test(rawText)) {
    errors.push({
      code: 'HYGIENE_EMOJI',
      path: label,
      message: `${label} contains forbidden Unicode emoji`,
    });
  }
}

/**
 * Core pure validation engine (accepts loaded objects so `--self-check` and Node tests
 * can exercise adversarial mutations cleanly without touching files on disk).
 */
export function validatePropPlacementRules({
  rules,
  schema,
  registry,
  surfaceIndex,
  biomeRules = null,
  rawTexts = {},
  liveSurfaceIndex = null,
  liveWorldResources = null,
}) {
  const errors = [];
  const warnings = [];

  // 1. Character hygiene check across provided raw texts (plus serialized rules/index)
  const textChecks = {
    'rules': rawTexts.rules ?? JSON.stringify(rules),
    'schema': rawTexts.schema ?? JSON.stringify(schema),
    'surface_index': rawTexts.surfaceIndex ?? JSON.stringify(surfaceIndex),
  };
  if (biomeRules) {
    textChecks.biome_rules = rawTexts.biomeRules ?? JSON.stringify(biomeRules);
  }
  for (const [label, txt] of Object.entries(textChecks)) {
    checkHygieneText(label, txt, errors);
  }

  // 2. JSON Schema validation
  validateAgainstSchema(rules, schema, '$', errors);

  // Build authoritative lookup maps
  const regById = new Map();
  for (const e of Array.isArray(registry?.entries) ? registry.entries : []) {
    if (e && typeof e.id === 'string') regById.set(e.id, e);
  }
  const surfEntries =
    surfaceIndex && surfaceIndex.entries && typeof surfaceIndex.entries === 'object'
      ? surfaceIndex.entries
      : {};

  // 3. Surface Index Freshness & Integrity
  if (!surfaceIndex || surfaceIndex.schema_version !== 1) {
    errors.push({
      code: 'SURFACE_INDEX_SCHEMA',
      path: 'prop_surface_index.json',
      message: 'prop_surface_index.json must have schema_version === 1',
    });
  } else {
    if (surfaceIndex.source_registry_sha256 !== registry.contentSha256) {
      errors.push({
        code: 'SURFACE_INDEX_STALE_REGISTRY',
        path: 'prop_surface_index.source_registry_sha256',
        message: `Surface index registry SHA (${surfaceIndex.source_registry_sha256}) != full_catalog_registry.json SHA (${registry.contentSha256})`,
      });
    }
    const entryCount = Object.keys(surfEntries).length;
    if (entryCount !== registry.totalEntries || surfaceIndex.total_entries !== registry.totalEntries) {
      errors.push({
        code: 'SURFACE_INDEX_COUNT_MISMATCH',
        path: 'prop_surface_index.total_entries',
        message: `Surface index count (${entryCount}/${surfaceIndex.total_entries}) != registry totalEntries (${registry.totalEntries})`,
      });
    }
    const recomputedSurfSha = crypto
      .createHash('sha256')
      .update(JSON.stringify(surfEntries), 'utf8')
      .digest('hex');
    if (surfaceIndex.content_sha256 !== recomputedSurfSha) {
      errors.push({
        code: 'SURFACE_INDEX_CONTENT_SHA_MISMATCH',
        path: 'prop_surface_index.content_sha256',
        message: 'Surface index content_sha256 does not match entries payload',
      });
    }
    if (liveSurfaceIndex && liveSurfaceIndex.baked_entry_count > 0) {
      if (surfaceIndex.catalog_meta_sha256 !== liveSurfaceIndex.catalog_meta_sha256) {
        errors.push({
          code: 'SURFACE_INDEX_STALE_METAS',
          path: 'prop_surface_index.catalog_meta_sha256',
          message: 'Surface index catalog_meta_sha256 is stale relative to baked .meta.json sidecars',
        });
      }
      if (surfaceIndex.content_sha256 !== liveSurfaceIndex.content_sha256) {
        errors.push({
          code: 'SURFACE_INDEX_STALE_CONTENT',
          path: 'prop_surface_index.content_sha256',
          message: 'Surface index entries are stale relative to live extract-prop-surface-index.mjs output',
        });
      }
    }
  }

  // 4. Global constraint policy flags
  const gc = rules?.global_constraints || {};
  if (gc.prefer_baked !== true) {
    errors.push({
      code: 'POLICY_PREFER_BAKED',
      path: '$.global_constraints.prefer_baked',
      message: 'global_constraints.prefer_baked must be true',
    });
  }
  if (gc.dry_fluid_containers_only !== true) {
    errors.push({
      code: 'POLICY_DRY_FLUID_ONLY',
      path: '$.global_constraints.dry_fluid_containers_only',
      message: 'global_constraints.dry_fluid_containers_only must be true',
    });
  }
  if (gc.interior_dehydrate_radius_m <= gc.interior_hydrate_radius_m) {
    errors.push({
      code: 'HYSTERESIS_INVALID',
      path: '$.global_constraints.interior_dehydrate_radius_m',
      message: 'interior_dehydrate_radius_m must strictly exceed interior_hydrate_radius_m',
    });
  }

  // 5. Role pools membership, duplicates, geometry, resource bindings, dry containers and static water
  const rolePools = rules?.role_pools && typeof rules.role_pools === 'object' ? rules.role_pools : {};
  const uniqueReferencedIds = new Set();
  const bakedReferencedIds = new Set();
  const dryFluidReferencedIds = new Set();
  const integratedSeatingReferencedIds = new Set();
  const isVec3 = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);

  const validateReferencedId = (id, refPath) => {
    uniqueReferencedIds.add(id);
    const regEntry = regById.get(id);
    if (!regEntry) {
      errors.push({
        code: 'UNKNOWN_CATALOG_ID',
        path: refPath,
        message: `Referenced asset ID "${id}" does not exist in full_catalog_registry.json`,
      });
      return;
    }
    const surf = surfEntries[id];
    if (!surf) {
      errors.push({
        code: 'MISSING_SURFACE_INDEX_ID',
        path: refPath,
        message: `Referenced asset ID "${id}" is missing from prop_surface_index.json`,
      });
      return;
    }
    if (surf.is_baked === true) {
      bakedReferencedIds.add(id);
    }
    if (surf.integrated_seating) {
      integratedSeatingReferencedIds.add(id);
    }
    if (surf.has_fluid_containers) {
      dryFluidReferencedIds.add(id);
      if (surf.dry_fluid_only !== true) {
        errors.push({
          code: 'NON_DRY_FLUID_CONTAINER',
          path: refPath,
          message: `Asset "${id}" has non-dry or open-shell fluid container (violates dry-container-only rule)`,
        });
      }
    }
    if (Number(surf.stripped_static_water_voxels) > 0 || STATIC_WATER_ID_RE.test(id)) {
      errors.push({
        code: 'STATIC_WATER_REFERENCE',
        path: refPath,
        message: `Asset "${id}" references static water voxels/asset (forbidden by fluid physics contract)`,
      });
    }
    if (!isVec3(surf.bounds_min) || !isVec3(surf.bounds_max)
        || surf.bounds_max.some((n, k) => n <= surf.bounds_min[k] || !Number.isFinite(n - surf.bounds_min[k]))) {
      errors.push({
        code: 'INVALID_PLACEMENT_BOUNDS',
        path: refPath,
        message: `Asset "${id}" needs finite, positive extents on all three axes`,
      });
    }
    if (typeof surf.is_baked !== 'boolean'
        || regEntry.worldBakeRoute !== WORLD_GLB_ROUTE || surf.world_bake_route !== WORLD_GLB_ROUTE
        || regEntry.glbRelPath !== `res://assets/catalog/${id}.glb`
        || regEntry.metaRelPath !== `res://assets/catalog/${id}.meta.json`) {
      errors.push({
        code: 'INVALID_PLACEMENT_RESOURCE',
        path: refPath,
        message: `Asset "${id}" needs an explicit bake state and its own catalog GLB and metadata bindings`,
      });
    } else if (surf.is_baked && liveWorldResources && !liveWorldResources.has(id)) {
      errors.push({
        code: 'MISSING_PLACEMENT_RESOURCE',
        path: refPath,
        message: `Baked asset "${id}" requires a local catalog GLB and metadata pair`,
      });
    }
  };

  for (const [roleName, ids] of Object.entries(rolePools)) {
    if (!Array.isArray(ids)) continue;
    const seenInPool = new Set();
    for (let i = 0; i < ids.length; i += 1) {
      const id = ids[i];
      const refPath = `$.role_pools.${roleName}[${i}]`;
      if (seenInPool.has(id)) {
        errors.push({
          code: 'DUPLICATE_ROLE_POOL_ID',
          path: refPath,
          message: `Duplicate asset ID "${id}" inside role_pools.${roleName}`,
        });
      }
      seenInPool.add(id);
      validateReferencedId(id, refPath);
    }
  }

  // Validate global_constraints.integrated_seating_ids consistency
  const declaredIntegrated = new Set(
    Array.isArray(gc.integrated_seating_ids) ? gc.integrated_seating_ids : []
  );
  for (const id of declaredIntegrated) {
    validateReferencedId(id, `$.global_constraints.integrated_seating_ids[${id}]`);
    const surf = surfEntries[id];
    if (surf && !surf.integrated_seating) {
      errors.push({
        code: 'INTEGRATED_SEATING_FLAG_MISMATCH',
        path: '$.global_constraints.integrated_seating_ids',
        message: `Asset "${id}" listed in global_constraints.integrated_seating_ids has integrated_seating=false in prop_surface_index.json`,
      });
    }
  }
  for (const id of integratedSeatingReferencedIds) {
    if (!declaredIntegrated.has(id)) {
      errors.push({
        code: 'UNDECLARED_INTEGRATED_SEATING_ID',
        path: '$.global_constraints.integrated_seating_ids',
        message: `Referenced integrated_seating asset "${id}" must be declared in global_constraints.integrated_seating_ids`,
      });
    }
  }

  const roleHasBaked = (roleName) => {
    const pool = rolePools[roleName];
    if (!Array.isArray(pool)) return false;
    return pool.some((id) => surfEntries[id]?.is_baked === true);
  };

  const roleHasIntegratedSeating = (roleName) => {
    const pool = rolePools[roleName];
    if (!Array.isArray(pool)) return false;
    return pool.some((id) => Boolean(surfEntries[id]?.integrated_seating) || declaredIntegrated.has(id));
  };

  const roleHasMountableSurface = (roleName) => {
    const pool = rolePools[roleName];
    return Array.isArray(pool) && pool.some((id) => {
      const surf = surfEntries[id];
      return surf?.is_baked === true && Array.isArray(surf.surfaces) && surf.surfaces.some((port) =>
        ['surface', 'display'].includes(port?.kind) && isVec3(port.at)
        && isVec3(port.clearance_m) && port.clearance_m.every((size) => size > 0));
    });
  };

  const assertRoleExists = (roleName, refPath, { requireBaked = false, surfaceProfile } = {}) => {
    if (!Object.prototype.hasOwnProperty.call(rolePools, roleName)) {
      errors.push({
        code: 'UNKNOWN_ROLE_POOL',
        path: refPath,
        message: `Referenced role "${roleName}" does not exist in role_pools`,
      });
      return;
    }
    if (requireBaked && !roleHasBaked(roleName)) {
      errors.push({
        code: 'MISSING_BAKED_FALLBACK',
        path: refPath,
        message: `Required role "${roleName}" has 0 currently baked assets in prop_surface_index.json`,
      });
    }
    if (surfaceProfile && !roleHasMountableSurface(roleName)) {
      errors.push({
        code: 'MISSING_MOUNTABLE_SURFACE',
        path: refPath,
        message: `Clutter profile "${surfaceProfile}" needs a baked surface or display port in "${roleName}"`,
      });
    }
  };

  // 6. Surface Clutter Profiles
  const profiles =
    rules?.surface_clutter_profiles && typeof rules.surface_clutter_profiles === 'object'
      ? rules.surface_clutter_profiles
      : {};
  for (const [profName, prof] of Object.entries(profiles)) {
    const base = `$.surface_clutter_profiles.${profName}`;
    if (prof.centerpiece_role) {
      assertRoleExists(prof.centerpiece_role, `${base}.centerpiece_role`, {
        requireBaked: true,
      });
    }
    for (let i = 0; i < (prof.place_setting_roles || []).length; i += 1) {
      assertRoleExists(prof.place_setting_roles[i], `${base}.place_setting_roles[${i}]`, {
        requireBaked: true,
      });
    }
    let anyBakedInProfile = false;
    for (let i = 0; i < (prof.item_roles || []).length; i += 1) {
      const r = prof.item_roles[i];
      assertRoleExists(r, `${base}.item_roles[${i}]`, { requireBaked: false });
      if (roleHasBaked(r)) anyBakedInProfile = true;
    }
    if (!anyBakedInProfile) {
      errors.push({
        code: 'MISSING_BAKED_CLUTTER_PROFILE',
        path: `${base}.item_roles`,
        message: `Surface clutter profile "${profName}" has 0 baked assets across item_roles`,
      });
    }
  }

  // 7. Vignette Templates & Integrated Seating Chair-Double-Spawn Guard
  const vignettes =
    rules?.vignette_templates && typeof rules.vignette_templates === 'object'
      ? rules.vignette_templates
      : {};
  if (Object.keys(vignettes).length < 10) {
    errors.push({
      code: 'INSUFFICIENT_VIGNETTE_TEMPLATES',
      path: '$.vignette_templates',
      message: `Expected >= 10 compound vignette templates, found ${Object.keys(vignettes).length}`,
    });
  }

  for (const [tplId, tpl] of Object.entries(vignettes)) {
    const base = `$.vignette_templates.${tplId}`;
    assertRoleExists(tpl.root_role, `${base}.root_role`, {
      requireBaked: true,
      surfaceProfile: tpl.surface_clutter_profile,
    });
    if (tpl.under_rug_role) {
      assertRoleExists(tpl.under_rug_role, `${base}.under_rug_role`, {
        requireBaked: false,
      });
    }
    if (tpl.surface_clutter_profile && !Object.prototype.hasOwnProperty.call(profiles, tpl.surface_clutter_profile)) {
      errors.push({
        code: 'UNKNOWN_CLUTTER_PROFILE',
        path: `${base}.surface_clutter_profile`,
        message: `Unknown surface_clutter_profile "${tpl.surface_clutter_profile}"`,
      });
    }
    if (tpl.degrade_to) {
      if (!Object.prototype.hasOwnProperty.call(vignettes, tpl.degrade_to)) {
        errors.push({
          code: 'UNKNOWN_DEGRADE_TEMPLATE',
          path: `${base}.degrade_to`,
          message: `Unknown degrade_to template "${tpl.degrade_to}"`,
        });
      } else {
        // Cycle detection
        const chain = new Set([tplId]);
        let cur = tpl.degrade_to;
        while (cur) {
          if (chain.has(cur)) {
            errors.push({
              code: 'VIGNETTE_DEGRADE_CYCLE',
              path: `${base}.degrade_to`,
              message: `Cycle detected in degrade_to chain starting at "${tplId}"`,
            });
            break;
          }
          chain.add(cur);
          cur = vignettes[cur]?.degrade_to || null;
        }
      }
    }

    const rootMayHaveIntegratedSeats = roleHasIntegratedSeating(tpl.root_role);
    for (let i = 0; i < (tpl.children || []).length; i += 1) {
      const child = tpl.children[i];
      const cPath = `${base}.children[${i}]`;
      assertRoleExists(child.role, `${cPath}.role`, { requireBaked: true });
      const isSeatChild = SEAT_SLOT_RE.test(child.slot_id || '') || SEAT_SLOT_RE.test(child.role || '');
      if (rootMayHaveIntegratedSeats && isSeatChild && child.skip_if_root_integrated_seating !== true) {
        errors.push({
          code: 'INTEGRATED_SEATING_DOUBLE_SPAWN',
          path: `${cPath}.skip_if_root_integrated_seating`,
          message: `Vignette "${tplId}" root role "${tpl.root_role}" contains integrated_seating assets, so seat child "${child.slot_id}" MUST set skip_if_root_integrated_seating=true to prevent overlapping chairs`,
        });
      }
    }
  }

  // 8. 14 Room Archetypes
  const archetypes =
    rules?.room_archetypes && typeof rules.room_archetypes === 'object' ? rules.room_archetypes : {};
  for (const reqArch of CANONICAL_14_ARCHETYPES) {
    if (!Object.prototype.hasOwnProperty.call(archetypes, reqArch)) {
      errors.push({
        code: 'MISSING_ROOM_ARCHETYPE',
        path: `$.room_archetypes.${reqArch}`,
        message: `Missing canonical room archetype "${reqArch}"`,
      });
    }
  }

  for (const [archId, arch] of Object.entries(archetypes)) {
    const base = `$.room_archetypes.${archId}`;
    if (!Object.prototype.hasOwnProperty.call(profiles, arch.layer3_default_surface_profile)) {
      errors.push({
        code: 'UNKNOWN_CLUTTER_PROFILE',
        path: `${base}.layer3_default_surface_profile`,
        message: `Unknown surface clutter profile "${arch.layer3_default_surface_profile}"`,
      });
    }
    if (arch.forbid_flammable_rugs === true && arch.layer4_decor?.rug_role) {
      errors.push({
        code: 'FLAMMABLE_RUG_VIOLATION',
        path: `${base}.layer4_decor.rug_role`,
        message: `Archetype "${archId}" sets forbid_flammable_rugs=true so layer4_decor.rug_role must be null`,
      });
    }

    for (let i = 0; i < (arch.layer1_wall_anchors || []).length; i += 1) {
      const a = arch.layer1_wall_anchors[i];
      const aPath = `${base}.layer1_wall_anchors[${i}]`;
      assertRoleExists(a.role, `${aPath}.role`, {
        requireBaked: Boolean(a.required),
        surfaceProfile: a.surface_clutter_profile,
      });
      if (a.surface_clutter_profile && !Object.prototype.hasOwnProperty.call(profiles, a.surface_clutter_profile)) {
        errors.push({
          code: 'UNKNOWN_CLUTTER_PROFILE',
          path: `${aPath}.surface_clutter_profile`,
          message: `Unknown surface clutter profile "${a.surface_clutter_profile}"`,
        });
      }
    }

    for (let i = 0; i < (arch.layer2_vignettes || []).length; i += 1) {
      const v = arch.layer2_vignettes[i];
      const vPath = `${base}.layer2_vignettes[${i}]`;
      if (!Object.prototype.hasOwnProperty.call(vignettes, v.template_id)) {
        errors.push({
          code: 'UNKNOWN_VIGNETTE_TEMPLATE',
          path: `${vPath}.template_id`,
          message: `Unknown vignette template "${v.template_id}"`,
        });
      }
    }

    const l4 = arch.layer4_decor || {};
    if (l4.rug_role) {
      assertRoleExists(l4.rug_role, `${base}.layer4_decor.rug_role`, {
        requireBaked: false,
      });
    }
    for (let i = 0; i < (l4.wall_hanging_roles || []).length; i += 1) {
      assertRoleExists(l4.wall_hanging_roles[i], `${base}.layer4_decor.wall_hanging_roles[${i}]`, {
        requireBaked: true,
      });
    }
    for (let i = 0; i < (l4.corner_clutter_roles || []).length; i += 1) {
      assertRoleExists(l4.corner_clutter_roles[i], `${base}.layer4_decor.corner_clutter_roles[${i}]`, {
        requireBaked: true,
      });
    }
  }

  // 9. Exterior 5 Zones
  const ext = rules?.exterior_zones && typeof rules.exterior_zones === 'object' ? rules.exterior_zones : {};
  const curbDistricts = ext.curb_rhythm?.districts || {};
  for (const dist of REQUIRED_7_DISTRICTS) {
    if (!Object.prototype.hasOwnProperty.call(curbDistricts, dist)) {
      errors.push({
        code: 'MISSING_CURB_DISTRICT',
        path: `$.exterior_zones.curb_rhythm.districts.${dist}`,
        message: `Missing curb_rhythm district "${dist}"`,
      });
    }
  }
  const extRoleRefs = [];
  const extProfileRefs = [];
  collectExteriorRefs(ext, '$.exterior_zones', extRoleRefs, extProfileRefs);
  for (const ref of extRoleRefs) {
    assertRoleExists(ref.role, ref.path, {
      requireBaked: ref.requiredBaked,
    });
  }
  for (const pref of extProfileRefs) {
    if (!Object.prototype.hasOwnProperty.call(profiles, pref.profile)) {
      errors.push({
        code: 'UNKNOWN_CLUTTER_PROFILE',
        path: pref.path,
        message: `Unknown exterior surface clutter profile "${pref.profile}"`,
      });
    }
  }

  // 10. full_catalog_biome_rules.json 14-archetype backward compatibility check
  if (biomeRules) {
    const kits = biomeRules.room_kits || {};
    const aliases = biomeRules.room_kit_aliases || {};
    for (const legacy of LEGACY_9_ROOM_KITS) {
      if (!Object.prototype.hasOwnProperty.call(kits, legacy)) {
        errors.push({
          code: 'BIOME_LEGACY_ROOM_KIT_MISSING',
          path: `biome_rules.room_kits.${legacy}`,
          message: `Legacy room_kit "${legacy}" was removed from full_catalog_biome_rules.json`,
        });
      }
    }
    for (const added of NEW_5_ROOM_KITS) {
      if (!Object.prototype.hasOwnProperty.call(kits, added)) {
        errors.push({
          code: 'BIOME_NEW_ROOM_KIT_MISSING',
          path: `biome_rules.room_kits.${added}`,
          message: `New room_kit "${added}" missing from full_catalog_biome_rules.json`,
        });
      }
    }
    for (const [archId, arch] of Object.entries(archetypes)) {
      const checkAlias = (name) => {
        const mapped = aliases[name] || (kits[name] ? name : null);
        if (!mapped || !kits[mapped]) {
          errors.push({
            code: 'BIOME_ARCHETYPE_ALIAS_BROKEN',
            path: `biome_rules.room_kit_aliases.${name}`,
            message: `Archetype/alias "${name}" (from ${archId}) does not resolve to a valid room_kit in full_catalog_biome_rules.json`,
          });
        }
      };
      checkAlias(archId);
      for (const al of arch.aliases || []) {
        checkAlias(al);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errorCount: errors.length,
    warningCount: warnings.length,
    stats: {
      registryEntries: regById.size,
      surfaceIndexEntries: Object.keys(surfEntries).length,
      surfaceIndexBaked: surfaceIndex?.baked_entry_count ?? 0,
      rolePoolCount: Object.keys(rolePools).length,
      vignetteTemplateCount: Object.keys(vignettes).length,
      surfaceClutterProfileCount: Object.keys(profiles).length,
      roomArchetypeCount: Object.keys(archetypes).length,
      exteriorZoneCount: Object.keys(ext).length,
      biomeRoomKitCount: biomeRules ? Object.keys(biomeRules.room_kits || {}).length : 0,
      uniqueReferencedCatalogIds: uniqueReferencedIds.size,
      bakedReferencedCatalogIds: bakedReferencedIds.size,
      localResourcePairs: liveWorldResources === null
        ? null
        : [...uniqueReferencedIds].filter(id => liveWorldResources.has(id)).length,
      dryFluidReferencedIds: dryFluidReferencedIds.size,
      integratedSeatingReferencedIds: integratedSeatingReferencedIds.size,
    },
    errors,
    warnings,
  };
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Runs 10 adversarial negative counterexamples to prove the validator actively catches
 * every critical failure mode without false passes.
 */
export function runSelfCheck({ rules, schema, registry, surfaceIndex, biomeRules }) {
  const cases = [];

  const runCase = (name, expectedCode, mutateFn) => {
    const mRules = deepClone(rules);
    const mSurf = deepClone(surfaceIndex);
    const mRaw = {};
    mutateFn({ rules: mRules, surfaceIndex: mSurf, rawTexts: mRaw });
    const res = validatePropPlacementRules({
      rules: mRules,
      schema,
      registry,
      surfaceIndex: mSurf,
      biomeRules,
      rawTexts: mRaw,
    });
    const matched = !res.ok && res.errors.some((e) => e.code === expectedCode);
    cases.push({
      name,
      expectedCode,
      caught: matched,
      actualCodes: [...new Set(res.errors.map((e) => e.code))],
    });
  };

  // 1. Schema violation
  runCase('schema_draw_call_ceiling', 'SCHEMA_MAXIMUM', ({ rules: r }) => {
    r.global_constraints.max_static_draw_calls_per_district = 9;
  });

  // 2. Hallucinated catalog ID
  runCase('hallucinated_catalog_id', 'UNKNOWN_CATALOG_ID', ({ rules: r }) => {
    r.role_pools.dining_table.push('c99_hallucinated_nonexistent_table');
  });

  // 3. Integrated seating chair double-spawn conflict
  runCase('integrated_seating_double_spawn', 'INTEGRATED_SEATING_DOUBLE_SPAWN', ({ rules: r }) => {
    r.vignette_templates.dining_feast_cluster.children[0].skip_if_root_integrated_seating = false;
  });

  // 4. Non-dry fluid container / static water violation
  runCase('non_dry_fluid_container', 'NON_DRY_FLUID_CONTAINER', ({ surfaceIndex: s }) => {
    s.entries.c10_urb_octagonal_water_basin.dry_fluid_only = false;
  });

  // 5. Static water voxels present
  runCase('static_water_voxels', 'STATIC_WATER_REFERENCE', ({ surfaceIndex: s }) => {
    s.entries.c10_urb_octagonal_water_basin.stripped_static_water_voxels = 42;
  });

  // 6. A catalog entry exists but cannot provide a valid placement volume.
  runCase('invalid_placement_bounds', 'INVALID_PLACEMENT_BOUNDS', ({ rules: r, surfaceIndex: s }) => {
    const entry = s.entries[r.role_pools.dining_table[0]];
    entry.bounds_max[0] = entry.bounds_min[0];
    s.content_sha256 = crypto.createHash('sha256').update(JSON.stringify(s.entries)).digest('hex');
  });

  // 7. Stale surface index registry SHA mismatch
  runCase('stale_surface_index', 'SURFACE_INDEX_STALE_REGISTRY', ({ surfaceIndex: s }) => {
    s.source_registry_sha256 = '0000000000000000000000000000000000000000000000000000000000000000';
  });

  // 8. Missing baked fallback on required Layer 1 role
  runCase('missing_baked_fallback', 'MISSING_BAKED_FALLBACK', ({ rules: r, surfaceIndex: s }) => {
    // Keep real candidate IDs and a valid index digest. Only the baking
    // status of this required role should fail, regardless of local bakes.
    for (const id of r.role_pools.smithy_forge) {
      if (s.entries[id].is_baked) s.baked_entry_count--;
      s.entries[id].is_baked = false;
    }
    s.content_sha256 = crypto.createHash('sha256').update(JSON.stringify(s.entries)).digest('hex');
  });

  // 9. Character hygiene spaced middle dot
  runCase('hygiene_spaced_middle_dot', 'HYGIENE_SPACED_MIDDLE_DOT', ({ rawTexts }) => {
    rawTexts.rules = '{"rules_revision":"bad \u00b7 dot"}';
  });

  // 10. Character hygiene Unicode emoji
  runCase('hygiene_emoji', 'HYGIENE_EMOJI', ({ rawTexts }) => {
    rawTexts.rules = '{"rules_revision":"bad \u2728 emoji"}';
  });

  const failed = cases.filter((c) => !c.caught);
  return {
    ok: failed.length === 0,
    totalCases: cases.length,
    passedCases: cases.length - failed.length,
    failedCases: failed.length,
    cases,
  };
}

export function verifyFromDisk({
  rulesPath = DEFAULT_RULES_PATH,
  schemaPath = DEFAULT_SCHEMA_PATH,
  registryPath = DEFAULT_REGISTRY_PATH,
  surfaceIndexPath = DEFAULT_SURFACE_INDEX_PATH,
  biomeRulesPath = DEFAULT_BIOME_RULES_PATH,
  catalogDir = null,
  selfCheck = false,
} = {}) {
  const absRules = path.resolve(rulesPath);
  const absSchema = path.resolve(schemaPath);
  const absRegistry = path.resolve(registryPath);
  const absSurf = path.resolve(surfaceIndexPath);
  const absBiome = path.resolve(biomeRulesPath);

  const rawRules = fs.readFileSync(absRules, 'utf8');
  const rawSchema = fs.readFileSync(absSchema, 'utf8');
  const rawRegistry = fs.readFileSync(absRegistry, 'utf8');
  const rawSurf = fs.readFileSync(absSurf, 'utf8');
  const rawBiome = fs.existsSync(absBiome) ? fs.readFileSync(absBiome, 'utf8') : null;

  const rules = JSON.parse(rawRules);
  const schema = JSON.parse(rawSchema);
  const registry = JSON.parse(rawRegistry);
  const surfaceIndex = JSON.parse(rawSurf);
  const biomeRules = rawBiome ? JSON.parse(rawBiome) : null;

  const resolvedCatalogDir = resolveCatalogDir(catalogDir);
  const liveSurfaceIndex = buildPropSurfaceIndex({
    registryPath: absRegistry,
    catalogDir: resolvedCatalogDir,
  });
  // A metadata sidecar alone cannot supply a scene. A checkout with no local bake
  // still validates the committed index, unless a specific bundle was requested.
  let liveWorldResources = null;
  if (catalogDir || liveSurfaceIndex.baked_entry_count > 0) {
    liveWorldResources = new Set();
    for (const [id, row] of Object.entries(liveSurfaceIndex.entries)) {
      if (!row.is_baked || row.world_bake_route !== WORLD_GLB_ROUTE || !/^[a-z0-9_]+$/.test(id)) continue;
      const fileExists = (suffix) => {
        const stat = fs.statSync(path.join(resolvedCatalogDir, id + suffix), { throwIfNoEntry: false });
        return stat?.isFile() && stat.size > 0;
      };
      if (fileExists('.glb') && fileExists('.meta.json')) liveWorldResources.add(id);
    }
  }

  const validation = validatePropPlacementRules({
    rules,
    schema,
    registry,
    surfaceIndex,
    biomeRules,
    rawTexts: {
      rules: rawRules,
      schema: rawSchema,
      surfaceIndex: rawSurf,
      biomeRules: rawBiome,
    },
    liveSurfaceIndex,
    liveWorldResources,
  });

  if (selfCheck) {
    const selfCheckResult = runSelfCheck({
      rules,
      schema,
      registry,
      surfaceIndex,
      biomeRules,
    });
    return {
      ok: validation.ok && selfCheckResult.ok,
      validation,
      selfCheck: selfCheckResult,
    };
  }

  return validation;
}

function parseCliArgs(argv) {
  const args = {
    rules: DEFAULT_RULES_PATH,
    schema: DEFAULT_SCHEMA_PATH,
    registry: DEFAULT_REGISTRY_PATH,
    surfaceIndex: DEFAULT_SURFACE_INDEX_PATH,
    biomeRules: DEFAULT_BIOME_RULES_PATH,
    catalogDir: null,
    selfCheck: false,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const tok = argv[i];
    if (tok === '--rules') args.rules = argv[++i];
    else if (tok === '--schema') args.schema = argv[++i];
    else if (tok === '--registry') args.registry = argv[++i];
    else if (tok === '--surface-index') args.surfaceIndex = argv[++i];
    else if (tok === '--biome-rules') args.biomeRules = argv[++i];
    else if (tok === '--catalog-dir') args.catalogDir = argv[++i];
    else if (tok === '--self-check') args.selfCheck = true;
    else if (tok === '--json') args.json = true;
    else throw new Error(`Unknown CLI flag: ${tok}`);
  }
  return args;
}

function runCli() {
  const args = parseCliArgs(process.argv.slice(2));
  const result = verifyFromDisk({
    rulesPath: args.rules,
    schemaPath: args.schema,
    registryPath: args.registry,
    surfaceIndexPath: args.surfaceIndex,
    biomeRulesPath: args.biomeRules,
    catalogDir: args.catalogDir,
    selfCheck: args.selfCheck,
  });

  if (args.json || args.selfCheck) {
    console.log(JSON.stringify(result, null, 2));
  } else if (result.ok) {
    console.log(
      `PASS verify-prop-placement-rules: archetypes=${result.stats.roomArchetypeCount} vignettes=${result.stats.vignetteTemplateCount} roles=${result.stats.rolePoolCount} unique_ids=${result.stats.uniqueReferencedCatalogIds} baked_ids=${result.stats.bakedReferencedCatalogIds} errors=0`
    );
  } else {
    console.error(JSON.stringify(result, null, 2));
  }

  if (!result.ok) {
    process.exitCode = 1;
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  try {
    runCli();
  } catch (err) {
    console.error('[verify-prop-placement-rules] Fatal:', err);
    process.exitCode = 1;
  }
}
