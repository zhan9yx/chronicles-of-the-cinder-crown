/**
 * @file scripts/engineering/lib/creature-actions.mjs
 * Read-only diagnostic library for Turn 21 creature action coverage and gap auditing
 * (docs/TURN21_EVOLUTION_ACTIONS_AND_SUBCLASS_PLAN.md sections 5, 6, 8.2, 9.1).
 *
 * Guarantees:
 * - Strictly read-only: never modifies source files, manifests, annotations, or packs.
 * - Never scans or imports the full pack catalog unless the caller explicitly selects
 *   `mode: 'inventory'`. Single-entry and assigned-list modes load only matching packs.
 * - Never builds meshes or calls `buildVisual` unless `probe: true` is explicitly passed
 *   alongside a non-empty scope. When probing, builds LOD0/LOD1 sequentially and always
 *   disposes handles and clone drivers in `finally`.
 * - Deduplicates by final catalog `entry.id` so a legacy file plus its winning override
 *   are counted once, with static source checks run on the winning override module.
 * - Distinguishes unloaded/disabled packs, unprobed entries, missing independent ears,
 *   unproven legacy wrappers, and preview-only posture gauges without forging proof.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { families as defaultFamilies } from '../../../src/ai/ecology/FamilyCatalog.js';
import { checkFamilyModel } from '../../../src/ai/ecology/FamilyProfile.js';
import { activityMatrix as defaultActivityMatrix } from '../../../src/ai/ecology/families/ActivityMatrix.js';
import { PackRegistry } from '../../../src/content/packs/PackRegistry.js';
import { getProvenLegacyWrappers } from '../../../src/content/packs/index.js';
import { compileAssetRoutes } from '../../../src/core/asset_runtime/AssetRoutes.js';
import { readDescriptor as defaultReadDescriptor } from '../../../src/core/asset_runtime/PackSources.js';
import { resolveAppendages } from '../../../src/core/creature_motion/AppendageChains.js';
import { compileBodyBindings } from '../../../src/core/creature_motion/BodyBindings.js';
import { actionKey } from '../../../src/core/creature_motion/CreatureActions.js';
import { motionDNA } from '../../../src/core/creature_motion/CreatureMotionDNA.js';
import { creatureVocabulary } from '../../../src/core/creature_motion/CreatureVocabulary.js';
import { familyBindings } from '../../../src/core/creature_motion/FamilyBindings.js';
import { declaredLooks, familyCoverage } from '../../../src/core/creature_motion/FamilyCoverage.js';
import { previewClips, previewTiming } from '../../../src/dev/MotionPreview.js';
import { loadAssetCatalog } from './asset-catalog.mjs';
import { probeEntry } from './atomic-audit.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_REPO_ROOT = path.resolve(__dirname, '../../..');
const EXPANSION_PACK_ID = 'pack_fauna_creature_families_expansion';

const SCHEMA_VERSION = 1;
const DEFAULT_LODS = Object.freeze([0, 1]);
const DEFAULT_SAMPLE_TIMES = Object.freeze([0, 0.25, 0.65]);
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const COMPOSITE_CHAINS = new Set(['legs', 'hind_legs', 'arms', 'ears', 'wings']);
const JOINT_NODE_FIELDS = Object.freeze([
  'name',
  'parentId',
  'parentIndex',
  'parent',
  'empty',
  'vertexCount',
  'solidVoxels',
  'side',
  'sideSign',
  'isBone',
  'buffers',
  'children',
  'joint',
  'object3D',
]);
const INVALID_APPENDAGE_PROOF = Object.freeze({
  ok: false,
  reason: 'invalid_binding',
  source: 'none',
  chains: Object.freeze([]),
  intactChains: Object.freeze([]),
  brokenChains: Object.freeze([]),
  bones: Object.freeze([]),
  intactBones: Object.freeze([]),
  brokenBones: Object.freeze([]),
  gaps: Object.freeze([]),
});
const TUPLE_FIELDS = Object.freeze(['familyId', 'rank', 'specialty', 'form', 'regional']);
const BUCKET_ORDER = Object.freeze([
  'core_driver',
  'calibration',
  'asset_rework',
  'identity_or_unverified',
]);
const SEVERITY_ORDER = Object.freeze({ error: 0, warning: 1, info: 2 });

const CREATURE_BASE_CLASSES = new Set([
  'NaturalFaunaSizeTierArchetypeBase',
  'IsekaiMonsterEcologyArchetypeBase',
  'TameablePetArchetypeBase',
  'ArticulatedCreatureSculptBase',
]);

const FILENAME_EXT_RE = /\.(?:js|mjs|cjs|ts|tsx|jsx|json|png|jpg|jpeg|webp|md|bin|gltf|glb|txt)$/i;
const FILENAME_STEM_RE = /^(?:b6_p2_|p3f_|p3b_|p2f_|fam_|mastercraftPart|la\d+_)/;
const VALID_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/;

const CONTEXT_ONLY_REASONS = new Set([
  'missing_target',
  'target_not_visible',
  'target_not_public',
  'target_unreachable',
  'missing_source',
  'missing_food',
  'missing_surface',
  'missing_support',
  'missing_load',
  'missing_landing',
  'missing_evidence',
  'missing_timeline',
  'preview_only_surface',
  'missing_equipment',
  'unauthorized_skill',
  'hand_occupied',
  'incompatible_environment',
]);

const ROUTING_TABLE = Object.freeze({
  core_driver: Object.freeze({
    bucket: 'core_driver',
    owner: 'core-motion-seats (C/N/O/U/AB)',
    action: 'Fix under original core lock and re-verify the same entry.id',
    scope: 'Missing keys in driver, stripped variants, empty/clone pose defects, same-frame cross-write',
  }),
  calibration: Object.freeze({
    bucket: 'calibration',
    owner: 'calibration-backlog',
    action: 'Add/update profile, motionFit, anchors, sockets, limits, or aliases per source without guessing bone names from IDs',
    scope: 'Chains exist; missing motionProfile/motionFit, anchors, sockets, aliases, deprecated jointLimits, or omitted declared clips',
  }),
  asset_rework: Object.freeze({
    bucket: 'asset_rework',
    owner: 'source-asset-session',
    action: 'Dispatch explicit entry list for rework with offline cloud multi-angle render and vision self-review before packing',
    scope: 'Reversed oralSculpt calls, empty/invalid jaw, pseudo-sockets, broken chains, duplicate bilateral bones, missing independent ears',
  }),
  identity_or_unverified: Object.freeze({
    bucket: 'identity_or_unverified',
    owner: 'host-intake-and-triage',
    action: 'Keep gap open until identity, pack ownership, loading state, or runtime probe proof is confirmed; never force non-family creatures into 49 families',
    scope: 'Missing model, missing buildVisual/createInstance, unloaded/disabled pack, unknown/drifted ID, unknown family, unproven wrappers, unprobed entries',
  }),
});

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const compareStr = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const toPosix = (p) => String(p ?? '').split(path.sep).join('/');
const roundNum = (n) => (Number.isFinite(n) ? Number(n.toFixed(6)) : null);

function isPlainObject(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.then === 'function') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function hasAccessorProperty(obj) {
  const keys = Object.getOwnPropertyNames(obj);
  for (let i = 0; i < keys.length; i += 1) {
    const desc = Object.getOwnPropertyDescriptor(obj, keys[i]);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) return true;
  }
  return false;
}

function findDangerousKey(value, depth = 0, seen = new Set()) {
  if (depth > 32 || value === null || typeof value !== 'object') return null;
  if (seen.has(value)) return null;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      const hit = findDangerousKey(value[i], depth + 1, seen);
      if (hit) return hit;
    }
    return null;
  }
  if (!isPlainObject(value)) return null;
  const keys = Object.getOwnPropertyNames(value);
  for (let i = 0; i < keys.length; i += 1) {
    const key = keys[i];
    if (DANGEROUS_KEYS.has(key)) return key;
    const desc = Object.getOwnPropertyDescriptor(value, key);
    if (desc && (typeof desc.get === 'function' || typeof desc.set === 'function')) {
      return `accessor:${key}`;
    }
    const hit = findDangerousKey(value[key], depth + 1, seen);
    if (hit) return hit;
  }
  return null;
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

function isLikelyFilenameId(value) {
  if (typeof value !== 'string') return false;
  const s = value.trim();
  if (!s) return false;
  if (s.includes('/') || s.includes('\\') || s.includes('..')) return true;
  if (s.startsWith('./') || s.startsWith('../')) return true;
  if (FILENAME_EXT_RE.test(s)) return true;
  if (FILENAME_STEM_RE.test(s)) return true;
  return false;
}

function validateIdentifier(value, kind) {
  if (!isNonEmptyString(value) || value.includes('\0')) {
    return { ok: false, code: `invalid_${kind}`, detail: `${kind} must be a non-empty trimmed string` };
  }
  if (DANGEROUS_KEYS.has(value)) {
    return { ok: false, code: 'dangerous_key', detail: `${kind} "${value}" is forbidden` };
  }
  if (isLikelyFilenameId(value)) {
    return {
      ok: false,
      code: 'filename_as_id',
      detail: `${kind} "${value}" looks like a file path or source module name; pass the real catalog entry.id / packId`,
    };
  }
  if (!VALID_ID_RE.test(value)) {
    return { ok: false, code: `invalid_${kind}`, detail: `${kind} "${value}" contains unsupported characters` };
  }
  return { ok: true, value };
}

function sortedUnique(list) {
  return [...new Set(list)].sort(compareStr);
}

function compareTuples(a, b) {
  for (let i = 0; i < TUPLE_FIELDS.length; i += 1) {
    const field = TUPLE_FIELDS[i];
    const av = a[field] === null ? '' : String(a[field]);
    const bv = b[field] === null ? '' : String(b[field]);
    if (a[field] === null && b[field] !== null) return -1;
    if (a[field] !== null && b[field] === null) return 1;
    const cmp = compareStr(av, bv);
    if (cmp !== 0) return cmp;
  }
  return 0;
}

function compareFindings(a, b) {
  const sev = (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9);
  if (sev !== 0) return sev;
  const code = compareStr(a.code, b.code);
  if (code !== 0) return code;
  const lodA = a.lod === null || a.lod === undefined ? -1 : a.lod;
  const lodB = b.lod === null || b.lod === undefined ? -1 : b.lod;
  if (lodA !== lodB) return lodA - lodB;
  const target = compareStr(String(a.target ?? ''), String(b.target ?? ''));
  if (target !== 0) return target;
  const line = (a.line ?? -1) - (b.line ?? -1);
  if (line !== 0) return line;
  return compareStr(String(a.detail ?? ''), String(b.detail ?? ''));
}

function makeFinding({ code, severity, bucket, target = null, lod = null, line = null, detail, extra = null }) {
  return {
    code,
    severity,
    bucket,
    routingOwner: ROUTING_TABLE[bucket]?.owner ?? null,
    target,
    lod,
    line,
    detail,
    ...(extra ? extra : {}),
  };
}

function makeListError({ code, severity = 'error', bucket = 'identity_or_unverified', packId = null, entryId = null, actualPackId = null, detail }) {
  return {
    code,
    severity,
    bucket,
    packId,
    entryId,
    ...(actualPackId !== null ? { actualPackId } : {}),
    detail,
  };
}

function readGitHead(repoRoot, overrideHead) {
  if (overrideHead !== undefined) return overrideHead;
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
      timeout: 3000,
    }).trim() || null;
  } catch {
    return null;
  }
}

/**
 * Strip JS single-line and block comments while preserving exact line breaks
 * and skipping over string/template literals.
 */
function stripJsComments(source) {
  const len = source.length;
  let out = '';
  let i = 0;
  let state = 'code';

  while (i < len) {
    const ch = source[i];
    const next = i + 1 < len ? source[i + 1] : '';

    if (state === 'line_comment') {
      if (ch === '\n') {
        out += '\n';
        state = 'code';
      } else {
        out += ' ';
      }
      i += 1;
      continue;
    }

    if (state === 'block_comment') {
      if (ch === '*' && next === '/') {
        out += '  ';
        i += 2;
        state = 'code';
      } else {
        out += ch === '\n' ? '\n' : ' ';
        i += 1;
      }
      continue;
    }

    if (state === 'single' || state === 'double' || state === 'template') {
      out += ch;
      if (ch === '\\' && i + 1 < len) {
        out += next;
        i += 2;
        continue;
      }
      if (
        (state === 'single' && ch === "'") ||
        (state === 'double' && ch === '"') ||
        (state === 'template' && ch === '`')
      ) {
        state = 'code';
      }
      i += 1;
      continue;
    }

    if (ch === '/' && next === '/') {
      out += '  ';
      i += 2;
      state = 'line_comment';
      continue;
    }
    if (ch === '/' && next === '*') {
      out += '  ';
      i += 2;
      state = 'block_comment';
      continue;
    }
    if (ch === "'") state = 'single';
    else if (ch === '"') state = 'double';
    else if (ch === '`') state = 'template';
    out += ch;
    i += 1;
  }
  return out;
}

/**
 * Strip JS string/template literal contents (replacing with spaces while keeping newlines)
 * on an already comment-stripped string so regexes do not match inside string text.
 */
function blankStringLiterals(code) {
  const len = code.length;
  let out = '';
  let i = 0;
  let quote = null;
  while (i < len) {
    const ch = code[i];
    if (quote !== null) {
      if (ch === '\\' && i + 1 < len) {
        out += code[i + 1] === '\n' ? ' \n' : '  ';
        i += 2;
        continue;
      }
      if (ch === quote) {
        out += quote;
        quote = null;
      } else {
        out += ch === '\n' ? '\n' : ' ';
      }
      i += 1;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function lineAt(source, index) {
  let line = 1;
  const bound = Math.min(index, source.length);
  for (let i = 0; i < bound; i += 1) {
    if (source.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function findMatchingDelim(code, openIdx, openCh, closeCh) {
  let depth = 0;
  let quote = null;
  for (let i = openIdx; i < code.length; i += 1) {
    const ch = code[i];
    if (quote !== null) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === openCh) depth += 1;
    else if (ch === closeCh) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevelArgs(inner) {
  const args = [];
  let start = 0;
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let quote = null;
  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (quote !== null) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      quote = ch;
      continue;
    }
    if (ch === '(') paren += 1;
    else if (ch === ')') paren -= 1;
    else if (ch === '[') bracket += 1;
    else if (ch === ']') bracket -= 1;
    else if (ch === '{') brace += 1;
    else if (ch === '}') brace -= 1;
    else if (ch === ',' && paren === 0 && bracket === 0 && brace === 0) {
      args.push(inner.slice(start, i).trim());
      start = i + 1;
    }
  }
  const tail = inner.slice(start).trim();
  if (tail.length > 0 || args.length > 0) {
    if (tail.length > 0) args.push(tail);
  }
  return args;
}

function isIdentChar(ch) {
  return ch !== undefined && /[a-zA-Z0-9_$]/.test(ch);
}

function extractStringArrayLiteral(code, openBracketIdx) {
  const closeIdx = findMatchingDelim(code, openBracketIdx, '[', ']');
  if (closeIdx < 0) return null;
  const inner = code.slice(openBracketIdx + 1, closeIdx);
  const parts = splitTopLevelArgs(inner);
  const items = [];
  for (let i = 0; i < parts.length; i += 1) {
    const token = parts[i].trim();
    if (!token) continue;
    const match = /^(['"])([^'"\\]*(?:\\.[^'"\\]*)*)\1$/.exec(token);
    if (!match) return null;
    items.push(match[2]);
  }
  return items;
}

function extractNamedStringArray(code, constName) {
  const escaped = constName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(
    `(?:export\\s+)?(?:const|let|var)\\s+${escaped}\\s*=\\s*(?:Object\\.freeze\\s*\\(\\s*)?\\[`,
    'g'
  );
  const match = re.exec(code);
  if (!match) return null;
  const bracketIdx = match.index + match[0].length - 1;
  return extractStringArrayLiteral(code, bracketIdx);
}

function extractExportedActionsFromSource(code) {
  for (const name of ['AVAILABLE_ACTIONS', 'availableActions']) {
    const direct = extractNamedStringArray(code, name);
    if (direct !== null) return direct;
    const aliasRe = new RegExp(`export\\s+(?:const|let|var)\\s+${name}\\s*=\\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*;`);
    const aliasMatch = aliasRe.exec(code);
    if (aliasMatch) {
      const resolved = extractNamedStringArray(code, aliasMatch[1]);
      if (resolved !== null) return resolved;
    }
  }
  // Check `export default { ... availableActions: [...] | IDENT }`
  const defRe = /export\s+default\s+(?:Object\.freeze\s*\(\s*)?\{/g;
  const defMatch = defRe.exec(code);
  if (defMatch) {
    const openIdx = defMatch.index + defMatch[0].length - 1;
    const closeIdx = findMatchingDelim(code, openIdx, '{', '}');
    if (closeIdx > openIdx) {
      const body = code.slice(openIdx, closeIdx + 1);
      const arrProp = /\bavailableActions\s*:\s*(?:Object\.freeze\s*\(\s*)?\[/.exec(body);
      if (arrProp) {
        return extractStringArrayLiteral(body, arrProp.index + arrProp[0].length - 1);
      }
      const idProp = /\bavailableActions\s*:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)/.exec(body);
      if (idProp) {
        return extractNamedStringArray(code, idProp[1]);
      }
    }
  }
  return null;
}

function isReversedOralCall(args) {
  if (args.length === 0) return true;
  if (args.length < 3) return true;
  const first = args[0].trim();
  if (!first) return true;
  if (first.startsWith('{') || first.startsWith('[') || first.startsWith('function')) return true;
  if (first.includes('=>')) return true;
  if (/^(?:draw|loft|builder|grid|mesh|part|ctx)\b/.test(first)) return true;
  return false;
}

function scanCreatureSource(sourceText, relPath) {
  const code = stripJsComments(sourceText);
  const blanked = blankStringLiterals(code);
  const findings = [];

  const importsOralSculpt = /\boralSculpt\b/.test(blanked);
  const mouthVars = new Set();
  const directOralFns = new Map();

  if (importsOralSculpt) {
    const assignRe = /\b(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*oralSculpt\s*\(/g;
    let m;
    while ((m = assignRe.exec(blanked)) !== null) {
      mouthVars.add(m[1]);
    }
    const destructRe = /\b(?:const|let|var)\s*\{([^}]*)\}\s*=\s*oralSculpt\s*\(/g;
    while ((m = destructRe.exec(blanked)) !== null) {
      const items = m[1].split(',');
      for (let i = 0; i < items.length; i += 1) {
        const part = items[i].trim();
        const dm = /^(upper|lower)(?:\s*:\s*([a-zA-Z_$][a-zA-Z0-9_$]*))?$/.exec(part);
        if (dm) directOralFns.set(dm[2] ?? dm[1], dm[1]);
      }
    }
  }

  const reversedOralCalls = [];
  for (const varName of mouthVars) {
    const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const callRe = new RegExp(`(?<![.\\w$])${escaped}\\.(upper|lower)\\s*\\(`, 'g');
    let m;
    while ((m = callRe.exec(blanked)) !== null) {
      const openIdx = m.index + m[0].length - 1;
      const closeIdx = findMatchingDelim(code, openIdx, '(', ')');
      if (closeIdx < 0) continue;
      const args = splitTopLevelArgs(code.slice(openIdx + 1, closeIdx));
      if (isReversedOralCall(args)) {
        const line = lineAt(code, m.index);
        const preview = (args[0] ?? '').slice(0, 48);
        reversedOralCalls.push({ method: m[1], line, argCount: args.length, firstArg: preview });
        findings.push(makeFinding({
          code: 'reversed_oral_call',
          severity: 'error',
          bucket: 'asset_rework',
          target: `${varName}.${m[1]}`,
          line,
          detail: `Reversed oralSculpt.${m[1]} call in ${relPath}:${line} (args=${args.length}, first="${preview}")`,
        }));
      }
    }
  }
  for (const [fnName, method] of directOralFns.entries()) {
    const escaped = fnName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const callRe = new RegExp(`(?<![.\\w$])${escaped}\\s*\\(`, 'g');
    let m;
    while ((m = callRe.exec(blanked)) !== null) {
      const openIdx = m.index + m[0].length - 1;
      const closeIdx = findMatchingDelim(code, openIdx, '(', ')');
      if (closeIdx < 0) continue;
      const args = splitTopLevelArgs(code.slice(openIdx + 1, closeIdx));
      if (isReversedOralCall(args)) {
        const line = lineAt(code, m.index);
        const preview = (args[0] ?? '').slice(0, 48);
        reversedOralCalls.push({ method, line, argCount: args.length, firstArg: preview });
        findings.push(makeFinding({
          code: 'reversed_oral_call',
          severity: 'error',
          bucket: 'asset_rework',
          target: fnName,
          line,
          detail: `Reversed oralSculpt.${method} call in ${relPath}:${line} (args=${args.length}, first="${preview}")`,
        }));
      }
    }
  }

  let condyleCallCount = 0;
  let hasOralMetaWired = false;
  if (importsOralSculpt && mouthVars.size > 0) {
    for (const varName of mouthVars) {
      const escaped = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const condRe = new RegExp(`(?<![.\\w$])${escaped}\\.condyle\\s*\\(`, 'g');
      while (condRe.exec(blanked) !== null) condyleCallCount += 1;
      const metaRe = new RegExp(`\\boral\\s*:\\s*${escaped}\\.meta\\b`);
      if (metaRe.test(blanked)) hasOralMetaWired = true;
    }
  }

  const jointLimitsLines = [];
  const jlRe = /(?<![.\w$])jointLimits\s*:/g;
  let jlm;
  while ((jlm = jlRe.exec(blanked)) !== null) {
    const line = lineAt(code, jlm.index);
    jointLimitsLines.push(line);
    findings.push(makeFinding({
      code: 'deprecated_joint_limits',
      severity: 'warning',
      bucket: 'calibration',
      target: 'jointLimits',
      line,
      detail: `Deprecated jointLimits key in ${relPath}:${line}; migrate to limits`,
    }));
  }

  // Detect wrapped handle.bindMotion calling overlay/update with source `handle.joints` instead of `driver.handle?.joints`.
  const bindMotionSourceJointLines = [];
  const bmRe = /\bhandle\.bindMotion\s*=\s*(?:function(?:\s+[a-zA-Z_$][a-zA-Z0-9_$]*)?\s*\([^)]*\)|\([^)]*\)\s*=>)\s*\{/g;
  let bmm;
  while ((bmm = bmRe.exec(blanked)) !== null) {
    const openIdx = bmm.index + bmm[0].length - 1;
    const closeIdx = findMatchingDelim(blanked, openIdx, '{', '}');
    if (closeIdx < 0) continue;
    const body = blanked.slice(openIdx, closeIdx + 1);
    const hjRe = /(?<![.\w$])handle\??\.joints\b/g;
    let hjm;
    while ((hjm = hjRe.exec(body)) !== null) {
      const absIdx = openIdx + hjm.index;
      // Ignore `driver.handle.joints` / `driver.handle?.joints` / `clone.joints` (already excluded by `(?<!\.)`).
      // Also ignore optional chain `driver.handle?.joints` (preceded by `.`).
      const line = lineAt(code, absIdx);
      bindMotionSourceJointLines.push(line);
      findings.push(makeFinding({
        code: 'bind_motion_uses_source_joints',
        severity: 'error',
        bucket: 'core_driver',
        target: 'handle.bindMotion',
        line,
        detail: `Wrapped bindMotion references source handle.joints in ${relPath}:${line}; use driver.handle?.joints so clones do not mutate source`,
      }));
    }
  }

  const overwritesHandleAvailableActions = /(?<![.\w$])handle\.availableActions\s*=/.test(blanked);
  const rawAvailableActions = extractExportedActionsFromSource(code);
  const staticEarTokensFound = /\b['"]ear_L['"]\b|['"]ear_L['"]/.test(code) && /\b['"]ear_R['"]\b|['"]ear_R['"]/.test(code);

  return {
    sourcePath: relPath,
    importsOralSculpt,
    mouthVariables: [...mouthVars].sort(compareStr),
    reversedOralCalls,
    condyleCallCount,
    hasOralMetaWired,
    jointLimitsLines,
    bindMotionSourceJointLines,
    overwritesHandleAvailableActions,
    rawAvailableActions,
    staticEarTokensFound,
    findings,
  };
}

function defaultReadTextFile(absPath) {
  try {
    return fs.readFileSync(absPath, 'utf8');
  } catch {
    return null;
  }
}

function parsePackProvenance(packIndexRel, indexSource, readText, repoRoot) {
  const code = stripJsComments(indexSource);
  const packDirRel = toPosix(path.posix.dirname(packIndexRel));
  const importsByIdent = new Map();
  const importedFiles = new Set();

  // `import * as foo from './bar.js'`
  const nsRe = /\bimport\s*\*\s*as\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s+from\s*['"](\.\/[^'"]+)['"]/g;
  let m;
  while ((m = nsRe.exec(code)) !== null) {
    const targetRel = toPosix(path.posix.normalize(path.posix.join(packDirRel, m[2])));
    importsByIdent.set(m[1], targetRel);
    importedFiles.add(targetRel);
  }
  // `import { a, b as c } from './bar.js'`
  const namedRe = /\bimport\s*\{([^}]*)\}\s*from\s*['"](\.\/[^'"]+)['"]/g;
  while ((m = namedRe.exec(code)) !== null) {
    const targetRel = toPosix(path.posix.normalize(path.posix.join(packDirRel, m[2])));
    importedFiles.add(targetRel);
    const items = m[1].split(',');
    for (let i = 0; i < items.length; i += 1) {
      const part = items[i].trim();
      if (!part) continue;
      const asMatch = /^([a-zA-Z_$][a-zA-Z0-9_$]*)(?:\s+as\s+([a-zA-Z_$][a-zA-Z0-9_$]*))?$/.exec(part);
      if (asMatch) {
        importsByIdent.set(asMatch[2] ?? asMatch[1], targetRel);
      }
    }
  }
  // `import foo from './bar.js'`
  const defRe = /\bimport\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s+from\s*['"](\.\/[^'"]+)['"]/g;
  while ((m = defRe.exec(code)) !== null) {
    if (m[1] === 'type') continue;
    const targetRel = toPosix(path.posix.normalize(path.posix.join(packDirRel, m[2])));
    importsByIdent.set(m[1], targetRel);
    importedFiles.add(targetRel);
  }

  // Parse override maps passed to `applyPhase2Pack(base, overrides)`
  const overrideById = new Map();
  const parseOverrideObject = (objText) => {
    let i = 1;
    while (i < objText.length - 1) {
      while (i < objText.length - 1 && /[\s,]/.test(objText[i])) i += 1;
      if (i >= objText.length - 1) break;
      let key = null;
      if (objText[i] === "'" || objText[i] === '"') {
        const q = objText[i];
        const endQ = objText.indexOf(q, i + 1);
        if (endQ < 0) break;
        key = objText.slice(i + 1, endQ);
        i = endQ + 1;
      } else if (isIdentChar(objText[i])) {
        let end = i;
        while (end < objText.length && isIdentChar(objText[end])) end += 1;
        key = objText.slice(i, end);
        i = end;
      } else {
        i += 1;
        continue;
      }
      while (i < objText.length && /\s/.test(objText[i])) i += 1;
      if (objText[i] !== ':') continue;
      i += 1;
      while (i < objText.length && /\s/.test(objText[i])) i += 1;
      if (objText.startsWith('Object.freeze', i)) {
        const pOpen = objText.indexOf('(', i);
        if (pOpen < 0) break;
        const pClose = findMatchingDelim(objText, pOpen, '(', ')');
        if (pClose < 0) break;
        const valText = objText.slice(pOpen + 1, pClose);
        const modMatch = /\bmod\s*:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)/.exec(valText);
        const creatureMatch = /\bcreature\s*:\s*(true|false)/.exec(valText);
        if (key && modMatch && importsByIdent.has(modMatch[1])) {
          const list = overrideById.get(key) ?? [];
          list.push({
            file: importsByIdent.get(modMatch[1]),
            creature: creatureMatch ? creatureMatch[1] === 'true' : null,
          });
          overrideById.set(key, list);
        }
        i = pClose + 1;
      } else if (objText[i] === '{') {
        const bClose = findMatchingDelim(objText, i, '{', '}');
        if (bClose < 0) break;
        const valText = objText.slice(i, bClose + 1);
        const modMatch = /\bmod\s*:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)/.exec(valText);
        const creatureMatch = /\bcreature\s*:\s*(true|false)/.exec(valText);
        if (key && modMatch && importsByIdent.has(modMatch[1])) {
          const list = overrideById.get(key) ?? [];
          list.push({
            file: importsByIdent.get(modMatch[1]),
            creature: creatureMatch ? creatureMatch[1] === 'true' : null,
          });
          overrideById.set(key, list);
        }
        i = bClose + 1;
      } else {
        while (i < objText.length && objText[i] !== ',') i += 1;
      }
    }
  };

  const applyRe = /\bapplyPhase2Pack\s*\(/g;
  while ((m = applyRe.exec(code)) !== null) {
    const openIdx = m.index + m[0].length - 1;
    const closeIdx = findMatchingDelim(code, openIdx, '(', ')');
    if (closeIdx < 0) continue;
    const args = splitTopLevelArgs(code.slice(openIdx + 1, closeIdx));
    if (args.length < 2) continue;
    const second = args[1].trim();
    if (second.startsWith('{')) {
      parseOverrideObject(second);
    } else if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(second)) {
      const esc = second.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const declRe = new RegExp(`(?:const|let|var)\\s+${esc}\\s*=\\s*(?:Object\\.freeze\\s*\\(\\s*)?\\{`);
      const dm = declRe.exec(code);
      if (dm) {
        const bOpen = dm.index + dm[0].length - 1;
        const bClose = findMatchingDelim(code, bOpen, '{', '}');
        if (bClose > bOpen) parseOverrideObject(code.slice(bOpen, bClose + 1));
      }
    }
  }

  // Parse `VARIANT_MATRICES = { entryId: ident[.VARIANT_MATRIX] }` to bind base family modules.
  const baseModuleById = new Map();
  const vmRe = /\bVARIANT_MATRICES\s*=\s*(?:Object\.freeze\s*\(\s*)?\{/;
  const vmMatch = vmRe.exec(code);
  if (vmMatch) {
    const bOpen = vmMatch.index + vmMatch[0].length - 1;
    const bClose = findMatchingDelim(code, bOpen, '{', '}');
    if (bClose > bOpen) {
      const body = code.slice(bOpen + 1, bClose);
      const pairRe = /([a-zA-Z0-9_]+|['"][^'"]+['"])\s*:\s*([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
      let pm;
      while ((pm = pairRe.exec(body)) !== null) {
        const rawKey = pm[1].replace(/^['"]|['"]$/g, '');
        const file = importsByIdent.get(pm[2]);
        if (file) baseModuleById.set(rawKey, file);
      }
    }
  }

  // Fallback for standalone base modules (e.g. `fam_*.js`) imported into the pack index.
  const overrideFiles = new Set();
  for (const list of overrideById.values()) {
    for (const item of list) overrideFiles.add(item.file);
  }
  const famFiles = [...importedFiles].filter((f) => {
    if (overrideFiles.has(f)) return false;
    const base = path.posix.basename(f);
    return base.startsWith('fam_') || base.startsWith('b6_p2_') || base.startsWith('p3f_');
  });
  for (let i = 0; i < famFiles.length; i += 1) {
    const rel = famFiles[i];
    if ([...baseModuleById.values()].includes(rel)) continue;
    const text = readText(path.resolve(repoRoot, rel));
    if (!text) continue;
    const idMatch = /\bexport\s+const\s+ASSET_ID\s*=\s*['"]([^'"]+)['"]/.exec(text)
      ?? /\bASSET_ENTRY\b[\s\S]{0,400}\bid\s*:\s*['"]([^'"]+)['"]/.exec(text)
      ?? /\bexport\s+const\s+entry\b[\s\S]{0,400}\bid\s*:\s*['"]([^'"]+)['"]/.exec(text);
    if (idMatch && !baseModuleById.has(idMatch[1])) {
      baseModuleById.set(idMatch[1], rel);
    }
  }

  return { packIndexRel, overrideById, baseModuleById, importedFiles: [...importedFiles].sort(compareStr) };
}

function recordToPackIndexRel(record) {
  if (!record?.modulePath || typeof record.modulePath !== 'string') return null;
  if (!record.modulePath.startsWith('./') || record.modulePath.includes('..')) return null;
  return toPosix(path.posix.normalize(path.posix.join('src/content/packs', record.modulePath.slice(2))));
}

function containsLiteralId(text, entryId) {
  return text.includes(`'${entryId}'`) || text.includes(`"${entryId}"`) || text.includes(`${entryId}:`);
}

function locateCandidatePacksStatically(entryId, records, repoRoot, readText, indexCache, { creatureOnly = false } = {}) {
  const candidates = [];
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    if (creatureOnly && Array.isArray(rec.baseClassesUsed) && rec.baseClassesUsed.length > 0) {
      if (!rec.baseClassesUsed.some((bc) => CREATURE_BASE_CLASSES.has(bc))) continue;
    }
    const indexRel = recordToPackIndexRel(rec);
    if (!indexRel) continue;
    let indexText = indexCache.get(indexRel);
    if (indexText === undefined) {
      indexText = readText(path.resolve(repoRoot, indexRel));
      indexCache.set(indexRel, indexText);
    }
    if (!indexText) continue;
    if (containsLiteralId(indexText, entryId) && containsLiteralId(stripJsComments(indexText), entryId)) {
      candidates.push(rec);
      continue;
    }
    // Check sibling local imports declared in the pack index (e.g. petSpecs.js, fam_*.js).
    const packDirRel = toPosix(path.posix.dirname(indexRel));
    const importRe = /\bfrom\s*['"](\.\/[^'"]+)['"]/g;
    let im;
    let hit = false;
    while ((im = importRe.exec(indexText)) !== null) {
      const childRel = toPosix(path.posix.normalize(path.posix.join(packDirRel, im[1])));
      let childText = indexCache.get(childRel);
      if (childText === undefined) {
        childText = readText(path.resolve(repoRoot, childRel));
        indexCache.set(childRel, childText);
      }
      if (childText && containsLiteralId(childText, entryId) && containsLiteralId(stripJsComments(childText), entryId)) {
        hit = true;
        break;
      }
    }
    if (hit) candidates.push(rec);
  }
  return candidates;
}

function createSafeDescriptorReader(baseReader, repoRoot, allowedDisabledPackIds) {
  const packsRoot = path.resolve(repoRoot, 'src/content/packs') + path.sep;
  return async (record) => {
    if (record.enabled === false) {
      if (!allowedDisabledPackIds.has(record.packId)) {
        throw new Error(`Disabled pack ${record.packId} requires --include-disabled`);
      }
      if (baseReader !== defaultReadDescriptor) {
        return baseReader(record);
      }
      if (typeof record.loader === 'function') {
        const mod = await record.loader();
        return mod?.pack ?? mod?.default ?? mod;
      }
      if (!record.modulePath || !record.modulePath.startsWith('./') || record.modulePath.includes('..') || !record.resolvedUrl) {
        throw new Error(`Invalid disabled pack source ${record.packId}`);
      }
      const absPath = fileURLToPath(record.resolvedUrl);
      if (!absPath.startsWith(packsRoot)) {
        throw new Error(`Disabled pack path escapes packs root: ${record.packId}`);
      }
      const mod = await import(/* @vite-ignore */ record.resolvedUrl);
      const pack = mod?.pack ?? mod?.default ?? mod;
      if (pack?.packId !== record.packId || pack.domain !== record.domain || !Array.isArray(pack.entries)) {
        throw new Error(`Descriptor mismatch ${record.packId}`);
      }
      return pack;
    }
    return baseReader(record);
  };
}

function parseAssignedData(raw) {
  const errors = [];
  const danger = findDangerousKey(raw);
  if (danger) {
    return {
      ok: false,
      pairs: [],
      meta: null,
      errors: [makeListError({ code: 'dangerous_key', detail: `Assigned manifest contains forbidden property "${danger}"` })],
    };
  }
  let list = null;
  let meta = null;
  if (Array.isArray(raw)) {
    list = raw;
  } else if (isPlainObject(raw)) {
    const allowedTop = new Set(['schemaVersion', 'waveId', 'batchId', 'baseline', 'note', 'entries', 'items', 'queue']);
    for (const key of Object.keys(raw)) {
      if (!allowedTop.has(key)) {
        errors.push(makeListError({ code: 'invalid_assigned_manifest', detail: `Unknown top-level field "${key}" in assigned manifest` }));
      }
    }
    const candidates = ['entries', 'items', 'queue'].filter((k) => hasOwn(raw, k));
    if (candidates.length !== 1 || !Array.isArray(raw[candidates[0]])) {
      errors.push(makeListError({
        code: 'invalid_assigned_manifest',
        detail: 'Assigned manifest object must contain exactly one array field among entries, items, or queue',
      }));
      return { ok: false, pairs: [], meta: null, errors };
    }
    list = raw[candidates[0]];
    meta = {
      ...(isNonEmptyString(raw.waveId) ? { waveId: raw.waveId } : {}),
      ...(isNonEmptyString(raw.batchId) ? { batchId: raw.batchId } : {}),
      ...(isNonEmptyString(raw.baseline) ? { baseline: raw.baseline } : {}),
    };
  } else {
    return {
      ok: false,
      pairs: [],
      meta: null,
      errors: [makeListError({ code: 'invalid_assigned_manifest', detail: 'Assigned manifest must be an array or plain object' })],
    };
  }

  if (list.length === 0) {
    return {
      ok: false,
      pairs: [],
      meta,
      errors: [makeListError({ code: 'empty_scope', detail: 'Assigned manifest is empty; empty sets never pass' })],
    };
  }

  const pairs = [];
  const seenIds = new Map();
  for (let i = 0; i < list.length; i += 1) {
    const row = list[i];
    if (!isPlainObject(row) || hasAccessorProperty(row)) {
      errors.push(makeListError({
        code: 'invalid_assigned_row',
        detail: `Assigned row [${i}] must be a plain object with packId and entryId (or id)`,
      }));
      continue;
    }
    const rowKeys = Object.keys(row);
    const allowedRow = new Set(['packId', 'entryId', 'id', 'familyId', 'note']);
    for (let k = 0; k < rowKeys.length; k += 1) {
      if (!allowedRow.has(rowKeys[k])) {
        errors.push(makeListError({
          code: 'invalid_assigned_row',
          detail: `Assigned row [${i}] contains unknown field "${rowKeys[k]}"`,
        }));
      }
    }
    if (hasOwn(row, 'entryId') && hasOwn(row, 'id') && row.entryId !== row.id) {
      errors.push(makeListError({
        code: 'invalid_assigned_row',
        packId: typeof row.packId === 'string' ? row.packId : null,
        entryId: typeof row.entryId === 'string' ? row.entryId : null,
        detail: `Assigned row [${i}] has conflicting entryId and id`,
      }));
      continue;
    }
    const packCheck = validateIdentifier(row.packId, 'packId');
    if (!packCheck.ok) {
      errors.push(makeListError({
        code: packCheck.code,
        packId: typeof row.packId === 'string' ? row.packId : null,
        entryId: typeof (row.entryId ?? row.id) === 'string' ? (row.entryId ?? row.id) : null,
        detail: `Assigned row [${i}]: ${packCheck.detail}`,
      }));
    }
    const rawEntryId = hasOwn(row, 'entryId') ? row.entryId : row.id;
    const entryCheck = validateIdentifier(rawEntryId, 'entryId');
    if (!entryCheck.ok) {
      errors.push(makeListError({
        code: entryCheck.code,
        packId: packCheck.ok ? packCheck.value : null,
        entryId: typeof rawEntryId === 'string' ? rawEntryId : null,
        detail: `Assigned row [${i}]: ${entryCheck.detail}`,
      }));
    }
    if (!packCheck.ok || !entryCheck.ok) continue;
    if (seenIds.has(entryCheck.value)) {
      errors.push(makeListError({
        code: 'duplicate_assigned_entry',
        packId: packCheck.value,
        entryId: entryCheck.value,
        detail: `Duplicate assigned entry.id "${entryCheck.value}" (first seen in pack "${seenIds.get(entryCheck.value)}")`,
      }));
      continue;
    }
    seenIds.set(entryCheck.value, packCheck.value);
    pairs.push({ packId: packCheck.value, entryId: entryCheck.value });
  }

  pairs.sort((a, b) => compareStr(a.entryId, b.entryId) || compareStr(a.packId, b.packId));
  return { ok: errors.length === 0, pairs, meta, errors };
}

function parseBaselineSnapshotData(raw) {
  const danger = findDangerousKey(raw);
  if (danger) {
    return { ok: false, reason: 'dangerous_key', detail: `Baseline snapshot contains forbidden property "${danger}"` };
  }
  let rawIds = null;
  if (Array.isArray(raw)) {
    rawIds = raw;
  } else if (isPlainObject(raw)) {
    if (Array.isArray(raw.ids)) rawIds = raw.ids;
    else if (Array.isArray(raw.entries)) {
      rawIds = raw.entries.map((row) => (typeof row === 'string' ? row : row?.entryId ?? row?.id));
    }
  }
  if (!Array.isArray(rawIds) || rawIds.length === 0) {
    return { ok: false, reason: 'invalid_baseline_snapshot', detail: 'Baseline snapshot must be a non-empty array of IDs or object with ids/entries array' };
  }
  const seen = new Set();
  for (let i = 0; i < rawIds.length; i += 1) {
    const check = validateIdentifier(rawIds[i], 'entryId');
    if (!check.ok) {
      return { ok: false, reason: check.code, detail: `Baseline snapshot [${i}]: ${check.detail}` };
    }
    if (seen.has(check.value)) {
      return { ok: false, reason: 'duplicate_baseline_snapshot_id', detail: `Duplicate entry.id "${check.value}" in baseline snapshot` };
    }
    seen.add(check.value);
  }
  return { ok: true, ids: [...seen].sort(compareStr) };
}

function validateBaselineReportData(raw) {
  const danger = findDangerousKey(raw);
  if (danger) {
    return { ok: false, reason: 'dangerous_key', detail: `Baseline report contains forbidden property "${danger}"` };
  }
  if (!isPlainObject(raw) || raw.tool !== 'check-creature-actions' || raw.schemaVersion !== SCHEMA_VERSION || !Array.isArray(raw.entries)) {
    return { ok: false, reason: 'invalid_baseline_report', detail: 'Baseline report must be a schemaVersion 1 check-creature-actions JSON report' };
  }
  const seen = new Set();
  for (let i = 0; i < raw.entries.length; i += 1) {
    const row = raw.entries[i];
    if (!isPlainObject(row) || !isNonEmptyString(row.entryId)) {
      return { ok: false, reason: 'invalid_baseline_report', detail: `Baseline report entries[${i}] lacks valid entryId` };
    }
    if (seen.has(row.entryId)) {
      return { ok: false, reason: 'duplicate_baseline_report_entry', detail: `Baseline report contains duplicate entryId "${row.entryId}"` };
    }
    seen.add(row.entryId);
  }
  return { ok: true, report: raw };
}

function findingSignature(entryId, f) {
  return `${entryId}|${f.code}|${f.lod === null || f.lod === undefined ? 'static' : f.lod}|${f.target ?? ''}`;
}

function compareReports(prevReport, currReport) {
  const prevById = new Map(prevReport.entries.map((e) => [e.entryId, e]));
  const currById = new Map(currReport.entries.map((e) => [e.entryId, e]));
  const addedIds = [];
  const removedIds = [];
  const retestedIds = [];
  const statusChanges = [];
  const fixedFindings = [];
  const newFindings = [];
  let unchangedFindingCount = 0;

  for (const id of currById.keys()) {
    if (prevById.has(id)) retestedIds.push(id);
    else addedIds.push(id);
  }
  for (const id of prevById.keys()) {
    if (!currById.has(id)) removedIds.push(id);
  }
  addedIds.sort(compareStr);
  removedIds.sort(compareStr);
  retestedIds.sort(compareStr);

  for (let i = 0; i < retestedIds.length; i += 1) {
    const id = retestedIds[i];
    const prev = prevById.get(id);
    const curr = currById.get(id);
    if (prev.status !== curr.status) {
      statusChanges.push({ entryId: id, from: prev.status, to: curr.status });
    }
    const prevSigs = new Map();
    for (const f of Array.isArray(prev.findings) ? prev.findings : []) {
      const sig = findingSignature(id, f);
      if (!prevSigs.has(sig)) prevSigs.set(sig, { entryId: id, code: f.code, lod: f.lod ?? null, target: f.target ?? null, bucket: f.bucket });
    }
    const currSigs = new Map();
    for (const f of Array.isArray(curr.findings) ? curr.findings : []) {
      const sig = findingSignature(id, f);
      if (!currSigs.has(sig)) currSigs.set(sig, { entryId: id, code: f.code, lod: f.lod ?? null, target: f.target ?? null, bucket: f.bucket });
    }
    for (const [sig, item] of prevSigs.entries()) {
      if (currSigs.has(sig)) unchangedFindingCount += 1;
      else fixedFindings.push(item);
    }
    for (const [sig, item] of currSigs.entries()) {
      if (!prevSigs.has(sig)) newFindings.push(item);
    }
  }

  const cmpRef = (a, b) => compareStr(a.entryId, b.entryId) || compareStr(a.code, b.code)
    || compareStr(String(a.lod ?? ''), String(b.lod ?? '')) || compareStr(String(a.target ?? ''), String(b.target ?? ''));
  fixedFindings.sort(cmpRef);
  newFindings.sort(cmpRef);

  const prevBuckets = prevReport.summary?.buckets ?? {};
  const currBuckets = currReport.summary?.buckets ?? {};
  const bucketDeltas = {};
  for (let i = 0; i < BUCKET_ORDER.length; i += 1) {
    const b = BUCKET_ORDER[i];
    bucketDeltas[b] = (currBuckets[b] ?? 0) - (prevBuckets[b] ?? 0);
  }

  return {
    baselineGitHead: prevReport.baseline?.gitHead ?? null,
    baselineStatus: prevReport.status ?? null,
    addedIds,
    removedIds,
    retestedIds,
    statusChanges,
    fixedFindings,
    newFindings,
    unchangedFindingCount,
    bucketDeltas,
  };
}

function jointsToArray(joints) {
  if (!joints) return [];
  if (Array.isArray(joints)) return joints.filter((n) => n && typeof n === 'object');
  if (typeof joints === 'object') return Object.values(joints).filter((n) => n && typeof n === 'object');
  return [];
}

function jointsToMap(joints) {
  const map = new Map();
  if (!joints) return map;
  if (Array.isArray(joints)) {
    for (let i = 0; i < joints.length; i += 1) {
      const n = joints[i];
      if (n && typeof n.name === 'string' && !map.has(n.name)) map.set(n.name, n);
    }
    return map;
  }
  if (typeof joints === 'object') {
    for (const [k, n] of Object.entries(joints)) {
      if (n && typeof n === 'object' && !map.has(k)) map.set(k, n);
    }
  }
  return map;
}

function snapshotPose(nodes) {
  const snap = new Array(nodes.length);
  for (let i = 0; i < nodes.length; i += 1) {
    const n = nodes[i];
    const r = n.rotation ?? {};
    const p = n.position ?? {};
    const pv = n.pivotLocal ?? p;
    snap[i] = {
      name: n.name ?? `joint_${i}`,
      rx: r.x ?? 0,
      ry: r.y ?? 0,
      rz: r.z ?? 0,
      px: p.x ?? 0,
      py: p.y ?? 0,
      pz: p.z ?? 0,
      pvx: pv.x ?? 0,
      pvy: pv.y ?? 0,
      pvz: pv.z ?? 0,
    };
  }
  return snap;
}

function maxPoseDiff(a, b) {
  let maxRot = 0;
  let maxPos = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const da = a[i];
    const db = b[i];
    maxRot = Math.max(maxRot, Math.abs(da.rx - db.rx), Math.abs(da.ry - db.ry), Math.abs(da.rz - db.rz));
    maxPos = Math.max(maxPos, Math.abs(da.px - db.px), Math.abs(da.py - db.py), Math.abs(da.pz - db.pz));
  }
  return { maxRot, maxPos };
}

function mergeLegacyWrappers(sources) {
  const out = {};
  let hasAny = false;
  for (let i = 0; i < sources.length; i += 1) {
    const src = sources[i];
    if (!isPlainObject(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      if (DANGEROUS_KEYS.has(k) || !isNonEmptyString(k)) continue;
      out[k] = v;
      hasAny = true;
    }
  }
  return hasAny ? out : null;
}

function hasOwnAccessor(obj, key) {
  if (!obj || typeof obj !== 'object') return false;
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  return Boolean(desc && (desc.get || desc.set));
}

function readOwnDataField(obj, key) {
  if (!obj || typeof obj !== 'object') return { present: false, ok: true, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { present: false, ok: true, value: undefined };
  if (desc.get || desc.set || !desc.enumerable) return { present: true, ok: false, value: undefined };
  return { present: true, ok: true, value: desc.value };
}

function preserveJointNode(node) {
  if (!node || typeof node !== 'object') return {};
  if (isPlainObject(node)) return node;
  for (let i = 0; i < JOINT_NODE_FIELDS.length; i += 1) {
    if (hasOwnAccessor(node, JOINT_NODE_FIELDS[i])) return node;
  }
  const projected = {};
  for (let i = 0; i < JOINT_NODE_FIELDS.length; i += 1) {
    const field = JOINT_NODE_FIELDS[i];
    if (hasOwn(node, field) && node[field] !== undefined) projected[field] = node[field];
  }
  projected.sourceNode = node;
  return projected;
}

function normalizeJointsForVocab(rawJoints, bodyBinding) {
  const src = rawJoints !== undefined && rawJoints !== null ? rawJoints : bodyBinding?.joints;
  if (src === undefined || src === null) return { joints: undefined, invalid: false };
  if (src instanceof Map) {
    if (Object.getPrototypeOf(src) !== Map.prototype || Reflect.ownKeys(src).length !== 0) {
      return { joints: undefined, invalid: true };
    }
    const out = {};
    for (const [k, n] of Map.prototype.entries.call(src)) {
      if (isNonEmptyString(k) && !DANGEROUS_KEYS.has(k)) out[k] = preserveJointNode(n);
    }
    return { joints: out, invalid: false };
  }
  if (Array.isArray(src)) {
    if (Object.getPrototypeOf(src) !== Array.prototype) return { joints: src, invalid: true };
    const out = [];
    for (let i = 0; i < src.length; i += 1) {
      const desc = Object.getOwnPropertyDescriptor(src, String(i));
      if (!desc || desc.get || desc.set || !desc.enumerable) return { joints: src, invalid: true };
      const item = desc.value;
      if (isNonEmptyString(item) && !DANGEROUS_KEYS.has(item)) out.push(item);
      else if (item && typeof item === 'object' && !Array.isArray(item)) out.push(preserveJointNode(item));
    }
    return { joints: out, invalid: false };
  }
  if (src instanceof Set) {
    if (Object.getPrototypeOf(src) !== Set.prototype || Reflect.ownKeys(src).length !== 0) {
      return { joints: undefined, invalid: true };
    }
    const out = [];
    for (const item of Set.prototype.values.call(src)) {
      if (isNonEmptyString(item) && !DANGEROUS_KEYS.has(item)) out.push(item);
      else if (item && typeof item === 'object' && !Array.isArray(item)) out.push(preserveJointNode(item));
    }
    return { joints: out, invalid: false };
  }
  if (typeof src === 'object') {
    const keys = Reflect.ownKeys(src);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string' || DANGEROUS_KEYS.has(k)) return { joints: undefined, invalid: true };
      const desc = Object.getOwnPropertyDescriptor(src, k);
      if (!desc || desc.get || desc.set) return { joints: undefined, invalid: true };
      if (!desc.enumerable) continue;
      if (isNonEmptyString(k)) out[k] = preserveJointNode(desc.value);
    }
    return { joints: out, invalid: false };
  }
  return { joints: undefined, invalid: true };
}

function resolveHandleAppendages(bodyBinding, handle) {
  const isCompiled = Boolean(bodyBinding && isPlainObject(bodyBinding.skeleton));
  const handleJointsField = readOwnDataField(handle, 'joints');
  const bodyJointsField = readOwnDataField(bodyBinding, 'joints');
  const invalidJointsField =
    (handleJointsField.present && !handleJointsField.ok) ||
    (!handleJointsField.present && bodyJointsField.present && !bodyJointsField.ok);
  const jointInfo = invalidJointsField
    ? { joints: undefined, invalid: true }
    : normalizeJointsForVocab(handleJointsField.present ? handleJointsField.value : undefined, bodyBinding);

  const handleChainsField = readOwnDataField(handle, 'chains');
  const bodyChainsField = readOwnDataField(bodyBinding, 'chains');
  const rawChainsSource = handleChainsField.present && (!handleChainsField.ok || handleChainsField.value !== undefined)
    ? 'handle'
    : bodyChainsField.present && (!bodyChainsField.ok || bodyChainsField.value !== undefined)
      ? 'bodyBinding'
      : null;
  const activeChainsField = rawChainsSource === 'handle'
    ? handleChainsField
    : rawChainsSource === 'bodyBinding'
      ? bodyChainsField
      : { present: false, ok: true, value: undefined };
  const rawChains = activeChainsField.ok && isPlainObject(activeChainsField.value) ? activeChainsField.value : undefined;
  const usingCompiledBodyChains = isCompiled && rawChains !== undefined && rawChains === bodyBinding.chains;
  const compiledSkeleton = usingCompiledBodyChains ? bodyBinding.skeleton : undefined;

  let chains;
  let invalidChainsAppendages = false;
  if (rawChains) {
    const broken = new Set(Array.isArray(bodyBinding?.skeleton?.brokenChains) ? bodyBinding.skeleton.brokenChains : []);
    const dup = new Set(Array.isArray(bodyBinding?.skeleton?.duplicateBilateral) ? bodyBinding.skeleton.duplicateBilateral : []);
    chains = {};
    const keys = Reflect.ownKeys(rawChains);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (typeof k !== 'string') continue;
      if (k === 'appendages') {
        const desc = Object.getOwnPropertyDescriptor(rawChains, 'appendages');
        if (!desc || desc.get || desc.set || !desc.enumerable) {
          invalidChainsAppendages = true;
          continue;
        }
        chains.appendages = desc.value;
        continue;
      }
      if (!isNonEmptyString(k) || DANGEROUS_KEYS.has(k)) continue;
      const desc = Object.getOwnPropertyDescriptor(rawChains, k);
      if (!desc || !desc.enumerable || desc.get || desc.set) continue;
      const v = desc.value;
      if (usingCompiledBodyChains && COMPOSITE_CHAINS.has(k) && Array.isArray(v)) {
        if (broken.has(k) || dup.has(k)) chains[k] = false;
        continue;
      }
      chains[k] = v;
    }
    if (Object.keys(chains).length === 0) chains = undefined;
  }

  const handleAppField = readOwnDataField(handle, 'appendageChains');
  const bodyAppField = readOwnDataField(bodyBinding, 'appendageChains');
  const appField = handleAppField.present && (!handleAppField.ok || handleAppField.value !== undefined)
    ? handleAppField
    : rawChainsSource === 'handle'
      ? { present: false, ok: true, value: undefined }
      : bodyAppField.present && (!bodyAppField.ok || bodyAppField.value !== undefined)
        ? bodyAppField
        : { present: false, ok: true, value: undefined };
  const appendageChains = appField.present && appField.ok && appField.value !== undefined ? appField.value : undefined;

  const brokenSrc = handle?.brokenParts !== undefined ? handle.brokenParts : bodyBinding?.brokenParts;
  const brokenParts = [];
  if (Array.isArray(brokenSrc) || brokenSrc instanceof Set) {
    for (const part of brokenSrc) {
      if (isNonEmptyString(part) && !DANGEROUS_KEYS.has(part)) brokenParts.push(part);
    }
  }

  const invalidAccessor =
    jointInfo.invalid ||
    (activeChainsField.present && !activeChainsField.ok) ||
    invalidChainsAppendages ||
    (appField.present && !appField.ok);
  const hasExplicitAppendageDecl = Boolean(
    (rawChains && hasOwn(rawChains, 'appendages')) ||
      (appField.present && (!appField.ok || (appField.value !== undefined && appField.value !== null))) ||
      (compiledSkeleton && Array.isArray(compiledSkeleton.brokenChains) && compiledSkeleton.brokenChains.includes('appendages'))
  );
  const proof = invalidAccessor
    ? INVALID_APPENDAGE_PROOF
    : resolveAppendages({
        ...(jointInfo.joints !== undefined ? { joints: jointInfo.joints } : {}),
        ...(chains !== undefined ? { chains } : {}),
        ...(appendageChains !== undefined ? { appendageChains } : {}),
        ...(compiledSkeleton !== undefined ? { skeleton: compiledSkeleton } : {}),
        ...(brokenParts.length ? { brokenParts } : {}),
      });

  return {
    joints: jointInfo.joints,
    chains,
    appendageChains,
    skeleton: compiledSkeleton,
    brokenParts,
    invalidAccessor,
    hasExplicitAppendageDecl,
    proof,
  };
}

function normalizeBindingForVocabulary(bodyBinding, entry, handle, preResolvedAppendages = null) {
  const rawAliases = bodyBinding?.actions?.aliases;
  const safeAliases = {};
  if (isPlainObject(rawAliases)) {
    for (const [k, v] of Object.entries(rawAliases)) {
      if (hasOwn(creatureVocabulary.aliases, k) && creatureVocabulary.aliases[k] === v) continue;
      safeAliases[k] = v;
    }
  }
  const resolved = preResolvedAppendages ?? resolveHandleAppendages(bodyBinding, handle);
  const jointMap = jointsToMap(handle?.joints);
  const earL = jointMap.get('ear_L');
  const earR = jointMap.get('ear_R');
  const dupEars = Boolean(earL && earR && earL === earR);
  const impls = new Set(Array.isArray(bodyBinding?.implementations) ? bodyBinding.implementations : []);
  if (typeof handle?.animate === 'function') impls.add('base');
  if (handle?.variants?.hearing) impls.add('hearing');
  if (handle?.variants?.handAction) impls.add('hand_action');
  if (handle?.motionFit || entry?.motionFit) {
    impls.add('fitted_motion');
    impls.add('posture_cycle');
  }
  if (handle?.motionProfile || entry?.motionProfile) impls.add('driver_idle');
  const legacyWrappers = mergeLegacyWrappers([
    getProvenLegacyWrappers(handle),
    bodyBinding?.legacyWrappers,
    handle?.legacyWrappers,
  ]);
  const special = isNonEmptyString(handle?.special)
    ? handle.special
    : Array.isArray(handle?.clips) && isNonEmptyString(handle.clips[4])
      ? handle.clips[4]
      : isNonEmptyString(bodyBinding?.special)
        ? bodyBinding.special
        : null;
  const binding = {
    entryId: entry.id,
    archetype: handle?.archetype ?? entry.motionProfile?.archetype,
    ...(special ? { special } : {}),
    availableActions: Array.isArray(handle?.availableActions)
      ? [...handle.availableActions]
      : (Array.isArray(entry.availableActions) ? [...entry.availableActions] : []),
    implementations: [...impls],
    ...(handle?.variants ? { variants: handle.variants } : {}),
    ...(handle?.motionFit ? { motionFit: handle.motionFit } : {}),
    ...(resolved.joints !== undefined ? { joints: resolved.joints } : {}),
    ...(resolved.chains ? { chains: resolved.chains } : {}),
    ...(resolved.appendageChains !== undefined ? { appendageChains: resolved.appendageChains } : {}),
    ...(resolved.skeleton !== undefined ? { skeleton: resolved.skeleton } : {}),
    ...(resolved.brokenParts.length ? { brokenParts: resolved.brokenParts } : {}),
    ...(bodyBinding?.anchors ? { anchors: bodyBinding.anchors } : {}),
    ...(bodyBinding?.anchorAliases ? { anchorAliases: bodyBinding.anchorAliases } : {}),
    ...(bodyBinding?.sockets ? { sockets: bodyBinding.sockets } : {}),
    independentEars: dupEars ? false : (bodyBinding?.independentEars ?? handle?.capabilities?.independentEars),
    ...(Object.keys(safeAliases).length ? { aliases: safeAliases } : {}),
    ...(legacyWrappers ? { legacyWrappers } : {}),
  };
  if (resolved.invalidAccessor) {
    Object.defineProperty(binding, 'appendageChains', {
      enumerable: true,
      get() {
        return undefined;
      },
    });
  }
  return binding;
}

function readAnchorResiduals(handle) {
  const fit = handle?.motionFit;
  const state = handle?.motionState;
  if (!fit) {
    return { status: 'unverified', reason: 'missing_motion_fit', values: {} };
  }
  if (!state || typeof state !== 'object') {
    return { status: 'unverified', reason: 'missing_motion_state', values: {} };
  }
  const values = {};
  let hasNumeric = false;
  if (state.forage && typeof state.forage === 'object') {
    for (const key of ['residualM', 'reachErrorM', 'errorM', 'distanceM']) {
      if (Number.isFinite(state.forage[key])) {
        values[`forage_${key}`] = roundNum(state.forage[key]);
        hasNumeric = true;
      }
    }
    if (typeof state.forage.reachable === 'boolean') values.forage_reachable = state.forage.reachable;
    if (typeof state.forage.anchorId === 'string') values.forage_anchorId = state.forage.anchorId;
    if (typeof state.forage.reason === 'string') values.forage_reason = state.forage.reason;
  }
  if (Array.isArray(state.residuals) && state.residuals.length > 0) {
    let maxDist = null;
    let maxNorm = null;
    let maxTang = null;
    let maxAng = null;
    let count = 0;
    for (let i = 0; i < state.residuals.length; i += 1) {
      const r = state.residuals[i];
      if (!r || typeof r !== 'object') continue;
      count += 1;
      if (Number.isFinite(r.distanceM)) maxDist = maxDist === null ? Math.abs(r.distanceM) : Math.max(maxDist, Math.abs(r.distanceM));
      if (Number.isFinite(r.normalM)) maxNorm = maxNorm === null ? Math.abs(r.normalM) : Math.max(maxNorm, Math.abs(r.normalM));
      if (Number.isFinite(r.tangentM)) maxTang = maxTang === null ? Math.abs(r.tangentM) : Math.max(maxTang, Math.abs(r.tangentM));
      if (Number.isFinite(r.angleRad)) maxAng = maxAng === null ? Math.abs(r.angleRad) : Math.max(maxAng, Math.abs(r.angleRad));
    }
    if (count > 0) values.supportResidualCount = count;
    if (maxDist !== null) {
      values.maxSupportDistanceM = roundNum(maxDist);
      hasNumeric = true;
    }
    if (maxNorm !== null) {
      values.maxSupportNormalM = roundNum(maxNorm);
      hasNumeric = true;
    }
    if (maxTang !== null) {
      values.maxSupportTangentM = roundNum(maxTang);
      hasNumeric = true;
    }
    if (maxAng !== null) {
      values.maxSupportAngleRad = roundNum(maxAng);
      hasNumeric = true;
    }
  }
  if (state.supports && typeof state.supports === 'object') {
    let maxGap = null;
    const entries = Array.isArray(state.supports) ? state.supports : Object.values(state.supports);
    for (let i = 0; i < entries.length; i += 1) {
      const s = entries[i];
      if (!s || typeof s !== 'object') continue;
      const val = s.residualM ?? s.gapM ?? s.errorM ?? s.clearanceM;
      if (Number.isFinite(val)) {
        const abs = Math.abs(val);
        maxGap = maxGap === null ? abs : Math.max(maxGap, abs);
      }
    }
    if (maxGap !== null) {
      values.maxSupportResidualM = roundNum(maxGap);
      hasNumeric = true;
    }
  }
  if (state.composition?.contactCheck && typeof state.composition.contactCheck === 'object') {
    const cc = state.composition.contactCheck;
    if (Number.isFinite(cc.residualM)) {
      values.overlayContactResidualM = roundNum(cc.residualM);
      hasNumeric = true;
    }
    if (typeof cc.ok === 'boolean') values.overlayContactOk = cc.ok;
  }
  if (!hasNumeric) {
    return { status: 'unverified', reason: 'no_numeric_residual_sample', values };
  }
  return { status: 'measured', reason: null, values };
}

function probeSingleLod({ entry, spec, matrixRow, compiledBindings, lodLevel, sampleTimes, staticEvidence }) {
  const findings = [];
  let handle = null;
  const buildArgs = {
    lodLevel,
    ...(entry.motionProfile !== undefined ? { motionProfile: entry.motionProfile } : {}),
    ...(entry.availableActions !== undefined ? { availableActions: entry.availableActions } : {}),
    ...(entry.motionFit !== undefined ? { motionFit: entry.motionFit } : {}),
  };

  try {
    handle = entry.buildVisual(buildArgs);
  } catch (err) {
    findings.push(makeFinding({
      code: 'build_visual_threw',
      severity: 'error',
      bucket: 'identity_or_unverified',
      lod: lodLevel,
      detail: `buildVisual(lodLevel=${lodLevel}) threw: ${err instanceof Error ? err.message : String(err)}`,
    }));
    return {
      lodLevel,
      built: false,
      status: 'failed',
      disposedConfirmed: null,
      findings,
      unverified: [{ code: 'probe_not_built', reason: 'build_visual_threw', lod: lodLevel }],
    };
  }

  if (!handle || typeof handle !== 'object') {
    findings.push(makeFinding({
      code: 'invalid_handle',
      severity: 'error',
      bucket: 'identity_or_unverified',
      lod: lodLevel,
      detail: `buildVisual(lodLevel=${lodLevel}) returned non-object handle`,
    }));
    return {
      lodLevel,
      built: false,
      status: 'failed',
      disposedConfirmed: null,
      findings,
      unverified: [{ code: 'probe_not_built', reason: 'invalid_handle', lod: lodLevel }],
    };
  }

  const unverified = [];
  let disposeError = null;
  let disposedConfirmed = null;
  let report = null;

  try {
    const familyId = entry.creatureFamily?.id ?? null;
    const archetype = handle.archetype ?? entry.motionProfile?.archetype ?? null;
    const nodes = jointsToArray(handle.joints);
    const jointMap = jointsToMap(handle.joints);
    const jointNames = [...jointMap.keys()].sort(compareStr);

    // 1. Oral runtime inspection
    let oralEvidence;
    if (handle.oral && typeof handle.oral === 'object') {
      const reversed = Array.isArray(handle.oral.reversedCalls) ? handle.oral.reversedCalls : [];
      if (reversed.length > 0) {
        for (let i = 0; i < reversed.length; i += 1) {
          const rc = reversed[i];
          findings.push(makeFinding({
            code: 'runtime_reversed_oral_call',
            severity: 'error',
            bucket: 'asset_rework',
            lod: lodLevel,
            target: rc?.method ?? 'oral',
            detail: `Runtime oralSculpt recorded reversed ${rc?.method ?? 'unknown'} call (argType=${rc?.argType ?? 'unknown'})`,
          }));
        }
      }
      const condyle = handle.oral.condyle && typeof handle.oral.condyle === 'object'
        ? {
            ok: Boolean(handle.oral.condyle.ok),
            placed: Boolean(handle.oral.condyle.placed),
            reason: handle.oral.condyle.reason ?? null,
          }
        : null;
      if (condyle && condyle.ok === false) {
        findings.push(makeFinding({
          code: 'oral_condyle_rejected',
          severity: 'warning',
          bucket: 'asset_rework',
          lod: lodLevel,
          target: 'condyle',
          detail: `OralSculpt.condyle omitted/rejected at LOD${lodLevel}: ${condyle.reason ?? 'unknown'}`,
        }));
      }
      if (Number.isFinite(handle.oral.tip) && Number.isFinite(handle.oral.back) && handle.oral.tip <= handle.oral.back) {
        findings.push(makeFinding({
          code: 'oral_tip_before_back',
          severity: 'warning',
          bucket: 'asset_rework',
          lod: lodLevel,
          target: 'oral',
          detail: `Oral profile has tip (${handle.oral.tip}) <= back (${handle.oral.back}) at LOD${lodLevel}`,
        }));
      }
      oralEvidence = {
        status: reversed.length > 0 ? 'failed' : 'measured',
        back: roundNum(handle.oral.back),
        tip: roundNum(handle.oral.tip),
        reversedCallCount: reversed.length,
        reversedCalls: reversed.map((r) => ({ method: r?.method ?? null, argType: r?.argType ?? null })),
        condyle,
      };
    } else if (staticEvidence?.importsOralSculpt) {
      oralEvidence = { status: 'unverified', reason: 'missing_handle_oral_meta' };
      unverified.push({ code: 'oral_runtime_unverified', reason: 'missing_handle_oral_meta', lod: lodLevel });
    } else {
      oralEvidence = { status: 'unverified', reason: 'no_oral_sculpt' };
    }

    // 2. Limits diagnostics (jointLimits compat)
    const limitsDiagnostics = Array.isArray(handle.limitsDiagnostics) ? handle.limitsDiagnostics : [];
    for (let i = 0; i < limitsDiagnostics.length; i += 1) {
      const ld = limitsDiagnostics[i];
      if (!ld || typeof ld !== 'object') continue;
      if (ld.reason === 'conflicting_joint_limits' || ld.reason === 'invalid_joint_limit' || ld.reason === 'invalid_limits') {
        findings.push(makeFinding({
          code: ld.reason,
          severity: 'error',
          bucket: 'calibration',
          lod: lodLevel,
          target: ld.target ?? 'limits',
          detail: ld.detail ?? ld.reason,
        }));
      } else if (ld.reason === 'legacy_joint_limits_alias') {
        findings.push(makeFinding({
          code: 'legacy_joint_limits_alias',
          severity: 'warning',
          bucket: 'calibration',
          lod: lodLevel,
          target: ld.target ?? 'jointLimits',
          detail: ld.detail ?? 'options.jointLimits is deprecated',
        }));
      }
    }

    // 3. BodyBindings resolution against actual joints
    const variantCtx = {};
    if (familyId) variantCtx.familyId = familyId;
    if (archetype) variantCtx.archetype = archetype;
    const rawResolved = compiledBindings.resolve({
      entry,
      ...(Object.keys(variantCtx).length ? { variant: variantCtx } : {}),
      ...(handle.joints ? { nodes: handle.joints } : {}),
      lodLevel,
      ...(Number.isInteger(handle.lodStep) && handle.lodStep >= 1 && handle.lodStep <= 8 ? { lodStep: handle.lodStep } : {}),
    });
    const bodyBinding = rawResolved && rawResolved.ok !== false ? rawResolved : null;
    if (bodyBinding && typeof handle.setBodyBinding === 'function') {
      try {
        handle.setBodyBinding(bodyBinding);
      } catch (err) {
        findings.push(makeFinding({
          code: 'set_body_binding_failed',
          severity: 'error',
          bucket: 'core_driver',
          lod: lodLevel,
          detail: `handle.setBodyBinding threw: ${err instanceof Error ? err.message : String(err)}`,
        }));
      }
    }
    const bindingGaps = Array.isArray(bodyBinding?.gaps) ? bodyBinding.gaps : [];
    for (let i = 0; i < bindingGaps.length; i += 1) {
      const g = bindingGaps[i];
      if (!g || typeof g !== 'object') continue;
      if (g.reason === 'broken_chain' || g.reason === 'duplicate_bilateral_bone') {
        findings.push(makeFinding({
          code: g.reason,
          severity: 'error',
          bucket: 'asset_rework',
          lod: lodLevel,
          target: g.target ?? null,
          detail: g.detail ?? g.reason,
        }));
      } else if (g.reason === 'pseudo_socket_parent' || g.reason === 'empty_bone' || g.reason === 'ambiguous_bone') {
        findings.push(makeFinding({
          code: g.reason,
          severity: 'warning',
          bucket: 'asset_rework',
          lod: lodLevel,
          target: g.target ?? null,
          detail: g.detail ?? g.reason,
        }));
      }
    }

    const appendageState = resolveHandleAppendages(bodyBinding, handle);
    const appendageProof = appendageState.proof;
    if (
      appendageState.hasExplicitAppendageDecl &&
      !appendageProof.ok &&
      appendageProof.reason &&
      appendageProof.reason !== 'missing_chain' &&
      appendageProof.reason !== 'broken_limb'
    ) {
      const alreadyReported = findings.some(
        (f) => f.target === 'appendages' && f.code === appendageProof.reason && f.lod === lodLevel
      );
      if (!alreadyReported) {
        const firstGap = appendageProof.gaps?.[0];
        findings.push(makeFinding({
          code: appendageProof.reason,
          severity: 'error',
          bucket: 'asset_rework',
          lod: lodLevel,
          target: 'appendages',
          detail: firstGap?.detail ?? `Appendage validation failed at LOD${lodLevel}: ${appendageProof.reason}`,
        }));
      }
    }

    // 4. Independent ears inspection (strictly distinct from unloaded/unprobed!)
    const earL = jointMap.get('ear_L');
    const earR = jointMap.get('ear_R');
    const hasEarL = Boolean(earL);
    const hasEarR = Boolean(earR);
    const duplicateBilateralEars = Boolean(earL && earR && earL === earR)
      || Boolean(bodyBinding?.skeleton?.duplicateBilateral?.includes?.('ears'));
    const independentEars = hasEarL && hasEarR && !duplicateBilateralEars
      && (bodyBinding?.independentEars !== false)
      && (handle.capabilities?.independentEars !== false);
    let earStatus;
    if (duplicateBilateralEars) {
      earStatus = 'duplicate_bilateral_ears';
      findings.push(makeFinding({
        code: 'duplicate_bilateral_ears',
        severity: 'error',
        bucket: 'asset_rework',
        lod: lodLevel,
        target: 'ears',
        detail: `ear_L and ear_R share the same bone reference at LOD${lodLevel}`,
      }));
    } else if (independentEars) {
      earStatus = 'present';
    } else {
      earStatus = 'missing_independent_ears';
      const expectsEars = Boolean(handle.variants?.hearing);
      findings.push(makeFinding({
        code: 'missing_independent_ears',
        severity: expectsEars ? 'warning' : 'info',
        bucket: 'asset_rework',
        lod: lodLevel,
        target: 'ears',
        detail: `Model lacks independent ear_L/ear_R bones at LOD${lodLevel} (ear_L=${hasEarL}, ear_R=${hasEarR})`,
      }));
    }

    // 5. Family model contract check
    let familyModelOk = null;
    if (spec) {
      try {
        familyModelOk = checkFamilyModel(spec, entry, handle) === true;
      } catch (err) {
        familyModelOk = false;
        const msg = err instanceof Error ? err.message : String(err);
        findings.push(makeFinding({
          code: 'family_model_check_failed',
          severity: 'error',
          bucket: msg.includes('missing declared clip') ? 'calibration' : 'core_driver',
          lod: lodLevel,
          target: familyId,
          detail: `checkFamilyModel failed at LOD${lodLevel}: ${msg}`,
        }));
      }
    }

    // 6. Declared vs playable action diff (reusing previewClips without forging proof or gauge!)
    const declaredActions = Array.isArray(entry.availableActions) ? sortedUnique(entry.availableActions) : [];
    const handleActions = Array.isArray(handle.availableActions) ? sortedUnique(handle.availableActions) : [];
    const declaredSet = new Set(declaredActions);
    const handleSet = new Set(handleActions);
    const variantClips = Array.isArray(handle.variants?.clips) ? sortedUnique(handle.variants.clips) : [];

    const declaredOnly = declaredActions.filter((k) => !handleSet.has(k));
    const handleOnly = handleActions.filter((k) => !declaredSet.has(k));
    const strippedVariants = variantClips.filter((k) => !handleSet.has(k));
    const missingRequiredOnHandle = spec
      ? spec.availableActions.filter((k) => !handleSet.has(k)).sort(compareStr)
      : [];

    for (let i = 0; i < declaredOnly.length; i += 1) {
      const key = declaredOnly[i];
      const cat = creatureVocabulary.categoryOf(key);
      if (cat === 'base') {
        findings.push(makeFinding({
          code: 'handle_missing_declared_clip',
          severity: 'error',
          bucket: 'core_driver',
          lod: lodLevel,
          target: key,
          detail: `Declared base clip "${key}" is absent from handle.availableActions at LOD${lodLevel}`,
        }));
      } else if (cat === 'variant' || cat === 'conditional') {
        findings.push(makeFinding({
          code: 'stripped_variant',
          severity: 'error',
          bucket: 'core_driver',
          lod: lodLevel,
          target: key,
          detail: `Declared ${cat} "${key}" was stripped from handle.availableActions at LOD${lodLevel}`,
        }));
      }
    }
    for (let i = 0; i < strippedVariants.length; i += 1) {
      const key = strippedVariants[i];
      findings.push(makeFinding({
        code: 'stripped_variant',
        severity: 'error',
        bucket: 'core_driver',
        lod: lodLevel,
        target: key,
        detail: `Bound variant clip "${key}" in handle.variants.clips is missing from handle.availableActions at LOD${lodLevel}`,
      }));
    }
    for (let i = 0; i < missingRequiredOnHandle.length; i += 1) {
      const key = missingRequiredOnHandle[i];
      findings.push(makeFinding({
        code: 'missing_required_handle_clip',
        severity: 'error',
        bucket: declaredSet.has(key) ? 'core_driver' : 'calibration',
        lod: lodLevel,
        target: key,
        detail: `Required family clip "${key}" is missing from handle.availableActions at LOD${lodLevel}`,
      }));
    }

    const provenWrappers = getProvenLegacyWrappers(handle);
    const probeLegacyWrappers = provenWrappers
      ? mergeLegacyWrappers([provenWrappers, bodyBinding?.legacyWrappers, handle.legacyWrappers])
      : null;
    let previewResult = null;
    try {
      previewResult = previewClips(handle, {
        ...(bodyBinding ? { bodyBinding } : {}),
        ...(probeLegacyWrappers ? { legacyWrappers: probeLegacyWrappers } : {}),
        gaugeMode: false,
      });
    } catch (err) {
      findings.push(makeFinding({
        code: 'preview_clips_failed',
        severity: 'error',
        bucket: 'core_driver',
        lod: lodLevel,
        detail: `previewClips threw at LOD${lodLevel}: ${err instanceof Error ? err.message : String(err)}`,
      }));
    }
    const previewPlayable = previewResult
      ? sortedUnique([
          ...previewResult.primary.map((c) => c.key),
          ...previewResult.extra.map((c) => c.key),
        ])
      : [];
    const previewGaugeOnly = previewResult
      ? sortedUnique(previewResult.gaugeOnly.map((c) => c.key))
      : [];
    const previewDiagnostics = previewResult
      ? previewResult.diagnostics.map((d) => ({
          key: d.key,
          reason: d.reason,
          fallback: d.fallback ?? null,
          requiresGauge: Boolean(d.requiresGauge),
          previewOnly: Boolean(d.previewOnly),
        })).sort((a, b) => compareStr(a.key, b.key) || compareStr(a.reason, b.reason))
      : [];
    for (let i = 0; i < previewDiagnostics.length; i += 1) {
      const pd = previewDiagnostics[i];
      if (pd.reason === 'unproven_wrapper') {
        unverified.push({ code: 'unproven_legacy_wrapper', key: pd.key, reason: pd.reason, lod: lodLevel });
        findings.push(makeFinding({
          code: 'unproven_legacy_wrapper',
          severity: 'info',
          bucket: 'identity_or_unverified',
          lod: lodLevel,
          target: pd.key,
          detail: `Legacy wrapper "${pd.key}" has no verified or explicit handle-level proof; refusing to forge wrapper proof`,
        }));
      }
    }

    // 7. Pose sampling (bounded representative set)
    const rawSpecial = typeof handle.special === 'string' && handle.special
      ? handle.special
      : Array.isArray(handle.clips) && typeof handle.clips[4] === 'string' && handle.clips[4]
        ? handle.clips[4]
        : null;
    const special = rawSpecial ?? 'special';
    const sampleQueue = [];
    const queueSeen = new Set();
    const enqueueClip = (raw) => {
      if (typeof raw !== 'string' || !raw || queueSeen.has(raw)) return;
      queueSeen.add(raw);
      sampleQueue.push(raw);
    };
    enqueueClip('idle');
    for (const slot of ['walk', 'run', 'attack']) {
      if (handleSet.has(slot) || (Array.isArray(handle.clips) && handle.clips.includes(slot))) enqueueClip(slot);
    }
    if (special !== 'special') {
      if (handleSet.has(special) || handleSet.has('special') || (Array.isArray(handle.clips) && handle.clips[4] === special)) {
        enqueueClip(special);
      }
    } else if (rawSpecial === 'special' && (handleSet.has('special') || (Array.isArray(handle.clips) && handle.clips[4] === 'special'))) {
      enqueueClip('special');
    }
    let extraCount = 0;
    for (const extraKey of [...variantClips, 'graze', 'swim', 'fly_flap', 'roar']) {
      if (extraCount >= 4) break;
      if (handleSet.has(extraKey) && !queueSeen.has(extraKey)) {
        enqueueClip(extraKey);
        extraCount += 1;
      }
    }

    const sampledClips = [];
    let idleSnapshots = null;
    if (typeof handle.animate !== 'function') {
      findings.push(makeFinding({
        code: 'missing_animate',
        severity: 'error',
        bucket: 'core_driver',
        lod: lodLevel,
        detail: `Handle lacks animate() function at LOD${lodLevel}`,
      }));
    } else if (nodes.length === 0) {
      findings.push(makeFinding({
        code: 'empty_skeleton',
        severity: 'error',
        bucket: 'asset_rework',
        lod: lodLevel,
        detail: `Handle has zero joints at LOD${lodLevel}`,
      }));
    } else {
      const rootNode = jointMap.get('root') ?? null;
      const rootPivot = rootNode?.pivotLocal
        ? { x: rootNode.pivotLocal.x, y: rootNode.pivotLocal.y, z: rootNode.pivotLocal.z }
        : null;

      for (let c = 0; c < sampleQueue.length; c += 1) {
        const clip = sampleQueue[c];
        const canonical = actionKey(clip, special);
        const snaps = [];
        let maxAbsRot = 0;
        let maxPosDelta = 0;
        let maxRootRot = 0;
        let maxRootPos = 0;
        let nonFinite = false;
        let threw = null;
        const changedJoints = new Set();
        let lastResidual = null;

        for (let ti = 0; ti < sampleTimes.length; ti += 1) {
          const t = sampleTimes[ti];
          let timingParams = {};
          try {
            const pt = previewTiming(handle, clip, t, null, {
              allowPreviewGauge: false,
              ...(probeLegacyWrappers ? { legacyWrappers: probeLegacyWrappers } : {}),
            });
            if (pt && typeof pt === 'object' && pt.ok !== false) timingParams = pt;
          } catch {
            timingParams = {};
          }
          try {
            handle.animate(t, clip, { ...timingParams, resetMotion: ti === 0 });
          } catch (err) {
            threw = err instanceof Error ? err.message : String(err);
            break;
          }
          const snap = snapshotPose(nodes);
          snaps.push(snap);
          for (let j = 0; j < snap.length; j += 1) {
            const s = snap[j];
            if (!Number.isFinite(s.rx) || !Number.isFinite(s.ry) || !Number.isFinite(s.rz)
              || !Number.isFinite(s.px) || !Number.isFinite(s.py) || !Number.isFinite(s.pz)) {
              nonFinite = true;
              continue;
            }
            const rAbs = Math.max(Math.abs(s.rx), Math.abs(s.ry), Math.abs(s.rz));
            const pAbs = Math.max(Math.abs(s.px - s.pvx), Math.abs(s.py - s.pvy), Math.abs(s.pz - s.pvz));
            if (s.name === 'root') {
              maxRootRot = Math.max(maxRootRot, rAbs);
              if (rootPivot) {
                maxRootPos = Math.max(
                  maxRootPos,
                  Math.abs(s.px - rootPivot.x),
                  Math.abs(s.py - rootPivot.y),
                  Math.abs(s.pz - rootPivot.z)
                );
              }
            } else {
              maxAbsRot = Math.max(maxAbsRot, rAbs);
              maxPosDelta = Math.max(maxPosDelta, pAbs);
              if (rAbs > 1e-5 || pAbs > 1e-5) changedJoints.add(s.name);
            }
          }
          const res = readAnchorResiduals(handle);
          if (res.status === 'measured') {
            if (!lastResidual || lastResidual.status !== 'measured') {
              lastResidual = { status: 'measured', reason: null, values: { ...res.values } };
            } else {
              for (const [rk, rv] of Object.entries(res.values)) {
                const prev = lastResidual.values[rk];
                if (typeof rv === 'number' && typeof prev === 'number') {
                  lastResidual.values[rk] = Math.max(prev, rv);
                } else if (typeof rv === 'boolean' && typeof prev === 'boolean' && rk === 'forage_reachable') {
                  lastResidual.values[rk] = prev && rv;
                } else {
                  lastResidual.values[rk] = rv;
                }
              }
            }
          } else if (lastResidual === null) {
            lastResidual = res;
          }
        }

        let maxRotTimeDelta = 0;
        let maxPosTimeDelta = 0;
        for (let ti = 1; ti < snaps.length; ti += 1) {
          const diff = maxPoseDiff(snaps[0], snaps[ti]);
          maxRotTimeDelta = Math.max(maxRotTimeDelta, diff.maxRot);
          maxPosTimeDelta = Math.max(maxPosTimeDelta, diff.maxPos);
        }

        let identicalToIdle = null;
        if (clip === 'idle' && !threw && snaps.length === sampleTimes.length) {
          idleSnapshots = snaps;
        } else if (idleSnapshots && !threw && snaps.length === idleSnapshots.length) {
          let maxIdleDiff = 0;
          for (let ti = 0; ti < snaps.length; ti += 1) {
            const d = maxPoseDiff(idleSnapshots[ti], snaps[ti]);
            maxIdleDiff = Math.max(maxIdleDiff, d.maxRot, d.maxPos);
          }
          identicalToIdle = maxIdleDiff <= 1e-5;
        }

        const isEmptyPose = !threw && !nonFinite && snaps.length > 0
          && maxAbsRot <= 1e-6 && maxRotTimeDelta <= 1e-6 && maxPosDelta <= 1e-6 && maxPosTimeDelta <= 1e-6;

        if (threw) {
          findings.push(makeFinding({
            code: 'animate_threw',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: clip,
            detail: `animate(${clip}) threw at LOD${lodLevel}: ${threw}`,
          }));
        }
        if (nonFinite) {
          findings.push(makeFinding({
            code: 'non_finite_pose',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: clip,
            detail: `Non-finite joint rotation or position while sampling "${clip}" at LOD${lodLevel}`,
          }));
        }
        if (maxRootRot > 1e-5 || maxRootPos > 1e-5) {
          findings.push(makeFinding({
            code: 'root_moved_during_pose',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: clip,
            detail: `Root joint moved during "${clip}" at LOD${lodLevel} (rot=${roundNum(maxRootRot)}, pos=${roundNum(maxRootPos)})`,
          }));
        }
        if (isEmptyPose) {
          findings.push(makeFinding({
            code: 'empty_pose',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: clip,
            detail: `Clip "${clip}" produced zero joint rotation/position delta across ${sampleTimes.length} samples at LOD${lodLevel}`,
          }));
        }
        if (identicalToIdle === true && ['walk', 'run', 'attack', 'special', 'alert', 'graze', 'swim', 'fly_flap'].includes(canonical)) {
          findings.push(makeFinding({
            code: 'clip_identical_to_idle',
            severity: 'info',
            bucket: 'core_driver',
            lod: lodLevel,
            target: clip,
            detail: `Clip "${clip}" matched idle pose within 1e-5 across all sampled timestamps at LOD${lodLevel}`,
          }));
        }

        sampledClips.push({
          clip,
          canonicalClip: canonical,
          sampleTimes: [...sampleTimes],
          maxAbsRotationRad: roundNum(maxAbsRot),
          maxRotationTimeDeltaRad: roundNum(maxRotTimeDelta),
          maxPositionDeltaM: roundNum(maxPosDelta),
          maxPositionTimeDeltaM: roundNum(maxPosTimeDelta),
          changedJointCount: changedJoints.size,
          emptyPose: isEmptyPose,
          nonFinite,
          identicalToIdle,
          error: threw,
          anchorResiduals: lastResidual ?? { status: 'unverified', reason: 'no_sample', values: {} },
        });
      }
    }

    // 8. Clone bindMotion probe (checks source-handle mutation and empty clone pose)
    let cloneEvidence = { status: 'unverified', reason: 'missing_bind_motion' };
    if (typeof handle.bindMotion === 'function' && archetype !== 'wagon' && nodes.length > 0) {
      let cloneDriver = null;
      try {
        const beforeSource = snapshotPose(nodes);
        const dummyGroup = { getObjectByName: () => null };
        cloneDriver = handle.bindMotion(dummyGroup, handle.motionProfile ?? {}, `${entry.id}#probe_clone`);
        if (bodyBinding && typeof cloneDriver?.setBodyBinding === 'function') {
          cloneDriver.setBodyBinding(bodyBinding);
        }
        const cloneClips = ['idle'];
        for (const wrapKey of Object.keys(creatureVocabulary.legacyWrappers)) {
          if (handleSet.has(wrapKey) && !cloneClips.includes(wrapKey)) cloneClips.push(wrapKey);
        }
        let maxCloneRot = 0;
        let maxClonePos = 0;
        let cloneNonFinite = false;
        const cloneNodes = jointsToArray(cloneDriver?.handle?.joints);
        for (let ci = 0; ci < cloneClips.length; ci += 1) {
          const cc = cloneClips[ci];
          for (let ti = 0; ti < sampleTimes.length; ti += 1) {
            cloneDriver.update(sampleTimes[ti], cc, { resetMotion: ti === 0 });
            const cSnap = snapshotPose(cloneNodes);
            for (let j = 0; j < cSnap.length; j += 1) {
              const s = cSnap[j];
              if (!Number.isFinite(s.rx) || !Number.isFinite(s.ry) || !Number.isFinite(s.rz)
                || !Number.isFinite(s.px) || !Number.isFinite(s.py) || !Number.isFinite(s.pz)) {
                cloneNonFinite = true;
                continue;
              }
              if (s.name === 'root') continue;
              maxCloneRot = Math.max(maxCloneRot, Math.abs(s.rx), Math.abs(s.ry), Math.abs(s.rz));
              maxClonePos = Math.max(maxClonePos, Math.abs(s.px - s.pvx), Math.abs(s.py - s.pvy), Math.abs(s.pz - s.pvz));
            }
          }
        }
        const afterSource = snapshotPose(nodes);
        const bleed = maxPoseDiff(beforeSource, afterSource);
        const mutatedSource = bleed.maxRot > 1e-6 || bleed.maxPos > 1e-6;
        const emptyClonePose = !cloneNonFinite && cloneNodes.length > 0 && maxCloneRot <= 1e-6 && maxClonePos <= 1e-6;
        if (mutatedSource) {
          findings.push(makeFinding({
            code: 'clone_mutated_source_joints',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: 'bindMotion',
            detail: `Clone driver mutated source handle.joints at LOD${lodLevel} (rot=${roundNum(bleed.maxRot)}, pos=${roundNum(bleed.maxPos)}, clips=${cloneClips.join(',')})`,
          }));
        }
        if (emptyClonePose) {
          findings.push(makeFinding({
            code: 'clone_empty_pose',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: 'bindMotion',
            detail: `Clone driver produced zero pose output across ${cloneClips.join(',')} at LOD${lodLevel}`,
          }));
        }
        if (cloneNonFinite) {
          findings.push(makeFinding({
            code: 'clone_non_finite_pose',
            severity: 'error',
            bucket: 'core_driver',
            lod: lodLevel,
            target: 'bindMotion',
            detail: `Clone driver produced non-finite pose at LOD${lodLevel}`,
          }));
        }
        cloneEvidence = {
          status: mutatedSource || emptyClonePose || cloneNonFinite ? 'failed' : 'passed',
          testedClips: cloneClips,
          mutatedSource,
          sourceBleedRotRad: roundNum(bleed.maxRot),
          sourceBleedPosM: roundNum(bleed.maxPos),
          maxAbsRotationRad: roundNum(maxCloneRot),
          emptyPose: emptyClonePose,
          nonFinite: cloneNonFinite,
        };
      } catch (err) {
        findings.push(makeFinding({
          code: 'bind_motion_failed',
          severity: 'error',
          bucket: 'core_driver',
          lod: lodLevel,
          target: 'bindMotion',
          detail: `bindMotion probe threw at LOD${lodLevel}: ${err instanceof Error ? err.message : String(err)}`,
        }));
        cloneEvidence = { status: 'failed', reason: err instanceof Error ? err.message : String(err) };
      } finally {
        try {
          cloneDriver?.dispose?.();
        } catch {
          // Ignore clone dispose error while preserving diagnostic output.
        }
      }
    }

    // 9. Signature activity resolution (for family entries)
    const signaturePrimitives = [];
    if (matrixRow) {
      const allItems = [...(matrixRow.routines ?? []), ...(matrixRow.reactions ?? [])];
      const fallbackBinding = typeof handle.resolveAction === 'function'
        ? null
        : normalizeBindingForVocabulary(bodyBinding, entry, handle, appendageState);
      const seenSig = new Set();
      for (let i = 0; i < allItems.length; i += 1) {
        const item = allItems[i];
        if (!item?.signature) continue;
        const sigKey = `${item.activity}|${item.primitive ?? 'base_only'}`;
        if (seenSig.has(sigKey)) continue;
        seenSig.add(sigKey);
        if (!item.primitive) {
          signaturePrimitives.push({
            activity: item.activity,
            baseClip: item.baseClip,
            primitive: null,
            status: handleSet.has(item.baseClip) ? 'supported' : 'missing_base_clip',
            reason: handleSet.has(item.baseClip) ? null : 'missing_base_clip',
            fallback: item.fallback?.primitive ?? item.fallback?.baseClip ?? null,
          });
          continue;
        }
        let res;
        try {
          res = typeof handle.resolveAction === 'function'
            ? handle.resolveAction(item.primitive, {}, item.baseClip)
            : creatureVocabulary.resolve({ key: item.primitive, baseClip: item.baseClip, binding: fallbackBinding, context: {} });
        } catch (err) {
          res = { ok: false, reason: 'resolve_threw', detail: err instanceof Error ? err.message : String(err) };
        }
        let status;
        if (res.ok) status = 'supported';
        else if (CONTEXT_ONLY_REASONS.has(res.reason)) status = 'context_required';
        else status = 'missing_capability';
        signaturePrimitives.push({
          activity: item.activity,
          baseClip: item.baseClip,
          primitive: item.primitive,
          status,
          reason: res.ok ? null : (res.reason ?? 'rejected'),
          fallback: item.fallback?.primitive ?? item.fallback?.baseClip ?? res.fallback ?? null,
        });
      }
      signaturePrimitives.sort((a, b) => compareStr(a.activity, b.activity) || compareStr(String(a.primitive ?? ''), String(b.primitive ?? '')));
    }

    findings.sort(compareFindings);
    const hasError = findings.some((f) => f.severity === 'error');
    report = {
      lodLevel,
      built: true,
      status: hasError ? 'failed' : 'passed',
      lodStep: handle.lodStep ?? null,
      voxelSizeMeters: roundNum(handle.stats?.voxelSizeMeters),
      archetype,
      special,
      jointCount: nodes.length,
      jointNames,
      hasMotionFit: Boolean(handle.motionFit),
      motionFitPreset: handle.motionFit?.preset ?? null,
      fitted: Boolean(handle.fitted),
      familyModelOk,
      oral: oralEvidence,
      ears: {
        status: earStatus,
        hasEarL,
        hasEarR,
        independent: independentEars,
        duplicateBilateral: duplicateBilateralEars,
      },
      appendages: {
        ok: appendageProof.ok,
        reason: appendageProof.reason,
        source: appendageProof.source,
        chains: appendageProof.chains.map((ch) => [...ch]),
        intactChains: appendageProof.intactChains.map((ch) => [...ch]),
        brokenChains: appendageProof.brokenChains.map((ch) => [...ch]),
      },
      bindingGapCount: bindingGaps.length,
      actionsDiff: {
        declaredCount: declaredActions.length,
        handleCount: handleActions.length,
        declaredOnly,
        handleOnly,
        variantClips,
        strippedVariants,
        missingRequiredOnHandle,
        previewPlayable,
        previewGaugeOnly,
        previewDiagnostics,
      },
      sampleTimes: [...sampleTimes],
      sampledClips,
      clone: cloneEvidence,
      signaturePrimitives,
      findings,
      unverified,
    };
  } finally {
    try {
      if (typeof handle.dispose === 'function') {
        handle.dispose();
      }
    } catch (err) {
      disposeError = err instanceof Error ? err.message : String(err);
    }
    if (handle.disposed === true || (typeof handle.isDisposed === 'function' && handle.isDisposed() === true)) {
      disposedConfirmed = true;
    } else if (handle.disposed === false || typeof handle.isDisposed === 'function') {
      disposedConfirmed = false;
    }
  }

  if (disposeError) {
    report.findings.push(makeFinding({
      code: 'dispose_threw',
      severity: 'error',
      bucket: 'core_driver',
      lod: lodLevel,
      detail: `handle.dispose() threw at LOD${lodLevel}: ${disposeError}`,
    }));
    report.status = 'failed';
  } else if (disposedConfirmed === false) {
    report.findings.push(makeFinding({
      code: 'dispose_not_confirmed',
      severity: 'error',
      bucket: 'core_driver',
      lod: lodLevel,
      detail: `handle.disposed remained false after dispose() at LOD${lodLevel}`,
    }));
    report.status = 'failed';
  }
  report.disposedConfirmed = disposedConfirmed;
  report.findings.sort(compareFindings);
  return report;
}

function auditSingleEntry({
  packId,
  record,
  entry,
  provenance,
  families,
  matrix,
  compiledBindings,
  repoRoot,
  readText,
  probe,
  lods,
  sampleTimes,
}) {
  const entryId = entry.assetId ?? entry.id;
  const findings = [];
  const unverified = [];
  const packEnabled = record ? record.enabled !== false : true;
  const cohort = packId === EXPANSION_PACK_ID ? 'expansion' : (packEnabled ? 'enabled_legacy' : 'disabled_other');

  if (typeof entry.buildVisual !== 'function') {
    findings.push(makeFinding({
      code: 'missing_build_visual',
      severity: 'error',
      bucket: 'identity_or_unverified',
      detail: `Entry "${entryId}" lacks buildVisual factory`,
    }));
  }
  if (typeof entry.createInstance !== 'function') {
    findings.push(makeFinding({
      code: 'missing_create_instance',
      severity: 'warning',
      bucket: 'identity_or_unverified',
      detail: `Entry "${entryId}" lacks createInstance factory; use buildVisual only and skip bulk pack load`,
    }));
  }

  // Static source check on winning override module only (never on superseded base file or shared pack index).
  let staticEvidence = null;
  if (provenance.finalSource && provenance.finalSourceScope === 'entry_module') {
    const abs = path.isAbsolute(provenance.finalSource)
      ? provenance.finalSource
      : path.resolve(repoRoot, provenance.finalSource);
    const sourceText = readText(abs, provenance.finalSource, entryId);
    if (typeof sourceText === 'string') {
      staticEvidence = scanCreatureSource(sourceText, provenance.finalSource);
      findings.push(...staticEvidence.findings);
    } else {
      unverified.push({ code: 'source_unreadable', reason: 'source_file_missing', path: provenance.finalSource });
    }
  } else {
    unverified.push({ code: 'source_scan_skipped', reason: 'shared_pack_index_or_unknown_source' });
  }

  // Motion profile validation
  const archetype = entry.motionProfile?.archetype ?? null;
  let strideHz = null;
  if (!entry.motionProfile) {
    findings.push(makeFinding({
      code: 'missing_motion_profile',
      severity: 'error',
      bucket: 'calibration',
      detail: `Entry "${entryId}" lacks motionProfile`,
    }));
  } else {
    if (Number.isFinite(entry.motionProfile.strideHz)) strideHz = entry.motionProfile.strideHz;
    try {
      motionDNA(entry.motionProfile);
    } catch (err) {
      findings.push(makeFinding({
        code: 'invalid_motion_profile',
        severity: 'error',
        bucket: 'calibration',
        detail: `motionProfile invalid: ${err instanceof Error ? err.message : String(err)}`,
      }));
    }
  }

  if (!entry.motionFit) {
    findings.push(makeFinding({
      code: 'missing_motion_fit',
      severity: 'warning',
      bucket: 'calibration',
      detail: `Entry "${entryId}" has no descriptor motionFit calibration`,
    }));
    unverified.push({ code: 'contact_unverified', reason: 'missing_motion_fit' });
  }

  // Declared availableActions partition via CreatureVocabulary
  const rawActions = Array.isArray(entry.availableActions) ? entry.availableActions : null;
  let actionPartition = null;
  if (!rawActions || rawActions.length === 0) {
    findings.push(makeFinding({
      code: 'missing_declared_actions',
      severity: 'error',
      bucket: 'calibration',
      detail: `Entry "${entryId}" has missing or empty availableActions`,
    }));
  } else {
    actionPartition = creatureVocabulary.partitionActions(rawActions);
    for (const key of actionPartition.unknown) {
      findings.push(makeFinding({
        code: 'unknown_declared_action',
        severity: 'error',
        bucket: 'calibration',
        target: key,
        detail: `Unknown declared action "${key}" in entry.availableActions`,
      }));
    }
    for (const key of actionPartition.duplicates) {
      findings.push(makeFinding({
        code: 'duplicate_declared_action',
        severity: 'error',
        bucket: 'calibration',
        target: key,
        detail: `Duplicate declared action "${key}" in entry.availableActions`,
      }));
    }
    for (const key of actionPartition.invalid) {
      findings.push(makeFinding({
        code: 'invalid_declared_action',
        severity: 'error',
        bucket: 'calibration',
        target: String(key),
        detail: `Invalid declared action "${String(key)}" in entry.availableActions`,
      }));
    }
    for (const key of actionPartition.primitives) {
      findings.push(makeFinding({
        code: 'disallowed_action_category',
        severity: 'error',
        bucket: 'calibration',
        target: key,
        detail: `Emergent primitive "${key}" must not be placed in legacy entry.availableActions`,
      }));
    }
    if (entry.creatureFamily !== undefined) {
      for (const key of actionPartition.aliases) {
        findings.push(makeFinding({
          code: 'disallowed_action_category',
          severity: 'error',
          bucket: 'calibration',
          target: key,
          detail: `Alias "${key}" must not be placed directly in family entry.availableActions`,
        }));
      }
    }
  }

  // Compare raw source exported availableActions vs descriptor entry.availableActions (static stripping check)
  const strippedFromSource = [];
  if (staticEvidence?.rawAvailableActions && rawActions) {
    const descSet = new Set(rawActions);
    const aliasSet = isPlainObject(entry.actionAliases) ? new Set(Object.keys(entry.actionAliases)) : new Set();
    for (let i = 0; i < staticEvidence.rawAvailableActions.length; i += 1) {
      const key = staticEvidence.rawAvailableActions[i];
      if (descSet.has(key) || aliasSet.has(key)) continue;
      strippedFromSource.push(key);
      const cat = creatureVocabulary.categoryOf(key);
      if (cat === 'base') {
        findings.push(makeFinding({
          code: 'stripped_base_action',
          severity: 'error',
          bucket: 'core_driver',
          target: key,
          detail: `Source module exports base clip "${key}" but descriptor entry.availableActions dropped it`,
        }));
      } else if (cat === 'variant' || cat === 'conditional') {
        findings.push(makeFinding({
          code: 'stripped_variant_or_conditional',
          severity: 'warning',
          bucket: 'core_driver',
          target: key,
          detail: `Source module exports ${cat} "${key}" but descriptor entry.availableActions dropped it (verify with --probe)`,
        }));
      } else if (cat === 'legacy_wrapper') {
        const wrapper = creatureVocabulary.legacyWrappers[key];
        const allowed = Boolean(wrapper && hasOwn(wrapper.allowedEntries, entryId));
        findings.push(makeFinding({
          code: allowed ? 'legacy_wrapper_stripped_from_descriptor' : 'unproven_legacy_wrapper',
          severity: 'warning',
          bucket: allowed ? 'core_driver' : 'identity_or_unverified',
          target: key,
          detail: allowed
            ? `Allowlisted legacy wrapper "${key}" was stripped from descriptor entry.availableActions`
            : `Legacy wrapper "${key}" is not allowlisted for "${entryId}"`,
        }));
      } else if (cat === 'unknown') {
        findings.push(makeFinding({
          code: 'unknown_source_action',
          severity: 'warning',
          bucket: 'calibration',
          target: key,
          detail: `Source module exports unknown action "${key}"`,
        }));
      }
    }
    strippedFromSource.sort(compareStr);
  }

  // Family & reachable look tuples & ActivityMatrix check
  let familyInfo = null;
  let spec = null;
  let matrixRow = null;
  if (entry.creatureFamily !== undefined) {
    const familyId = entry.creatureFamily?.id ?? null;
    spec = familyId && hasOwn(families.byCard, familyId) ? families.byCard[familyId] : null;
    if (!spec) {
      findings.push(makeFinding({
        code: 'unknown_family',
        severity: 'error',
        bucket: 'identity_or_unverified',
        target: familyId,
        detail: `Unregistered creatureFamily.id "${String(familyId)}"`,
      }));
      familyInfo = { id: familyId, registered: false };
    } else {
      matrixRow = hasOwn(matrix, familyId) ? matrix[familyId] : null;
      if (!matrixRow) {
        findings.push(makeFinding({
          code: 'missing_activity_matrix_row',
          severity: 'error',
          bucket: 'core_driver',
          target: familyId,
          detail: `Family "${familyId}" missing from ActivityMatrix`,
        }));
      }
      if (archetype !== spec.family.archetype) {
        findings.push(makeFinding({
          code: 'archetype_mismatch',
          severity: 'error',
          bucket: 'calibration',
          target: familyId,
          detail: `Entry archetype "${String(archetype)}" does not match family "${familyId}" archetype "${spec.family.archetype}"`,
        }));
      }

      const baseSet = new Set(actionPartition?.base ?? []);
      const budgetSet = new Set(Array.isArray(entry.budgetVariant?.availableActions) ? entry.budgetVariant.availableActions : []);
      const sourceRawSet = new Set(staticEvidence?.rawAvailableActions ?? []);
      const missingLegacySlots = creatureVocabulary.legacySlots
        .filter((k) => spec.availableActions.includes(k) && !baseSet.has(k))
        .sort(compareStr);
      const missingRequired = spec.availableActions
        .filter((k) => !baseSet.has(k))
        .sort(compareStr);
      for (let i = 0; i < missingLegacySlots.length; i += 1) {
        const key = missingLegacySlots[i];
        findings.push(makeFinding({
          code: 'missing_legacy_slot',
          severity: 'error',
          bucket: sourceRawSet.has(key) ? 'core_driver' : 'calibration',
          target: key,
          detail: `Family "${familyId}" requires legacy slot "${key}" which is missing from entry.availableActions`,
        }));
      }
      for (let i = 0; i < missingRequired.length; i += 1) {
        const key = missingRequired[i];
        const wasInBase = budgetSet.has(key);
        const declaredInSource = sourceRawSet.has(key);
        findings.push(makeFinding({
          code: 'missing_required_base_clip',
          severity: 'error',
          bucket: declaredInSource ? 'core_driver' : 'calibration',
          target: key,
          detail: `Family "${familyId}" requires clip "${key}" missing from entry.availableActions (inBudgetVariant=${wasInBase}, inFinalSource=${declaredInSource})`,
          extra: { wasInBudgetVariant: wasInBase, inFinalSource: declaredInSource },
        }));
      }

      let matchedTuples = [];
      let totalReachable = 0;
      let lookError = null;
      try {
        declaredLooks(spec, entry);
        const cov = familyCoverage(spec, [entry]);
        matchedTuples = [...cov.covered].sort(compareTuples);
        totalReachable = cov.covered.length + cov.missing.length;
      } catch (err) {
        lookError = err instanceof Error ? err.message : String(err);
        findings.push(makeFinding({
          code: err?.reason ?? 'invalid_family_looks',
          severity: 'error',
          bucket: 'calibration',
          target: familyId,
          detail: `declaredLooks failed for "${familyId}": ${lookError}`,
        }));
      }

      const matrixSignatures = matrixRow
        ? [...matrixRow.routines, ...matrixRow.reactions]
            .filter((item) => item.signature)
            .map((item) => ({ activity: item.activity, baseClip: item.baseClip, primitive: item.primitive }))
            .sort((a, b) => compareStr(a.activity, b.activity) || compareStr(String(a.primitive ?? ''), String(b.primitive ?? '')))
        : [];

      familyInfo = {
        id: familyId,
        registered: true,
        speciesId: spec.speciesId,
        social: spec.family.social,
        relation: spec.family.relation,
        cohort: hasOwn(families.expansion?.byCard, familyId) ? 'expansion' : 'legacy',
        archetype: spec.family.archetype,
        ranks: Array.isArray(entry.creatureFamily.ranks) ? [...entry.creatureFamily.ranks] : [],
        forms: Array.isArray(entry.creatureFamily.forms) ? [...entry.creatureFamily.forms] : [],
        requiredActions: [...spec.availableActions].sort(compareStr),
        missingRequiredActions: missingRequired,
        declaredLookCount: Array.isArray(entry.creatureFamily.looks) ? entry.creatureFamily.looks.length : 0,
        matchedReachableCount: matchedTuples.length,
        totalFamilyReachableCount: totalReachable,
        matchedTuples,
        lookError,
        matrixVersion: matrixRow?.version ?? null,
        matrixRoutineCount: matrixRow?.routines?.length ?? 0,
        matrixReactionCount: matrixRow?.reactions?.length ?? 0,
        matrixSignatures,
      };
    }
  }

  // Metadata-level BodyBindings resolution (no nodes yet)
  const metaVariant = {};
  if (familyInfo?.id) metaVariant.familyId = familyInfo.id;
  if (archetype) metaVariant.archetype = archetype;
  const metaBinding = compiledBindings.resolve({
    entry,
    ...(Object.keys(metaVariant).length ? { variant: metaVariant } : {}),
  });

  // Explicit --probe execution (sequential LOD0/1 build, sample, dispose)
  let probeInfo;
  let earsSummary;
  if (probe) {
    if (typeof entry.buildVisual !== 'function') {
      findings.push(makeFinding({
        code: 'probe_not_built',
        severity: 'error',
        bucket: 'identity_or_unverified',
        detail: `Probe requested for "${entryId}" but buildVisual is missing`,
      }));
      probeInfo = { requested: true, status: 'failed', reason: 'missing_build_visual', lods: [] };
      earsSummary = { status: 'unverified', reason: 'probe_not_built' };
    } else {
      const lodReports = [];
      for (let i = 0; i < lods.length; i += 1) {
        const lodReport = probeSingleLod({
          entry,
          spec,
          matrixRow,
          compiledBindings,
          lodLevel: lods[i],
          sampleTimes,
          staticEvidence,
        });
        lodReports.push(lodReport);
        findings.push(...lodReport.findings);
        unverified.push(...lodReport.unverified);
      }
      const anyNotBuilt = lodReports.some((r) => !r.built);
      const anyFailed = lodReports.some((r) => r.status === 'failed');
      if (anyNotBuilt) {
        findings.push(makeFinding({
          code: 'probe_not_built',
          severity: 'error',
          bucket: 'identity_or_unverified',
          detail: `One or more requested LODs failed to build for "${entryId}"`,
        }));
      }
      const builtLods = lodReports.filter((r) => r.built);
      if (builtLods.length === 0) {
        earsSummary = { status: 'unverified', reason: 'probe_not_built' };
      } else if (builtLods.some((r) => r.ears.status === 'duplicate_bilateral_ears')) {
        earsSummary = { status: 'duplicate_bilateral_ears', reason: null };
      } else if (builtLods.every((r) => r.ears.status === 'present')) {
        earsSummary = { status: 'present', reason: null };
      } else {
        earsSummary = { status: 'missing_independent_ears', reason: null };
      }
      probeInfo = {
        requested: true,
        status: anyNotBuilt || anyFailed ? 'failed' : 'passed',
        reason: anyNotBuilt ? 'build_failed' : anyFailed ? 'probe_findings' : null,
        lods: lodReports,
      };
    }
  } else {
    unverified.push({ code: 'runtime_not_probed', reason: 'not_probed' });
    probeInfo = { requested: false, status: 'unverified', reason: 'not_probed', lods: [] };
    earsSummary = {
      status: 'unverified',
      reason: 'not_probed',
      ...(staticEvidence ? { staticEarTokensFound: staticEvidence.staticEarTokensFound } : {}),
    };
  }

  findings.sort(compareFindings);
  unverified.sort((a, b) => compareStr(a.code, b.code) || compareStr(String(a.reason ?? ''), String(b.reason ?? '')) || ((a.lod ?? -1) - (b.lod ?? -1)));

  const errorFindings = findings.filter((f) => f.severity === 'error');
  const warningFindings = findings.filter((f) => f.severity === 'warning');
  const hasError = errorFindings.length > 0;
  const actionableFindings = [...errorFindings, ...warningFindings];
  const bucketsHit = sortedUnique(actionableFindings.map((f) => f.bucket));
  const pickPrimaryBucket = (list) => {
    for (const bucket of ['core_driver', 'asset_rework', 'calibration', 'identity_or_unverified']) {
      if (list.some((f) => f.bucket === bucket)) return bucket;
    }
    return null;
  };
  const primaryBucket = hasError
    ? pickPrimaryBucket(errorFindings)
    : warningFindings.length > 0
      ? pickPrimaryBucket(warningFindings)
      : null;
  const entryStatus = hasError ? 'failed' : 'passed';

  return {
    entryId,
    packId,
    name: typeof entry.name === 'string' ? entry.name : null,
    status: entryStatus,
    cohort,
    packEnabled,
    packLoaded: true,
    archetype,
    strideHz: roundNum(strideHz),
    highStrideHzNote: archetype !== 'avian_winged' && strideHz !== null && strideHz >= 2.1,
    provenance,
    family: familyInfo,
    declaredActions: rawActions ? sortedUnique(rawActions) : [],
    actionAliases: isPlainObject(entry.actionAliases) ? { ...entry.actionAliases } : null,
    actionPartition: actionPartition
      ? {
          base: [...actionPartition.base].sort(compareStr),
          conditional: [...actionPartition.conditional].sort(compareStr),
          variants: [...actionPartition.variants].sort(compareStr),
          primitives: [...actionPartition.primitives].sort(compareStr),
          aliases: [...actionPartition.aliases].sort(compareStr),
          legacyWrappers: [...actionPartition.legacyWrappers].sort(compareStr),
          unknown: [...actionPartition.unknown].sort(compareStr),
          duplicates: [...actionPartition.duplicates].sort(compareStr),
        }
      : null,
    strippedFromSource,
    hasMotionFit: Boolean(entry.motionFit),
    motionFitPreset: entry.motionFit?.preset ?? null,
    metaBindingGapCount: metaBinding && metaBinding.ok !== false && Array.isArray(metaBinding.gaps) ? metaBinding.gaps.length : null,
    ears: earsSummary,
    evidence: {
      static: staticEvidence
        ? {
            status: 'scanned',
            sourcePath: staticEvidence.sourcePath,
            importsOralSculpt: staticEvidence.importsOralSculpt,
            hasOralMetaWired: staticEvidence.hasOralMetaWired,
            reversedOralCallCount: staticEvidence.reversedOralCalls.length,
            reversedOralCalls: staticEvidence.reversedOralCalls,
            condyleCallCount: staticEvidence.condyleCallCount,
            jointLimitsLines: staticEvidence.jointLimitsLines,
            bindMotionSourceJointLines: staticEvidence.bindMotionSourceJointLines,
            overwritesHandleAvailableActions: staticEvidence.overwritesHandleAvailableActions,
            rawAvailableActionCount: staticEvidence.rawAvailableActions ? staticEvidence.rawAvailableActions.length : null,
            staticEarTokensFound: staticEvidence.staticEarTokensFound,
          }
        : { status: 'unverified', reason: 'no_single_entry_source' },
      probe: probeInfo,
    },
    findings,
    unverified,
    buckets: bucketsHit,
    primaryBucket,
    suggestedRouting: primaryBucket ? ROUTING_TABLE[primaryBucket] : null,
  };
}

function makeUnloadedEntry({ entryId, packId, record, reason, detail, probe }) {
  const findings = [
    makeFinding({
      code: reason,
      severity: 'error',
      bucket: 'identity_or_unverified',
      target: entryId,
      detail,
    }),
  ];
  if (probe) {
    findings.push(makeFinding({
      code: 'probe_not_built',
      severity: 'error',
      bucket: 'identity_or_unverified',
      target: entryId,
      detail: `Probe requested for "${entryId}" but pack "${packId}" is not loaded (${reason})`,
    }));
  }
  findings.sort(compareFindings);
  const packEnabled = record ? record.enabled !== false : null;
  return {
    entryId,
    packId,
    name: null,
    status: 'failed',
    cohort: packId === EXPANSION_PACK_ID ? 'expansion' : (packEnabled === false ? 'disabled_other' : 'unloaded'),
    packEnabled,
    packLoaded: false,
    archetype: null,
    strideHz: null,
    highStrideHzNote: false,
    provenance: {
      packId,
      packModule: recordToPackIndexRel(record),
      packEnabled,
      packLoaded: false,
      packState: packEnabled === false ? 'disabled' : 'unloaded',
      baseSource: null,
      finalSource: null,
      finalSourceScope: 'unloaded',
      overridden: false,
      overrideChain: [],
      supersededSources: [],
      deduplicatedSourceCount: 0,
      overrideKind: 'none',
    },
    family: null,
    declaredActions: [],
    actionAliases: null,
    actionPartition: null,
    strippedFromSource: [],
    hasMotionFit: false,
    motionFitPreset: null,
    metaBindingGapCount: null,
    ears: { status: 'unverified', reason: 'pack_not_loaded' },
    evidence: {
      static: { status: 'unverified', reason: 'pack_not_loaded' },
      probe: { requested: Boolean(probe), status: probe ? 'failed' : 'unverified', reason: 'pack_not_loaded', lods: [] },
    },
    findings,
    unverified: [
      { code: 'pack_not_loaded', reason },
      { code: 'ears_unverified', reason: 'pack_not_loaded' },
      { code: 'runtime_not_probed', reason: 'pack_not_loaded' },
    ],
    buckets: ['identity_or_unverified'],
    primaryBucket: 'identity_or_unverified',
    suggestedRouting: ROUTING_TABLE.identity_or_unverified,
  };
}

function buildEntryProvenance({ packId, record, entry, packProv, injectedProvenance }) {
  const entryId = entry.assetId ?? entry.id;
  const packEnabled = record ? record.enabled !== false : true;
  const packState = packEnabled ? 'enabled' : 'disabled_explicitly_loaded';
  if (injectedProvenance && isPlainObject(injectedProvenance)) {
    const chain = Array.isArray(injectedProvenance.overrideChain)
      ? [...injectedProvenance.overrideChain]
      : sortedUnique([injectedProvenance.baseSource, injectedProvenance.finalSource].filter(Boolean));
    const finalSource = injectedProvenance.finalSource ?? injectedProvenance.baseSource ?? null;
    const baseSource = injectedProvenance.baseSource ?? finalSource;
    const superseded = chain.filter((s) => s !== finalSource);
    return {
      packId,
      packModule: injectedProvenance.packModule ?? recordToPackIndexRel(record),
      packEnabled,
      packLoaded: true,
      packState,
      baseSource,
      finalSource,
      finalSourceScope: injectedProvenance.finalSourceScope ?? (finalSource ? 'entry_module' : 'unknown'),
      overridden: Boolean(injectedProvenance.overridden ?? (baseSource && finalSource && baseSource !== finalSource) ?? entry.budgetVariant),
      overrideChain: chain,
      supersededSources: superseded,
      deduplicatedSourceCount: Math.max(1, chain.length),
      overrideKind: injectedProvenance.overrideKind ?? (superseded.length > 0 ? 'phase2_creature' : 'none'),
    };
  }
  const packModule = recordToPackIndexRel(record);
  const overrides = packProv?.overrideById?.get(entryId) ?? [];
  const baseModule = packProv?.baseModuleById?.get(entryId) ?? null;
  const baseSource = baseModule ?? packModule;
  const winningOverride = overrides.length > 0 ? overrides[overrides.length - 1] : null;
  const finalSource = winningOverride ? winningOverride.file : baseSource;
  const finalSourceScope = winningOverride || baseModule ? 'entry_module' : (packModule ? 'pack_index' : 'unknown');
  const chain = [];
  if (baseSource) chain.push(baseSource);
  for (let i = 0; i < overrides.length; i += 1) {
    if (!chain.includes(overrides[i].file)) chain.push(overrides[i].file);
  }
  const superseded = chain.filter((s) => s !== finalSource);
  const overridden = Boolean(winningOverride) || Boolean(entry.budgetVariant);
  return {
    packId,
    packModule,
    packEnabled,
    packLoaded: true,
    packState,
    baseSource,
    finalSource,
    finalSourceScope,
    overridden,
    overrideChain: chain,
    supersededSources: superseded,
    deduplicatedSourceCount: Math.max(1, chain.length),
    overrideKind: winningOverride
      ? (winningOverride.creature === true ? 'phase2_creature' : 'phase2_craft')
      : (entry.budgetVariant ? 'wrapped_budget_variant' : 'none'),
  };
}

function summarizeReport(entries, listErrors, nonCreatureMotionCount, loadedPackIds, allRecords) {
  const buckets = {
    core_driver: 0,
    calibration: 0,
    asset_rework: 0,
    identity_or_unverified: 0,
  };
  const bucketEntries = {
    core_driver: 0,
    calibration: 0,
    asset_rework: 0,
    identity_or_unverified: 0,
  };
  const bucketPrimaryEntries = {
    core_driver: 0,
    calibration: 0,
    asset_rework: 0,
    identity_or_unverified: 0,
  };
  let passed = 0;
  let failed = 0;
  let unverified = 0;
  let probedEntries = 0;
  let unprobedEntries = 0;
  let loadedEntries = 0;
  let unloadedEntries = 0;
  let familyEntries = 0;
  let nonFamilyEntries = 0;
  let findingCount = 0;
  let errorCount = 0;
  let warningCount = 0;
  let infoCount = 0;
  let deduplicatedSourceCount = 0;
  const cohorts = { enabledLegacy: 0, expansion: 0, disabledOther: 0, unloaded: 0 };

  for (let i = 0; i < entries.length; i += 1) {
    const e = entries[i];
    if (e.status === 'passed') passed += 1;
    else if (e.status === 'failed') failed += 1;
    else unverified += 1;
    if (e.evidence?.probe?.requested && e.evidence.probe.lods.some((l) => l.built)) probedEntries += 1;
    else unprobedEntries += 1;
    if (e.packLoaded) loadedEntries += 1;
    else unloadedEntries += 1;
    if (e.family !== null) familyEntries += 1;
    else if (e.packLoaded) nonFamilyEntries += 1;
    deduplicatedSourceCount += Math.max(0, (e.provenance?.deduplicatedSourceCount ?? 1) - 1);
    if (e.cohort === 'enabled_legacy') cohorts.enabledLegacy += 1;
    else if (e.cohort === 'expansion') cohorts.expansion += 1;
    else if (e.cohort === 'disabled_other') cohorts.disabledOther += 1;
    else cohorts.unloaded += 1;

    if (e.primaryBucket && hasOwn(bucketPrimaryEntries, e.primaryBucket)) {
      bucketPrimaryEntries[e.primaryBucket] += 1;
    }
    const entryBucketSet = new Set();
    for (let f = 0; f < e.findings.length; f += 1) {
      const item = e.findings[f];
      findingCount += 1;
      if (item.severity === 'error') errorCount += 1;
      else if (item.severity === 'warning') warningCount += 1;
      else infoCount += 1;
      if (item.severity !== 'info' && hasOwn(buckets, item.bucket)) {
        buckets[item.bucket] += 1;
        entryBucketSet.add(item.bucket);
      }
    }
    for (const b of entryBucketSet) bucketEntries[b] += 1;
  }
  for (let i = 0; i < listErrors.length; i += 1) {
    const le = listErrors[i];
    if (le.severity === 'error') errorCount += 1;
    else if (le.severity === 'warning') warningCount += 1;
    if (hasOwn(buckets, le.bucket)) buckets[le.bucket] += 1;
  }

  const unloadedPackIds = allRecords
    .map((r) => r.packId)
    .filter((id) => !loadedPackIds.has(id))
    .sort(compareStr);

  return {
    totalEntries: entries.length,
    collapsedOverrideSources: deduplicatedSourceCount,
    passed,
    failed,
    unverified,
    probedEntries,
    unprobedEntries,
    loadedEntries,
    unloadedEntries,
    loadedPackCount: loadedPackIds.size,
    unloadedPackCount: unloadedPackIds.length,
    unloadedPackIds,
    familyEntries,
    nonFamilyEntries,
    nonCreatureMotionCount,
    listErrorCount: listErrors.length,
    findingCount,
    errorCount,
    warningCount,
    infoCount,
    buckets,
    bucketEntries,
    bucketPrimaryEntries,
    cohorts,
  };
}

function classifyCreature(packId, entry) {
  try {
    const row = probeEntry(packId, entry);
    return { ok: true, isCreature: row.creature === true, hasMotion: row.motion === true, route: row.route };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err), isCreature: false, hasMotion: false, route: null };
  }
}

function normalizeLods(rawLods) {
  if (rawLods === undefined) return { ok: true, lods: [...DEFAULT_LODS] };
  if (!Array.isArray(rawLods) || rawLods.length === 0) {
    return { ok: false, detail: 'lods must be a non-empty array of 0 and/or 1' };
  }
  const out = [];
  for (let i = 0; i < rawLods.length; i += 1) {
    const v = rawLods[i];
    if (v !== 0 && v !== 1) return { ok: false, detail: `Invalid LOD "${String(v)}"; expected 0 or 1` };
    if (!out.includes(v)) out.push(v);
  }
  out.sort((a, b) => a - b);
  return { ok: true, lods: out };
}

function normalizeSampleTimes(rawTimes) {
  if (rawTimes === undefined) return { ok: true, sampleTimes: [...DEFAULT_SAMPLE_TIMES] };
  if (!Array.isArray(rawTimes) || rawTimes.length === 0 || rawTimes.length > 32) {
    return { ok: false, detail: 'sampleTimes must contain 1 to 32 finite non-negative numbers' };
  }
  const out = [];
  for (let i = 0; i < rawTimes.length; i += 1) {
    const v = rawTimes[i];
    if (typeof v !== 'number' || !Number.isFinite(v) || v < 0) {
      return { ok: false, detail: `Invalid sampleTime "${String(v)}"` };
    }
    out.push(v);
  }
  return { ok: true, sampleTimes: out };
}

function buildInvalidInputReport({ mode, probe, includeDisabled, lods, sampleTimes, listErrors, gitHead, allRecords }) {
  const sortedErrors = [...listErrors].sort(
    (a, b) => compareStr(a.code, b.code) || compareStr(String(a.entryId ?? ''), String(b.entryId ?? '')) || compareStr(a.detail, b.detail)
  );
  const summary = summarizeReport([], sortedErrors, 0, new Set(), allRecords);
  const enabledCount = allRecords.filter((r) => r.enabled !== false).length;
  return {
    schemaVersion: SCHEMA_VERSION,
    tool: 'check-creature-actions',
    ok: false,
    status: 'invalid_input',
    exitCode: 2,
    baseline: {
      gitHead,
      manifestPackCount: allRecords.length,
      enabledPackCount: enabledCount,
      disabledPackCount: allRecords.length - enabledCount,
      snapshotStatus: 'missing_baseline_snapshot',
      snapshot: null,
    },
    scope: {
      mode: mode ?? null,
      probe: Boolean(probe),
      includeDisabled: Boolean(includeDisabled),
      lods,
      sampleTimes,
    },
    summary,
    listErrors: sortedErrors,
    entries: [],
    diff: null,
    routing: ROUTING_TABLE,
    notes: ['invalid_input_no_audit_performed'],
  };
}

/**
 * Run a strictly read-only creature action audit over the requested scope.
 *
 * @param {object} options
 * @param {'entry'|'assigned'|'inventory'} options.mode
 * @param {string|string[]} [options.entryIds]
 * @param {string|null} [options.packId]
 * @param {Array|object} [options.assigned]
 * @param {boolean} [options.probe=false]
 * @param {boolean} [options.includeDisabled=false]
 * @param {number[]} [options.lods=[0,1]]
 * @param {number[]} [options.sampleTimes=[0,0.25,0.65]]
 * @param {object|null} [options.baselineReport=null]
 * @param {Array|object|null} [options.baselineSnapshot=null]
 * @param {string} [options.repoRoot]
 * @param {Array<object>} [options.records]
 * @param {Function} [options.readDescriptor]
 * @param {Function} [options.loadCatalog]
 * @param {Function} [options.readSourceFile]
 * @param {Map|Record<string, object>} [options.provenanceByEntryId]
 * @param {object} [options.families]
 * @param {object} [options.activityMatrix]
 * @param {Array<object>} [options.bodyBindingDefinitions]
 * @param {string|null} [options.gitHead]
 * @returns {Promise<object>}
 */
export async function auditCreatureActions(options) {
  if (!isPlainObject(options)) {
    throw new TypeError('auditCreatureActions requires an options plain object');
  }
  const {
    mode,
    entryIds: rawEntryIds,
    packId: rawPackFilter = null,
    assigned: rawAssigned,
    probe = false,
    includeDisabled = false,
    lods: rawLods,
    sampleTimes: rawSampleTimes,
    baselineReport: rawBaselineReport = null,
    baselineSnapshot: rawBaselineSnapshot = null,
    repoRoot = DEFAULT_REPO_ROOT,
    records: injectedRecords,
    readDescriptor: injectedReadDescriptor,
    loadCatalog: injectedLoadCatalog,
    readSourceFile: injectedReadSourceFile,
    provenanceByEntryId,
    families = defaultFamilies,
    activityMatrix = defaultActivityMatrix,
    bodyBindingDefinitions = familyBindings,
    gitHead: injectedGitHead,
  } = options;

  const gitHead = readGitHead(repoRoot, injectedGitHead);
  const allRecords = Array.isArray(injectedRecords)
    ? injectedRecords
    : new PackRegistry().listAll();
  const recordByPackId = new Map(allRecords.map((r) => [r.packId, r]));

  const lodCheck = normalizeLods(rawLods);
  const timeCheck = normalizeSampleTimes(rawSampleTimes);
  const inputErrors = [];

  if (!['entry', 'assigned', 'inventory'].includes(mode)) {
    inputErrors.push(makeListError({
      code: probe ? 'probe_requires_scope' : 'invalid_mode',
      detail: probe
        ? '--probe requires an explicit scope (--entry, --assigned, or --inventory)'
        : 'mode must be one of entry, assigned, or inventory',
    }));
  }
  if (!lodCheck.ok) {
    inputErrors.push(makeListError({ code: 'invalid_lods', detail: lodCheck.detail }));
  }
  if (!timeCheck.ok) {
    inputErrors.push(makeListError({ code: 'invalid_sample_times', detail: timeCheck.detail }));
  }
  if (rawPackFilter !== null && rawPackFilter !== undefined) {
    const pc = validateIdentifier(rawPackFilter, 'packId');
    if (!pc.ok) {
      inputErrors.push(makeListError({ code: pc.code, packId: String(rawPackFilter), detail: pc.detail }));
    }
  }

  let baselineReport = null;
  if (rawBaselineReport !== null && rawBaselineReport !== undefined) {
    const check = validateBaselineReportData(rawBaselineReport);
    if (!check.ok) inputErrors.push(makeListError({ code: check.reason, detail: check.detail }));
    else baselineReport = check.report;
  }

  let baselineSnapshotIds = null;
  if (rawBaselineSnapshot !== null && rawBaselineSnapshot !== undefined) {
    const check = parseBaselineSnapshotData(rawBaselineSnapshot);
    if (!check.ok) inputErrors.push(makeListError({ code: check.reason, detail: check.detail }));
    else baselineSnapshotIds = check.ids;
  }

  if (inputErrors.length > 0) {
    return buildInvalidInputReport({
      mode,
      probe,
      includeDisabled,
      lods: lodCheck.ok ? lodCheck.lods : [],
      sampleTimes: timeCheck.ok ? timeCheck.sampleTimes : [],
      listErrors: inputErrors,
      gitHead,
      allRecords,
    });
  }

  const lods = lodCheck.lods;
  const sampleTimes = timeCheck.sampleTimes;
  const readText = injectedReadSourceFile ?? ((abs) => defaultReadTextFile(abs));
  const indexTextCache = new Map();
  const packProvCache = new Map();
  const loadedPacks = new Map();
  const listErrors = [];
  const entries = [];
  let hasInputLevelError = false;

  const allowedDisabledPackIds = new Set(
    includeDisabled ? allRecords.filter((r) => r.enabled === false).map((r) => r.packId) : []
  );
  const descriptorReader = createSafeDescriptorReader(
    injectedReadDescriptor ?? defaultReadDescriptor,
    repoRoot,
    allowedDisabledPackIds
  );

  const loadPackById = async (packId) => {
    if (loadedPacks.has(packId)) return loadedPacks.get(packId);
    const rec = recordByPackId.get(packId);
    if (!rec) return null;
    if (injectedLoadCatalog) {
      const cat = await injectedLoadCatalog([rec], descriptorReader);
      const pack = cat.descriptors.find((d) => d.packId === packId) ?? null;
      if (pack) loadedPacks.set(packId, pack);
      return pack;
    }
    const pack = await descriptorReader(rec);
    loadedPacks.set(packId, pack);
    return pack;
  };

  const getPackProvenance = (packId) => {
    if (packProvCache.has(packId)) return packProvCache.get(packId);
    const rec = recordByPackId.get(packId);
    const indexRel = recordToPackIndexRel(rec);
    if (!indexRel) {
      packProvCache.set(packId, null);
      return null;
    }
    let text = indexTextCache.get(indexRel);
    if (text === undefined) {
      text = readText(path.resolve(repoRoot, indexRel), indexRel, null);
      indexTextCache.set(indexRel, text);
    }
    if (typeof text !== 'string') {
      packProvCache.set(packId, null);
      return null;
    }
    const prov = parsePackProvenance(indexRel, text, (abs) => readText(abs, toPosix(path.relative(repoRoot, abs)), null), repoRoot);
    packProvCache.set(packId, prov);
    return prov;
  };

  const lookupInjectedProv = (entryId) => {
    if (!provenanceByEntryId) return null;
    if (provenanceByEntryId instanceof Map) return provenanceByEntryId.get(entryId) ?? null;
    if (isPlainObject(provenanceByEntryId) && hasOwn(provenanceByEntryId, entryId)) return provenanceByEntryId[entryId];
    return null;
  };

  const compiledBindings = compileBodyBindings(bodyBindingDefinitions);
  let nonCreatureMotionCount = 0;
  let requestedScopeSummary = null;
  const processedIds = new Set();

  const findEntryInPack = (pack, entryId) => {
    if (!pack || !Array.isArray(pack.entries)) return { matches: [] };
    const matches = pack.entries.filter((e) => (e?.assetId ?? e?.id) === entryId);
    return { matches };
  };

  if (mode === 'entry') {
    const rawList = Array.isArray(rawEntryIds) ? rawEntryIds : (rawEntryIds !== undefined ? [rawEntryIds] : []);
    if (rawList.length === 0) {
      return buildInvalidInputReport({
        mode,
        probe,
        includeDisabled,
        lods,
        sampleTimes,
        listErrors: [makeListError({ code: 'empty_scope', detail: '--entry requires at least one entry.id' })],
        gitHead,
        allRecords,
      });
    }
    const requested = [];
    const seen = new Set();
    for (let i = 0; i < rawList.length; i += 1) {
      const check = validateIdentifier(rawList[i], 'entryId');
      if (!check.ok) {
        hasInputLevelError = true;
        listErrors.push(makeListError({ code: check.code, entryId: String(rawList[i] ?? ''), detail: check.detail }));
        continue;
      }
      if (seen.has(check.value)) {
        hasInputLevelError = true;
        listErrors.push(makeListError({
          code: 'duplicate_requested_entry',
          entryId: check.value,
          detail: `Duplicate --entry "${check.value}"`,
        }));
        continue;
      }
      seen.add(check.value);
      requested.push(check.value);
    }
    if (hasInputLevelError) {
      return buildInvalidInputReport({ mode, probe, includeDisabled, lods, sampleTimes, listErrors, gitHead, allRecords });
    }
    requested.sort(compareStr);
    requestedScopeSummary = requested;

    for (let i = 0; i < requested.length; i += 1) {
      const entryId = requested[i];
      if (rawPackFilter) {
        const rec = recordByPackId.get(rawPackFilter);
        if (!rec) {
          listErrors.push(makeListError({
            code: 'unknown_pack',
            packId: rawPackFilter,
            entryId,
            detail: `Unknown packId "${rawPackFilter}"`,
          }));
          continue;
        }
        if (rec.enabled === false && !includeDisabled) {
          entries.push(makeUnloadedEntry({
            entryId,
            packId: rec.packId,
            record: rec,
            reason: 'disabled_pack',
            detail: `Pack "${rec.packId}" is disabled in manifest.json; pass --include-disabled to inspect`,
            probe,
          }));
          processedIds.add(entryId);
          continue;
        }
        const pack = await loadPackById(rec.packId);
        const { matches } = findEntryInPack(pack, entryId);
        if (matches.length === 0) {
          // Check whether entryId lives in a different pack (packId drift) via static narrowing.
          const others = locateCandidatePacksStatically(entryId, allRecords.filter((r) => r.packId !== rec.packId), repoRoot, (abs) => readText(abs), indexTextCache);
          let driftedPackId = null;
          for (const cand of others) {
            if (cand.enabled === false && !includeDisabled) {
              driftedPackId = cand.packId;
              break;
            }
            const cPack = await loadPackById(cand.packId);
            if (findEntryInPack(cPack, entryId).matches.length > 0) {
              driftedPackId = cand.packId;
              break;
            }
          }
          listErrors.push(makeListError({
            code: driftedPackId ? 'pack_id_drift' : 'unknown_entry',
            packId: rec.packId,
            entryId,
            actualPackId: driftedPackId,
            detail: driftedPackId
              ? `Entry "${entryId}" is not in "${rec.packId}"; found in "${driftedPackId}"`
              : `Entry "${entryId}" not found in pack "${rec.packId}"`,
          }));
          continue;
        }
        if (matches.length > 1) {
          listErrors.push(makeListError({
            code: 'duplicate_catalog_entry',
            packId: rec.packId,
            entryId,
            detail: `Pack "${rec.packId}" contains ${matches.length} duplicate entries for "${entryId}"`,
          }));
          continue;
        }
        const entry = matches[0];
        const cls = classifyCreature(rec.packId, entry);
        if (!cls.isCreature) {
          listErrors.push(makeListError({
            code: 'not_a_creature',
            packId: rec.packId,
            entryId,
            detail: `Entry "${entryId}" in "${rec.packId}" is not a world creature (baseClass=${entry.baseClass ?? 'unknown'}, route=${cls.route ?? 'none'})`,
          }));
          continue;
        }
        const prov = buildEntryProvenance({
          packId: rec.packId,
          record: rec,
          entry,
          packProv: getPackProvenance(rec.packId),
          injectedProvenance: lookupInjectedProv(entryId),
        });
        entries.push(auditSingleEntry({
          packId: rec.packId,
          record: rec,
          entry,
          provenance: prov,
          families,
          matrix: activityMatrix,
          compiledBindings,
          repoRoot,
          readText,
          probe,
          lods,
          sampleTimes,
        }));
        processedIds.add(entryId);
        continue;
      }

      // No --pack: narrow statically first so we do not eagerly import all 104 packs.
      const staticCandidates = locateCandidatePacksStatically(entryId, allRecords, repoRoot, (abs) => readText(abs), indexTextCache);
      const staticCandidateIds = new Set(staticCandidates.map((r) => r.packId));
      const candidates = staticCandidates.length > 0
        ? staticCandidates
        : ((injectedReadDescriptor || injectedLoadCatalog) ? allRecords : []);
      const found = [];
      for (let c = 0; c < candidates.length; c += 1) {
        const rec = candidates[c];
        if (rec.enabled === false && !includeDisabled) {
          if (staticCandidateIds.has(rec.packId)) {
            found.push({ record: rec, entry: null, disabled: true });
          }
          continue;
        }
        const pack = await loadPackById(rec.packId);
        const { matches } = findEntryInPack(pack, entryId);
        for (let m = 0; m < matches.length; m += 1) {
          found.push({ record: rec, entry: matches[m], disabled: false });
        }
      }

      if (found.length === 0) {
        listErrors.push(makeListError({
          code: 'unknown_entry',
          entryId,
          detail: `Entry "${entryId}" not found in manifest pack index lookup`,
        }));
        continue;
      }
      if (found.length > 1) {
        listErrors.push(makeListError({
          code: 'duplicate_catalog_entry',
          entryId,
          detail: `Ambiguous entry "${entryId}" matched ${found.length} records: ${sortedUnique(found.map((f) => f.record.packId)).join(', ')}`,
        }));
        continue;
      }
      const hit = found[0];
      if (hit.disabled) {
        entries.push(makeUnloadedEntry({
          entryId,
          packId: hit.record.packId,
          record: hit.record,
          reason: 'disabled_pack',
          detail: `Entry "${entryId}" belongs to disabled pack "${hit.record.packId}"; pass --include-disabled to inspect`,
          probe,
        }));
        processedIds.add(entryId);
        continue;
      }
      const cls = classifyCreature(hit.record.packId, hit.entry);
      if (!cls.isCreature) {
        listErrors.push(makeListError({
          code: 'not_a_creature',
          packId: hit.record.packId,
          entryId,
          detail: `Entry "${entryId}" in "${hit.record.packId}" is not a world creature (baseClass=${hit.entry.baseClass ?? 'unknown'}, route=${cls.route ?? 'none'})`,
        }));
        continue;
      }
      const prov = buildEntryProvenance({
        packId: hit.record.packId,
        record: hit.record,
        entry: hit.entry,
        packProv: getPackProvenance(hit.record.packId),
        injectedProvenance: lookupInjectedProv(entryId),
      });
      entries.push(auditSingleEntry({
        packId: hit.record.packId,
        record: hit.record,
        entry: hit.entry,
        provenance: prov,
        families,
        matrix: activityMatrix,
        compiledBindings,
        repoRoot,
        readText,
        probe,
        lods,
        sampleTimes,
      }));
      processedIds.add(entryId);
    }
  } else if (mode === 'assigned') {
    const parsed = parseAssignedData(rawAssigned);
    if (!parsed.ok) {
      return buildInvalidInputReport({
        mode,
        probe,
        includeDisabled,
        lods,
        sampleTimes,
        listErrors: parsed.errors,
        gitHead,
        allRecords,
      });
    }
    requestedScopeSummary = parsed.pairs;
    for (let i = 0; i < parsed.pairs.length; i += 1) {
      const { packId, entryId } = parsed.pairs[i];
      const rec = recordByPackId.get(packId);
      if (!rec) {
        listErrors.push(makeListError({
          code: 'unknown_pack',
          packId,
          entryId,
          detail: `Assigned packId "${packId}" is not registered in manifest.json`,
        }));
        continue;
      }
      if (rec.enabled === false && !includeDisabled) {
        entries.push(makeUnloadedEntry({
          entryId,
          packId,
          record: rec,
          reason: 'disabled_pack',
          detail: `Assigned pack "${packId}" is disabled; pass --include-disabled to inspect`,
          probe,
        }));
        processedIds.add(entryId);
        continue;
      }
      const pack = await loadPackById(packId);
      const { matches } = findEntryInPack(pack, entryId);
      if (matches.length === 0) {
        let driftedPackId = null;
        const otherRecords = allRecords.filter((r) => r.packId !== packId);
        const staticCandidates = locateCandidatePacksStatically(entryId, otherRecords, repoRoot, (abs) => readText(abs), indexTextCache, { creatureOnly: true });
        const staticCandidateIds = new Set(staticCandidates.map((r) => r.packId));
        const candidates = staticCandidates.length > 0
          ? staticCandidates
          : ((injectedReadDescriptor || injectedLoadCatalog) ? otherRecords : []);
        for (const cand of candidates) {
          if (cand.enabled === false && !includeDisabled) {
            if (staticCandidateIds.has(cand.packId)) {
              driftedPackId = cand.packId;
              break;
            }
            continue;
          }
          const cPack = await loadPackById(cand.packId);
          if (findEntryInPack(cPack, entryId).matches.length > 0) {
            driftedPackId = cand.packId;
            break;
          }
        }
        listErrors.push(makeListError({
          code: driftedPackId ? 'pack_id_drift' : 'unknown_entry',
          packId,
          entryId,
          actualPackId: driftedPackId,
          detail: driftedPackId
            ? `Assigned entry "${entryId}" drifted: expected pack "${packId}", actual pack "${driftedPackId}"`
            : `Assigned entry "${entryId}" not found in pack "${packId}"`,
        }));
        continue;
      }
      if (matches.length > 1) {
        listErrors.push(makeListError({
          code: 'duplicate_catalog_entry',
          packId,
          entryId,
          detail: `Pack "${packId}" contains ${matches.length} duplicate entries for "${entryId}"`,
        }));
        continue;
      }
      const entry = matches[0];
      const cls = classifyCreature(packId, entry);
      if (!cls.isCreature) {
        listErrors.push(makeListError({
          code: 'not_a_creature',
          packId,
          entryId,
          detail: `Assigned entry "${entryId}" in "${packId}" is not a world creature (baseClass=${entry.baseClass ?? 'unknown'}, route=${cls.route ?? 'none'})`,
        }));
        continue;
      }
      const prov = buildEntryProvenance({
        packId,
        record: rec,
        entry,
        packProv: getPackProvenance(packId),
        injectedProvenance: lookupInjectedProv(entryId),
      });
      entries.push(auditSingleEntry({
        packId,
        record: rec,
        entry,
        provenance: prov,
        families,
        matrix: activityMatrix,
        compiledBindings,
        repoRoot,
        readText,
        probe,
        lods,
        sampleTimes,
      }));
      processedIds.add(entryId);
    }
  } else {
    // mode === 'inventory': explicit full-catalog read via loadAssetCatalog (default no mesh builds).
    const targetRecords = rawPackFilter
      ? allRecords.filter((r) => r.packId === rawPackFilter)
      : allRecords.filter((r) => includeDisabled || r.enabled !== false);
    if (rawPackFilter && targetRecords.length === 0) {
      listErrors.push(makeListError({
        code: 'unknown_pack',
        packId: rawPackFilter,
        detail: `Unknown packId "${rawPackFilter}"`,
      }));
    } else {
      const enabledRecords = targetRecords.filter((r) => r.enabled !== false);
      const disabledRecords = targetRecords.filter((r) => r.enabled === false);
      const catalogDescriptors = [];
      if (enabledRecords.length > 0) {
        const loader = injectedLoadCatalog ?? loadAssetCatalog;
        try {
          const catalog = await loader(enabledRecords, descriptorReader);
          for (const d of catalog.descriptors) {
            catalogDescriptors.push(d);
            loadedPacks.set(d.packId, d);
          }
        } catch (err) {
          // If compileAssetRoutes threw on duplicate asset ID across packs, report deterministically.
          listErrors.push(makeListError({
            code: 'catalog_load_error',
            detail: err instanceof Error ? err.message : String(err),
          }));
          for (const rec of enabledRecords) {
            try {
              const pack = await loadPackById(rec.packId);
              if (pack && !catalogDescriptors.some((d) => d.packId === pack.packId)) {
                catalogDescriptors.push(pack);
              }
            } catch {
              // Keep going to surface duplicate IDs.
            }
          }
        }
      }
      if (includeDisabled) {
        for (const rec of disabledRecords) {
          const pack = await loadPackById(rec.packId);
          if (pack) catalogDescriptors.push(pack);
        }
        try {
          compileAssetRoutes(catalogDescriptors);
        } catch (err) {
          listErrors.push(makeListError({
            code: 'catalog_route_conflict',
            detail: err instanceof Error ? err.message : String(err),
          }));
        }
      } else if (rawPackFilter && disabledRecords.length > 0) {
        listErrors.push(makeListError({
          code: 'disabled_pack',
          packId: rawPackFilter,
          detail: `Pack "${rawPackFilter}" is disabled; pass --include-disabled to inspect`,
        }));
      }

      const seenCatalogIds = new Map();
      for (let p = 0; p < catalogDescriptors.length; p += 1) {
        const pack = catalogDescriptors[p];
        const rec = recordByPackId.get(pack.packId);
        const packProv = getPackProvenance(pack.packId);
        for (let e = 0; e < pack.entries.length; e += 1) {
          const entry = pack.entries[e];
          const entryId = entry?.assetId ?? entry?.id;
          if (!isNonEmptyString(entryId)) {
            listErrors.push(makeListError({
              code: 'missing_entry_id',
              packId: pack.packId,
              detail: `Entry at index ${e} in pack "${pack.packId}" lacks a valid id`,
            }));
            continue;
          }
          if (seenCatalogIds.has(entryId)) {
            listErrors.push(makeListError({
              code: 'duplicate_catalog_entry',
              packId: pack.packId,
              entryId,
              detail: `Duplicate catalog entry "${entryId}" in "${pack.packId}" (already seen in "${seenCatalogIds.get(entryId)}")`,
            }));
            continue;
          }
          seenCatalogIds.set(entryId, pack.packId);
          const cls = classifyCreature(pack.packId, entry);
          if (!cls.isCreature) {
            if (cls.hasMotion || entry.motionProfile) nonCreatureMotionCount += 1;
            continue;
          }
          const prov = buildEntryProvenance({
            packId: pack.packId,
            record: rec,
            entry,
            packProv,
            injectedProvenance: lookupInjectedProv(entryId),
          });
          entries.push(auditSingleEntry({
            packId: pack.packId,
            record: rec,
            entry,
            provenance: prov,
            families,
            matrix: activityMatrix,
            compiledBindings,
            repoRoot,
            readText,
            probe,
            lods,
            sampleTimes,
          }));
          processedIds.add(entryId);
        }
      }
      requestedScopeSummary = rawPackFilter ? { packId: rawPackFilter } : { catalog: includeDisabled ? 'enabled_and_disabled' : 'enabled_only' };
    }
  }

  entries.sort((a, b) => compareStr(a.entryId, b.entryId));
  listErrors.sort(
    (a, b) => compareStr(a.code, b.code) || compareStr(String(a.entryId ?? ''), String(b.entryId ?? '')) || compareStr(a.detail, b.detail)
  );

  if (entries.length === 0 && listErrors.length === 0) {
    listErrors.push(makeListError({
      code: 'empty_scope',
      detail: 'Audit matched zero creature entries; empty sets never pass',
    }));
  }

  let snapshotInfo = null;
  let snapshotStatus = 'missing_baseline_snapshot';
  if (baselineSnapshotIds !== null) {
    const snapSet = new Set(baselineSnapshotIds);
    const currSet = new Set(entries.map((e) => e.entryId));
    const missingIds = baselineSnapshotIds.filter((id) => !currSet.has(id)).sort(compareStr);
    const addedIds = [...currSet].filter((id) => !snapSet.has(id)).sort(compareStr);
    snapshotStatus = missingIds.length === 0 && addedIds.length === 0 ? 'exact_match' : 'diff_detected';
    snapshotInfo = {
      expectedCount: baselineSnapshotIds.length,
      matchedCount: baselineSnapshotIds.length - missingIds.length,
      missingIds,
      addedIds,
    };
  }

  const loadedPackIds = new Set(loadedPacks.keys());
  const summary = summarizeReport(entries, listErrors, nonCreatureMotionCount, loadedPackIds, allRecords);
  const enabledPackCount = allRecords.filter((r) => r.enabled !== false).length;
  const expansionRec = recordByPackId.get(EXPANSION_PACK_ID);

  const notes = [];
  if (!probe) notes.push('no_meshes_built_without_probe');
  if (snapshotStatus === 'missing_baseline_snapshot') {
    notes.push('missing_baseline_snapshot: pass --baseline-snapshot <file> with a frozen ID set; never slice the first 337 entries after enabling expansion packs');
  }
  if (summary.unloadedPackCount > 0) {
    notes.push(`unloaded_packs_not_inspected: ${summary.unloadedPackCount}`);
  }
  notes.sort(compareStr);

  const hasFailures = summary.totalEntries === 0
    || summary.failed > 0
    || summary.listErrorCount > 0
    || (probe && summary.unprobedEntries > 0);

  const report = {
    schemaVersion: SCHEMA_VERSION,
    tool: 'check-creature-actions',
    ok: !hasFailures,
    status: hasFailures ? 'failed' : 'passed',
    exitCode: hasFailures ? 1 : 0,
    baseline: {
      gitHead,
      manifestPackCount: allRecords.length,
      enabledPackCount,
      disabledPackCount: allRecords.length - enabledPackCount,
      expansionPack: {
        packId: EXPANSION_PACK_ID,
        present: Boolean(expansionRec),
        enabled: expansionRec ? expansionRec.enabled !== false : false,
        loaded: loadedPackIds.has(EXPANSION_PACK_ID),
      },
      snapshotStatus,
      snapshot: snapshotInfo,
    },
    scope: {
      mode,
      requested: requestedScopeSummary,
      packFilter: rawPackFilter ?? null,
      probe: Boolean(probe),
      includeDisabled: Boolean(includeDisabled),
      lods,
      sampleTimes,
    },
    summary,
    listErrors,
    entries,
    diff: null,
    routing: ROUTING_TABLE,
    notes,
  };

  if (baselineReport !== null) {
    report.diff = compareReports(baselineReport, report);
  }

  return report;
}

/**
 * Format a creature action audit report as deterministic plain text for stdout.
 *
 * @param {object} report
 * @returns {string}
 */
export function formatCreatureActionReport(report) {
  if (!report || typeof report !== 'object') return 'creature-actions: empty report';
  const s = report.summary ?? {};
  const b = report.baseline ?? {};
  const sc = report.scope ?? {};
  const lines = [
    `creature-actions | status=${report.status} exitCode=${report.exitCode} mode=${sc.mode ?? 'none'} probe=${Boolean(sc.probe)} git=${b.gitHead ?? 'unknown'}`,
    `catalog | manifestPacks=${b.manifestPackCount ?? 0} enabled=${b.enabledPackCount ?? 0} disabled=${b.disabledPackCount ?? 0} loaded=${s.loadedPackCount ?? 0} snapshot=${b.snapshotStatus ?? 'unknown'}`,
    `summary | entries=${s.totalEntries ?? 0} passed=${s.passed ?? 0} failed=${s.failed ?? 0} unverified=${s.unverified ?? 0} probed=${s.probedEntries ?? 0} unprobed=${s.unprobedEntries ?? 0} collapsedOverrides=${s.collapsedOverrideSources ?? 0}`,
    `cohorts | enabledLegacy=${s.cohorts?.enabledLegacy ?? 0} expansion=${s.cohorts?.expansion ?? 0} disabledOther=${s.cohorts?.disabledOther ?? 0} unloaded=${s.cohorts?.unloaded ?? 0} nonCreatureMotion=${s.nonCreatureMotionCount ?? 0}`,
    `buckets | core_driver=${s.buckets?.core_driver ?? 0} calibration=${s.buckets?.calibration ?? 0} asset_rework=${s.buckets?.asset_rework ?? 0} identity_or_unverified=${s.buckets?.identity_or_unverified ?? 0}`,
  ];

  if (b.snapshot) {
    lines.push(
      `snapshot | expected=${b.snapshot.expectedCount} matched=${b.snapshot.matchedCount} missing=${b.snapshot.missingIds.length} added=${b.snapshot.addedIds.length}`
    );
  }
  if (report.diff) {
    lines.push(
      `diff | vs=${report.diff.baselineGitHead ?? 'unknown'} retested=${report.diff.retestedIds.length} added=${report.diff.addedIds.length} removed=${report.diff.removedIds.length} fixed=${report.diff.fixedFindings.length} new=${report.diff.newFindings.length} unchanged=${report.diff.unchangedFindingCount}`
    );
  }

  for (const err of Array.isArray(report.listErrors) ? report.listErrors : []) {
    lines.push(`LIST_ERROR [${err.bucket}] ${err.code} pack=${err.packId ?? '-'} entry=${err.entryId ?? '-'} | ${err.detail}`);
  }

  for (const entry of Array.isArray(report.entries) ? report.entries : []) {
    const fam = entry.family?.id ?? (entry.packLoaded === false ? 'unloaded' : 'non_family');
    const src = entry.provenance?.finalSource ?? 'none';
    const ov = entry.provenance?.overridden ? ` overridden(sources=${entry.provenance.deduplicatedSourceCount})` : '';
    const ears = entry.ears?.status === 'unverified'
      ? `unverified:${entry.ears.reason}`
      : (entry.ears?.status ?? 'unverified');
    const route = entry.primaryBucket ?? 'none';
    lines.push(
      `ENTRY ${entry.entryId} | status=${entry.status} pack=${entry.packId} family=${fam} probe=${entry.evidence?.probe?.status ?? 'unverified'} ears=${ears} route=${route} source=${src}${ov}`
    );
    for (const f of entry.findings ?? []) {
      const lodTag = f.lod === null || f.lod === undefined ? 'static' : `LOD${f.lod}`;
      const lineTag = f.line === null || f.line === undefined ? '' : `:${f.line}`;
      lines.push(`  - ${f.severity.toUpperCase()} [${f.bucket}] ${f.code} (${lodTag}${lineTag}) ${f.detail}`);
    }
  }

  for (const note of Array.isArray(report.notes) ? report.notes : []) {
    lines.push(`NOTE ${note}`);
  }
  return lines.join('\n');
}
