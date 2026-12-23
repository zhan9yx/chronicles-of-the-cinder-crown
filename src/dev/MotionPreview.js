import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { getProvenLegacyWrappers } from '../content/packs/index.js';
import { resolveAppendages } from '../core/creature_motion/AppendageChains.js';
import { actionKey, actionNames } from '../core/creature_motion/CreatureActions.js';
import { creatureVocabulary } from '../core/creature_motion/CreatureVocabulary.js';
import {
  PRESENTATION_MODES,
  isMigratedV2Action,
  resolveMotionPosturePreview,
  sampleTimelineCombatPhaseV2,
} from '../core/creature_motion/MotionProgramRuntime.js';
import { variantNames } from '../core/creature_motion/MotionVariants.js';

const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const EMPTY_ARRAY = Object.freeze([]);
const EMPTY_OBJECT = Object.freeze({});
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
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
  chains: EMPTY_ARRAY,
  intactChains: EMPTY_ARRAY,
  brokenChains: EMPTY_ARRAY,
  bones: EMPTY_ARRAY,
  intactBones: EMPTY_ARRAY,
  brokenBones: EMPTY_ARRAY,
  gaps: EMPTY_ARRAY,
});
const LEGACY_SLOTS = Object.freeze(['idle', 'walk', 'run', 'attack', 'special']);
const LEGACY_SLOT_SET = new Set(LEGACY_SLOTS);
const LEGACY_SPECIAL_SET = new Set(['fly', 'scuttle', 'roll', 'pulse']);
const COMPOSITE_CHAINS = new Set(['legs', 'hind_legs', 'arms', 'ears', 'wings']);
const POSTURE_KEYS = new Set(['crouch', 'sit', 'lie_down']);
const LOCOMOTION_PREVIEW_KEYS = new Set([
  'walk',
  'walk_cycle',
  'quadruped_walk',
  'humanoid_walk',
  'avian_stride_walk',
  'trot',
  'quadruped_trot',
  'canter',
  'run',
  'humanoid_run',
  'gallop',
  'gallop_bound',
  'quadruped_gallop_transverse',
  'quadruped_gallop_rotary',
  'rotary_gallop',
  'bound',
]);
const PRESENTATION_MODE_CHOICES = Object.freeze([
  Object.freeze({ id: PRESENTATION_MODES.IN_PLACE, label: '原地' }),
  Object.freeze({ id: PRESENTATION_MODES.TREADMILL, label: '跑步机' }),
  Object.freeze({ id: PRESENTATION_MODES.REAL_MOVE, label: '实走' }),
]);
const GAUGE_ANCHOR_BY_KEY = Object.freeze({ sit: 'seat', lie_down: 'back' });
const POSTURE_PREVIEW_TIMING = Object.freeze({ enter: 1, hold: 2, exit: 1, duration: 4 });
const DEFAULT_LOOP_TIMING = Object.freeze({ enter: 0, hold: 2, exit: 0, duration: 2 });
const ONCE_REST_SEC = 0.24;

const PROBE_GAUGE_SURFACE = Object.freeze({
  at: Object.freeze([0, 0.4, 0]),
  normal: Object.freeze([0, 1, 0]),
  forward: Object.freeze([0, 0, 1]),
  previewGauge: true,
  previewOnly: true,
  kind: 'preview_gauge',
});

const LABELS = Object.freeze({
  ...actionNames,
  ...variantNames,
  ...creatureVocabulary.labels,
});

const REASON_LABELS = Object.freeze({
  unknown_action: '未知动作',
  invalid_handle: '无效模型句柄',
  invalid_request: '无效动作键',
  dangerous_key: '非法键名',
  invalid_binding: '无效绑定描述',
  invalid_context: '无效预览上下文',
  invalid_alias: '无效别名',
  alias_cycle: '别名循环',
  alias_shadows_standard: '别名覆盖标准键',
  override_shadows_standard: '覆盖标准键',
  unregistered_implementation: '未绑定求解器',
  unproven_wrapper: '旧包装缺少证明',
  not_available: '句柄未提供',
  missing_base_clip: '缺少基底动作',
  incompatible_archetype: '体型原型不匹配',
  incompatible_environment: '环境不匹配',
  missing_preset: '缺少步态或姿态标定',
  missing_hearing: '缺少听觉配置',
  missing_independent_ears: '缺少独立双耳骨',
  missing_hand_action: '缺少手持动作配置',
  incompatible_hand_action: '手持武器类别不匹配',
  missing_chain: '缺少必要骨链',
  missing_joint: '缺少必要关节',
  missing_joints: '缺少验证所需的骨骼数据',
  missing_parent: '骨骼缺少有效父节点',
  parent_cycle: '骨骼父子关系成环',
  invalid_chain: '骨链声明无效',
  coverage_mismatch: '附肢链覆盖不一致',
  duplicate_bone: '附肢链存在重复骨骼',
  side_mismatch: '附肢链混用左右侧骨骼',
  empty_bone: '骨骼缺少实体几何',
  broken_chain: '骨链父子关系断裂',
  duplicate_bilateral_bone: '左右侧共用同一骨骼',
  broken_limb: '对应部位已受损',
  missing_hand: '缺少可用手臂',
  hand_occupied: '手部已被占用',
  missing_anchor: '缺少必要锚点',
  missing_socket: '缺少装备挂点',
  missing_equipment: '缺少所需装备',
  unauthorized_skill: '缺少已授权技能',
  missing_surface: '缺少支撑面，需开启量具模式',
  invalid_surface: '支撑面参数无效',
  preview_only_surface: '临时量具仅用于预览',
  missing_target: '缺少可见目标',
  target_not_visible: '目标不可见',
  target_not_public: '目标缺少公开证据',
  target_unreachable: '目标超出可达范围',
  missing_source: '缺少有效刺激源',
  missing_food: '缺少食物证据',
  missing_support: '缺少支撑证据',
  missing_load: '缺少负载证据',
  missing_landing: '缺少落点证据',
  missing_evidence: '缺少公开证据',
  missing_timeline: '缺少有效时序',
  invalid_timeline: '时序参数无效',
  timeline_cancelled: '时序已取消',
  invalid_phase: '相位参数无效',
  invalid_base_clip: '基底动作无效',
  disposed_handle: '模型句柄已销毁',
});

const CONTEXT_FIELDS = Object.freeze([
  'environment',
  'surface',
  'target',
  'targetLocal',
  'targetId',
  'anchorId',
  'targetVisible',
  'targetLost',
  'sourceLost',
  'isPublic',
  'publicEvidence',
  'reachable',
  'hasFood',
  'hasSupport',
  'ceilingSupport',
  'webAnchor',
  'nest',
  'load',
  'hasLoad',
  'harness',
  'landing',
  'landingPoint',
  'displacementReceipt',
  'prop',
  'skillId',
  'timeline',
  'phase',
  'stage',
  'u',
  'phaseOffset',
  'phaseRad',
]);

function isPlainRecord(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (typeof value.then === 'function') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function isSafeKey(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value && !DANGEROUS_KEYS.has(value);
}

function readProvenLegacyWrappers(handle) {
  if (!handle || typeof handle !== 'object') return null;
  const proven = getProvenLegacyWrappers(handle);
  if (!isPlainRecord(proven)) return null;
  const out = {};
  let hasAny = false;
  for (const [k, v] of Object.entries(proven)) {
    if (!isSafeKey(k) || !isPlainRecord(v) || v.verified !== true || typeof v.target !== 'string') continue;
    out[k] = { verified: true, target: v.target };
    hasAny = true;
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
  if (isPlainRecord(node)) return node;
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

function unwrapJointRef(node) {
  if (!node || typeof node !== 'object') return null;
  if (!hasOwnAccessor(node, 'sourceNode') && node.sourceNode && typeof node.sourceNode === 'object') {
    return node.sourceNode;
  }
  return node;
}

function collectLegacyWrappers(sources) {
  const out = {};
  for (const src of sources) {
    if (!isPlainRecord(src)) continue;
    for (const [k, v] of Object.entries(src)) {
      if (isSafeKey(k)) out[k] = v;
    }
  }
  return out;
}

function isGaugeSurface(surface) {
  return Boolean(
    surface &&
      typeof surface === 'object' &&
      (surface.previewGauge === true || surface.kind === 'preview_gauge')
  );
}

function isHandleDisposed(handle) {
  if (!handle || typeof handle !== 'object') return false;
  if (handle.disposed === true) return true;
  if (typeof handle.isDisposed === 'function') return Boolean(handle.isDisposed());
  return false;
}

function isPositiveFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

function isNonNegativeFinite(value) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function makeTiming(enter, hold, exit) {
  const duration = Number((enter + hold + exit).toFixed(6));
  return Object.freeze({ enter, hold, exit, duration });
}

function makeDiagnostic({
  key,
  canonicalKey = null,
  slot = 'extra',
  reason,
  fallback = null,
  missing = null,
  previewOnly = false,
  requiresGauge = false,
}) {
  const keyText = typeof key === 'string' ? key : String(key ?? '');
  const label = REASON_LABELS[reason] ?? '动作不可用';
  return Object.freeze({
    key: keyText,
    canonicalKey: isSafeKey(canonicalKey) ? canonicalKey : null,
    slot,
    reason,
    fallback: isSafeKey(fallback) ? fallback : null,
    ...(Array.isArray(missing) && missing.length ? { missing: Object.freeze([...missing]) } : {}),
    previewOnly: Boolean(previewOnly),
    requiresGauge: Boolean(requiresGauge),
    label,
    detail: `${keyText} [${reason}]`,
  });
}

function addTokens(target, source) {
  if (!source) return;
  if (Array.isArray(source) || source instanceof Set) {
    for (const item of source) {
      if (isSafeKey(item)) target.add(item);
      else if (isPlainRecord(item)) {
        const cls = isSafeKey(item.weaponClass) ? item.weaponClass : isSafeKey(item.kind) ? item.kind : null;
        if (cls) target.add(cls);
      }
    }
    return;
  }
  if (isPlainRecord(source)) {
    if (Array.isArray(source.confirmed)) {
      for (const item of source.confirmed) {
        if (isSafeKey(item)) target.add(item);
      }
      return;
    }
    for (const [k, v] of Object.entries(source)) {
      if (v && isSafeKey(k)) target.add(k);
    }
  }
}

function isStandardAliasIdentical(alias, target) {
  return hasOwn(creatureVocabulary.aliases, alias) && creatureVocabulary.aliases[alias] === target;
}

function collectSafeAliases(sources, addDiagnostic) {
  const merged = Object.create(null);
  for (const src of sources) {
    if (!isPlainRecord(src)) continue;
    for (const k of DANGEROUS_KEYS) {
      if (hasOwn(src, k)) {
        addDiagnostic(makeDiagnostic({ key: k, slot: 'alias', reason: 'dangerous_key' }));
      }
    }
    for (const [alias, target] of Object.entries(src)) {
      if (!isSafeKey(alias)) {
        addDiagnostic(makeDiagnostic({
          key: alias,
          slot: 'alias',
          reason: typeof alias === 'string' && DANGEROUS_KEYS.has(alias) ? 'dangerous_key' : 'invalid_alias',
        }));
        continue;
      }
      if (!isSafeKey(target)) {
        addDiagnostic(makeDiagnostic({
          key: alias,
          slot: 'alias',
          reason: typeof target === 'string' && DANGEROUS_KEYS.has(target) ? 'dangerous_key' : 'invalid_alias',
        }));
        continue;
      }
      // BodyBindings echoes the 4 standard aliases into actions.aliases; omit
      // identical copies so CreatureVocabulary does not flag them as shadows,
      // while keeping conflicting overrides so they remain rejected.
      if (isStandardAliasIdentical(alias, target)) continue;
      merged[alias] = target;
    }
  }

  const safe = {};
  const rejected = new Set();
  for (const alias of Object.keys(merged)) {
    const check = creatureVocabulary.resolveAlias(alias, merged);
    if (!check.ok) {
      rejected.add(alias);
      addDiagnostic(makeDiagnostic({
        key: alias,
        slot: 'alias',
        reason: check.reason,
      }));
      continue;
    }
    safe[alias] = merged[alias];
  }
  return { safe, rejected };
}

function normalizeJoints(rawJoints, bodyBinding) {
  const src = rawJoints !== undefined && rawJoints !== null ? rawJoints : bodyBinding?.joints;
  if (src === undefined || src === null) {
    return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: false };
  }
  let hasDuplicateEars = false;
  let hasDuplicateArms = false;
  const checkBilateralRefs = (lookup) => {
    const earL = unwrapJointRef(lookup('ear_L'));
    const earR = unwrapJointRef(lookup('ear_R'));
    if (earL && earR && earL === earR) hasDuplicateEars = true;
    const armLU = unwrapJointRef(lookup('arm_L_upper'));
    const armRU = unwrapJointRef(lookup('arm_R_upper'));
    const armLL = unwrapJointRef(lookup('arm_L_lower'));
    const armRL = unwrapJointRef(lookup('arm_R_lower'));
    if ((armLU && armRU && armLU === armRU) || (armLL && armRL && armLL === armRL)) {
      hasDuplicateArms = true;
    }
  };

  if (src instanceof Map) {
    if (Object.getPrototypeOf(src) !== Map.prototype || Reflect.ownKeys(src).length !== 0) {
      return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
    }
    const out = {};
    for (const [name, node] of Map.prototype.entries.call(src)) {
      if (!isSafeKey(name)) continue;
      out[name] = preserveJointNode(node);
    }
    checkBilateralRefs((k) => Map.prototype.get.call(src, k));
    return { joints: out, hasDuplicateEars, hasDuplicateArms, invalid: false };
  }

  if (Array.isArray(src)) {
    if (Object.getPrototypeOf(src) !== Array.prototype) {
      return { joints: src, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
    }
    const out = [];
    const byName = new Map();
    for (let i = 0; i < src.length; i += 1) {
      const key = String(i);
      const desc = Object.getOwnPropertyDescriptor(src, key);
      if (!desc || desc.get || desc.set || !desc.enumerable) {
        return { joints: src, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
      }
      const item = desc.value;
      if (isSafeKey(item)) {
        out.push(item);
      } else if (item && typeof item === 'object' && !Array.isArray(item)) {
        const preserved = preserveJointNode(item);
        out.push(preserved);
        if (!hasOwnAccessor(item, 'name') && isSafeKey(item.name) && !byName.has(item.name)) {
          byName.set(item.name, item);
        }
      }
    }
    checkBilateralRefs((k) => byName.get(k));
    return { joints: out, hasDuplicateEars, hasDuplicateArms, invalid: false };
  }

  if (src instanceof Set) {
    if (Object.getPrototypeOf(src) !== Set.prototype || Reflect.ownKeys(src).length !== 0) {
      return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
    }
    const out = [];
    const byName = new Map();
    for (const item of Set.prototype.values.call(src)) {
      if (isSafeKey(item)) {
        out.push(item);
      } else if (item && typeof item === 'object' && !Array.isArray(item)) {
        out.push(preserveJointNode(item));
        if (!hasOwnAccessor(item, 'name') && isSafeKey(item.name) && !byName.has(item.name)) {
          byName.set(item.name, item);
        }
      }
    }
    checkBilateralRefs((k) => byName.get(k));
    return { joints: out, hasDuplicateEars, hasDuplicateArms, invalid: false };
  }

  if (typeof src === 'object') {
    const keys = Reflect.ownKeys(src);
    const out = {};
    for (let i = 0; i < keys.length; i += 1) {
      const name = keys[i];
      if (typeof name !== 'string' || DANGEROUS_KEYS.has(name)) {
        return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
      }
      const desc = Object.getOwnPropertyDescriptor(src, name);
      if (!desc || desc.get || desc.set) {
        return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
      }
      if (!desc.enumerable) continue;
      if (!isSafeKey(name)) continue;
      out[name] = preserveJointNode(desc.value);
    }
    checkBilateralRefs((k) => (hasOwn(out, k) ? out[k] : undefined));
    return { joints: out, hasDuplicateEars, hasDuplicateArms, invalid: false };
  }

  return { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true };
}

function normalizeChains(rawChains, isCompiledBodyBinding, skeleton, hasDuplicateArms, hasDuplicateEars) {
  const brokenSet = new Set(Array.isArray(skeleton?.brokenChains) ? skeleton.brokenChains : EMPTY_ARRAY);
  const dupSet = new Set(Array.isArray(skeleton?.duplicateBilateral) ? skeleton.duplicateBilateral : EMPTY_ARRAY);
  let hasAny = false;
  let invalidAppendages = false;
  const out = {};

  if (isPlainRecord(rawChains)) {
    const keys = Reflect.ownKeys(rawChains);
    for (let i = 0; i < keys.length; i += 1) {
      const name = keys[i];
      if (typeof name !== 'string') continue;
      if (name === 'appendages') {
        const desc = Object.getOwnPropertyDescriptor(rawChains, 'appendages');
        if (!desc || desc.get || desc.set || !desc.enumerable) {
          invalidAppendages = true;
          continue;
        }
        // Never skip or coerce chains.appendages; resolveAppendages owns proof semantics.
        out.appendages = desc.value;
        hasAny = true;
        continue;
      }
      if (!isSafeKey(name)) continue;
      const desc = Object.getOwnPropertyDescriptor(rawChains, name);
      if (!desc || !desc.enumerable || desc.get || desc.set) continue;
      const value = desc.value;
      // Compiled BodyBindings concatenates left and right bones under composite
      // keys (legs/hind_legs/arms/ears/wings). CreatureVocabulary checks each
      // array entry as a linear parent-child chain, so drop valid concatenated
      // pairs and let CreatureVocabulary verify via the individual chains/joints.
      if (isCompiledBodyBinding && COMPOSITE_CHAINS.has(name) && Array.isArray(value)) {
        if (brokenSet.has(name) || dupSet.has(name)) {
          out[name] = false;
          hasAny = true;
        }
        continue;
      }
      out[name] = value;
      hasAny = true;
    }
  }

  if (hasDuplicateArms) {
    out.arm_L = false;
    out.arm_R = false;
    hasAny = true;
  }
  if (hasDuplicateEars) {
    out.ears = false;
    hasAny = true;
  }
  return { chains: hasAny ? out : undefined, invalidAppendages };
}

function hasPostureAnchor(handle, bodyBinding, key) {
  const needed = hasOwn(GAUGE_ANCHOR_BY_KEY, key) ? GAUGE_ANCHOR_BY_KEY[key] : null;
  if (!needed) return false;
  const anchorAliases = isPlainRecord(handle?.anchorAliases)
    ? handle.anchorAliases
    : isPlainRecord(bodyBinding?.anchorAliases)
      ? bodyBinding.anchorAliases
      : null;
  const sources = [
    handle?.resolvedMotionFit?.anchors,
    handle?.motionFit?.anchors,
    handle?.anchors,
    bodyBinding?.anchors,
    bodyBinding?.motionFit?.anchors,
  ];
  for (const list of sources) {
    if (!Array.isArray(list)) continue;
    for (const entry of list) {
      const id = isSafeKey(entry) ? entry : isPlainRecord(entry) && isSafeKey(entry.id) ? entry.id : null;
      if (!id) continue;
      if (id === needed) return true;
      if (anchorAliases && hasOwn(anchorAliases, id) && !(needed === 'seat' && id === 'saddle')) {
        if (anchorAliases[id] === needed) return true;
      }
    }
  }
  return false;
}

function buildVocabBinding(handle, bodyBinding, options, safeAliases) {
  const isCompiledBody = Boolean(bodyBinding && isPlainRecord(bodyBinding.skeleton));
  const entryId = isSafeKey(handle.assetId)
    ? handle.assetId
    : isSafeKey(handle.id)
      ? handle.id
      : isSafeKey(bodyBinding?.entryId)
        ? bodyBinding.entryId
        : undefined;
  const archetype = handle.archetype ?? bodyBinding?.rigArchetype ?? bodyBinding?.archetype ?? handle.motionProfile?.archetype;
  const special = isSafeKey(handle.special)
    ? handle.special
    : Array.isArray(handle.clips) && isSafeKey(handle.clips[4])
      ? handle.clips[4]
      : isSafeKey(bodyBinding?.special)
        ? bodyBinding.special
        : undefined;
  const variants = isPlainRecord(handle.variants)
    ? handle.variants
    : isPlainRecord(bodyBinding?.actions?.variants)
      ? bodyBinding.actions.variants
      : undefined;
  const handleFit = handle.resolvedMotionFit ?? handle.motionFit;
  const motionFit = isPlainRecord(handleFit)
    ? handleFit
    : isPlainRecord(bodyBinding?.motionFit)
      ? bodyBinding.motionFit
      : undefined;

  const hasAvailableList = Array.isArray(handle.availableActions)
    || Array.isArray(bodyBinding?.actions?.available)
    || Array.isArray(bodyBinding?.actions?.standard);
  const availableBase = new Set();
  if (Array.isArray(handle.availableActions)) {
    addTokens(availableBase, handle.availableActions);
  } else if (bodyBinding?.actions) {
    addTokens(availableBase, bodyBinding.actions.available);
    addTokens(availableBase, bodyBinding.actions.standard);
  }
  if (!hasAvailableList && Array.isArray(handle.clips)) {
    addTokens(availableBase, handle.clips);
  }
  // Canonicalize the 4 standard CreatureActions aliases (matching phase2Wire)
  // so legacy rigs listing e.g. `bite` without `attack_bite` still resolve.
  for (const token of [...availableBase]) {
    if (creatureVocabulary.categoryOf(token) === 'alias') {
      const aliased = creatureVocabulary.resolveAlias(token);
      if (aliased.ok && creatureVocabulary.isBase(aliased.key)) {
        availableBase.add(aliased.key);
      }
    }
  }

  const implementations = new Set();
  if (typeof handle.animate === 'function') implementations.add('base');
  if (variants?.hearing) implementations.add('hearing');
  if (variants?.handAction) implementations.add('hand_action');
  if (handle.fitted || (motionFit && handle.fitted !== false)) {
    implementations.add('fitted_motion');
    implementations.add('posture_cycle');
  }
  if (handle.motionProfile) implementations.add('driver_idle');
  addTokens(implementations, handle.implementations);
  addTokens(implementations, handle.solvers);
  addTokens(implementations, handle.capabilities?.implementations);
  addTokens(implementations, bodyBinding?.implementations);
  addTokens(implementations, bodyBinding?.capabilities?.implementations);
  addTokens(implementations, options.implementations);
  addTokens(implementations, options.solvers);
  addTokens(implementations, options.binding?.implementations);
  addTokens(implementations, options.binding?.capabilities?.implementations);

  const optJointsField = readOwnDataField(options.binding, 'joints');
  const handleJointsField = readOwnDataField(handle, 'joints');
  const bodyJointsField = readOwnDataField(bodyBinding, 'joints');
  const invalidJointsField =
    (optJointsField.present && !optJointsField.ok) ||
    (!optJointsField.present && handleJointsField.present && !handleJointsField.ok) ||
    (!optJointsField.present && !handleJointsField.present && bodyJointsField.present && !bodyJointsField.ok);
  const rawJoints = invalidJointsField
    ? undefined
    : optJointsField.present && optJointsField.value !== undefined
      ? optJointsField.value
      : handleJointsField.present
        ? handleJointsField.value
        : undefined;
  const jointInfo = invalidJointsField
    ? { joints: undefined, hasDuplicateEars: false, hasDuplicateArms: false, invalid: true }
    : normalizeJoints(rawJoints, bodyBinding);
  const { joints, hasDuplicateEars, hasDuplicateArms } = jointInfo;

  const optChainsField = readOwnDataField(options.binding, 'chains');
  const handleChainsField = readOwnDataField(handle, 'chains');
  const bodyChainsField = readOwnDataField(bodyBinding, 'chains');
  const rawChainsSource = optChainsField.present && (!optChainsField.ok || optChainsField.value !== undefined)
    ? 'options'
    : handleChainsField.present && (!handleChainsField.ok || handleChainsField.value !== undefined)
      ? 'handle'
      : bodyChainsField.present && (!bodyChainsField.ok || bodyChainsField.value !== undefined)
        ? 'bodyBinding'
        : null;
  const activeChainsField = rawChainsSource === 'options'
    ? optChainsField
    : rawChainsSource === 'handle'
      ? handleChainsField
      : rawChainsSource === 'bodyBinding'
        ? bodyChainsField
        : { present: false, ok: true, value: undefined };
  const rawChains = activeChainsField.ok && isPlainRecord(activeChainsField.value)
    ? activeChainsField.value
    : undefined;
  const usingCompiledBodyChains = isCompiledBody && rawChains !== undefined && rawChains === bodyBinding.chains;
  const compiledSkeleton = usingCompiledBodyChains ? bodyBinding.skeleton : undefined;
  const { chains, invalidAppendages: invalidChainsAppendages } = normalizeChains(
    rawChains,
    usingCompiledBodyChains,
    bodyBinding?.skeleton,
    hasDuplicateArms,
    hasDuplicateEars
  );

  const optAppField = readOwnDataField(options.binding, 'appendageChains');
  const handleAppField = readOwnDataField(handle, 'appendageChains');
  const bodyAppField = readOwnDataField(bodyBinding, 'appendageChains');
  const appField = optAppField.present && (!optAppField.ok || optAppField.value !== undefined)
    ? optAppField
    : rawChainsSource === 'options'
      ? { present: false, ok: true, value: undefined }
      : handleAppField.present && (!handleAppField.ok || handleAppField.value !== undefined)
        ? handleAppField
        : rawChainsSource === 'handle'
          ? { present: false, ok: true, value: undefined }
          : bodyAppField.present && (!bodyAppField.ok || bodyAppField.value !== undefined)
            ? bodyAppField
            : { present: false, ok: true, value: undefined };
  const appendageChains = appField.present && appField.ok && appField.value !== undefined ? appField.value : undefined;
  const invalidAppendageAccessor =
    jointInfo.invalid ||
    (activeChainsField.present && !activeChainsField.ok) ||
    invalidChainsAppendages ||
    (appField.present && !appField.ok);
  const hasExplicitAppendageDecl = Boolean(
    (isPlainRecord(rawChains) && hasOwn(rawChains, 'appendages')) ||
      (appField.present && (!appField.ok || (appField.value !== undefined && appField.value !== null))) ||
      (compiledSkeleton && Array.isArray(compiledSkeleton.brokenChains) && compiledSkeleton.brokenChains.includes('appendages'))
  );

  const equipmentSrc = options.equipment !== undefined
    ? options.equipment
    : options.context?.equipment !== undefined
      ? options.context.equipment
      : options.binding?.equipment !== undefined
        ? options.binding.equipment
        : handle.equipment !== undefined
          ? handle.equipment
          : bodyBinding?.equipment;
  const equipmentSet = new Set();
  addTokens(equipmentSet, equipmentSrc);

  const authSrc = options.authorizedSkills !== undefined
    ? options.authorizedSkills
    : options.context?.authorizedSkills !== undefined
      ? options.context.authorizedSkills
      : options.binding?.authorizedSkills !== undefined
        ? options.binding.authorizedSkills
        : handle.authorizedSkills !== undefined
          ? handle.authorizedSkills
          : bodyBinding?.authorizedSkills;
  const authSet = new Set();
  addTokens(authSet, authSrc);

  const brokenSrc = options.brokenParts !== undefined
    ? options.brokenParts
    : options.context?.brokenParts !== undefined
      ? options.context.brokenParts
      : options.binding?.brokenParts !== undefined
        ? options.binding.brokenParts
        : handle.brokenParts !== undefined
          ? handle.brokenParts
          : bodyBinding?.brokenParts;
  const brokenList = [];
  if (Array.isArray(brokenSrc) || brokenSrc instanceof Set) {
    for (const part of brokenSrc) {
      if (isSafeKey(part)) brokenList.push(part);
    }
  }

  const occupiedSrc = options.occupiedHands !== undefined
    ? options.occupiedHands
    : options.context?.occupiedHands !== undefined
      ? options.context.occupiedHands
      : options.binding?.occupiedHands !== undefined
        ? options.binding.occupiedHands
        : handle.occupiedHands !== undefined
          ? handle.occupiedHands
          : bodyBinding?.occupiedHands;

  const sockets = [];
  const pushSockets = (list) => {
    if (!Array.isArray(list) && !(list instanceof Set)) return;
    for (const item of list) sockets.push(item);
  };
  pushSockets(handle.sockets);
  pushSockets(bodyBinding?.sockets);
  pushSockets(options.binding?.sockets);

  const anchors = [];
  const pushAnchors = (list) => {
    if (!Array.isArray(list) && !(list instanceof Set)) return;
    for (const item of list) anchors.push(item);
  };
  pushAnchors(handle.anchors);
  pushAnchors(bodyBinding?.anchors);
  pushAnchors(options.binding?.anchors);

  const anchorAliases = isPlainRecord(options.binding?.anchorAliases)
    ? options.binding.anchorAliases
    : isPlainRecord(handle.anchorAliases)
      ? handle.anchorAliases
      : isPlainRecord(bodyBinding?.anchorAliases)
        ? bodyBinding.anchorAliases
        : undefined;

  const explicitLegacyWrappers = collectLegacyWrappers([
    bodyBinding?.legacyWrappers,
    handle.legacyWrappers,
    options.binding?.legacyWrappers,
    options.legacyWrappers,
  ]);
  const legacyWrappers = collectLegacyWrappers([
    readProvenLegacyWrappers(handle),
    explicitLegacyWrappers,
  ]);
  const hasExplicitPulseOverride = hasOwn(explicitLegacyWrappers, 'pulse');

  const customMappings = isPlainRecord(options.binding?.actions?.mappings)
    ? options.binding.actions.mappings
    : isPlainRecord(bodyBinding?.actions?.mappings)
      ? bodyBinding.actions.mappings
      : undefined;

  const independentEars = hasDuplicateEars
    ? false
    : options.binding?.independentEars !== undefined
      ? options.binding.independentEars
      : handle.independentEars !== undefined
        ? handle.independentEars
        : bodyBinding?.independentEars;

  const orientedTorso = options.binding?.orientedTorso !== undefined
    ? options.binding.orientedTorso
    : handle.orientedTorso !== undefined
      ? handle.orientedTorso
      : bodyBinding?.orientedTorso;

  const wearable = isPlainRecord(options.binding?.wearable)
    ? options.binding.wearable
    : isPlainRecord(handle.wearable)
      ? handle.wearable
      : isPlainRecord(bodyBinding?.wearable)
        ? bodyBinding.wearable
        : undefined;

  const appendageProof = invalidAppendageAccessor
    ? INVALID_APPENDAGE_PROOF
    : resolveAppendages({
        ...(joints !== undefined ? { joints } : {}),
        ...(chains !== undefined ? { chains } : {}),
        ...(appendageChains !== undefined ? { appendageChains } : {}),
        ...(compiledSkeleton !== undefined ? { skeleton: compiledSkeleton } : {}),
        ...(brokenList.length ? { brokenParts: brokenList } : {}),
      });

  const binding = {
    ...(entryId ? { entryId } : {}),
    ...(isSafeKey(archetype) ? { archetype } : {}),
    ...(special ? { special } : {}),
    ...(hasAvailableList ? { availableActions: [...availableBase] } : {}),
    implementations: [...implementations],
    ...(variants ? { variants } : {}),
    ...(motionFit ? { motionFit } : {}),
    ...(joints !== undefined ? { joints } : {}),
    ...(chains !== undefined ? { chains } : {}),
    ...(appendageChains !== undefined ? { appendageChains } : {}),
    ...(compiledSkeleton !== undefined ? { skeleton: compiledSkeleton } : {}),
    ...(anchors.length ? { anchors } : {}),
    ...(anchorAliases ? { anchorAliases } : {}),
    ...(sockets.length ? { sockets } : {}),
    ...(wearable ? { wearable } : {}),
    ...(equipmentSet.size ? { equipment: [...equipmentSet] } : {}),
    ...(authSet.size ? { authorizedSkills: [...authSet] } : {}),
    ...(brokenList.length ? { brokenParts: brokenList } : {}),
    ...(occupiedSrc !== undefined ? { occupiedHands: occupiedSrc } : {}),
    ...(independentEars !== undefined ? { independentEars } : {}),
    ...(orientedTorso !== undefined ? { orientedTorso } : {}),
    ...(Object.keys(legacyWrappers).length ? { legacyWrappers } : {}),
    ...(Object.keys(safeAliases).length ? { aliases: safeAliases } : {}),
    ...(customMappings ? { actions: { mappings: customMappings } } : {}),
  };
  if (invalidAppendageAccessor) {
    Object.defineProperty(binding, 'appendageChains', {
      enumerable: true,
      get() {
        return undefined;
      },
    });
  }

  return {
    binding,
    special: special ?? 'special',
    variants,
    motionFit,
    implementations,
    equipmentSet,
    customMappings: customMappings ?? EMPTY_OBJECT,
    hasAvailableList,
    appendageProof,
    hasExplicitAppendageDecl,
    hasExplicitPulseOverride,
  };
}

function buildVocabContext(options) {
  const ctx = {};
  if (isPlainRecord(options.context)) {
    for (const field of CONTEXT_FIELDS) {
      if (hasOwn(options.context, field) && options.context[field] !== undefined) {
        ctx[field] = options.context[field];
      }
    }
  }
  for (const field of CONTEXT_FIELDS) {
    if (hasOwn(options, field) && options[field] !== undefined) {
      ctx[field] = options[field];
    }
  }
  return ctx;
}

function buildPreviewTimeline(timing, elapsedSec, skillId) {
  const startMs = 0;
  const activeAtMs = Math.round(timing.enter * 1000);
  const recoverAtMs = Math.round((timing.enter + timing.hold) * 1000);
  const endMs = Math.max(recoverAtMs, Math.round(timing.duration * 1000));
  const clampedSec = Math.max(0, Math.min(elapsedSec, endMs / 1000));
  const elapsedMs = Math.round(clampedSec * 1000);
  return Object.freeze({
    startMs,
    activeAtMs,
    recoverAtMs,
    endMs: endMs > startMs ? endMs : startMs + 1,
    elapsedMs,
    previewOnly: true,
    kind: 'preview_timeline',
    ...(isSafeKey(skillId) ? { skillId } : {}),
  });
}

function readAttackTiming(handle, customMapping, entry) {
  const profile = handle?.motionProfile;
  const custom = customMapping?.timing;
  const windup = isPositiveFinite(profile?.windup)
    ? profile.windup
    : isPositiveFinite(custom?.windup)
      ? custom.windup
      : entry?.timing?.enter ?? 0.4;
  const strike = isPositiveFinite(profile?.strike)
    ? profile.strike
    : isPositiveFinite(custom?.strike)
      ? custom.strike
      : entry?.timing?.hold ?? 0.19;
  const recovery = isPositiveFinite(profile?.recovery)
    ? profile.recovery
    : isPositiveFinite(custom?.recovery)
      ? custom.recovery
      : entry?.timing?.exit ?? 0.48;
  return makeTiming(windup, strike, recovery);
}

function resolveChoiceRouteMeta(key, routeCtx) {
  const recommendedPresentationMode = LOCOMOTION_PREVIEW_KEYS.has(key)
    ? PRESENTATION_MODES.TREADMILL
    : PRESENTATION_MODES.IN_PLACE;
  if (!routeCtx?.motionProgram) {
    return {
      route: 'legacy',
      isV2Migrated: false,
      legacyOverrideSkipped: false,
      recommendedPresentationMode,
    };
  }
  const migrated = isMigratedV2Action(routeCtx.motionProgram, key, {
    topology: routeCtx.topology,
    speciesId: routeCtx.speciesId,
    archetype: routeCtx.archetype,
    preset: routeCtx.preset,
    preferV2Posture: routeCtx.preferV2Posture === true,
  });
  return {
    route: migrated ? 'v2' : 'legacy',
    isV2Migrated: migrated,
    legacyOverrideSkipped: migrated,
    recommendedPresentationMode,
  };
}

function makeChoice({
  key,
  label,
  baseClip,
  category,
  group,
  solver,
  mode,
  timing,
  channels = EMPTY_ARRAY,
  slot,
  previewOnly = false,
  requiresGauge = false,
  reason = null,
  fallback = null,
  resolvedFrom = null,
  usesPreviewTimeline = false,
  route = 'legacy',
  isV2Migrated = false,
  legacyOverrideSkipped = false,
  recommendedPresentationMode = PRESENTATION_MODES.IN_PLACE,
}) {
  return Object.freeze({
    key,
    label,
    baseClip,
    category,
    group,
    solver,
    mode,
    timing,
    channels: Array.isArray(channels) ? Object.freeze([...channels]) : EMPTY_ARRAY,
    slot,
    previewOnly: Boolean(previewOnly),
    requiresGauge: Boolean(requiresGauge),
    route: route === 'v2' ? 'v2' : 'legacy',
    isV2Migrated: Boolean(isV2Migrated),
    legacyOverrideSkipped: Boolean(legacyOverrideSkipped),
    recommendedPresentationMode,
    ...(reason ? { reason } : {}),
    ...(isSafeKey(fallback) ? { fallback } : {}),
    ...(isSafeKey(resolvedFrom) && resolvedFrom !== key ? { resolvedFrom } : {}),
    ...(usesPreviewTimeline ? { usesPreviewTimeline: true } : {}),
  });
}

function labelForKey(key, customMappings) {
  if (hasOwn(customMappings, key) && isSafeKey(customMappings[key]?.label)) {
    return customMappings[key].label;
  }
  if (hasOwn(LABELS, key)) return LABELS[key];
  return null;
}

function hasAnyWingAndNeck(binding) {
  const chains = binding.chains;
  if (chains) {
    const hasWing = chains.wings === true || (Array.isArray(chains.wings) && chains.wings.length >= 2)
      || (chains.wing_L && chains.wing_R);
    const hasNeck = Boolean(chains.neck);
    if (hasWing && hasNeck) return true;
  }
  if (binding.joints && typeof binding.joints === 'object') {
    const names = [];
    if (Array.isArray(binding.joints)) {
      for (let i = 0; i < binding.joints.length; i += 1) {
        const desc = Object.getOwnPropertyDescriptor(binding.joints, String(i));
        if (!desc || desc.get || desc.set || !desc.enumerable) continue;
        const item = desc.value;
        if (typeof item === 'string') names.push(item);
        else if (item && typeof item === 'object' && !hasOwnAccessor(item, 'name') && typeof item.name === 'string') {
          names.push(item.name);
        }
      }
    } else if (binding.joints instanceof Map) {
      for (const k of Map.prototype.keys.call(binding.joints)) {
        if (typeof k === 'string') names.push(k);
      }
    } else if (binding.joints instanceof Set) {
      for (const item of Set.prototype.values.call(binding.joints)) {
        if (typeof item === 'string') names.push(item);
        else if (item && typeof item === 'object' && !hasOwnAccessor(item, 'name') && typeof item.name === 'string') {
          names.push(item.name);
        }
      }
    } else {
      for (const k of Reflect.ownKeys(binding.joints)) {
        if (typeof k === 'string' && !hasOwnAccessor(binding.joints, k)) names.push(k);
      }
    }
    const hasL = names.some((n) => /^wing_L(_|$)/.test(n));
    const hasR = names.some((n) => /^wing_R(_|$)/.test(n));
    const hasNeck = names.some((n) => n === 'neck' || /^neck_/.test(n));
    return hasL && hasR && hasNeck;
  }
  return false;
}

function buildAvatarPreview(handle) {
  const clips = Array.isArray(handle.clips) ? handle.clips : LEGACY_SLOTS;
  const special = isSafeKey(handle.special) ? handle.special : (isSafeKey(clips[4]) ? clips[4] : 'special');
  const seen = new Set();
  const primary = [];
  for (let i = 0; i < 5; i += 1) {
    const raw = clips[i] ?? 'special';
    const resolved = actionKey(raw, special);
    const clip = resolved === 'attack' ? handle.variants?.attack ?? resolved : resolved;
    if (handle.variants?.handAction && (clip === 'attack_claw_l' || clip === 'attack_claw_r')) continue;
    if (seen.has(clip)) continue;
    seen.add(clip);
    const entry = creatureVocabulary.get(clip);
    primary.push(makeChoice({
      key: clip,
      label: (hasOwn(LABELS, clip) ? LABELS[clip] : null) ?? (hasOwn(LABELS, raw) ? LABELS[raw] : null) ?? '特技',
      baseClip: entry?.baseClip ?? clip,
      category: entry?.category ?? 'base',
      group: entry?.group ?? 'core_slot',
      solver: entry?.solver ?? 'base',
      mode: entry?.mode ?? (clip === 'attack' || clip === 'special' ? 'once' : 'loop'),
      timing: entry?.timing ?? DEFAULT_LOOP_TIMING,
      channels: entry?.channels ?? EMPTY_ARRAY,
      slot: 'primary',
    }));
  }
  return Object.freeze({
    primary: Object.freeze(primary),
    extra: EMPTY_ARRAY,
    gaugeOnly: EMPTY_ARRAY,
    diagnostics: EMPTY_ARRAY,
    aliases: EMPTY_OBJECT,
    gaugeMode: false,
  });
}

/**
 * Resolves the playable preview clips for a built exhibit handle using
 * `creatureVocabulary`, preserving the five legacy primary slots and the
 * legacy avatar branch. Deduplicates standard and handle aliases, reports
 * unknown or rejected keys explicitly in `diagnostics`, and keeps posture
 * actions without a real surface gated behind `gaugeMode`.
 */
export function previewClips(handle, rawOptions) {
  if (!handle || typeof handle !== 'object') {
    return Object.freeze({
      primary: EMPTY_ARRAY,
      extra: EMPTY_ARRAY,
      gaugeOnly: EMPTY_ARRAY,
      diagnostics: Object.freeze([makeDiagnostic({ key: '', slot: 'handle', reason: 'invalid_handle' })]),
      aliases: EMPTY_OBJECT,
      gaugeMode: false,
    });
  }

  // Avatar controls preserve their exact five-slot + avatarLabels contract.
  if (handle.avatar) return buildAvatarPreview(handle);

  const diagnostics = [];
  const diagKeys = new Set();
  const addDiagnostic = (diag) => {
    const id = `${diag.key}|${diag.reason}`;
    if (diagKeys.has(id)) return;
    diagKeys.add(id);
    diagnostics.push(diag);
  };

  if (isHandleDisposed(handle)) {
    addDiagnostic(makeDiagnostic({ key: handle.assetId ?? '', slot: 'handle', reason: 'disposed_handle' }));
  }

  const options = isPlainRecord(rawOptions) ? rawOptions : EMPTY_OBJECT;
  if (rawOptions !== undefined && rawOptions !== null && !isPlainRecord(rawOptions)) {
    addDiagnostic(makeDiagnostic({ key: 'options', slot: 'context', reason: 'invalid_context' }));
  }

  const gaugeMode = options.gaugeMode === true
    || (options.gaugeMode !== false && options.allowPreviewGauge === true);

  const bodyBinding = isPlainRecord(options.bodyBinding)
    ? options.bodyBinding
    : isPlainRecord(options.binding?.skeleton)
      ? options.binding
      : isPlainRecord(handle.bodyBinding)
        ? handle.bodyBinding
        : null;

  const { safe: safeAliases, rejected: rejectedAliases } = collectSafeAliases(
    [bodyBinding?.actions?.aliases, handle.actionAliases, options.binding?.aliases, options.aliases],
    addDiagnostic
  );

  const built = buildVocabBinding(handle, bodyBinding, options, safeAliases);
  const {
    binding,
    special,
    variants,
    motionFit,
    implementations,
    equipmentSet,
    customMappings,
    appendageProof,
    hasExplicitAppendageDecl,
    hasExplicitPulseOverride,
  } = built;
  if (
    hasExplicitAppendageDecl &&
    !appendageProof.ok &&
    appendageProof.reason &&
    appendageProof.reason !== 'missing_chain' &&
    appendageProof.reason !== 'broken_limb'
  ) {
    addDiagnostic(makeDiagnostic({ key: 'appendages', slot: 'chain', reason: appendageProof.reason }));
  }
  const baseContext = buildVocabContext(options);
  const hasExplicitSurface = baseContext.surface !== undefined && baseContext.surface !== null;
  if (hasExplicitSurface && isGaugeSurface(baseContext.surface)) {
    baseContext.allowPreviewGauge = gaugeMode;
  }
  const hasExplicitTimeline = baseContext.timeline !== undefined && baseContext.timeline !== null;
  const requireTimeline = options.requireTimeline === true;
  const motionProgram = options.motionProgram ?? handle.motionProgram ?? null;
  const routeCtx = {
    motionProgram,
    topology: options.topology ?? handle.topology ?? undefined,
    speciesId: options.speciesId ?? handle.speciesId ?? binding.entryId ?? undefined,
    assetId: handle.assetId,
    archetype: binding.archetype,
    preset: motionFit?.preset,
    speciesTaxonomy: handle.speciesTaxonomy,
    preferV2Posture: !gaugeMode && Boolean(options.preferV2Posture),
  };

  const seen = new Set();
  const seenPostures = new Map();
  const postureIdentity = activity => resolveMotionPosturePreview(motionProgram, {
    ...routeCtx,
    activity,
    environment: options.environment,
  })?.identity;
  const gaugeSeen = new Set();
  const activeAliases = {};
  const primary = [];
  const extra = [];
  const gaugeOnly = [];
  let attackRemap = null;

  const resolveForPreview = (key, extraCtx) => {
    const ctx = extraCtx ? { ...baseContext, ...extraCtx } : baseContext;
    return creatureVocabulary.resolve({ key, binding, context: ctx });
  };

  // 1. Preserve the five familiar primary slots, deduplicating by canonical action.
  const clips = Array.isArray(handle.clips) ? handle.clips : LEGACY_SLOTS;
  for (let i = 0; i < 5; i += 1) {
    const raw = clips[i] ?? 'special';
    if (!isSafeKey(raw)) {
      addDiagnostic(makeDiagnostic({
        key: raw,
        slot: 'primary',
        reason: typeof raw === 'string' && DANGEROUS_KEYS.has(raw) ? 'dangerous_key' : 'invalid_request',
      }));
      continue;
    }
    if (rejectedAliases.has(raw)) continue;

    let candidate = actionKey(raw, special);
    if (!isSafeKey(candidate)) {
      addDiagnostic(makeDiagnostic({
        key: raw,
        slot: 'primary',
        reason: typeof candidate === 'string' && DANGEROUS_KEYS.has(candidate) ? 'dangerous_key' : 'invalid_request',
      }));
      continue;
    }
    if (hasOwn(safeAliases, candidate)) {
      const aliased = creatureVocabulary.resolveAlias(candidate, safeAliases);
      if (!aliased.ok) {
        addDiagnostic(makeDiagnostic({ key: raw, slot: 'primary', reason: aliased.reason }));
        continue;
      }
      candidate = aliased.key;
    }

    let resolvedFrom = raw !== candidate && raw !== 'special' ? raw : null;
    let res = null;
    if (candidate === 'attack' && isSafeKey(variants?.attack)) {
      const variantRes = resolveForPreview(variants.attack);
      if (variantRes.ok) {
        attackRemap = variantRes.key;
        candidate = variantRes.key;
        res = variantRes;
      } else {
        addDiagnostic(makeDiagnostic({
          key: variants.attack,
          canonicalKey: variantRes.canonicalKey ?? variants.attack,
          slot: 'primary',
          reason: variantRes.reason,
          fallback: variantRes.fallback ?? 'attack',
          missing: variantRes.missing,
        }));
      }
    }

    if (variants?.handAction && (candidate === 'attack_claw_l' || candidate === 'attack_claw_r')) {
      continue;
    }
    if (seen.has(candidate)) {
      if (resolvedFrom) activeAliases[resolvedFrom] = candidate;
      continue;
    }

    const isLegacyCore = LEGACY_SLOT_SET.has(candidate);
    const isLegacySpecial =
      LEGACY_SPECIAL_SET.has(candidate) &&
      (candidate !== 'pulse' || (binding.archetype === 'slime_elemental' && !hasExplicitPulseOverride));
    const isLegacyWrapper = creatureVocabulary.categoryOf(candidate) === 'legacy_wrapper';
    const isKnownVocab = creatureVocabulary.isKnown(candidate);
    const isCustom = hasOwn(customMappings, candidate);

    if (!isLegacyCore && !isLegacySpecial && !isKnownVocab && !isCustom) {
      addDiagnostic(makeDiagnostic({ key: candidate, slot: 'primary', reason: 'unknown_action' }));
      continue;
    }

    if (!res && (isCustom || (isLegacyWrapper && !isLegacySpecial))) {
      const checkedRes = resolveForPreview(candidate);
      if (!checkedRes.ok) {
        addDiagnostic(makeDiagnostic({
          key: candidate,
          canonicalKey: checkedRes.canonicalKey ?? candidate,
          slot: 'primary',
          reason: checkedRes.reason,
          fallback: checkedRes.fallback,
          missing: checkedRes.missing,
        }));
        continue;
      }
      res = checkedRes;
    }

    const entry = creatureVocabulary.get(candidate);
    const label = labelForKey(candidate, customMappings) ?? (hasOwn(LABELS, raw) ? LABELS[raw] : null);
    if (!label) {
      addDiagnostic(makeDiagnostic({ key: candidate, slot: 'primary', reason: 'unknown_action' }));
      continue;
    }

    const posture = postureIdentity(candidate);
    if (posture && seenPostures.has(posture)) continue;
    if (posture) seenPostures.set(posture, candidate);
    seen.add(candidate);
    if (resolvedFrom) activeAliases[resolvedFrom] = candidate;
    primary.push(makeChoice({
      key: candidate,
      label,
      baseClip: res?.baseClip ?? entry?.baseClip ?? candidate,
      category: res?.category ?? entry?.category ?? (isLegacySpecial ? 'legacy_special' : 'base'),
      group: entry?.group ?? 'core_slot',
      solver: res?.solver ?? entry?.solver ?? 'base',
      mode: res?.mode ?? entry?.mode ?? 'loop',
      timing: res?.timing ?? entry?.timing ?? DEFAULT_LOOP_TIMING,
      channels: res?.channels ?? entry?.channels ?? EMPTY_ARRAY,
      slot: 'primary',
      resolvedFrom,
      ...resolveChoiceRouteMeta(candidate, routeCtx),
    }));
  }

  // 2. Collect non-primary candidates in deterministic order.
  const candidates = [];
  const queued = new Set();
  const enqueue = (key, source) => {
    const tag = typeof key === 'string' ? `s:${key}` : `o:${String(key)}`;
    if (queued.has(tag)) return;
    queued.add(tag);
    candidates.push({ key, source });
  };

  if (Array.isArray(handle.availableActions)) {
    for (const key of handle.availableActions) enqueue(key, 'available');
  }
  if (Array.isArray(variants?.clips)) {
    for (const key of variants.clips) enqueue(key, 'variant');
  }

  if (motionFit?.preset === 'ungulate') {
    enqueue('trot', 'conditional');
    enqueue('gallop', 'conditional');
  }
  if (motionFit?.preset === 'humanoid') {
    enqueue('crouch', 'conditional');
    if (hasPostureAnchor(handle, bodyBinding, 'sit')) enqueue('sit', 'conditional');
    if (hasPostureAnchor(handle, bodyBinding, 'lie_down')) enqueue('lie_down', 'conditional');
  }
  if (implementations.has('driver_idle') && hasAnyWingAndNeck(binding)) {
    enqueue('preen', 'conditional');
  }

  if (implementations.has('equipment')) {
    if (equipmentSet.has('bow')) enqueue('draw_bow', 'equipment');
    if (equipmentSet.has('shield')) enqueue('guard_shield', 'equipment');
  }

  for (const key of Object.keys(customMappings)) {
    enqueue(key, 'custom');
  }

  if (Array.isArray(options.candidates)) {
    for (const key of options.candidates) enqueue(key, 'candidate');
  }

  const recordGaugeOnly = (choice) => {
    if (gaugeSeen.has(choice.key)) return;
    gaugeSeen.add(choice.key);
    gaugeOnly.push(choice);
  };

  for (const { key: raw, source } of candidates) {
    if (!isSafeKey(raw)) {
      addDiagnostic(makeDiagnostic({
        key: raw,
        slot: source,
        reason: typeof raw === 'string' && DANGEROUS_KEYS.has(raw) ? 'dangerous_key' : 'invalid_request',
      }));
      continue;
    }
    if (rejectedAliases.has(raw)) continue;

    if (raw === 'special') {
      if (seen.has(special)) continue;
    }

    let step = raw === 'special' ? special : raw;
    if (step === 'attack' && attackRemap) {
      if (seen.has(attackRemap)) continue;
    }

    const aliasRes = creatureVocabulary.resolveAlias(step, safeAliases);
    if (!aliasRes.ok) {
      addDiagnostic(makeDiagnostic({ key: raw, slot: source, reason: aliasRes.reason }));
      continue;
    }
    let canonical = aliasRes.key;
    if (canonical === 'attack' && attackRemap) canonical = attackRemap;

    if (variants?.handAction && (canonical === 'attack_claw_l' || canonical === 'attack_claw_r')) {
      continue;
    }
    if (seen.has(canonical)) {
      if (raw !== canonical && raw !== 'special' && raw !== 'attack') {
        activeAliases[raw] = canonical;
      }
      continue;
    }

    const vocabEntry = creatureVocabulary.get(canonical);
    const isEquipPrimitive = vocabEntry?.solver === 'equipment';
    let usesPreviewTimeline = false;
    let extraCtx = null;

    if (isEquipPrimitive && !hasExplicitTimeline && !requireTimeline) {
      extraCtx = { timeline: buildPreviewTimeline(vocabEntry.timing, 0, baseContext.skillId) };
      usesPreviewTimeline = true;
    }

    const res = resolveForPreview(canonical, extraCtx);
    if (res.ok) {
      const label = labelForKey(res.key, customMappings);
      if (!label) {
        addDiagnostic(makeDiagnostic({ key: res.key, slot: source, reason: 'unknown_action' }));
        continue;
      }
      if (seen.has(res.key)) {
        if (raw !== res.key && raw !== 'special' && raw !== 'attack') {
          activeAliases[raw] = res.key;
        }
        continue;
      }
      const posture = postureIdentity(res.key);
      if (posture && seenPostures.has(posture)) {
        activeAliases[res.key] = seenPostures.get(posture);
        continue;
      }
      if (posture) seenPostures.set(posture, res.key);
      const isGaugeBacked = Boolean(res.previewOnly);
      seen.add(res.key);
      if (raw !== res.key && raw !== 'special' && raw !== 'attack') {
        activeAliases[raw] = res.key;
      }
      const choice = makeChoice({
        key: res.key,
        label,
        baseClip: res.baseClip,
        category: res.category,
        group: vocabEntry?.group ?? (hasOwn(customMappings, res.key) ? 'custom' : res.category),
        solver: res.solver,
        mode: res.mode,
        timing: res.timing,
        channels: res.channels,
        slot: 'extra',
        previewOnly: isGaugeBacked,
        requiresGauge: isGaugeBacked && hasOwn(GAUGE_ANCHOR_BY_KEY, res.key),
        resolvedFrom: raw !== res.key ? raw : null,
        usesPreviewTimeline,
        ...resolveChoiceRouteMeta(res.key, routeCtx),
      });
      extra.push(choice);
      if (choice.requiresGauge) recordGaugeOnly(choice);
      continue;
    }

    // Surface-gated posture actions (`sit`, `lie_down`) appear only in gauge
    // mode when no real surface is provided, and are rejected when a preview
    // gauge surface is passed without `gaugeMode` / `allowPreviewGauge`.
    if (
      hasOwn(GAUGE_ANCHOR_BY_KEY, canonical) &&
      (res.reason === 'missing_surface' || res.reason === 'preview_only_surface')
    ) {
      const gaugeProbe = creatureVocabulary.resolve({
        key: canonical,
        binding,
        context: { ...baseContext, surface: PROBE_GAUGE_SURFACE, allowPreviewGauge: true },
      });
      if (gaugeProbe.ok) {
        const label = labelForKey(gaugeProbe.key, customMappings) ?? gaugeProbe.key;
        const gaugeChoice = makeChoice({
          key: gaugeProbe.key,
          label,
          baseClip: gaugeProbe.baseClip,
          category: gaugeProbe.category,
          group: vocabEntry?.group ?? 'posture',
          solver: gaugeProbe.solver,
          mode: gaugeProbe.mode,
          timing: gaugeProbe.timing,
          channels: gaugeProbe.channels,
          slot: 'extra',
          previewOnly: true,
          requiresGauge: true,
          reason: res.reason,
          fallback: res.fallback,
          resolvedFrom: raw !== gaugeProbe.key ? raw : null,
        });
        recordGaugeOnly(gaugeChoice);
        if (gaugeMode && !seen.has(gaugeProbe.key)) {
          seen.add(gaugeProbe.key);
          if (raw !== gaugeProbe.key) activeAliases[raw] = gaugeProbe.key;
          extra.push(gaugeChoice);
          continue;
        }
        addDiagnostic(makeDiagnostic({
          key: raw,
          canonicalKey: gaugeProbe.key,
          slot: source,
          reason: res.reason,
          fallback: res.fallback,
          previewOnly: true,
          requiresGauge: true,
        }));
        continue;
      }
    }

    addDiagnostic(makeDiagnostic({
      key: raw,
      canonicalKey: res.canonicalKey ?? (canonical !== raw ? canonical : null),
      slot: source,
      reason: res.reason,
      fallback: res.fallback,
      missing: res.missing,
      previewOnly: res.reason === 'preview_only_surface',
    }));
  }

  // Expose verified handle/binding aliases whose canonical target is playable.
  for (const alias of Object.keys(safeAliases)) {
    if (hasOwn(activeAliases, alias)) continue;
    const resolved = creatureVocabulary.resolveAlias(alias, safeAliases);
    if (resolved.ok && seen.has(resolved.key)) {
      activeAliases[alias] = resolved.key;
    }
  }

  return Object.freeze({
    primary: Object.freeze(primary),
    extra: Object.freeze(extra),
    gaugeOnly: Object.freeze(gaugeOnly),
    diagnostics: Object.freeze(diagnostics),
    aliases: Object.freeze(activeAliases),
    gaugeMode,
    presentationModes: PRESENTATION_MODE_CHOICES,
  });
}

// A measuring surface in local metres, strictly marked as preview-only and
// never a production seat licence or item slot.
export function postureGauge(handle, group, key, onDispose) {
  if (!handle || typeof handle !== 'object' || !group || typeof group.add !== 'function') return undefined;
  if ((handle.resolvedMotionFit ?? handle.motionFit)?.preset !== 'humanoid' || !hasOwn(GAUGE_ANCHOR_BY_KEY, key)) return undefined;
  const bodyBinding = isPlainRecord(handle.bodyBinding) ? handle.bodyBinding : null;
  if (!hasPostureAnchor(handle, bodyBinding, key)) return undefined;
  const minY = handle.bounds?.min?.y;
  const maxY = handle.bounds?.max?.y;
  if (!Number.isFinite(minY) || !Number.isFinite(maxY) || maxY <= minY) return undefined;

  const h = maxY - minY;
  const lying = key === 'lie_down';
  const height = h * (lying ? 0.22 : 0.26);
  const geo = new BoxGeometry(h * (lying ? 0.54 : 0.34), height, h * (lying ? 1.24 : 0.32));
  const material = new MeshStandardMaterial({ color: 0x746655, roughness: 0.86 });
  material.userData = { ...material.userData, previewGauge: true, previewOnly: true };
  const mesh = new Mesh(geo, material);
  mesh.position.set(0, height / 2, lying ? 0 : -0.07 * h);
  mesh.name = 'posture_gauge';
  mesh.userData = {
    ...mesh.userData,
    previewGauge: true,
    previewOnly: true,
    kind: 'preview_gauge',
    postureKey: key,
    label: '临时量具仅用于预览',
  };
  group.add(mesh);

  // Context loss and page hide can detach the exhibit directly through the
  // gallery cache. An inspection aid must never be cached with that exhibit.
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    group.removeEventListener?.('removed', dispose);
    if (typeof mesh.removeFromParent === 'function') mesh.removeFromParent();
    else group.remove?.(mesh);
    geo.dispose();
    material.dispose();
    onDispose?.();
  }
  group.addEventListener?.('removed', dispose);

  const surface = Object.freeze({
    at: Object.freeze([0, height, lying ? -0.20 * h : 0]),
    normal: Object.freeze([0, 1, 0]),
    forward: Object.freeze([0, 0, 1]),
    previewGauge: true,
    previewOnly: true,
    kind: 'preview_gauge',
    source: 'preview_posture_gauge',
  });

  return Object.freeze({
    key,
    mesh,
    surface,
    previewGauge: true,
    previewOnly: true,
    kind: 'preview_gauge',
    get disposed() {
      return disposed;
    },
    dispose,
  });
}

function readCustomTiming(raw) {
  if (!isPlainRecord(raw)) return null;
  if (!isNonNegativeFinite(raw.enter) || !isNonNegativeFinite(raw.hold) || !isNonNegativeFinite(raw.exit)) {
    return null;
  }
  const duration = raw.enter + raw.hold + raw.exit;
  if (!(duration > 0)) return null;
  return makeTiming(raw.enter, raw.hold, raw.exit);
}

/**
 * Computes deterministic playback timing parameters for three-phase posture
 * cycles, once-only clips, looping clips, and timeline-driven equipment poses.
 * Rejects unknown clips or gauge surfaces passed with `allowPreviewGauge: false`.
 */
export function previewTiming(handle, clip, t, surface, rawOptions) {
  const options = isPlainRecord(rawOptions) ? rawOptions : EMPTY_OBJECT;
  const safeT = typeof t === 'number' && Number.isFinite(t) && t >= 0 ? t : 0;
  const repeat = options.repeat !== false;

  if (typeof clip === 'string' && DANGEROUS_KEYS.has(clip)) {
    return { ok: false, reason: 'dangerous_key', key: clip };
  }
  if (!isSafeKey(clip)) {
    return { ok: false, reason: 'invalid_request', key: String(clip ?? '') };
  }

  const gauge = isGaugeSurface(surface);
  if (gauge && options.allowPreviewGauge === false) {
    return { ok: false, reason: 'preview_only_surface', key: clip, previewOnly: true };
  }

  const surfaceExtra = surface !== undefined && surface !== null
    ? (gauge ? { surface, allowPreviewGauge: true, previewOnly: true } : { surface })
    : EMPTY_OBJECT;

  if (handle?.avatar) {
    const once = /^(attack|hit_|stagger|cast|parry|dodge|special)/.test(clip);
    if (options.timeline !== undefined && options.timeline !== null) {
      if (isPlainRecord(options.timeline) && options.timeline.cancelled === true) {
        return { ok: false, reason: 'timeline_cancelled', key: clip };
      }
      const startMs = Number.isFinite(options.timeline.startMs) ? options.timeline.startMs : 0;
      const simMs = Number.isFinite(options.simMs)
        ? options.simMs
        : Number.isFinite(options.timeline.elapsedMs)
          ? startMs + options.timeline.elapsedMs
          : Math.round(safeT * 1000);
      const sampled = sampleTimelineCombatPhaseV2(
        options.timeline,
        simMs,
        options.prevSimMs ?? null,
        options.timeline.cancelAfterMs ?? null,
        options.interruptStartedMs ?? null,
      );
      return {
        actionElapsed: Math.max(0, (simMs - startMs) / 1000),
        stage: sampled.phase,
        phase: sampled.phase,
        combatPhase: sampled.phase,
        u: sampled.phaseU,
        done: sampled.done,
        timeline: options.timeline,
        ...surfaceExtra,
      };
    }
    const customTiming = readCustomTiming(options.timing);
    const period = customTiming?.duration ?? 1.55;
    return once ? { actionElapsed: repeat ? safeT % period : Math.min(safeT, period), ...surfaceExtra } : { ...surfaceExtra };
  }

  const bodyBinding = isPlainRecord(options.bodyBinding)
    ? options.bodyBinding
    : isPlainRecord(handle?.bodyBinding)
      ? handle.bodyBinding
      : null;
  const clips = Array.isArray(handle?.clips) ? handle.clips : LEGACY_SLOTS;
  const special = isSafeKey(handle?.special) ? handle.special : (isSafeKey(clips[4]) ? clips[4] : 'special');
  const { safe: safeAliases, rejected: rejectedAliases } = collectSafeAliases(
    [bodyBinding?.actions?.aliases, handle?.actionAliases, options.aliases],
    () => {}
  );

  const step = actionKey(clip, special);
  if (rejectedAliases.has(clip) || rejectedAliases.has(step)) {
    const check = creatureVocabulary.resolveAlias(step, {
      ...(isPlainRecord(handle?.actionAliases) ? handle.actionAliases : EMPTY_OBJECT),
      ...(isPlainRecord(options.aliases) ? options.aliases : EMPTY_OBJECT),
    });
    return { ok: false, reason: check.ok ? 'invalid_alias' : check.reason, key: clip };
  }

  const aliasRes = creatureVocabulary.resolveAlias(step, safeAliases);
  if (!aliasRes.ok) {
    return { ok: false, reason: aliasRes.reason, key: clip };
  }
  const canonical = aliasRes.key;
  const customMappings = isPlainRecord(bodyBinding?.actions?.mappings) ? bodyBinding.actions.mappings : EMPTY_OBJECT;
  const customMapping = hasOwn(customMappings, canonical) ? customMappings[canonical] : null;
  const entry = creatureVocabulary.get(canonical)
    ?? (customMapping && isSafeKey(customMapping.variant) ? creatureVocabulary.get(customMapping.variant) : null)
    ?? (customMapping && isSafeKey(customMapping.baseClip) ? creatureVocabulary.get(customMapping.baseClip) : null);

  // Proof-gated legacy wrappers not in the 5th special slot.
  if (!entry && creatureVocabulary.categoryOf(canonical) === 'legacy_wrapper') {
    const archetype = handle?.archetype ?? bodyBinding?.rigArchetype ?? bodyBinding?.archetype ?? handle?.motionProfile?.archetype;
    const explicitLegacyWrappers = collectLegacyWrappers([
      bodyBinding?.legacyWrappers,
      handle?.legacyWrappers,
      options.binding?.legacyWrappers,
      options.legacyWrappers,
    ]);
    const isFifthSpecial =
      LEGACY_SPECIAL_SET.has(canonical) &&
      special === canonical &&
      (canonical !== 'pulse' || (archetype === 'slime_elemental' && !hasOwn(explicitLegacyWrappers, 'pulse')));
    if (isFifthSpecial) {
      const sampled = creatureVocabulary.samplePhase(
        { mode: 'loop', timing: readCustomTiming(options.timing) ?? DEFAULT_LOOP_TIMING },
        { elapsed: safeT }
      );
      return {
        stage: sampled.phase,
        phase: sampled.phase,
        u: sampled.u,
        done: false,
        cycle: sampled.cycle,
        mode: 'loop',
        timing: sampled.timing,
        ...surfaceExtra,
      };
    }
    const legacyWrappers = collectLegacyWrappers([
      readProvenLegacyWrappers(handle),
      explicitLegacyWrappers,
    ]);
    const proof = creatureVocabulary.verifyLegacyWrapper(canonical, {
      entryId: handle?.assetId ?? handle?.id ?? bodyBinding?.entryId,
      special,
      legacyWrappers,
    });
    if (!proof.ok) {
      return { ok: false, reason: proof.reason, key: canonical };
    }
    if (proof.target === canonical || actionKey(proof.target, special) === canonical) {
      const sampled = creatureVocabulary.samplePhase(
        { mode: 'loop', timing: readCustomTiming(options.timing) ?? DEFAULT_LOOP_TIMING },
        { elapsed: safeT }
      );
      return {
        stage: sampled.phase,
        phase: sampled.phase,
        u: sampled.u,
        done: false,
        cycle: sampled.cycle,
        mode: 'loop',
        timing: sampled.timing,
        ...surfaceExtra,
      };
    }
    return previewTiming(handle, proof.target, safeT, surface, options);
  }

  // Legacy 5th-slot locomotion specials (`fly`, `scuttle`, `roll`).
  if (!entry && LEGACY_SPECIAL_SET.has(canonical)) {
    const timing = readCustomTiming(options.timing) ?? DEFAULT_LOOP_TIMING;
    const sampled = creatureVocabulary.samplePhase({ mode: 'loop', timing }, { elapsed: safeT });
    return {
      stage: sampled.phase,
      phase: sampled.phase,
      u: sampled.u,
      done: false,
      cycle: sampled.cycle,
      mode: 'loop',
      timing: sampled.timing,
      ...surfaceExtra,
    };
  }

  if (!entry) {
    return { ok: false, reason: 'unknown_action', key: clip };
  }

  // Three-phase posture cycle (`crouch`, `sit`, `lie_down`).
  if (POSTURE_KEYS.has(entry.key)) {
    const timing = readCustomTiming(options.timing) ?? POSTURE_PREVIEW_TIMING;
    const mode = repeat ? 'loop' : 'once';
    const sampled = creatureVocabulary.samplePhase({ mode, timing }, { elapsed: safeT });
    return {
      stage: sampled.phase,
      phase: sampled.phase,
      u: sampled.phase === 'hold' ? 1 : sampled.u,
      done: sampled.done,
      cycle: sampled.cycle,
      mode,
      timing: sampled.timing,
      surface,
      ...(gauge ? { allowPreviewGauge: true, previewOnly: true } : EMPTY_OBJECT),
    };
  }

  // Equipment primitives (`draw_bow`, `guard_shield`) are driven strictly by timeline.
  if (entry.solver === 'equipment') {
    const timing = readCustomTiming(options.timing) ?? entry.timing;
    if (options.timeline !== undefined && options.timeline !== null) {
      if (isPlainRecord(options.timeline) && options.timeline.cancelled === true) {
        return { ok: false, reason: 'timeline_cancelled', key: entry.key };
      }
      const sampled = creatureVocabulary.samplePhase(entry, { timeline: options.timeline });
      if (!sampled.ok) {
        return { ok: false, reason: sampled.reason, key: entry.key };
      }
      return {
        stage: sampled.phase,
        phase: sampled.phase,
        u: sampled.u,
        done: sampled.done,
        cycle: sampled.cycle,
        mode: entry.mode,
        timeline: options.timeline,
        actionElapsed: options.timeline.elapsedMs / 1000,
        timing: sampled.timing,
        ...surfaceExtra,
      };
    }

    const duration = timing.duration;
    let local = safeT;
    let cycle = 0;
    if (entry.mode === 'loop' && duration > 0) {
      cycle = Math.floor(safeT / duration);
      local = safeT % duration;
    } else if (repeat && duration > 0) {
      const period = duration + ONCE_REST_SEC;
      cycle = Math.floor(safeT / period);
      local = safeT % period;
    } else {
      local = Math.min(safeT, duration);
    }
    const timeline = buildPreviewTimeline(timing, local, options.skillId);
    const sampled = creatureVocabulary.samplePhase({ mode: entry.mode, timing }, { timeline });
    return {
      stage: sampled.phase,
      phase: sampled.phase,
      u: sampled.u,
      done: entry.mode === 'once' && local >= duration,
      cycle,
      mode: entry.mode,
      timeline,
      actionElapsed: timeline.elapsedMs / 1000,
      timing,
      previewTimeline: true,
      ...surfaceExtra,
    };
  }

  // Attack clips and hand-action variants follow motionProfile windup/strike/recovery.
  if (entry.key === 'attack' || entry.key.startsWith('attack_')) {
    const timing = readCustomTiming(options.timing) ?? readAttackTiming(handle, customMapping, entry);
    if (options.timeline !== undefined && options.timeline !== null) {
      if (isPlainRecord(options.timeline) && options.timeline.cancelled === true) {
        return { ok: false, reason: 'timeline_cancelled', key: entry.key };
      }
      const sampled = creatureVocabulary.samplePhase({ mode: 'once', timing }, { timeline: options.timeline });
      if (!sampled.ok) {
        return { ok: false, reason: sampled.reason, key: entry.key };
      }
      const startMs = Number.isFinite(options.timeline.startMs) ? options.timeline.startMs : 0;
      const simMs = Number.isFinite(options.simMs)
        ? options.simMs
        : startMs + (Number.isFinite(options.timeline.elapsedMs) ? options.timeline.elapsedMs : 0);
      const combatSampled = sampleTimelineCombatPhaseV2(
        options.timeline,
        simMs,
        options.prevSimMs ?? null,
        options.timeline.cancelAfterMs ?? null,
        options.interruptStartedMs ?? null,
      );
      return {
        actionElapsed: options.timeline.elapsedMs / 1000,
        stage: sampled.phase,
        phase: sampled.phase,
        combatPhase: combatSampled.phase,
        combatPhaseU: combatSampled.phaseU,
        u: sampled.u,
        done: sampled.done,
        mode: 'once',
        timeline: options.timeline,
        timing,
        ...surfaceExtra,
      };
    }
    const period = timing.duration + ONCE_REST_SEC;
    const actionElapsed = repeat ? safeT % period : Math.min(safeT, timing.duration);
    const sampled = creatureVocabulary.samplePhase({ mode: 'once', timing }, { elapsed: actionElapsed });
    return {
      actionElapsed,
      stage: sampled.phase,
      phase: sampled.phase,
      u: sampled.u,
      done: sampled.done,
      mode: 'once',
      timing,
      ...surfaceExtra,
    };
  }

  // Non-attack once-only clips (`roar`, `hit_flinch`, `stagger`, `death`, `hop`, etc.).
  if (entry.mode === 'once') {
    const timing = readCustomTiming(options.timing) ?? entry.timing;
    const period = timing.duration + ONCE_REST_SEC;
    const actionElapsed = repeat && period > 0 ? safeT % period : Math.min(safeT, timing.duration);
    const sampled = creatureVocabulary.samplePhase({ mode: 'once', timing }, { elapsed: actionElapsed });
    return {
      actionElapsed,
      stage: sampled.phase,
      phase: sampled.phase,
      u: sampled.u,
      done: sampled.done,
      mode: 'once',
      timing: sampled.timing,
      ...surfaceExtra,
    };
  }

  // Looping clips (omit actionElapsed so multi-cycle driver sequences like deer
  // browsing or cat alert keep their own continuous elapsed clock).
  const timing = readCustomTiming(options.timing) ?? entry.timing;
  const phaseCtx = {
    elapsed: safeT,
    ...(options.phaseOffset !== undefined ? { phaseOffset: options.phaseOffset } : EMPTY_OBJECT),
    ...(options.phaseRad !== undefined ? { phaseRad: options.phaseRad } : EMPTY_OBJECT),
  };
  const sampled = creatureVocabulary.samplePhase({ mode: 'loop', timing }, phaseCtx);
  if (!sampled.ok) {
    return { ok: false, reason: sampled.reason, key: entry.key };
  }
  return {
    stage: sampled.phase,
    phase: sampled.phase,
    u: sampled.u,
    done: false,
    cycle: sampled.cycle,
    mode: 'loop',
    timing: sampled.timing,
    ...surfaceExtra,
  };
}
