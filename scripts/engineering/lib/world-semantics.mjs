// Deterministic World Semantic Role Consistency Auditor (M1-10).
// Cross-checks assetId, display names (zh/en), tags, boundsM, fluidContainers/fluidSources,
// atomicSpec ports, category, world.role, world.integration.mode, world.placement.surface, and world.zones.
import defaultConstraints from '../../../data/asset_standards/world_role_constraints.v1.json' with { type: 'json' };

const ascending = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

function tokenizeAscii(text) {
  if (typeof text !== 'string' || !text.trim()) return [];
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function extractNames(entry) {
  const enParts = [];
  const zhParts = [];
  const addName = val => {
    if (typeof val === 'string' && val.trim()) {
      if (/[\u4e00-\u9fff]/.test(val)) zhParts.push(val.trim());
      else enParts.push(val.trim());
    } else if (val && typeof val === 'object') {
      if (typeof val.en === 'string' && val.en.trim()) enParts.push(val.en.trim());
      if (typeof val.zh === 'string' && val.zh.trim()) zhParts.push(val.zh.trim());
    }
  };
  addName(entry.name);
  addName(entry.displayName);
  addName(entry.nameEn);
  addName(entry.nameZh);
  addName(entry.title);
  return { enParts, zhParts };
}

function extractHeadTokenCandidates(assetId, enParts) {
  const candidates = new Set();
  const addFromTokens = tokens => {
    if (!tokens.length) return;
    // Strip trailing pure numeric or size tokens like "6m", "t1", "t2", "v1"
    let end = tokens.length - 1;
    while (end > 0 && /^(t\d+|\d+m|\d+|empty|pair|set|row|stack|pile)$/.test(tokens[end])) {
      candidates.add(tokens[end]);
      end--;
    }
    const last = tokens[end];
    candidates.add(last);
    if (end >= 1) {
      candidates.add(tokens[end - 1] + '_' + last);
    }
    // Also allow the literal final token if stripped above
    if (end !== tokens.length - 1) {
      candidates.add(tokens[tokens.length - 1]);
      candidates.add(tokens[tokens.length - 2] + '_' + tokens[tokens.length - 1]);
    }
  };

  addFromTokens(tokenizeAscii(assetId));
  for (const part of enParts) {
    addFromTokens(tokenizeAscii(part));
  }
  return candidates;
}

function extractAllTokens(assetId, enParts, tags) {
  const tokens = new Set();
  const add = str => {
    const parts = tokenizeAscii(str);
    for (let i = 0; i < parts.length; i++) {
      tokens.add(parts[i]);
      if (i + 1 < parts.length) tokens.add(parts[i] + '_' + parts[i + 1]);
    }
  };
  add(assetId);
  for (const part of enParts) add(part);
  if (Array.isArray(tags)) {
    for (const tag of tags) {
      if (typeof tag === 'string') {
        tokens.add(tag.toLowerCase());
        add(tag);
      }
    }
  }
  return tokens;
}

function extractAtomicPortKinds(atomicSpec) {
  const kinds = new Set();
  if (!atomicSpec || typeof atomicSpec !== 'object') return kinds;
  const collect = list => {
    if (!Array.isArray(list)) return;
    for (const item of list) {
      if (typeof item === 'string') {
        kinds.add(item.toLowerCase());
      } else if (item && typeof item === 'object') {
        for (const field of ['kind', 'type', 'role', 'purpose', 'id', 'name']) {
          if (typeof item[field] === 'string' && item[field].trim()) {
            kinds.add(item[field].trim().toLowerCase());
          }
        }
      }
    }
  };
  collect(atomicSpec.ports);
  collect(atomicSpec.sockets);
  collect(atomicSpec.interactions);
  collect(atomicSpec.interactionPorts);
  collect(atomicSpec.emitters);
  if (atomicSpec.ports && !Array.isArray(atomicSpec.ports) && typeof atomicSpec.ports === 'object') {
    for (const [k, v] of Object.entries(atomicSpec.ports)) {
      kinds.add(k.toLowerCase());
      if (Array.isArray(v)) collect(v);
      else if (v && typeof v === 'object') collect([v]);
    }
  }
  return kinds;
}

function hasFluidContract(entry) {
  if (entry.hasFluidContainers === true) return true;
  if (Array.isArray(entry.fluidContainers) && entry.fluidContainers.length > 0) return true;
  if (Array.isArray(entry.fluidSources) && entry.fluidSources.length > 0) return true;
  if (entry.fluidSpec && typeof entry.fluidSpec === 'object') {
    if (Array.isArray(entry.fluidSpec.containers) && entry.fluidSpec.containers.length > 0) return true;
    if (Array.isArray(entry.fluidSpec.sources) && entry.fluidSpec.sources.length > 0) return true;
  }
  return false;
}

function normalizeEntry(rawEntry, regEntry = null) {
  const merged = regEntry ? { ...regEntry, ...rawEntry } : { ...rawEntry };
  const assetId = merged.assetId || merged.id || '';
  const category = merged.category || regEntry?.category || '';
  const boundsM = Array.isArray(merged.boundsM) && merged.boundsM.length === 3
    ? merged.boundsM
    : Array.isArray(regEntry?.boundsM) && regEntry.boundsM.length === 3
      ? regEntry.boundsM
      : null;
  const world = merged.world && typeof merged.world === 'object' ? merged.world : {};
  const role = world.role ?? merged.role ?? null;
  const mode = world.integration?.mode ?? merged.mode ?? null;
  const surface = world.placement?.surface ?? merged.surface ?? null;
  const zones = Array.isArray(world.zones) ? world.zones : Array.isArray(merged.zones) ? merged.zones : [];
  const tags = Array.isArray(merged.tags) ? merged.tags : Array.isArray(regEntry?.tags) ? regEntry.tags : [];
  const { enParts, zhParts } = extractNames(merged);
  const headTokens = extractHeadTokenCandidates(assetId, enParts);
  const allTokens = extractAllTokens(assetId, enParts, tags);
  const portKinds = extractAtomicPortKinds(merged.atomicSpec);
  const fluidContract = hasFluidContract(merged);

  return {
    assetId,
    category,
    boundsM,
    role,
    mode,
    surface,
    zones,
    tags,
    enParts,
    zhParts,
    headTokens,
    allTokens,
    portKinds,
    fluidContract,
    reviewStatus: merged.reviewStatus || null,
    packId: merged.packId || regEntry?.packId || null,
  };
}

function isAllowlisted(assetId, ruleId, allowlist) {
  if (!allowlist || typeof allowlist !== 'object') return false;
  const record = allowlist[assetId];
  if (!record || typeof record !== 'object') return false;
  if (!record.reason || typeof record.reason !== 'string' || !record.reason.trim()) return false;
  if (!Array.isArray(record.ruleIds)) return false;
  return record.ruleIds.includes('*') || record.ruleIds.includes(ruleId);
}

function resolveSuggestion(rule, entry) {
  const base = rule.suggestion ? { ...rule.suggestion } : {};
  const byCat = rule.suggestionByCategory?.[entry.category];
  if (byCat && typeof byCat === 'object') {
    return { ...base, ...byCat };
  }
  return base;
}

function matchesPurposeRule(rule, entry) {
  const m = rule.match || {};
  if (Array.isArray(m.categories) && m.categories.length && !m.categories.includes(entry.category)) {
    return null;
  }
  if (Array.isArray(m.excludeCategories) && m.excludeCategories.includes(entry.category)) {
    return null;
  }
  if (Array.isArray(m.excludeTokens)) {
    for (const ex of m.excludeTokens) {
      const exNorm = ex.toLowerCase();
      if (entry.allTokens.has(exNorm) || entry.assetId.toLowerCase().includes(exNorm)) {
        return null;
      }
    }
  }

  const evidence = [];
  if (Array.isArray(m.headTokens)) {
    for (const tok of m.headTokens) {
      const norm = tok.toLowerCase();
      if (entry.headTokens.has(norm)) {
        evidence.push('head:' + norm);
      }
    }
  }
  if (Array.isArray(m.idOrNameTokens)) {
    for (const tok of m.idOrNameTokens) {
      const norm = tok.toLowerCase();
      if (entry.allTokens.has(norm)) {
        evidence.push('token:' + norm);
      }
    }
  }
  if (Array.isArray(m.zhSuffixes) && entry.zhParts.length) {
    for (const suffix of m.zhSuffixes) {
      if (entry.zhParts.some(zh => zh.endsWith(suffix))) {
        evidence.push('zh:' + suffix);
      }
    }
  }
  return evidence.length ? evidence : null;
}

function checkConstraintViolation(constraint, entry) {
  const reasons = [];
  if (!constraint) return reasons;

  if (Array.isArray(constraint.forbiddenCategories) && constraint.forbiddenCategories.includes(entry.category)) {
    reasons.push('category=' + entry.category + ' is forbidden');
  }
  if (Array.isArray(constraint.allowedCategories) && constraint.allowedCategories.length &&
      !constraint.allowedCategories.includes(entry.category)) {
    reasons.push('category=' + entry.category + ' not in allowed categories [' + constraint.allowedCategories.join(', ') + ']');
  }
  if (entry.role && Array.isArray(constraint.forbiddenRoles) && constraint.forbiddenRoles.includes(entry.role)) {
    reasons.push('world.role=' + entry.role + ' is forbidden');
  }
  if (entry.role && Array.isArray(constraint.allowedRoles) && constraint.allowedRoles.length &&
      !constraint.allowedRoles.includes(entry.role)) {
    reasons.push('world.role=' + entry.role + ' not in allowed roles [' + constraint.allowedRoles.join(', ') + ']');
  }
  if (entry.mode && Array.isArray(constraint.forbiddenModes) && constraint.forbiddenModes.includes(entry.mode)) {
    reasons.push('world.integration.mode=' + entry.mode + ' is forbidden');
  }
  if (entry.mode && Array.isArray(constraint.allowedModes) && constraint.allowedModes.length &&
      !constraint.allowedModes.includes(entry.mode)) {
    reasons.push('world.integration.mode=' + entry.mode + ' not in allowed modes [' + constraint.allowedModes.join(', ') + ']');
  }
  if (Array.isArray(constraint.forbiddenZones) && entry.zones.some(z => constraint.forbiddenZones.includes(z))) {
    const bad = entry.zones.filter(z => constraint.forbiddenZones.includes(z));
    reasons.push('world.zones contains forbidden zone(s): ' + bad.join(', '));
  }
  if (Array.isArray(constraint.requiredAnyZones) && constraint.requiredAnyZones.length) {
    const hasValid = entry.zones.some(z => constraint.requiredAnyZones.includes(z));
    if (!hasValid) {
      reasons.push('world.zones=[' + entry.zones.join(', ') + '] lacks required zone from [' + constraint.requiredAnyZones.join(', ') + ']');
    }
  }
  return reasons;
}

/**
 * Audit a single entry for semantic role consistency.
 * Suitable for single-entry hard gating on new cloud deliveries.
 *
 * @param {object} rawEntry - Pool entry or delivery descriptor (may include id/assetId, name, tags, boundsM, fluidContainers, fluidSources, atomicSpec, category, world)
 * @param {object} [options]
 * @param {object|null} [options.registryEntry] - Optional matching entry from full_catalog_registry.json
 * @param {object} [options.constraints] - Override constraints JSON (defaults to world_role_constraints.v1.json)
 * @returns {{ assetId: string, category: string, role: string|null, mode: string|null, ok: boolean, errorCount: number, warningCount: number, violations: Array<object>, allowlisted: Array<object> }}
 */
export function auditEntrySemantics(rawEntry, options = {}) {
  const constraints = options.constraints || defaultConstraints;
  const allowlist = constraints.allowlist || {};
  const entry = normalizeEntry(rawEntry, options.registryEntry || null);
  const violations = [];
  const allowlisted = [];

  const recordViolation = (rule, reasons, evidence) => {
    const finding = {
      assetId: entry.assetId,
      ruleId: rule.id,
      severity: rule.severity || 'error',
      category: entry.category,
      role: entry.role,
      mode: entry.mode,
      surface: entry.surface,
      zones: entry.zones,
      boundsM: entry.boundsM,
      reviewStatus: entry.reviewStatus,
      evidence,
      message: reasons.join('; '),
      suggestion: resolveSuggestion(rule, entry),
    };
    if (isAllowlisted(entry.assetId, rule.id, allowlist)) {
      allowlisted.push({ ...finding, allowlistReason: allowlist[entry.assetId].reason });
    } else {
      violations.push(finding);
    }
  };

  // 1. Declarative purpose rules
  for (const rule of constraints.purposeRules || []) {
    const evidence = matchesPurposeRule(rule, entry);
    if (!evidence) continue;
    const reasons = checkConstraintViolation(rule.constraint, entry);
    if (reasons.length) {
      recordViolation(rule, reasons, evidence);
    }
  }

  // 2. Physical scale sanity rules
  if (entry.boundsM && entry.boundsM.every(n => Number.isFinite(n) && n > 0)) {
    const [bx, by, bz] = entry.boundsM;
    const maxDim = Math.max(bx, by, bz);
    for (const rule of constraints.scaleRules || []) {
      if (Array.isArray(rule.categories) && rule.categories.length && !rule.categories.includes(entry.category)) {
        continue;
      }
      if (Array.isArray(rule.roles) && rule.roles.length && !rule.roles.includes(entry.role)) {
        continue;
      }
      let triggered = true;
      if (Number.isFinite(rule.minMaxDimM) && maxDim < rule.minMaxDimM) triggered = false;
      if (Number.isFinite(rule.maxMaxDimM) && maxDim >= rule.maxMaxDimM) triggered = false;
      if (Number.isFinite(rule.maxHeightM) && by >= rule.maxHeightM) triggered = false;
      if (!triggered) continue;

      const reasons = [];
      if (Array.isArray(rule.forbiddenSurfaces) && entry.surface && rule.forbiddenSurfaces.includes(entry.surface)) {
        reasons.push('maxDim=' + maxDim.toFixed(2) + 'm placed on forbidden surface=' + entry.surface);
      }
      if (Array.isArray(rule.forbiddenCategories) && rule.forbiddenCategories.includes(entry.category)) {
        reasons.push('maxDim=' + maxDim.toFixed(2) + 'm incompatible with category=' + entry.category);
      }
      if (Array.isArray(rule.forbiddenModes) && entry.mode && rule.forbiddenModes.includes(entry.mode)) {
        reasons.push('maxDim=' + maxDim.toFixed(2) + 'm incompatible with mode=' + entry.mode);
      }
      // Category/role-scoped scale bounds without explicit forbidden* list
      if (!rule.forbiddenSurfaces && !rule.forbiddenCategories && !rule.forbiddenModes) {
        if (Number.isFinite(rule.minMaxDimM)) {
          reasons.push('maxDim=' + maxDim.toFixed(2) + 'm >= ' + rule.minMaxDimM + 'm for ' + (entry.category || entry.role));
        } else if (Number.isFinite(rule.maxHeightM)) {
          reasons.push('height=' + by.toFixed(2) + 'm < ' + rule.maxHeightM + 'm for role=' + entry.role);
        }
      }
      if (reasons.length) {
        recordViolation(rule, reasons, ['boundsM:' + entry.boundsM.map(n => +n.toFixed(3)).join('x')]);
      }
    }
  }

  // 3. Fluid contract & atomicSpec port rules
  for (const rule of constraints.portRules || []) {
    if (Array.isArray(rule.categories) && rule.categories.length && !rule.categories.includes(entry.category)) {
      continue;
    }
    const evidence = [];
    if (rule.requiresFluidContract) {
      if (!entry.fluidContract) continue;
      evidence.push('fluidContract:true');
    }
    if (Array.isArray(rule.atomicPortKinds) && rule.atomicPortKinds.length) {
      const matchedPorts = rule.atomicPortKinds.filter(k => entry.portKinds.has(k.toLowerCase()));
      if (!matchedPorts.length) continue;
      for (const p of matchedPorts) evidence.push('atomicPort:' + p);
    }
    if (!evidence.length) continue;
    const reasons = [];
    if (entry.role && Array.isArray(rule.forbiddenRoles) && rule.forbiddenRoles.includes(entry.role)) {
      reasons.push('world.role=' + entry.role + ' contradicts ' + evidence.join(', '));
    }
    if (reasons.length) {
      recordViolation(rule, reasons, evidence);
    }
  }

  const errorCount = violations.filter(v => v.severity === 'error').length;
  const warningCount = violations.filter(v => v.severity === 'warning').length;
  return {
    assetId: entry.assetId,
    category: entry.category,
    role: entry.role,
    mode: entry.mode,
    ok: errorCount === 0,
    errorCount,
    warningCount,
    violations,
    allowlisted,
  };
}

/**
 * Audit the full catalog combining world_asset_pool_v1.json and full_catalog_registry.json.
 */
export function auditWorldSemantics({ pool, registry, constraints = defaultConstraints, strict = false }) {
  const poolEntries = Array.isArray(pool?.entries) ? pool.entries : [];
  const regEntries = Array.isArray(registry?.entries) ? registry.entries : [];
  const regById = new Map(regEntries.map(e => [e.id, e]));
  const poolById = new Map(poolEntries.map(e => [e.assetId, e]));

  const allIds = [...new Set([...poolById.keys(), ...regById.keys()])].sort(ascending);

  const violations = [];
  const allowlisted = [];
  const byRule = {};
  const byCategory = {};
  const bySeverity = { error: 0, warning: 0 };
  let affectedAssetCount = 0;
  let errorAssetCount = 0;

  for (const id of allIds) {
    const poolEntry = poolById.get(id) || { assetId: id };
    const regEntry = regById.get(id) || null;
    const result = auditEntrySemantics(poolEntry, { registryEntry: regEntry, constraints });
    if (result.violations.length > 0) affectedAssetCount++;
    if (result.errorCount > 0) errorAssetCount++;

    for (const v of result.violations) {
      violations.push(v);
      bySeverity[v.severity] = (bySeverity[v.severity] || 0) + 1;

      if (!byRule[v.ruleId]) {
        byRule[v.ruleId] = { ruleId: v.ruleId, severity: v.severity, count: 0, sampleIds: [] };
      }
      byRule[v.ruleId].count++;
      if (byRule[v.ruleId].sampleIds.length < 10) byRule[v.ruleId].sampleIds.push(v.assetId);

      const catKey = v.category || 'unknown';
      if (!byCategory[catKey]) {
        byCategory[catKey] = { category: catKey, error: 0, warning: 0, total: 0 };
      }
      byCategory[catKey][v.severity] = (byCategory[catKey][v.severity] || 0) + 1;
      byCategory[catKey].total++;
    }
    for (const a of result.allowlisted) {
      allowlisted.push(a);
    }
  }

  const ruleBreakdown = Object.values(byRule).sort((a, b) => b.count - a.count || ascending(a.ruleId, b.ruleId));
  const categoryBreakdown = Object.values(byCategory).sort((a, b) => b.total - a.total || ascending(a.category, b.category));

  const report = {
    schemaVersion: 1,
    constraintsSchemaVersion: constraints.schemaVersion || 1,
    totalScanned: allIds.length,
    poolCount: poolEntries.length,
    registryCount: regEntries.length,
    affectedAssetCount,
    errorAssetCount,
    violationCount: violations.length,
    errorCount: bySeverity.error || 0,
    warningCount: bySeverity.warning || 0,
    allowlistedCount: allowlisted.length,
    strict,
    ok: strict ? (bySeverity.error || 0) === 0 : true,
    bySeverity,
    byRule: ruleBreakdown,
    byCategory: categoryBreakdown,
    violations,
    allowlisted,
  };

  return { ok: report.ok, report };
}
