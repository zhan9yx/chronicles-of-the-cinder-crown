#!/usr/bin/env node
/**
 * @file scripts/engineering/validate-asset-packs.mjs
 * WP-00-02 Track C Isolated Asset Pack Gatekeeper (`src/content/packs/**`).
 *
 * Enforces:
 *   1. Manifest integrity (`src/content/packs/manifest.json`): absent directory or
 *      empty `packs: []` array is valid at Wave 0; when domain pack files exist,
 *      manifest.json must exist and register valid packs with no path traversal.
 *   2. Static source hygiene across ALL `.js` and `.json` files in `src/content/packs/**`:
 *      - Zero Unicode emoji and zero spaced middle-dot separators (`validateTextHygiene`)
 *      - Zero smooth Three.js primitives (`SphereGeometry`, `CylinderGeometry`, etc.)
 *      - Zero external GLB/texture loaders (`GLTFLoader`, `TextureLoader`, etc.)
 *      - Zero top-level (brace-depth 0) Three.js Mesh/Object3D/Geometry/Material creation
 *      - Hard import isolation (forbids importing core engine/world/systems/ui/main.js)
 *   3. Dynamic import & contract validation of every pack listed in `manifest.json`:
 *      - Calls `validateAssetPackDescriptor()` from `src/contracts/validators.js`
 *        (pivot y=0, grounded bounds, primitive/vertex/drawCall budgets, mandatory
 *        `iconRecipe`, garment/furnishing/building/creature meta, zero emoji,
 *        zero smooth primitives)
 *      - Enforces globally unique `packId`, `entry.id`, and `iconRecipe.recipeId`
 *      - Verifies pack domain matches its subdirectory under `src/content/packs/<domain>/`
 *
 * Usage:
 *   node scripts/engineering/validate-asset-packs.mjs [--packs-dir <dir>] [--manifest <file>] [--json]
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import {
  ASSET_PACK_DOMAINS,
  FORBIDDEN_SMOOTH_PRIMITIVES,
  validateAssetPackDescriptor,
  validateContractVersion,
  validateNoSmoothPrimitives,
  validateTextHygiene,
} from '../../src/contracts/validators.js';
import { tokenizeJS, parseModuleImports } from './scan-modules.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../..');
export const DEFAULT_PACKS_REL = 'src/content/packs';

const INFRASTRUCTURE_PACK_FILES = new Set(['PackLoader.js', 'PackRegistry.js', 'index.js']);

const FORBIDDEN_TOP_LEVEL_THREE_CTORS = new Set([
  'Mesh',
  'InstancedMesh',
  'SkinnedMesh',
  'Group',
  'Object3D',
  'Line',
  'LineLoop',
  'LineSegments',
  'Points',
  'Sprite',
  'BoxGeometry',
  'BufferGeometry',
  'PlaneGeometry',
  'MeshStandardMaterial',
  'MeshPhysicalMaterial',
  'MeshLambertMaterial',
  'MeshBasicMaterial',
  'ShaderMaterial',
  'CanvasTexture',
  'DataTexture',
  'WebGLRenderer',
  ...FORBIDDEN_SMOOTH_PRIMITIVES,
]);

const FORBIDDEN_EXTERNAL_LOADERS = new Set([
  'GLTFLoader',
  'DRACOLoader',
  'OBJLoader',
  'MTLLoader',
  'FBXLoader',
  'TextureLoader',
  'CubeTextureLoader',
  'RGBELoader',
  'EXRLoader',
  'KTX2Loader',
]);

const FORBIDDEN_IMPORT_PREFIXES = [
  'src/main.js',
  'src/engine/',
  'src/world/',
  'src/systems/',
  'src/ui/',
  'src/physics/',
  'src/save/',
  'src/platform/',
  'src/input/',
  'src/controllers/',
];

const FORBIDDEN_SMOOTH_SET = new Set(FORBIDDEN_SMOOTH_PRIMITIVES);

// Thematic pack subdirectories that legitimately host packs classified under
// a sibling canonical domain (for example, dungeon props under
// `relics_artifacts/` declaring `domain: 'furnishings'`). Any other domain in
// these directories still triggers PACK_DIRECTORY_DOMAIN_MISMATCH.
const ALLOWED_DOMAINS_BY_DIRECTORY = Object.freeze({
  biomes: Object.freeze(['biomes', 'flora']),
  buildings_civic: Object.freeze(['buildings_civic', 'furnishings']),
  buildings_rural: Object.freeze(['buildings_rural', 'furnishings']),
  culinary_tableware: Object.freeze(['culinary_tableware', 'furnishings']),
  fauna: Object.freeze(['fauna', 'pets']),
  premises: Object.freeze(['premises', 'furnishings']),
  relics_artifacts: Object.freeze(['relics_artifacts', 'furnishings']),
  subterranean: Object.freeze(['subterranean', 'furnishings', 'settlement_layouts']),
});

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function collectPackFiles(packsDir) {
  const results = [];
  if (!fs.existsSync(packsDir)) return results;

  function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith('.')) continue;
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(abs);
      } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs') || entry.name.endsWith('.json'))) {
        results.push(toPosix(path.relative(packsDir, abs)));
      }
    }
  }

  walk(packsDir);
  results.sort();
  return results;
}

/**
 * Inspect a single JS source file under `src/content/packs/**` for:
 *  - Text hygiene (zero emoji, zero spaced middle-dot)
 *  - Smooth Three.js primitives (in identifiers or string literals, ignoring comments)
 *  - External asset loaders (GLTFLoader, TextureLoader, etc.)
 *  - Top-level (brace-depth 0) Three.js Mesh/Group/Geometry/Material creation
 *  - Forbidden imports from core engine/world/systems/ui/main.js
 */
export function auditPackJsSource(source, relPath, options = {}) {
  const errors = [];
  const isInfra = INFRASTRUCTURE_PACK_FILES.has(relPath);

  // 1. Full text hygiene (emoji + spaced middle-dot)
  const hygiene = validateTextHygiene(source, relPath);
  if (!hygiene.ok) {
    errors.push(...hygiene.errors);
  }

  // 2. Token-level checks (comments already stripped by tokenizer)
  const tokens = tokenizeJS(source);
  let braceDepth = 0;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];

    if (tok.type === 'PUNCT' && tok.value === '{') {
      braceDepth += 1;
      continue;
    }
    if (tok.type === 'PUNCT' && tok.value === '}') {
      braceDepth = Math.max(0, braceDepth - 1);
      continue;
    }

    // Smooth primitive check in identifiers or strings
    if (tok.type === 'IDENT' && FORBIDDEN_SMOOTH_SET.has(tok.value)) {
      errors.push({
        path: `${relPath}:${tok.line}`,
        code: 'SMOOTH_PRIMITIVE_FORBIDDEN',
        message: `Forbidden smooth Three.js primitive "${tok.value}" referenced at line ${tok.line}`,
      });
    } else if (
      tok.type === 'STRING' ||
      tok.type === 'TEMPLATE_NO_SUB' ||
      tok.type === 'TEMPLATE_HEAD' ||
      tok.type === 'TEMPLATE_MIDDLE' ||
      tok.type === 'TEMPLATE_TAIL'
    ) {
      const smoothStr = validateNoSmoothPrimitives(tok.value, `${relPath}:${tok.line}`);
      if (!smoothStr.ok) {
        errors.push(...smoothStr.errors);
      }
    }

    // Forbidden external loaders
    if (tok.type === 'IDENT' && FORBIDDEN_EXTERNAL_LOADERS.has(tok.value)) {
      errors.push({
        path: `${relPath}:${tok.line}`,
        code: 'EXTERNAL_ASSET_LOADER_FORBIDDEN',
        message: `External asset loader "${tok.value}" is forbidden in procedural Track C packs (line ${tok.line})`,
      });
    }

    // Top-level (braceDepth === 0) Three.js Mesh/Group/Geometry/Material instantiation
    if (!isInfra && braceDepth === 0 && tok.type === 'IDENT' && tok.value === 'new') {
      const t1 = tokens[i + 1];
      const t2 = tokens[i + 2];
      const t3 = tokens[i + 3];
      let ctorName = null;
      if (t1 && t1.type === 'IDENT' && t2 && t2.type === 'PUNCT' && t2.value === '.' && t3 && t3.type === 'IDENT') {
        // e.g. `new THREE.Mesh(...)`
        ctorName = t3.value;
      } else if (t1 && t1.type === 'IDENT') {
        // e.g. `new Mesh(...)`
        ctorName = t1.value;
      }
      if (ctorName && FORBIDDEN_TOP_LEVEL_THREE_CTORS.has(ctorName)) {
        errors.push({
          path: `${relPath}:${tok.line}`,
          code: 'TOP_LEVEL_MESH_CREATION_FORBIDDEN',
          message: `Top-level instantiation "new ${ctorName}(...)" at line ${tok.line} violates lazy-load contract; move inside buildVisual(ctx)`,
        });
      }
    }
  }

  // 3. Hard import isolation check for domain pack files
  if (!isInfra && options.repoRoot && options.repoRelPath) {
    const parsed = parseModuleImports(source, options.repoRelPath, options.repoRoot);
    const allImports = [
      ...parsed.staticImports.map((imp) => ({ ...imp, dynamic: false })),
      ...parsed.dynamicImports.map((imp) => ({ ...imp, dynamic: true })),
    ];
    for (const imp of allImports) {
      if (imp.resolved && FORBIDDEN_IMPORT_PREFIXES.some((pref) => imp.resolved === pref || imp.resolved.startsWith(pref))) {
        errors.push({
          path: `${relPath}:${imp.line}`,
          code: 'FORBIDDEN_CORE_IMPORT',
          message: `Track C pack may not import core system module "${imp.resolved}" (only PolymorphicBaseClasses.js, contracts, same-domain helpers, or lazy three)`,
        });
      }
    }
  }

  return errors;
}

function normalizeManifestEntry(item, idx) {
  if (typeof item === 'string') {
    return { path: item, packId: null, domain: null, index: idx };
  }
  if (item && typeof item === 'object' && !Array.isArray(item)) {
    const modPath = item.path ?? item.modulePath ?? item.file ?? null;
    return {
      path: typeof modPath === 'string' ? modPath : null,
      packId: typeof item.packId === 'string' ? item.packId : null,
      domain: typeof item.domain === 'string' ? item.domain : null,
      index: idx,
    };
  }
  return { path: null, packId: null, domain: null, index: idx };
}

function extractPackDescriptor(mod) {
  if (!mod || typeof mod !== 'object') return null;
  if (mod.default && typeof mod.default === 'object' && 'packId' in mod.default) {
    return mod.default;
  }
  if (mod.pack && typeof mod.pack === 'object' && 'packId' in mod.pack) {
    return mod.pack;
  }
  if (mod.ASSET_PACK && typeof mod.ASSET_PACK === 'object' && 'packId' in mod.ASSET_PACK) {
    return mod.ASSET_PACK;
  }
  if (mod.packDescriptor && typeof mod.packDescriptor === 'object' && 'packId' in mod.packDescriptor) {
    return mod.packDescriptor;
  }
  if ('packId' in mod && 'entries' in mod) {
    return mod;
  }
  return mod.default ?? null;
}

/**
 * Validate `src/content/packs/**` manifest, static hygiene, and all registered packs.
 */
export async function validateAssetPacks(options = {}) {
  const repoRoot = path.resolve(options.root || DEFAULT_REPO_ROOT);
  const packsDir = path.resolve(options.packsDir || path.join(repoRoot, DEFAULT_PACKS_REL));
  const manifestPath = path.resolve(options.manifest || path.join(packsDir, 'manifest.json'));

  const errors = [];
  const stats = {
    packsDirExists: fs.existsSync(packsDir),
    manifestExists: fs.existsSync(manifestPath),
    filesAudited: 0,
    packsValidated: 0,
    entriesValidated: 0,
    wave0EmptyBaseline: false,
  };

  if (!stats.packsDirExists) {
    stats.wave0EmptyBaseline = true;
    return { ok: true, errors, stats };
  }

  // 1. Audit ALL .js / .mjs / .json files inside packsDir
  const allFiles = collectPackFiles(packsDir);
  const domainJsFiles = allFiles.filter(
    (rel) => (rel.endsWith('.js') || rel.endsWith('.mjs')) && !INFRASTRUCTURE_PACK_FILES.has(rel)
  );

  for (const rel of allFiles) {
    const abs = path.join(packsDir, rel);
    const source = fs.readFileSync(abs, 'utf8');
    stats.filesAudited += 1;

    if (rel.endsWith('.json')) {
      const hygiene = validateTextHygiene(source, rel);
      if (!hygiene.ok) errors.push(...hygiene.errors);
      const smooth = validateNoSmoothPrimitives(source, rel);
      if (!smooth.ok) errors.push(...smooth.errors);
    } else {
      const repoRelPath = toPosix(path.relative(repoRoot, abs));
      const jsErrors = auditPackJsSource(source, rel, { repoRoot, repoRelPath });
      errors.push(...jsErrors);
    }
  }

  // 2. Check manifest.json
  if (!stats.manifestExists) {
    if (domainJsFiles.length === 0) {
      stats.wave0EmptyBaseline = true;
      return { ok: errors.length === 0, errors, stats };
    }
    errors.push({
      path: 'manifest.json',
      code: 'MISSING_PACK_MANIFEST',
      message: `Found ${domainJsFiles.length} domain pack JS file(s) under ${packsDir} but manifest.json is missing`,
    });
    return { ok: false, errors, stats };
  }

  let rawManifest;
  try {
    rawManifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (err) {
    errors.push({
      path: 'manifest.json',
      code: 'INVALID_MANIFEST_JSON',
      message: `Failed to parse manifest.json: ${err.message}`,
    });
    return { ok: false, errors, stats };
  }

  let packList;
  if (Array.isArray(rawManifest)) {
    packList = rawManifest;
  } else if (rawManifest && typeof rawManifest === 'object') {
    if (rawManifest.contractVersion !== undefined) {
      const cvRes = validateContractVersion(rawManifest.contractVersion, undefined, 'manifest.contractVersion');
      if (!cvRes.ok) errors.push(...cvRes.errors);
    }
    if (!Array.isArray(rawManifest.packs)) {
      errors.push({
        path: 'manifest.packs',
        code: 'INVALID_MANIFEST_PACKS',
        message: 'manifest.json must be an array or an object with a `packs` array',
      });
      return { ok: false, errors, stats };
    }
    packList = rawManifest.packs;
  } else {
    errors.push({
      path: 'manifest.json',
      code: 'INVALID_MANIFEST_SHAPE',
      message: 'manifest.json must be a JSON object or array',
    });
    return { ok: false, errors, stats };
  }

  if (packList.length === 0) {
    stats.wave0EmptyBaseline = true;
    return { ok: errors.length === 0, errors, stats };
  }

  // 3. Dynamically import and validate every pack listed in manifest.json
  const seenModulePaths = new Set();
  const seenPackIds = new Set();
  const seenAssetIds = new Set();
  const seenRecipeIds = new Set();
  const cacheBust = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  for (let i = 0; i < packList.length; i += 1) {
    const entry = normalizeManifestEntry(packList[i], i);
    const entryLabel = `manifest.packs[${i}]`;

    if (!entry.path) {
      errors.push({
        path: entryLabel,
        code: 'MISSING_PACK_PATH',
        message: 'Manifest pack entry must specify a relative module path',
      });
      continue;
    }

    const absPackPath = path.resolve(packsDir, entry.path);
    const relFromPacks = toPosix(path.relative(packsDir, absPackPath));
    if (relFromPacks.startsWith('..') || path.isAbsolute(relFromPacks)) {
      errors.push({
        path: entryLabel,
        code: 'PACK_PATH_ESCAPE',
        message: `Pack path "${entry.path}" escapes packs directory`,
      });
      continue;
    }

    if (seenModulePaths.has(relFromPacks)) {
      errors.push({
        path: entryLabel,
        code: 'DUPLICATE_MANIFEST_PATH',
        message: `Duplicate pack module path "${relFromPacks}" in manifest.json`,
      });
      continue;
    }
    seenModulePaths.add(relFromPacks);

    if (!fs.existsSync(absPackPath)) {
      errors.push({
        path: entryLabel,
        code: 'PACK_FILE_NOT_FOUND',
        message: `Listed pack file does not exist: ${relFromPacks}`,
      });
      continue;
    }

    let mod;
    try {
      const importUrl = `${pathToFileURL(absPackPath).href}?v=${cacheBust}`;
      mod = await import(importUrl);
    } catch (err) {
      errors.push({
        path: relFromPacks,
        code: 'PACK_IMPORT_FAILED',
        message: `Failed to dynamically import pack "${relFromPacks}": ${err.message}`,
      });
      continue;
    }

    const descriptor = extractPackDescriptor(mod);
    const valRes = validateAssetPackDescriptor(descriptor);
    if (!valRes.ok) {
      for (const e of valRes.errors) {
        errors.push({
          path: `${relFromPacks}:${e.path}`,
          code: e.code,
          message: e.message,
        });
      }
      continue;
    }

    stats.packsValidated += 1;
    stats.entriesValidated += descriptor.entries.length;

    // Cross-check manifest metadata vs exported pack descriptor
    if (entry.packId && entry.packId !== descriptor.packId) {
      errors.push({
        path: `${entryLabel}.packId`,
        code: 'MANIFEST_PACK_ID_MISMATCH',
        message: `Manifest packId "${entry.packId}" !== exported packId "${descriptor.packId}"`,
      });
    }
    if (entry.domain && entry.domain !== descriptor.domain) {
      errors.push({
        path: `${entryLabel}.domain`,
        code: 'MANIFEST_DOMAIN_MISMATCH',
        message: `Manifest domain "${entry.domain}" !== exported domain "${descriptor.domain}"`,
      });
    }

    // Verify pack lives under its matching domain subdirectory (`<domain>/...`)
    // or an explicitly allowed canonical sibling domain mapping.
    const topDir = relFromPacks.split('/')[0];
    if (ASSET_PACK_DOMAINS.includes(topDir)) {
      const allowedDomains = ALLOWED_DOMAINS_BY_DIRECTORY[topDir] ?? [topDir];
      if (!allowedDomains.includes(descriptor.domain)) {
        errors.push({
          path: relFromPacks,
          code: 'PACK_DIRECTORY_DOMAIN_MISMATCH',
          message: `Pack in "${topDir}/" declares domain "${descriptor.domain}" (allowed: ${allowedDomains.join(', ')})`,
        });
      }
    }

    // Global uniqueness checks across all packs
    if (seenPackIds.has(descriptor.packId)) {
      errors.push({
        path: relFromPacks,
        code: 'DUPLICATE_GLOBAL_PACK_ID',
        message: `Duplicate global packId "${descriptor.packId}"`,
      });
    }
    seenPackIds.add(descriptor.packId);

    for (const asset of descriptor.entries) {
      if (seenAssetIds.has(asset.id)) {
        errors.push({
          path: `${relFromPacks}:${asset.id}`,
          code: 'DUPLICATE_GLOBAL_ASSET_ID',
          message: `Duplicate global asset id "${asset.id}" across packs`,
        });
      }
      seenAssetIds.add(asset.id);

      const recipeId = asset.iconRecipe?.recipeId;
      if (recipeId) {
        if (seenRecipeIds.has(recipeId)) {
          errors.push({
            path: `${relFromPacks}:${asset.id}.iconRecipe.recipeId`,
            code: 'DUPLICATE_GLOBAL_RECIPE_ID',
            message: `Duplicate global iconRecipe.recipeId "${recipeId}" across packs`,
          });
        }
        seenRecipeIds.add(recipeId);
      }
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    stats,
  };
}

function parseCliArgs(argv) {
  const opts = {
    root: DEFAULT_REPO_ROOT,
    packsDir: null,
    manifest: null,
    json: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--root' && argv[i + 1]) {
      opts.root = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--packs-dir' && argv[i + 1]) {
      opts.packsDir = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--manifest' && argv[i + 1]) {
      opts.manifest = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--json') {
      opts.json = true;
    }
  }
  return opts;
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  const result = await validateAssetPacks(opts);

  if (opts.json) {
    process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
  } else if (result.ok) {
    if (result.stats.wave0EmptyBaseline) {
      console.log(
        `[validate-asset-packs] PASS (Wave 0 empty baseline): 0 packs registered, ` +
          `${result.stats.filesAudited} file(s) audited, 0 violations.`
      );
    } else {
      console.log(
        `[validate-asset-packs] PASS: ${result.stats.packsValidated} pack(s), ` +
          `${result.stats.entriesValidated} asset entry/entries, ` +
          `${result.stats.filesAudited} file(s) audited — 0 violations.`
      );
    }
  } else {
    console.error(`[validate-asset-packs] FAIL: ${result.errors.length} violation(s):`);
    for (const err of result.errors) {
      console.error(`  - [${err.code}] ${err.path}: ${err.message}`);
    }
  }

  process.exit(result.ok ? 0 : 1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  main();
}
