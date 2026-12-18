/**
 * @file scripts/export/lib/rule-bundle.mjs
 * Session 0 M3 Wave 301B: 5-Layer 7-Table World Registry & Declarative Rule Bundle Compiler.
 *
 * Pure Node ESM, strictly declarative read-only rule compilation.
 * Never executes foreign code; rejects any executable script/eval/function fields.
 */

import crypto from 'node:crypto';

export const RULE_LAYERS = Object.freeze([
  'core',
  'world_setting',
  'biome_pack',
  'expansion',
  'mod_override',
]);

export const TABLE_NAMES = Object.freeze([
  'world_cards',
  'item_sources',
  'materials',
  'habits',
  'recipes',
  'archetypes',
  'locales',
]);

export const DEFAULT_PERMISSIONS = Object.freeze({
  readOnly: true,
  allowNetwork: false,
  allowFilesystem: false,
  allowForeignCode: false,
  allowedTables: TABLE_NAMES,
});

export const DEFAULT_LIMITS = Object.freeze({
  maxPacks: 64,
  maxEntriesPerTable: 4096,
  maxTotalEntries: 16384,
  maxRules: 2048,
  maxDependencyDepth: 16,
});

const FORBIDDEN_CODE_KEYS = new Set([
  'script',
  'scripts',
  'eval',
  'function',
  'fn',
  'code',
  'js',
  'javascript',
  'wasm',
  'handler',
  'callback',
  'exec',
  'execute',
  'run',
  'ontickscript',
  'inlinecode',
  'expressioncode',
  'bytecode',
]);

const FORBIDDEN_CODE_PATTERNS = [
  /\beval\s*\(/i,
  /\bnew\s+Function\s*\(/i,
  /\bfunction\s*\(/i,
  /=>/,
  /\bjavascript\s*:/i,
  /\bimport\s*\(/i,
  /\brequire\s*\(/i,
];

const NAMESPACE_RE = /^[a-z][a-z0-9_-]{1,63}$/;
const SEMVER_RE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?$/;
const SHA256_RE = /^[0-9a-f]{64}$/;

export class RulePackError extends Error {
  constructor(code, message, details = {}) {
    super(message);
    this.name = 'RulePackError';
    this.code = code;
    this.details = details;
  }
}

export function sha256Hex(str) {
  if (typeof str !== 'string') {
    throw new RulePackError('InvalidInput', 'sha256Hex expects a UTF-8 string');
  }
  return crypto.createHash('sha256').update(str, 'utf8').digest('hex');
}

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  const entries = [];
  for (const key of keys) {
    if (value[key] === undefined) continue;
    entries.push(`${JSON.stringify(key)}:${canonicalJson(value[key])}`);
  }
  return `{${entries.join(',')}}`;
}

export function parseSemver(version) {
  if (typeof version !== 'string') return null;
  const match = SEMVER_RE.exec(version);
  if (!match) return null;
  return {
    major: Number.parseInt(match[1], 10),
    minor: Number.parseInt(match[2], 10),
    patch: Number.parseInt(match[3], 10),
    raw: version,
  };
}

export function compareSemver(a, b) {
  const pa = typeof a === 'string' ? parseSemver(a) : a;
  const pb = typeof b === 'string' ? parseSemver(b) : b;
  if (!pa || !pb) {
    throw new RulePackError('InvalidVersion', 'Both versions must be valid semver strings');
  }
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  return pa.patch - pb.patch;
}

function assertNoExecutableCode(value, trail = 'root') {
  if (value === null || value === undefined) return;
  if (typeof value === 'function') {
    throw new RulePackError(
      'ExecutableCodeRejected',
      `Executable function value rejected at ${trail}`,
      { path: trail }
    );
  }
  if (typeof value === 'string') {
    for (const pattern of FORBIDDEN_CODE_PATTERNS) {
      if (pattern.test(value)) {
        throw new RulePackError(
          'ExecutableCodeRejected',
          `Executable code pattern rejected in string at ${trail}`,
          { path: trail }
        );
      }
    }
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      assertNoExecutableCode(value[i], `${trail}[${i}]`);
    }
    return;
  }
  if (typeof value === 'object') {
    for (const key of Object.keys(value)) {
      const normalizedKey = key.toLowerCase();
      if (FORBIDDEN_CODE_KEYS.has(normalizedKey)) {
        throw new RulePackError(
          'ExecutableCodeRejected',
          `Forbidden executable field "${key}" rejected at ${trail}.${key}`,
          { path: `${trail}.${key}`, field: key }
        );
      }
      assertNoExecutableCode(value[key], `${trail}.${key}`);
    }
  }
}

export function computePackContentDigest(pack) {
  const { contentDigest: _ignored, ...rest } = pack;
  return sha256Hex(canonicalJson(rest));
}

function normalizeLayers(layers) {
  const source = Array.isArray(layers) && layers.length > 0 ? layers : RULE_LAYERS;
  const seen = new Set();
  const normalized = [];
  for (const layer of source) {
    if (typeof layer !== 'string' || !RULE_LAYERS.includes(layer)) {
      throw new RulePackError('InvalidLayer', `Unknown rule layer: ${String(layer)}`, { layer });
    }
    if (!seen.has(layer)) {
      seen.add(layer);
      normalized.push(layer);
    }
  }
  return normalized;
}

function validatePackShape(pack, allowedLayers) {
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) {
    throw new RulePackError('InvalidPack', 'Pack must be a plain object');
  }
  assertNoExecutableCode(pack, `pack(${pack.namespace || 'unknown'})`);

  if (typeof pack.namespace !== 'string' || !NAMESPACE_RE.test(pack.namespace)) {
    throw new RulePackError(
      'InvalidNamespace',
      `Invalid pack namespace: ${String(pack.namespace)}`,
      { namespace: pack.namespace }
    );
  }
  if (!parseSemver(pack.version)) {
    throw new RulePackError(
      'InvalidVersion',
      `Invalid semver version "${String(pack.version)}" in pack "${pack.namespace}"`,
      { namespace: pack.namespace, version: pack.version }
    );
  }
  if (!allowedLayers.includes(pack.layer)) {
    throw new RulePackError(
      'InvalidLayer',
      `Pack "${pack.namespace}" targets disallowed or unknown layer "${String(pack.layer)}"`,
      { namespace: pack.namespace, layer: pack.layer }
    );
  }

  const expectedDigest = computePackContentDigest(pack);
  if (pack.contentDigest !== undefined) {
    if (typeof pack.contentDigest !== 'string' || !SHA256_RE.test(pack.contentDigest)) {
      throw new RulePackError(
        'InvalidDigest',
        `Pack "${pack.namespace}" has malformed contentDigest`,
        { namespace: pack.namespace }
      );
    }
    if (pack.contentDigest !== expectedDigest) {
      throw new RulePackError(
        'DigestMismatch',
        `Pack "${pack.namespace}" contentDigest mismatch`,
        { namespace: pack.namespace, expected: expectedDigest, actual: pack.contentDigest }
      );
    }
  }

  const perms = pack.permissions || DEFAULT_PERMISSIONS;
  if (perms.readOnly === false || perms.allowForeignCode === true) {
    throw new RulePackError(
      'ExecutableCodeRejected',
      `Pack "${pack.namespace}" requested non-read-only or foreign-code permissions`,
      { namespace: pack.namespace }
    );
  }
  if (perms.allowNetwork === true || perms.allowFilesystem === true) {
    throw new RulePackError(
      'PermissionDenied',
      `Pack "${pack.namespace}" requested forbidden network or filesystem permissions`,
      { namespace: pack.namespace }
    );
  }

  return {
    ...pack,
    contentDigest: expectedDigest,
    dependencies: Array.isArray(pack.dependencies) ? pack.dependencies : [],
    tables: pack.tables && typeof pack.tables === 'object' ? pack.tables : {},
    rules: Array.isArray(pack.rules) ? pack.rules : [],
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: Array.isArray(perms.allowedTables)
        ? [...perms.allowedTables].sort()
        : [...TABLE_NAMES],
    },
    limits: {
      ...DEFAULT_LIMITS,
      ...(pack.limits && typeof pack.limits === 'object' ? pack.limits : {}),
    },
  };
}

function topologicalSortPacks(validatedPacks, layerOrderMap) {
  const byNamespace = new Map();
  for (const pack of validatedPacks) {
    if (byNamespace.has(pack.namespace)) {
      throw new RulePackError(
        'ConflictingIdSemantics',
        `Duplicate pack namespace "${pack.namespace}"`,
        { namespace: pack.namespace }
      );
    }
    byNamespace.set(pack.namespace, pack);
  }

  const inDegree = new Map();
  const dependents = new Map();
  for (const ns of byNamespace.keys()) {
    inDegree.set(ns, 0);
    dependents.set(ns, []);
  }

  for (const pack of validatedPacks) {
    for (const dep of pack.dependencies) {
      const depNs = typeof dep === 'string' ? dep : dep.namespace;
      const optional = typeof dep === 'object' && Boolean(dep.optional);
      const minVersion = typeof dep === 'object' ? dep.minVersion || dep.versionReq : undefined;

      if (depNs === pack.namespace) {
        throw new RulePackError(
          'CircularDependency',
          `Pack "${pack.namespace}" cannot depend on itself`,
          { cycle: [pack.namespace, pack.namespace] }
        );
      }

      const target = byNamespace.get(depNs);
      if (!target) {
        if (optional) continue;
        throw new RulePackError(
          'MissingDependency',
          `Pack "${pack.namespace}" requires missing dependency "${depNs}"`,
          { pack: pack.namespace, missing: depNs }
        );
      }

      if (minVersion && parseSemver(minVersion) && compareSemver(target.version, minVersion) < 0) {
        throw new RulePackError(
          'VersionDowngradeIncompatible',
          `Pack "${pack.namespace}" requires "${depNs}" >= ${minVersion}, found ${target.version}`,
          { pack: pack.namespace, dependency: depNs, required: minVersion, actual: target.version }
        );
      }

      inDegree.set(pack.namespace, inDegree.get(pack.namespace) + 1);
      dependents.get(depNs).push(pack.namespace);
    }
  }

  const sortQueue = (arr) =>
    arr.sort((a, b) => {
      const la = layerOrderMap.get(byNamespace.get(a).layer);
      const lb = layerOrderMap.get(byNamespace.get(b).layer);
      if (la !== lb) return la - lb;
      return a.localeCompare(b);
    });

  const ready = [];
  for (const [ns, deg] of inDegree.entries()) {
    if (deg === 0) ready.push(ns);
  }
  sortQueue(ready);

  const ordered = [];
  while (ready.length > 0) {
    const current = ready.shift();
    ordered.push(byNamespace.get(current));
    const nextList = dependents.get(current) || [];
    for (const next of nextList) {
      const nextDeg = inDegree.get(next) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) {
        ready.push(next);
      }
    }
    sortQueue(ready);
  }

  if (ordered.length !== validatedPacks.length) {
    const cycleMembers = [...inDegree.entries()]
      .filter(([, deg]) => deg > 0)
      .map(([ns]) => ns)
      .sort();
    throw new RulePackError(
      'CircularDependency',
      `Circular dependency detected among packs: ${cycleMembers.join(', ')}`,
      { cycle: cycleMembers }
    );
  }

  return ordered;
}

function qualifyId(namespace, rawId) {
  if (typeof rawId !== 'string' || rawId.length === 0) {
    throw new RulePackError('InvalidId', `Entry id must be a non-empty string in pack "${namespace}"`);
  }
  return rawId.includes(':') ? rawId : `${namespace}:${rawId}`;
}

function computeSemanticSignature(entry) {
  return canonicalJson({
    semanticKind: entry.semanticKind || entry.kind || 'record',
    unit: entry.unit || null,
    schemaTag: entry.schemaTag || null,
  });
}

function mergeLimits(packs) {
  const effective = { ...DEFAULT_LIMITS };
  for (const pack of packs) {
    for (const key of Object.keys(DEFAULT_LIMITS)) {
      if (typeof pack.limits[key] === 'number' && pack.limits[key] > 0) {
        effective[key] = Math.min(effective[key], pack.limits[key]);
      }
    }
  }
  return effective;
}

export function compileRegistry(layers, packs) {
  const activeLayerOrder = normalizeLayers(layers);
  const layerOrderMap = new Map(activeLayerOrder.map((name, idx) => [name, idx]));

  if (!Array.isArray(packs) || packs.length === 0) {
    throw new RulePackError('InvalidPackList', 'compileRegistry requires at least one pack');
  }

  const validated = packs.map((p) => validatePackShape(p, activeLayerOrder));
  const effectiveLimits = mergeLimits(validated);
  if (validated.length > effectiveLimits.maxPacks) {
    throw new RulePackError(
      'LimitExceeded',
      `Pack count ${validated.length} exceeds limit ${effectiveLimits.maxPacks}`,
      { count: validated.length, limit: effectiveLimits.maxPacks }
    );
  }

  const orderedPacks = topologicalSortPacks(validated, layerOrderMap);

  const tables = {};
  for (const tableName of TABLE_NAMES) {
    tables[tableName] = {};
  }
  const sourceRefs = {};
  const compiledRules = [];
  const ruleIndex = new Map();
  const dependencyMap = new Map();
  let totalEntries = 0;

  for (const pack of orderedPacks) {
    for (const dep of pack.dependencies) {
      const depNs = typeof dep === 'string' ? dep : dep.namespace;
      const resolved = orderedPacks.find((p) => p.namespace === depNs);
      if (resolved) {
        dependencyMap.set(`${pack.namespace}->${depNs}`, {
          from: pack.namespace,
          namespace: depNs,
          versionReq: typeof dep === 'object' && dep.minVersion ? dep.minVersion : resolved.version,
          resolvedVersion: resolved.version,
          optional: typeof dep === 'object' ? Boolean(dep.optional) : false,
        });
      }
    }

    for (const tableName of Object.keys(pack.tables)) {
      if (!TABLE_NAMES.includes(tableName)) {
        throw new RulePackError(
          'InvalidTable',
          `Pack "${pack.namespace}" declares unknown table "${tableName}"`,
          { namespace: pack.namespace, table: tableName }
        );
      }
      if (!pack.permissions.allowedTables.includes(tableName)) {
        throw new RulePackError(
          'PermissionDenied',
          `Pack "${pack.namespace}" is not permitted to write table "${tableName}"`,
          { namespace: pack.namespace, table: tableName }
        );
      }

      const rawTable = pack.tables[tableName];
      const entries = Array.isArray(rawTable)
        ? rawTable
        : rawTable && typeof rawTable === 'object'
          ? Object.values(rawTable)
          : [];

      for (const rawEntry of entries) {
        if (!rawEntry || typeof rawEntry !== 'object' || Array.isArray(rawEntry)) {
          throw new RulePackError(
            'InvalidEntry',
            `Table "${tableName}" in pack "${pack.namespace}" contains a non-object entry`
          );
        }
        const fqId = qualifyId(pack.namespace, rawEntry.id);
        const semanticKind = rawEntry.semanticKind || rawEntry.kind || tableName;
        const refs = Array.isArray(rawEntry.refs) ? [...rawEntry.refs].sort() : [];
        const record = {
          id: fqId,
          namespace: pack.namespace,
          layer: pack.layer,
          semanticKind,
          unit: rawEntry.unit || null,
          schemaTag: rawEntry.schemaTag || null,
          refs,
          data: rawEntry.data !== undefined ? rawEntry.data : {},
        };

        const existing = tables[tableName][fqId];
        if (existing) {
          const prevSig = computeSemanticSignature(existing);
          const nextSig = computeSemanticSignature(record);
          const isExplicitOverride =
            pack.layer === 'mod_override' && rawEntry.override === true && prevSig === nextSig;

          if (!isExplicitOverride) {
            throw new RulePackError(
              'ConflictingIdSemantics',
              `Conflicting semantics for "${fqId}" in table "${tableName}" between "${existing.namespace}" and "${pack.namespace}"`,
              {
                id: fqId,
                table: tableName,
                existingNamespace: existing.namespace,
                incomingNamespace: pack.namespace,
                existingSemanticKind: existing.semanticKind,
                incomingSemanticKind: record.semanticKind,
              }
            );
          }

          tables[tableName][fqId] = {
            ...existing,
            layer: pack.layer,
            refs: record.refs.length > 0 ? record.refs : existing.refs,
            data: { ...existing.data, ...record.data },
            overriddenBy: pack.namespace,
          };
          sourceRefs[`${tableName}:${fqId}`] = {
            packNamespace: existing.namespace,
            overriddenBy: pack.namespace,
            packVersion: pack.version,
            layer: pack.layer,
            table: tableName,
            id: fqId,
          };
        } else {
          tables[tableName][fqId] = record;
          totalEntries += 1;
          sourceRefs[`${tableName}:${fqId}`] = {
            packNamespace: pack.namespace,
            overriddenBy: null,
            packVersion: pack.version,
            layer: pack.layer,
            table: tableName,
            id: fqId,
          };
        }

        if (Object.keys(tables[tableName]).length > effectiveLimits.maxEntriesPerTable) {
          throw new RulePackError(
            'LimitExceeded',
            `Table "${tableName}" exceeds maxEntriesPerTable (${effectiveLimits.maxEntriesPerTable})`,
            { table: tableName, limit: effectiveLimits.maxEntriesPerTable }
          );
        }
        if (totalEntries > effectiveLimits.maxTotalEntries) {
          throw new RulePackError(
            'LimitExceeded',
            `Total registry entries exceed maxTotalEntries (${effectiveLimits.maxTotalEntries})`,
            { totalEntries, limit: effectiveLimits.maxTotalEntries }
          );
        }
      }
    }

    for (const rawRule of pack.rules) {
      if (!rawRule || typeof rawRule !== 'object' || Array.isArray(rawRule)) {
        throw new RulePackError('InvalidRule', `Rule in pack "${pack.namespace}" must be an object`);
      }
      const ruleId = qualifyId(pack.namespace, rawRule.id);
      const compiledRule = {
        id: ruleId,
        namespace: pack.namespace,
        layer: pack.layer,
        semanticKind: rawRule.semanticKind || 'declarative_rule',
        trigger: String(rawRule.trigger || 'passive'),
        condition: rawRule.condition || {},
        effect: rawRule.effect || {},
        refs: Array.isArray(rawRule.refs) ? [...rawRule.refs].sort() : [],
        readOnly: true,
      };
      if (ruleIndex.has(ruleId)) {
        const prev = ruleIndex.get(ruleId);
        if (pack.layer !== 'mod_override' || rawRule.override !== true || prev.semanticKind !== compiledRule.semanticKind) {
          throw new RulePackError(
            'ConflictingIdSemantics',
            `Conflicting rule definition for "${ruleId}"`,
            { id: ruleId, existingNamespace: prev.namespace, incomingNamespace: pack.namespace }
          );
        }
        ruleIndex.set(ruleId, compiledRule);
      } else {
        ruleIndex.set(ruleId, compiledRule);
      }
    }
  }

  for (const key of [...ruleIndex.keys()].sort()) {
    compiledRules.push(ruleIndex.get(key));
  }
  if (compiledRules.length > effectiveLimits.maxRules) {
    throw new RulePackError(
      'LimitExceeded',
      `Rule count ${compiledRules.length} exceeds maxRules (${effectiveLimits.maxRules})`,
      { count: compiledRules.length, limit: effectiveLimits.maxRules }
    );
  }

  // Validate all internal cross-table references.
  const allKnownIds = new Set();
  for (const tableName of TABLE_NAMES) {
    for (const fqId of Object.keys(tables[tableName])) {
      allKnownIds.add(fqId);
    }
  }

  for (const tableName of TABLE_NAMES) {
    for (const fqId of Object.keys(tables[tableName]).sort()) {
      const entry = tables[tableName][fqId];
      for (const refId of entry.refs) {
        if (!allKnownIds.has(refId)) {
          throw new RulePackError(
            'MissingReference',
            `Entry "${fqId}" in table "${tableName}" references missing id "${refId}"`,
            { sourceId: fqId, table: tableName, missingRef: refId }
          );
        }
      }
    }
  }

  for (const rule of compiledRules) {
    for (const refId of rule.refs) {
      if (!allKnownIds.has(refId)) {
        throw new RulePackError(
          'MissingReference',
          `Rule "${rule.id}" references missing id "${refId}"`,
          { sourceId: rule.id, table: 'rules', missingRef: refId }
        );
      }
    }
  }

  const layerSummaries = activeLayerOrder.map((layerName, order) => ({
    layer: layerName,
    order,
    packs: orderedPacks
      .filter((p) => p.layer === layerName)
      .map((p) => ({
        namespace: p.namespace,
        version: p.version,
        contentDigest: p.contentDigest,
      })),
  }));

  const rootPack = orderedPacks[0];
  const dependencies = [...dependencyMap.keys()]
    .sort()
    .map((k) => dependencyMap.get(k));

  const sortedTables = {};
  for (const tableName of TABLE_NAMES) {
    const sortedMap = {};
    for (const key of Object.keys(tables[tableName]).sort()) {
      sortedMap[key] = tables[tableName][key];
    }
    sortedTables[tableName] = sortedMap;
  }

  const sortedSourceRefs = {};
  for (const key of Object.keys(sourceRefs).sort()) {
    sortedSourceRefs[key] = sourceRefs[key];
  }

  const bundlePayload = {
    namespace: rootPack.namespace,
    version: rootPack.version,
    dependencies,
    layers: layerSummaries,
    tables: sortedTables,
    archetypes: sortedTables.archetypes,
    rules: compiledRules,
    locales: sortedTables.locales,
    sourceRefs: sortedSourceRefs,
    permissions: {
      readOnly: true,
      allowNetwork: false,
      allowFilesystem: false,
      allowForeignCode: false,
      allowedTables: [...TABLE_NAMES],
    },
    limits: effectiveLimits,
  };

  const contentDigest = sha256Hex(canonicalJson(bundlePayload));

  return {
    namespace: bundlePayload.namespace,
    version: bundlePayload.version,
    contentDigest,
    dependencies: bundlePayload.dependencies,
    layers: bundlePayload.layers,
    tables: bundlePayload.tables,
    archetypes: bundlePayload.archetypes,
    rules: bundlePayload.rules,
    locales: bundlePayload.locales,
    sourceRefs: bundlePayload.sourceRefs,
    permissions: bundlePayload.permissions,
    limits: bundlePayload.limits,
  };
}

export function verifyBundleDigest(bundle) {
  if (!bundle || typeof bundle !== 'object' || typeof bundle.contentDigest !== 'string') {
    return false;
  }
  const { contentDigest, ...payload } = bundle;
  return contentDigest === sha256Hex(canonicalJson(payload));
}

function collectActivePacksFromBundle(bundle) {
  const map = new Map();
  for (const layerSummary of bundle.layers || []) {
    for (const packMeta of layerSummary.packs || []) {
      map.set(packMeta.namespace, {
        namespace: packMeta.namespace,
        version: packMeta.version,
        contentDigest: packMeta.contentDigest,
        layer: layerSummary.layer,
      });
    }
  }
  return map;
}

function collectAllBundleIds(bundle) {
  const ids = new Set();
  for (const tableName of TABLE_NAMES) {
    const table = bundle.tables && bundle.tables[tableName] ? bundle.tables[tableName] : {};
    for (const id of Object.keys(table)) {
      ids.add(id);
    }
  }
  return ids;
}

export function preflightUnload(bundle, packNamespace, save = null) {
  if (!verifyBundleDigest(bundle)) {
    throw new RulePackError('DigestMismatch', 'RuleBundle contentDigest verification failed');
  }
  const activePacks = collectActivePacksFromBundle(bundle);
  if (!activePacks.has(packNamespace)) {
    throw new RulePackError('MissingDependency', `Pack "${packNamespace}" is not loaded in bundle`, {
      packNamespace,
    });
  }

  // 1. Check active pack dependencies on packNamespace
  for (const dep of bundle.dependencies || []) {
    if (dep.namespace === packNamespace && !dep.optional) {
      throw new RulePackError(
        'UnloadBrokenReference',
        `Cannot unload pack "${packNamespace}": active pack "${dep.from}" depends on it`,
        { packNamespace, dependentPack: dep.from }
      );
    }
  }

  // 2. Collect all IDs owned by packNamespace
  const ownedIds = new Set();
  for (const tableName of TABLE_NAMES) {
    const table = bundle.tables[tableName] || {};
    for (const [fqId, entry] of Object.entries(table)) {
      if (entry.namespace === packNamespace) {
        ownedIds.add(fqId);
      }
    }
  }

  // 3. Check cross-references from other packs' active table entries
  for (const tableName of TABLE_NAMES) {
    const table = bundle.tables[tableName] || {};
    for (const [fqId, entry] of Object.entries(table)) {
      if (entry.namespace === packNamespace) continue;
      for (const refId of entry.refs || []) {
        if (ownedIds.has(refId)) {
          throw new RulePackError(
            'UnloadBrokenReference',
            `Cannot unload pack "${packNamespace}": active entry "${fqId}" references "${refId}"`,
            { packNamespace, referencingEntry: fqId, missingRef: refId }
          );
        }
      }
    }
  }

  // 4. Check save header references
  if (save && typeof save === 'object') {
    for (const reqPack of save.requiredPacks || []) {
      const ns = typeof reqPack === 'string' ? reqPack : reqPack.namespace;
      if (ns === packNamespace) {
        throw new RulePackError(
          'UnloadBrokenReference',
          `Cannot unload pack "${packNamespace}": save "${save.saveId || 'unnamed'}" requires it`,
          { packNamespace, saveId: save.saveId || 'unnamed' }
        );
      }
    }
    for (const refId of save.referencedIds || []) {
      if (ownedIds.has(refId) || refId.startsWith(`${packNamespace}:`)) {
        throw new RulePackError(
          'UnloadBrokenReference',
          `Cannot unload pack "${packNamespace}": save "${save.saveId || 'unnamed'}" references "${refId}"`,
          { packNamespace, saveId: save.saveId || 'unnamed', missingRef: refId }
        );
      }
    }
  }

  return { ok: true, unloadedNamespace: packNamespace };
}

export function review(bundle, save = null, features = {}) {
  if (!bundle || typeof bundle !== 'object') {
    throw new RulePackError('InvalidBundle', 'review requires a compiled RuleBundle');
  }
  assertNoExecutableCode(bundle, 'bundle');
  if (!verifyBundleDigest(bundle)) {
    throw new RulePackError(
      'DigestMismatch',
      `RuleBundle "${bundle.namespace}" failed contentDigest integrity check`,
      { namespace: bundle.namespace }
    );
  }
  if (!bundle.permissions || bundle.permissions.readOnly !== true || bundle.permissions.allowForeignCode !== false) {
    throw new RulePackError(
      'ExecutableCodeRejected',
      'RuleBundle must enforce readOnly=true and allowForeignCode=false'
    );
  }

  const activePacks = collectActivePacksFromBundle(bundle);
  const allBundleIds = collectAllBundleIds(bundle);
  const enabledFeatures = Object.keys(features || {})
    .filter((k) => Boolean(features[k]))
    .sort();

  const checkedSaveId = save && save.saveId ? String(save.saveId) : null;

  if (save && typeof save === 'object') {
    for (const req of save.requiredPacks || []) {
      const reqNs = typeof req === 'string' ? req : req.namespace;
      const reqVer = typeof req === 'object' ? req.version : null;
      const active = activePacks.get(reqNs);
      if (!active) {
        throw new RulePackError(
          'UnloadBrokenReference',
          `Save "${checkedSaveId || 'unnamed'}" requires pack "${reqNs}" which is not present in bundle`,
          { saveId: checkedSaveId, missingPack: reqNs }
        );
      }
      if (reqVer && compareSemver(active.version, reqVer) < 0) {
        throw new RulePackError(
          'VersionDowngradeIncompatible',
          `Save "${checkedSaveId || 'unnamed'}" requires "${reqNs}" >= ${reqVer}, but bundle has ${active.version}`,
          { saveId: checkedSaveId, namespace: reqNs, required: reqVer, actual: active.version }
        );
      }
    }

    for (const refId of save.referencedIds || []) {
      if (!allBundleIds.has(refId)) {
        throw new RulePackError(
          'MissingReference',
          `Save "${checkedSaveId || 'unnamed'}" references missing id "${refId}"`,
          { saveId: checkedSaveId, missingRef: refId }
        );
      }
    }

    for (const reqFeat of save.requiredFeatures || []) {
      if (!features || !features[reqFeat]) {
        throw new RulePackError(
          'MissingFeature',
          `Save "${checkedSaveId || 'unnamed'}" requires disabled feature "${reqFeat}"`,
          { saveId: checkedSaveId, feature: reqFeat }
        );
      }
    }
  }

  const tableCounts = {};
  for (const tableName of TABLE_NAMES) {
    tableCounts[tableName] = Object.keys(bundle.tables[tableName] || {}).length;
  }

  const activePackList = [...activePacks.keys()]
    .sort()
    .map((ns) => ({
      namespace: ns,
      version: activePacks.get(ns).version,
      layer: activePacks.get(ns).layer,
    }));

  const agreementPayload = {
    compatible: true,
    bundleNamespace: bundle.namespace,
    bundleVersion: bundle.version,
    bundleDigest: bundle.contentDigest,
    checkedSaveId,
    activeLayers: (bundle.layers || []).map((l) => l.layer),
    activePacks: activePackList,
    activeFeatures: enabledFeatures,
    tableCounts,
    readOnly: true,
  };

  return {
    ...agreementPayload,
    agreementDigest: sha256Hex(canonicalJson(agreementPayload)),
  };
}
