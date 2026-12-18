/**
 * @file src/dev/showcase/ExpressionPreview.js
 * Isolated lazy showcase preview adapter for the 17 paired
 * `pack_c7_race_facial_expressions` entries.
 *
 * Wraps `createExpressionBinding` on an isolated `PlayableAvatarRig` so the
 * gallery never imports world generators, asset pack modules, or the main entry,
 * never falls back across races, and cleanly disposes stale or failed candidates
 * without touching borrowed `pack`, `packLoader`, `adapter`, or `channels`.
 */

import { Box3, Vector3 } from 'three';
import { replacementSystem } from '../../core/asset_runtime/WorldAssetPolicy.js';
import { createExpressionBinding } from '../../avatar/ExpressionBinding.js';
import { createPlayableAvatar } from '../../avatar/PlayableAvatarRig.js';
import { sampleAvatarPose } from '../../avatar/AvatarActions.js';
import { hasLiveExpressionAdapter } from './PreviewCapabilities.js';
import { attachSculptedHeroStageRig, BODY_ARCHETYPES } from './SculptedHeroStageRig.js';

const EXPRESSION_CHOICES = Object.freeze([
  Object.freeze({ canonical: 'neutral', c7Key: 'calm', fallbackLabel: '平静' }),
  Object.freeze({ canonical: 'happy', c7Key: 'joy', fallbackLabel: '喜悦' }),
  Object.freeze({ canonical: 'angry', c7Key: 'anger', fallbackLabel: '愤怒' }),
  Object.freeze({ canonical: 'surprised', c7Key: 'surprise', fallbackLabel: '惊讶' }),
  Object.freeze({ canonical: 'focused', c7Key: 'focus', fallbackLabel: '专注' }),
  Object.freeze({ canonical: 'tired', c7Key: 'fatigue', fallbackLabel: '疲惫' }),
  Object.freeze({ canonical: 'talking', c7Key: 'talk', fallbackLabel: '交谈' }),
  Object.freeze({ canonical: 'injured', c7Key: 'hurt', fallbackLabel: '受伤' }),
]);

function readOwnData(obj, key) {
  if (!obj || typeof obj !== 'object') return { ok: false, exists: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, exists: false, value: undefined };
  if ('get' in desc || 'set' in desc) return { ok: false, exists: true, value: undefined };
  return { ok: true, exists: true, value: desc.value };
}

function readOwnString(obj, key) {
  const prop = readOwnData(obj, key);
  if (!prop.ok) return { ok: false, value: '' };
  if (!prop.exists || prop.value === undefined || prop.value === null) return { ok: true, value: '' };
  return typeof prop.value === 'string' ? { ok: true, value: prop.value } : { ok: false, value: '' };
}

function makeRejection(message, code, reason, target = null, detail = null) {
  const err = new Error(message);
  err.code = code;
  err.reason = reason;
  err.target = target;
  if (detail !== null) err.detail = detail;
  return err;
}

function deterministicSeed(text) {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function resolvePackId(entry, opts) {
  const optPackId = typeof opts.packId === 'string' ? opts.packId : '';
  const entryPack = readOwnString(entry, 'packId');
  if (!entryPack.ok) return { ok: false, packId: '' };
  if (optPackId && entryPack.value && optPackId !== entryPack.value) {
    return { ok: false, packId: '' };
  }
  if (optPackId) return { ok: true, packId: optPackId };
  const packObj = opts.pack && typeof opts.pack === 'object' ? opts.pack : null;
  if (packObj) {
    const direct = readOwnString(packObj, 'packId');
    if (direct.ok && direct.value) return { ok: true, packId: direct.value };
    const desc = readOwnString(packObj.descriptor, 'packId');
    if (desc.ok && desc.value) return { ok: true, packId: desc.value };
  }
  return { ok: true, packId: entryPack.value };
}

function computePortraitFocus(avatar) {
  avatar.root.updateMatrixWorld(true);
  const box = new Box3().setFromObject(avatar.root);
  const size = new Vector3();
  box.getSize(size);
  const head = avatar.bones?.head;
  const frameScale = avatar.frames?.head?.scale;
  const headFactor =
    Array.isArray(frameScale) && frameScale.length >= 3
      ? (frameScale[0] + frameScale[1] + frameScale[2]) / 3
      : 1;
  const focusSpanM = Math.max(0.46, 0.56 * (Number.isFinite(headFactor) && headFactor > 0 ? headFactor : 1));
  if (head && size.y > 0.1) {
    const headPos = new Vector3();
    head.getWorldPosition(headPos);
    const localY = headPos.y - box.min.y + focusSpanM * 0.18;
    const ratio = Math.max(0.55, Math.min(0.92, localY / size.y));
    return { focusHeightRatio: ratio, focusSpanM };
  }
  return { focusHeightRatio: 0.78, focusSpanM };
}

function findFacialRootOnHead(head) {
  if (!head || !Array.isArray(head.children)) return null;
  for (let i = 0; i < head.children.length; i += 1) {
    const ch = head.children[i];
    if (ch && ch.userData && ch.userData.expressionBindingOwner !== undefined) {
      return ch;
    }
  }
  return null;
}

/**
 * Lazily build an isolated facial expression preview handle for a validated C7
 * `avatar_expression` catalog entry.
 *
 * @param {object} entry
 * @param {object} [options]
 * @returns {Promise<{ note: string, handle: object }>}
 */
export async function buildExpressionPreview(entry, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const idProp = readOwnString(entry, 'id');
  const catProp = readOwnString(entry, 'category');
  const baseProp = readOwnString(entry, 'baseClass');
  const entryId = idProp.ok ? idProp.value : '';
  const packRes = resolvePackId(entry, opts);
  const resolvedPackId = packRes.ok ? packRes.packId : '';
  const summary = {
    id: entryId,
    category: catProp.ok ? catProp.value : undefined,
    baseClass: baseProp.ok ? baseProp.value : undefined,
  };
  const resolvedSystem =
    packRes.ok && idProp.ok && catProp.ok && baseProp.ok
      ? resolvedPackId
        ? replacementSystem(resolvedPackId, summary)
        : null
      : null;

  if (!packRes.ok || !hasLiveExpressionAdapter(entry, resolvedSystem)) {
    throw makeRejection(
      '缺少完整的种族面部表情元数据，无法开启实时预览',
      'UNSUPPORTED_EXPRESSION_PREVIEW',
      'unsupported_expression_preview',
      entryId || null
    );
  }

  const isStale = typeof opts.isStale === 'function' ? opts.isStale : null;
  const signal = opts.signal && typeof opts.signal === 'object' ? opts.signal : null;
  if (isStale?.() || signal?.aborted) {
    throw makeRejection('面部表情预览已取消', 'EXPRESSION_PREVIEW_STALE', 'stale_generation', entryId);
  }

  // Probe the mapped playable body race without allocating a rig or loading packs.
  const probe = createExpressionBinding({ entry, packId: resolvedPackId, autoPrepare: false });
  const probeState = probe.getState();
  probe.dispose();
  const playableRaceId = probeState.playableRaceId;
  if (probeState.entryId !== entryId || typeof playableRaceId !== 'string' || !playableRaceId) {
    throw makeRejection(
      '无法匹配该面部条目的可游玩骨架种族',
      'UNSUPPORTED_EXPRESSION_PREVIEW',
      'unsupported_expression_preview',
      entryId
    );
  }

  const borrowedChannels = opts.channels;
  const seed = typeof opts.seed === 'number' && Number.isFinite(opts.seed) ? opts.seed : deterministicSeed(entryId);
  let avatar = null;
  let binding = null;
  let sculptedRig = null;
  let aborted = false;
  const onAbort = () => {
    aborted = true;
    binding?.dispose();
  };
  if (signal && typeof signal.addEventListener === 'function') {
    signal.addEventListener('abort', onAbort, { once: true });
  }

  let prep;
  try {
    avatar = createPlayableAvatar({
      actorId: `gallery/${entryId}`,
      raceId: playableRaceId,
      channels: borrowedChannels,
      headSockets: true,
    });
    sampleAvatarPose(avatar, { clip: 'idle', elapsedMs: 0 });

    // Omit `raceId` here so `entry` stays the sole strict target (e.g. `c7_face_woodland_giant`
    // mounts onto a `goliath` body without conflicting with `c7_face_ridgeborn`).
    binding = createExpressionBinding({
      entry,
      packId: resolvedPackId,
      avatar,
      pack: opts.pack,
      packLoader: opts.packLoader,
      adapter: opts.adapter,
      autoPrepare: false,
      preserveOriginalEyes: opts.preserveOriginalEyes === true,
      slotMask: opts.slotMask ?? null,
      initialExpression: 'neutral',
      seed,
      lodHideDistanceM: 32,
      midLodDistanceM: 22,
      nearLodDistanceM: 12,
    });

    prep = await binding.prepare();
    if (aborted || isStale?.() || signal?.aborted || prep?.stale === true) {
      throw makeRejection('面部表情预览已取消', 'EXPRESSION_PREVIEW_STALE', 'stale_generation', entryId);
    }
    if (!prep?.ok) {
      throw makeRejection(
        `面部表情绑定失败：${prep?.reason || 'bind_rejected'}`,
        'EXPRESSION_BIND_FAILED',
        prep?.reason || 'bind_rejected',
        entryId,
        prep?.detail ?? null
      );
    }

    sculptedRig = attachSculptedHeroStageRig(avatar, entry, {
      raceKey: prep.raceKey,
      archetype: opts.archetype,
      outfitVisible: opts.outfitVisible,
    });
  } catch (err) {
    sculptedRig?.dispose();
    binding?.dispose();
    avatar?.dispose();
    throw err;
  } finally {
    if (signal && typeof signal.removeEventListener === 'function') {
      signal.removeEventListener('abort', onAbort);
    }
  }

  const labelByState = new Map();
  const rawEmotions = entry.facialExpressionMeta.emotions;
  for (let i = 0; i < EXPRESSION_CHOICES.length; i += 1) {
    const def = EXPRESSION_CHOICES[i];
    const em = rawEmotions[def.c7Key];
    const zh = em && typeof em.labelZh === 'string' && em.labelZh.trim() ? em.labelZh.trim() : def.fallbackLabel;
    labelByState.set(def.canonical, zh);
  }
  const labelFor = (state) => labelByState.get(state) || '平静';

  const { focusHeightRatio, focusSpanM } = computePortraitFocus(avatar);
  const frameOpts = { visible: true, firstPerson: false, occluded: false, triggerBlink: false };

  let elapsed = 0;
  let suspended = false;
  let disposed = false;
  let currentState = 'neutral';
  let currentIntensity = 1.0;
  let currentLabel = labelFor('neutral');

  const onAvatarDispose = () => {
    disposed = true;
  };
  avatar.root.addEventListener('avatar-dispose', onAvatarDispose);

  function syncSculptedFace() {
    sculptedRig?.syncFromFacialRig(findFacialRootOnHead(avatar.bones?.head), currentState, elapsed);
  }

  function setArchetype(archetypeId) {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    const ok = Boolean(sculptedRig?.setArchetype(archetypeId));
    if (!ok) {
      return Object.freeze({ ok: false, reason: 'invalid_archetype' });
    }
    const arch = sculptedRig.getArchetype();
    return Object.freeze({ ok: true, archetype: arch.id, label: arch.labelZh });
  }

  function setOutfitVisible(visible) {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    const next = Boolean(sculptedRig?.setOutfitVisible(visible));
    return Object.freeze({ ok: true, outfitVisible: next });
  }

  function toggleOutfit() {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    const next = Boolean(sculptedRig?.toggleOutfit());
    return Object.freeze({ ok: true, outfitVisible: next });
  }

  function setExpression(state, intensity = 1.0, exprOpts = {}) {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    const extra = exprOpts && typeof exprOpts === 'object' ? exprOpts : {};
    const immediate = extra.immediate !== undefined ? extra.immediate === true : suspended;
    const res = binding.setExpression(state, intensity, { ...extra, immediate });
    if (res.ok) {
      currentState = res.expression;
      currentIntensity = res.intensity;
      currentLabel = labelFor(res.expression);
      frameOpts.triggerBlink = false;
      binding.update(0, frameOpts);
      syncSculptedFace();
    }
    return res;
  }

  function triggerBlink() {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return Object.freeze({ ok: false, reason: 'disposed' });
    }
    frameOpts.triggerBlink = true;
    binding.update(0, frameOpts);
    frameOpts.triggerBlink = false;
    syncSculptedFace();
    return Object.freeze({ ok: true });
  }

  function reset() {
    if (disposed || binding.getState().disposed) {
      disposed = true;
      return;
    }
    elapsed = 0;
    suspended = false;
    sampleAvatarPose(avatar, { clip: 'idle', elapsedMs: 0 });
    const res = binding.setExpression('neutral', 1.0, { immediate: true });
    if (res.ok) {
      currentState = res.expression;
      currentIntensity = res.intensity;
      currentLabel = labelFor(res.expression);
    }
    frameOpts.triggerBlink = false;
    binding.update(0, frameOpts);
    syncSculptedFace();
  }

  function advance(dt = 0) {
    if (disposed || suspended) return;
    if (binding.getState().disposed) {
      disposed = true;
      return;
    }
    const safeDt = typeof dt === 'number' && Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.1) : 0;
    elapsed += safeDt;
    sampleAvatarPose(avatar, { clip: 'idle', elapsedMs: elapsed * 1000 });
    if (!borrowedChannels) avatar.channels.update(elapsed, 12);
    frameOpts.triggerBlink = false;
    binding.update(safeDt, frameOpts);
    syncSculptedFace();
  }

  const stage = {
    focusHeightRatio,
    focusSpanM,
    get active() {
      return !disposed && !suspended;
    },
    get status() {
      const arch = sculptedRig?.getArchetype() || BODY_ARCHETYPES.standard;
      const outfitText = sculptedRig?.isOutfitVisible() ? '分骨体素服装' : '素体';
      return `神态：${currentLabel} | 体型：${arch.labelZh} | ${outfitText}${suspended ? '（已暂停）' : ''}`;
    },
    get inspection() {
      const snap = binding.getState();
      const arch = sculptedRig?.getArchetype() || BODY_ARCHETYPES.standard;
      return Object.freeze({
        kind: 'expression',
        entryId,
        raceKey: prep.raceKey,
        playableRaceId: prep.playableRaceId,
        pupilShape: prep.pupilShape ?? null,
        expression: currentState,
        label: currentLabel,
        intensity: currentIntensity,
        archetype: arch.id,
        archetypeLabel: arch.labelZh,
        outfitVisible: Boolean(sculptedRig?.isOutfitVisible()),
        headVoxelSizeM: sculptedRig?.headVoxelSizeM ?? null,
        sculptedHeroRig: Boolean(sculptedRig),
        suspended,
        disposed,
        ready: !disposed && snap.ready,
      });
    },
    choices: EXPRESSION_CHOICES.map((def) => [
      labelFor(def.canonical),
      () => setExpression(def.canonical, 1.0),
    ]),
    commands: [
      ['眨眼', () => triggerBlink()],
      ['重置神态', () => reset()],
      ['略矮 0.88', () => setArchetype('petite')],
      ['标准 1.00', () => setArchetype('standard')],
      ['高壮 1.14', () => setArchetype('stout')],
      ['服装/素体', () => toggleOutfit()],
    ],
    setExpression,
    triggerBlink,
    setArchetype,
    setOutfitVisible,
    toggleOutfit,
    setSuspended(next) {
      if (!disposed) suspended = Boolean(next);
    },
    reset,
    advance,
  };

  reset();
  if (typeof opts.initialExpression === 'string' && opts.initialExpression.trim()) {
    setExpression(opts.initialExpression, 1.0, { immediate: true });
  }

  return {
    note: '精雕微体素角色表情与三体型分骨服装实时预览，支持切换神态、眨眼、体型与穿戴。',
    handle: {
      assetId: entryId,
      nativePreview: true,
      craftTier: entry.craftTier,
      engineEffect: '角色表情',
      group: avatar.root,
      avatar,
      expressionBinding: binding,
      sculptedStageRig: sculptedRig,
      stage,
      dispose() {
        if (disposed) return;
        disposed = true;
        avatar.root.removeEventListener('avatar-dispose', onAvatarDispose);
        sculptedRig?.dispose();
        binding.dispose();
        avatar.dispose();
      },
    },
  };
}
