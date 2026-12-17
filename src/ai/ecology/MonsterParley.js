const options = ['ACCEPT_TOLL_TRUCE', 'BRIBE', 'DEMAND_SURRENDER', 'INTIMIDATE', 'LEAVE'];
const PUBLIC_TELL_ORDER = Object.freeze(['side_route', 'cover', 'flanking_ally', 'weapon_drawn', 'horn_ready']);
const PUBLIC_TELL_RANK = new Map(PUBLIC_TELL_ORDER.map((kind, i) => [kind, i]));
const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const hasOwn = (obj, key) => obj != null && Object.prototype.hasOwnProperty.call(obj, key);
const compare = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const trimmedId = value => (typeof value === 'string' && value.trim() ? value.trim() : null);
const timeOf = context => context?.frame?.simMs ?? context?.simMs;
const dialogue = (actorId, lineZh, optionIds = [], tellZh = null, expiresAtMs = null) =>
  ({ actorId, lineZh, optionIds, tellZh, expiresAtMs });

function isPlainRecord(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const proto = Object.getPrototypeOf(value);
  if (proto !== Object.prototype && proto !== null) return false;
  for (const key of DANGEROUS_KEYS) if (hasOwn(value, key)) return false;
  return true;
}

function readOwnData(obj, key) {
  if (!isPlainRecord(obj) || DANGEROUS_KEYS.has(key)) return { ok: false, value: undefined };
  const desc = Object.getOwnPropertyDescriptor(obj, key);
  if (!desc) return { ok: true, value: undefined };
  if (!desc.enumerable || !hasOwn(desc, 'value')) return { ok: false, value: undefined };
  return { ok: true, value: desc.value };
}

function extractPublicTell(bluff, sceneEvidence) {
  if (!bluff || !Array.isArray(sceneEvidence)) return null;
  let best = null;
  let bestRank = Infinity;
  let bestKey = '';
  for (let i = 0; i < sceneEvidence.length; i += 1) {
    const entry = sceneEvidence[i];
    if (!isPlainRecord(entry)) continue;
    const kind = readOwnData(entry, 'kind');
    if (!kind.ok || !PUBLIC_TELL_RANK.has(kind.value)) continue;
    const isPublic = readOwnData(entry, 'isPublic');
    const publicEvidence = readOwnData(entry, 'publicEvidence');
    if (!isPublic.ok || !publicEvidence.ok) continue;
    if (isPublic.value !== true && publicEvidence.value !== true) continue;
    const visible = readOwnData(entry, 'visible');
    const occluded = readOwnData(entry, 'occluded');
    const occlusion = readOwnData(entry, 'occlusion');
    const hidden = readOwnData(entry, 'hidden');
    const sightEvidence = readOwnData(entry, 'sightEvidence');
    const sightStatus = readOwnData(entry, 'sightStatus');
    if (!visible.ok || !occluded.ok || !occlusion.ok || !hidden.ok || !sightEvidence.ok || !sightStatus.ok) continue;
    if (visible.value === false || occluded.value === true || Boolean(occlusion.value) || hidden.value === true) continue;
    if (sightEvidence.value === false || sightStatus.value === 'unverified' || sightStatus.value === 'probe_failed') continue;
    const anchorField = readOwnData(entry, 'anchorId');
    const targetField = readOwnData(entry, 'targetId');
    if (!anchorField.ok || !targetField.ok) continue;
    const anchorId = trimmedId(anchorField.value);
    const targetId = trimmedId(targetField.value);
    const rank = PUBLIC_TELL_RANK.get(kind.value);
    const tieKey = `${anchorId ?? ''}\u0000${targetId ?? ''}`;
    if (rank < bestRank || (rank === bestRank && compare(tieKey, bestKey) < 0)) {
      bestRank = rank;
      bestKey = tieKey;
      best = Object.freeze({ kind: kind.value, isPublic: true, anchorId, targetId });
    }
  }
  return best;
}

function canSpeak(leader, context) {
  if (!leader || leader.alive === false) return false;
  if (leader.canParley === false || context?.canParley === false) return false;
  if (leader.silenced === true) return false;
  if (Array.isArray(leader.brokenParts) && leader.brokenParts.includes('throat')) return false;
  return Number.isFinite(leader.int) && leader.int >= 12;
}

function buildGroundedTell(bluff, insight, sceneEvidence) {
  if (!bluff) return null;
  if (!Array.isArray(sceneEvidence)) {
    return '它举起双手，却频频回望岔路。' + (insight ? '石墙后有脚步声正绕向你身后。' : '');
  }
  const kinds = new Set();
  for (let i = 0; i < sceneEvidence.length; i += 1) {
    const e = sceneEvidence[i];
    const kind = readOwnData(e, 'kind');
    if (kind.ok && typeof kind.value === 'string') kinds.add(kind.value);
  }
  const hasRoute = kinds.has('side_route') || kinds.has('cover');
  const hasFlank = kinds.has('flanking_ally');
  const hasWeapon = kinds.has('weapon_drawn') || kinds.has('horn_ready');
  let base = null;
  if (hasRoute) base = '它举起双手，却频频回望岔路。';
  else if (hasFlank) base = '它刻意放慢语速，目光不时扫向侧翼。';
  else if (hasWeapon) base = '它嘴上停手，手指却始终贴在器物旁。';
  if (!insight) return base;
  const extra = hasFlank
    ? '侧后方有同伴正借掩体绕行。'
    : hasRoute
      ? '岔路方向的脚步并未停下。'
      : hasWeapon
        ? '它仍在蓄势，并无退让打算。'
        : '它的站姿僵硬，眼神一直在估量你的破绽。';
  return base ? base + extra : extra;
}

export function openParley(leader, context) {
  if (!context || typeof context !== 'object' || !canSpeak(leader, context)) return null;
  const { actorId, hpRatio, cunning = 0 } = leader;
  if (typeof actorId !== 'string' || !actorId.trim() || context.attacked) return null;
  const weakened = (Number.isFinite(hpRatio) && hpRatio < 0.35) ||
    (Number.isFinite(context.casualtyRatio) && context.casualtyRatio > 0.5);
  if (!((context.firstContact && !context.ambushed) || weakened)) return null;
  const now = timeOf(context);
  if (!Number.isFinite(now) || now < 0) return null;
  const expiresAtMs = now + 8000;
  const isLeader = leader.tier === undefined ? true : (Number.isSafeInteger(leader.tier) && leader.tier >= 3);
  const canDeceive = isLeader && Number.isFinite(cunning) && cunning >= 0.6;
  const rollVal = canDeceive ? context.roll?.(JSON.stringify([actorId, 'offer', now])) : undefined;
  const bluff = Boolean(canDeceive && Number.isFinite(rollVal) && rollVal >= 0 && rollVal < cunning);
  const deceptionDC = Number.isFinite(leader.deceptionDC) ? Math.max(0, leader.deceptionDC) : 14;
  const insight = Number.isFinite(context.insight) && context.insight >= deceptionDC;
  const tell = buildGroundedTell(bluff, insight, context.sceneEvidence);
  const publicTell = extractPublicTell(bluff, context.sceneEvidence);
  const line = bluff || (Number.isFinite(hpRatio) && hpRatio < 0.35)
    ? '先住手！让我的同伴离开，我就投降。'
    : '留下一份过路钱，今天这条路就让你们走。';
  const expectedLoot = Number.isFinite(context.expectedLoot) ? context.expectedLoot : 10;
  const toll = Math.max(0, Math.ceil(expectedLoot * 0.65));
  const resolveDC = Number.isFinite(leader.resolveDC) ? Math.max(0, leader.resolveDC) : 12;
  const counterpartId = typeof context.counterpartId === 'string' && context.counterpartId.trim()
    ? context.counterpartId.trim()
    : undefined;
  return {
    privateState: {
      actorId,
      expiresAtMs,
      bluff,
      toll,
      resolveDC,
      deceptionDC,
      weakened,
      insightMet: insight,
      ...(counterpartId ? { counterpartId } : {}),
    },
    dialogue: dialogue(actorId, line, [...options], tell, expiresAtMs),
    publicTell,
  };
}

// A proposal is a quote. Only a committed host event confers passage or ends hostilities.
// A deceptive offer never returns a payable proposal so the caller cannot deduct gold.
export function resolveParley(privateState, choice, context) {
  if (!privateState || typeof privateState !== 'object') return null;
  const ctx = context && typeof context === 'object' ? context : {};
  const { actorId, expiresAtMs, bluff, toll, resolveDC } = privateState;
  const deceptionDC = Number.isFinite(privateState.deceptionDC) ? privateState.deceptionDC : 14;
  const weakened = Boolean(privateState.weakened);
  const finish = (outcome, line, proposal = null, extra = null) => ({
    outcome,
    proposal,
    dialogue: dialogue(actorId, line),
    ...(extra ?? {}),
  });
  const now = timeOf(ctx);
  if (ctx.attacked) return finish('interrupted', '你们先动了手！', null, { consequence: 'attacked' });
  if (!Number.isFinite(now) || now >= expiresAtMs) return finish('expired', '我等得够久了。', null, { consequence: 'timeout' });
  if (!options.includes(choice)) return finish('invalid', '你打算怎么选？');
  if (choice === 'LEAVE') return finish('leave', '沿原路退回去。', null, { consequence: 'withdrew' });
  const hasInsight = Number.isFinite(ctx.insight)
    ? ctx.insight >= deceptionDC
    : Boolean(privateState.insightMet);
  const spotted = Boolean(bluff && hasInsight && ctx.challenge !== false);
  const intimidation = Number.isFinite(ctx.intimidation) ? ctx.intimidation : -Infinity;
  const goldGp = Number.isFinite(ctx.goldGp) ? ctx.goldGp : 0;
  if (choice === 'INTIMIDATE') {
    const dc = spotted ? Math.max(1, resolveDC - 4) : resolveDC;
    if (intimidation >= dc) {
      return finish(
        'truce',
        spotted ? '识破伎俩后对方不敢轻举妄动，同意放行。' : '放他们过去。',
        { goldGp: 0, passageDays: 1 },
        spotted ? { consequence: 'ruse_exposed', moraleDelta: -20 } : { consequence: 'intimidated' },
      );
    }
    return finish(
      'refused',
      spotted ? '即便被看穿，对方仍不肯退让。' : '你吓不倒我。',
      null,
      spotted ? { consequence: 'ruse_exposed', moraleDelta: -15 } : { consequence: 'refused' },
    );
  }
  if (!bluff && ctx.challenge === true) {
    return finish('refused', '你多心了，既然不信，那就没什么好谈的。', null, { consequence: 'false_accusation' });
  }
  if (choice === 'BRIBE' && !(goldGp >= toll)) {
    return finish('refused', '这些可不够。', null, { consequence: 'insufficient_funds' });
  }
  if (bluff) {
    if (spotted) {
      if (choice === 'DEMAND_SURRENDER' && weakened) {
        return finish('surrender', '计谋败露，我们无力再战，这就让路。', { goldGp: 0, passageDays: 1 }, {
          consequence: 'ruse_exposed',
          moraleDelta: -30,
        });
      }
      if (choice === 'DEMAND_SURRENDER') {
        return finish('exposed', '你看穿了虚张声势，首领气势一挫。', null, {
          consequence: 'ruse_exposed',
          moraleDelta: -25,
        });
      }
      return finish('exposed', '骗局被识破，对方脚步一滞，未能得手。', null, {
        consequence: 'ruse_exposed',
        moraleDelta: -25,
      });
    }
    return finish('combat', '岔路上传来了急促的脚步声。', null, { consequence: 'ambush' });
  }
  if (choice === 'DEMAND_SURRENDER') {
    return finish('surrender', '我们认输。', null, { consequence: 'surrendered' });
  }
  return finish('truce', '到明天为止，你们可以通行。', { goldGp: toll, passageDays: 1 }, { consequence: 'agreed' });
}
