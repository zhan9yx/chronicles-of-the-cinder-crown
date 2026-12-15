const options = ['ACCEPT_TOLL_TRUCE', 'BRIBE', 'DEMAND_SURRENDER', 'INTIMIDATE', 'LEAVE'];
const timeOf = context => context.frame?.simMs ?? context.simMs;
const dialogue = (actorId, lineZh, optionIds = [], tellZh = null, expiresAtMs = null) =>
  ({ actorId, lineZh, optionIds, tellZh, expiresAtMs });

export function openParley(leader, context) {
  const { actorId, hpRatio, cunning = 0 } = leader;
  if (!(leader.int >= 12) || leader.alive === false || context.attacked ||
      !((context.firstContact && !context.ambushed) || hpRatio < 0.35 || context.casualtyRatio > 0.5)) return null;
  const now = timeOf(context);
  const expiresAtMs = now + 8000;
  const bluff = cunning >= 0.6 && context.roll?.(JSON.stringify([actorId, 'offer', now])) < cunning;
  const insight = (context.insight ?? 0) >= (leader.deceptionDC ?? 14);
  const tell = bluff ? '它举起双手，却频频回望岔路。' + (insight ? '石墙后有脚步声正绕向你身后。' : '') : null;
  const line = bluff || hpRatio < 0.35 ? '先住手！让我的同伴离开，我就投降。' : '留下一份过路钱，今天这条路就让你们走。';
  const toll = Math.max(0, Math.ceil((context.expectedLoot ?? 10) * 0.65));
  return {
    privateState: { actorId, expiresAtMs, bluff, toll, resolveDC: leader.resolveDC ?? 12 },
    dialogue: dialogue(actorId, line, [...options], tell, expiresAtMs),
  };
}

// A proposal is a quote. Only a committed host event confers passage or ends hostilities.
export function resolveParley(privateState, choice, context) {
  const { actorId, expiresAtMs, bluff, toll, resolveDC } = privateState;
  const finish = (outcome, line, proposal = null) => ({ outcome, proposal, dialogue: dialogue(actorId, line) });
  if (context.attacked) return finish('interrupted', '你们先动了手！');
  if (timeOf(context) >= expiresAtMs) return finish('expired', '我等得够久了。');
  if (!options.includes(choice)) return finish('invalid', '你打算怎么选？');
  if (choice === 'LEAVE') return finish('leave', '沿原路退回去。');
  if (choice === 'INTIMIDATE') {
    return context.intimidation >= resolveDC
      ? finish('truce', '放他们过去。', { goldGp: 0, passageDays: 1 })
      : finish('refused', '你吓不倒我。');
  }
  if (choice === 'BRIBE' && !(context.goldGp >= toll)) return finish('refused', '这些可不够。');
  if (bluff) return finish('combat', '岔路上传来了急促的脚步声。');
  if (choice === 'DEMAND_SURRENDER') return finish('surrender', '我们认输。');
  return finish('truce', '到明天为止，你们可以通行。', { goldGp: toll, passageDays: 1 });
}
