/**
 * @file src/dev/showcase/ExpressionSpecController.js
 * Standalone showcase expression switcher for any character/creature asset
 * exporting `expressionSpec` (or `facialExpressions` + `setExpression`).
 *
 * Supports:
 * - Declarative `expressionSpec` (presets/expressions/states/channels array or map)
 * - Direct `handle.setExpression(key)` / `handle.applyExpression(key)`
 * - Declarative facial bone pose tables (`eyelid_L/R`, `brow_L/R`, `jaw`, `mouth`, `head`)
 *   with saved rest poses and clean teardown
 * - Zero GPU allocations and idempotent `dispose()`
 */

const EXPRESSION_LABEL_ZH = Object.freeze({
  neutral: '平静',
  calm: '平静',
  idle: '自然',
  happy: '喜悦',
  smile: '微笑',
  joy: '喜悦',
  grin: '欢笑',
  angry: '愤怒',
  anger: '愤怒',
  fierce: '威严',
  snarl: '怒吼',
  surprised: '惊讶',
  surprise: '惊讶',
  shock: '震惊',
  sad: '悲伤',
  sorrow: '忧伤',
  focused: '专注',
  focus: '专注',
  determined: '坚毅',
  tired: '疲惫',
  fatigue: '疲惫',
  doze: '困倦',
  sleep: '沉睡',
  talking: '交谈',
  talk: '交谈',
  speak: '说话',
  injured: '受伤',
  hurt: '吃痛',
  fear: '惊恐',
  scared: '惊恐',
  smirk: '轻笑',
  wink: '眨眼',
  blink: '眨眼',
  curious: '好奇',
  proud: '自豪',
});

function hasOwn(obj, key) {
  return Boolean(obj && typeof obj === 'object' && Object.prototype.hasOwnProperty.call(obj, key));
}

export function formatExpressionLabelZh(key, explicitLabel = '') {
  if (typeof explicitLabel === 'string' && explicitLabel.trim()) {
    return explicitLabel.trim();
  }
  const normalized = String(key || '').trim().toLowerCase();
  if (normalized && hasOwn(EXPRESSION_LABEL_ZH, normalized)) {
    return EXPRESSION_LABEL_ZH[normalized];
  }
  return String(key || '默认');
}

function normalizePoseRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const pose = raw.bones || raw.joints || raw.pose || raw.transforms || null;
  return pose && typeof pose === 'object' && !Array.isArray(pose) ? pose : null;
}

function extractChoicesFromSpec(spec) {
  if (!spec || typeof spec !== 'object') return [];
  const choices = [];
  const seen = new Set();

  const pushChoice = (key, labelZh = '', pose = null, raw = null) => {
    const cleanKey = String(key || '').trim();
    if (!cleanKey || seen.has(cleanKey)) return;
    seen.add(cleanKey);
    choices.push(
      Object.freeze({
        key: cleanKey,
        label: formatExpressionLabelZh(cleanKey, labelZh),
        pose: pose || null,
        raw: raw || null,
      })
    );
  };

  const containers = [
    spec.presets,
    spec.expressions,
    spec.states,
    spec.emotions,
    spec.channels,
  ];

  for (let c = 0; c < containers.length; c += 1) {
    const source = containers[c];
    if (!source) continue;
    if (Array.isArray(source)) {
      for (let i = 0; i < source.length; i += 1) {
        const item = source[i];
        if (typeof item === 'string') {
          pushChoice(item);
        } else if (item && typeof item === 'object') {
          const key = item.id || item.key || item.name || item.expression || item.state || '';
          const label = item.labelZh || item.label || item.nameZh || '';
          pushChoice(key, label, normalizePoseRecord(item), item);
        }
      }
      if (choices.length > 0) return choices;
    } else if (typeof source === 'object') {
      const keys = Object.keys(source);
      for (let i = 0; i < keys.length; i += 1) {
        const k = keys[i];
        const val = source[k];
        if (val && typeof val === 'object') {
          const label = val.labelZh || val.label || val.nameZh || '';
          pushChoice(k, label, normalizePoseRecord(val), val);
        } else {
          pushChoice(k, typeof val === 'string' ? val : '');
        }
      }
      if (choices.length > 0) return choices;
    }
  }

  return choices;
}

/**
 * Inspect an entry/handle pair for an exported standalone `expressionSpec`
 * (or articulated `facialExpressions` + `setExpression` contract).
 */
export function resolveAssetExpressionSpec({ entry = null, handle = null } = {}) {
  const rootUserData = handle?.object3D?.userData || handle?.group?.userData || null;
  const specCandidate =
    handle?.expressionSpec ||
    entry?.expressionSpec ||
    entry?.creatureMeta?.expressionSpec ||
    rootUserData?.expressionSpec ||
    null;

  if (specCandidate && typeof specCandidate === 'object') {
    const choices = extractChoicesFromSpec(specCandidate);
    if (choices.length > 0) {
      const defaultKey =
        typeof specCandidate.defaultExpression === 'string' &&
        choices.some((c) => c.key === specCandidate.defaultExpression)
          ? specCandidate.defaultExpression
          : typeof specCandidate.default === 'string' &&
              choices.some((c) => c.key === specCandidate.default)
            ? specCandidate.default
            : choices[0].key;
      return Object.freeze({
        source: 'expressionSpec',
        spec: specCandidate,
        defaultExpression: defaultKey,
        choices: Object.freeze(choices),
        supportsBlink: specCandidate.supportsBlink !== false,
      });
    }
  }

  const rawList =
    (Array.isArray(handle?.facialExpressions) && handle.facialExpressions.length > 0
      ? handle.facialExpressions
      : null) ||
    (Array.isArray(entry?.facialExpressions) && entry.facialExpressions.length > 0
      ? entry.facialExpressions
      : null) ||
    (Array.isArray(entry?.creatureMeta?.facialExpressions) && entry.creatureMeta.facialExpressions.length > 0
      ? entry.creatureMeta.facialExpressions
      : null) ||
    (Array.isArray(rootUserData?.facialExpressions) && rootUserData.facialExpressions.length > 0
      ? rootUserData.facialExpressions
      : null);

  if (rawList && (typeof handle?.setExpression === 'function' || typeof handle?.applyExpression === 'function')) {
    const choices = rawList
      .filter((k) => typeof k === 'string' && k.trim().length > 0)
      .map((k) =>
        Object.freeze({
          key: k.trim(),
          label: formatExpressionLabelZh(k.trim()),
          pose: null,
          raw: null,
        })
      );
    if (choices.length > 0) {
      const active =
        typeof handle?.getExpression === 'function' ? handle.getExpression() : choices[0].key;
      const defaultKey = choices.some((c) => c.key === active) ? active : choices[0].key;
      return Object.freeze({
        source: 'facialExpressions',
        spec: null,
        defaultExpression: defaultKey,
        choices: Object.freeze(choices),
        supportsBlink: true,
      });
    }
  }

  return null;
}

/**
 * Pure controller driving standalone `expressionSpec` previews on a built asset handle.
 */
export class ExpressionSpecController {
  constructor({ entry = null, handle = null, converted = null } = {}) {
    this.entry = entry;
    this.handle = handle;
    this.converted = converted;
    this.resolved = resolveAssetExpressionSpec({ entry, handle });
    this.activeExpression = this.resolved?.defaultExpression || null;
    this._activeDeclarativePose = null;
    this._restBones = new Map();
    this._disposed = false;
  }

  isSupported() {
    return Boolean(this.resolved && this.resolved.choices.length > 0);
  }

  getChoices() {
    return this.resolved ? this.resolved.choices : [];
  }

  getActiveExpression() {
    return this.activeExpression;
  }

  _findBoneNode(boneName) {
    if (!boneName) return null;
    if (this.handle?.joints && this.handle.joints[boneName]) {
      return this.handle.joints[boneName];
    }
    const group = this.converted?.group || this.handle?.group || this.handle?.object3D || null;
    if (group && typeof group.getObjectByName === 'function') {
      return group.getObjectByName(boneName) || null;
    }
    return null;
  }

  _captureRestBone(boneName, node) {
    if (!node || this._restBones.has(boneName)) return;
    this._restBones.set(boneName, {
      node,
      rx: Number(node.rotation?.x || 0),
      ry: Number(node.rotation?.y || 0),
      rz: Number(node.rotation?.z || 0),
      px: Number(node.position?.x || 0),
      py: Number(node.position?.y || 0),
      pz: Number(node.position?.z || 0),
    });
  }

  _restoreCapturedBones() {
    for (const rest of this._restBones.values()) {
      if (rest.node?.rotation) {
        rest.node.rotation.x = rest.rx;
        rest.node.rotation.y = rest.ry;
        rest.node.rotation.z = rest.rz;
      }
      if (rest.node?.position) {
        rest.node.position.x = rest.px;
        rest.node.position.y = rest.py;
        rest.node.position.z = rest.pz;
      }
    }
  }

  _applyDeclarativePose(pose) {
    this._restoreCapturedBones();
    if (!pose || typeof pose !== 'object') return false;
    let applied = false;
    const boneNames = Object.keys(pose);
    for (let i = 0; i < boneNames.length; i += 1) {
      const boneName = boneNames[i];
      const delta = pose[boneName];
      if (!delta || typeof delta !== 'object') continue;
      const node = this._findBoneNode(boneName);
      if (!node) continue;
      this._captureRestBone(boneName, node);
      const rest = this._restBones.get(boneName);
      if (node.rotation) {
        const drx = Array.isArray(delta.rotation) ? Number(delta.rotation[0] || 0) : Number(delta.rx || 0);
        const dry = Array.isArray(delta.rotation) ? Number(delta.rotation[1] || 0) : Number(delta.ry || 0);
        const drz = Array.isArray(delta.rotation) ? Number(delta.rotation[2] || 0) : Number(delta.rz || 0);
        node.rotation.x = rest.rx + drx;
        node.rotation.y = rest.ry + dry;
        node.rotation.z = rest.rz + drz;
        applied = true;
      }
      if (node.position) {
        const dpx = Array.isArray(delta.position) ? Number(delta.position[0] || 0) : Number(delta.dx || 0);
        const dpy = Array.isArray(delta.position) ? Number(delta.position[1] || 0) : Number(delta.dy || 0);
        const dpz = Array.isArray(delta.position) ? Number(delta.position[2] || 0) : Number(delta.dz || 0);
        node.position.x = rest.px + dpx;
        node.position.y = rest.py + dpy;
        node.position.z = rest.pz + dpz;
        applied = true;
      }
    }
    return applied;
  }

  setExpression(exprKey) {
    if (this._disposed || !this.isSupported()) {
      return { ok: false, reason: 'unsupported' };
    }
    const target = this.resolved.choices.find((c) => c.key === exprKey);
    if (!target) {
      return { ok: false, reason: 'unknown_expression' };
    }

    let appliedVia = 'state';
    this._activeDeclarativePose = null;
    if (typeof this.handle?.setExpression === 'function') {
      this.handle.setExpression(target.key);
      appliedVia = 'handle.setExpression';
    } else if (typeof this.handle?.applyExpression === 'function') {
      this.handle.applyExpression(target.key);
      appliedVia = 'handle.applyExpression';
    } else if (target.pose) {
      this._applyDeclarativePose(target.pose);
      this._activeDeclarativePose = target.pose;
      appliedVia = 'declarative_pose';
    }

    this.converted?.syncPose?.();
    this.activeExpression = target.key;
    return {
      ok: true,
      expression: target.key,
      label: target.label,
      appliedVia,
    };
  }

  applyOverlay() {
    if (this._disposed || !this._activeDeclarativePose) return false;
    const ok = this._applyDeclarativePose(this._activeDeclarativePose);
    if (ok) this.converted?.syncPose?.();
    return ok;
  }

  reset() {
    if (this._disposed || !this.isSupported()) return;
    this.setExpression(this.resolved.defaultExpression);
  }

  dispose() {
    if (this._disposed) return;
    this._disposed = true;
    this._restoreCapturedBones();
    this._restBones.clear();
  }
}
