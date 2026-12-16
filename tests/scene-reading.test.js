import test from 'node:test';
import assert from 'node:assert/strict';
import exemplars from '../src/content/quest_packs/seed_v3_exemplars_pack12.js';
import { validateQuestPack } from '../src/domain/quests/seed/SeedQuestSchema.js';
import { compileSceneReading } from '../src/domain/quests/scenes/SceneReading.js';
import { projectSceneReading } from '../src/domain/quests/scenes/SceneProjection.js';

// Only the host needs the blueprint. No speaker, dialogue or new action is
// required for a paragraph at an existing stage.
const quest = {
  id: 'tide_marks',
  start: 'steps',
  scenes: [{id: 'dock'}, {id: 'cellar'}],
  stages: [
    {id: 'steps', kind: 'investigation', scene: 'dock'},
    {id: 'below', kind: 'discovery', scene: 'cellar', requires: ['lowTide'],
      journalZh: '船行的账本压在最后一块踏板下面。'},
    {id: 'escape', kind: 'ending', text: '最后一班渡船把失踪的孩子送回了家。',
      reactionZh: '这是他头一回坐船没哭。', reward: 'ferry_pass'},
  ],
  timeLimitSpec: {durationHours: 2, expiredAftermath: {journalZh: '涨潮的水卷走了账本。'}},
  triggerSpec: {minHiddenLuck: 0.6},
};
const enter = {questId: quest.id, stageId: 'steps', when: 'enter',
  textZh: '水沿石阶一层层退下去，最底下那一级还没露出来。'};
const resolve = {...enter, when: 'resolve', textZh: '水从靴筒里倒出来，里头混着两粒细盐。'};
const below = {...enter, stageId: 'below', textZh: '脚下的木板一头翘起，磕在了门槛上。'};
const context = {questId: quest.id, instance: 'tide_marks_0', stageId: 'steps', when: 'enter', visible: true};
const compile = (rows = [enter, resolve, below]) => compileSceneReading(rows, [quest]);
const read = (plan, changes = {}) => projectSceneReading(plan, {...context, ...changes});

test('environmental prose preserves the manuscript and projects only a stable key and text', () => {
  const host = {...context, triggerSpec: quest.triggerSpec, anchors: {dock: [1, 2, 3]}, textZh: '替换正文'};
  const before = structuredClone(host);
  const page = projectSceneReading(compile(), host);
  assert.deepEqual(page, {key: JSON.stringify([quest.id, context.instance, 'steps', 'enter']), textZh: enter.textZh});
  assert.deepEqual(host, before);
  assert.ok(Object.isFrozen(page));
  assert.doesNotMatch(JSON.stringify(page), /escape|below|resolve|triggerSpec|anchors|ferry_pass|账本/);
});

test('visible markings, uncertainty and a corrected first impression keep their original wording', () => {
  for (const textZh of ['我以为那是盏船灯，手一碰，指尖沾了点发亮的盐。',
    '铁皮上只剩下两行字，第一行是“NORTH”，第二行是一个歪歪扭扭的“三”。',
    '隔着雾，我不知道船还在不在那儿。', '潮退了。']) {
    assert.equal(read(compile([{...enter, textZh}])).textZh, textZh);
  }
});

test('only a visible, confirmed resolution shows the after-action paragraph', () => {
  const plan = compile();
  for (const confirmed of [false, undefined, null, 1, 'true', {}, () => true]) {
    assert.equal(read(plan, {when: 'resolve', confirmed}), null);
  }
  const after = read(plan, {when: 'resolve', confirmed: true});
  assert.equal(after.textZh, resolve.textZh);
  assert.notEqual(after.key, read(plan).key);
  assert.equal(read(plan, {when: 'resolve'}), null);
  assert.equal(read(plan, {confirmed: false}).textZh, enter.textZh);
});

test('visibility is checked per viewer and per request, including after confirmation', () => {
  const plan = compile();
  for (const when of ['enter', 'resolve']) {
    const seen = read(plan, {when, confirmed: true});
    for (const visible of [false, undefined, null, 1, 'true', {}, () => true]) {
      assert.equal(read(plan, {when, visible, confirmed: true}), null);
    }
    assert.deepEqual(read(plan, {when, confirmed: true}), seen);
  }
});

test('switching stages and re-reading after a JSON round trip never advances the run', () => {
  const plan = compile();
  const first = read(plan);
  const second = read(plan, {stageId: 'below'});
  assert.equal(second.textZh, below.textZh);
  assert.notEqual(second.key, first.key);
  assert.deepEqual(read(plan), first);
  assert.deepEqual(read(JSON.parse(JSON.stringify(plan))), first);
  assert.deepEqual(read(compile([below, resolve, enter])), first);
  assert.notEqual(read(plan, {instance: 'tide_marks_1'}).key, first.key);
});

test('skipping an entry needs no read receipt and cannot synthesize a transition or missed page', () => {
  const plan = compile([resolve, below]);
  assert.equal(read(plan), null);
  assert.equal(read(plan, {when: 'skip', confirmed: true}), null);
  assert.equal(read(plan, {stageId: 'below', when: 'resolve', confirmed: true}), null);
  assert.equal(read(plan, {when: 'resolve', confirmed: true}).textZh, resolve.textZh);
  assert.equal(read(plan, {stageId: 'below'}).textZh, below.textZh);
});

test('old manuscripts have no fallback text, even when a journal entry exists', () => {
  assert.equal(read(compile([]), {stageId: 'below'}), null);
  assert.equal(read(compileSceneReading([], [])), null);
  const plan = compile([enter]);
  for (const changes of [{questId: 'unknown'}, {stageId: 'unknown'}, {stageId: 'escape'},
    {stageId: 'expired'}, {stageId: 'below'}, {when: 'resolve', confirmed: true}]) {
    assert.equal(read(plan, changes), null);
  }
});

test('quests sharing a stage name and instance cannot read one another’s page', () => {
  const other = {id: 'ferry', stages: [{id: 'steps'}]};
  const mist = {...enter, questId: other.id, textZh: '雾里传来两声短哨。'};
  const plan = compileSceneReading([mist, enter], [quest, other]);
  const first = read(plan);
  const second = read(plan, {questId: other.id});
  assert.equal(first.textZh, enter.textZh);
  assert.equal(second.textZh, mist.textZh);
  assert.notEqual(first.key, second.key);
  assert.equal(read(plan, {questId: other.id, stageId: 'below'}), null);
});

test('a real registered stage without dialogue can be read without exposing either combat exit', () => {
  const {quests} = validateQuestPack(exemplars);
  const hunt = quests.find(q => q.id === 'splitjaw_contract');
  const ravine = hunt.stages.find(s => s.id === 'ravine');
  assert.equal(ravine.dialogue, undefined);
  const row = {questId: hunt.id, stageId: ravine.id, when: 'enter', textZh: '沟底的车轮还在转，轮辐上挂了半截缰绳。'};
  const plan = compileSceneReading([row], quests);
  const page = read(plan, {questId: hunt.id, instance: hunt.id + '_0', stageId: ravine.id});
  assert.equal(page.textZh, row.textZh);
  for (const exit of [ravine.combat.victoryTo, ravine.combat.defeatTo]) {
    assert.ok(!JSON.stringify(page).includes(exit));
    const ending = hunt.stages.find(s => s.id === exit);
    assert.throws(() => compileSceneReading([{...row, textZh: ending.text}], quests), /spoiler/);
  }
  const witness = hunt.dialogues.find(d => d.id === 'witness');
  assert.throws(() => compileSceneReading([{...row, textZh: witness.text}], quests), /spoiler/);
  assert.throws(() => compileSceneReading([{...row, textZh: hunt.cast[0].traits}], quests), /spoiler/);
});

test('compiled pages detach from inputs without freezing or copying private blueprint state', () => {
  const input = structuredClone({rows: [enter], blueprints: [quest]});
  const before = structuredClone(input);
  const plan = compileSceneReading(input.rows, input.blueprints);
  assert.deepEqual(input, before);
  input.rows[0].textZh = '码头上没有灯。';
  input.blueprints[0].stages.length = 0;
  assert.equal(read(plan).textZh, enter.textZh);
  assert.ok(Object.isFrozen(plan));
  assert.throws(() => { plan[Object.keys(plan)[0]] = '别的内容'; }, TypeError);
  assert.doesNotMatch(JSON.stringify(plan), /triggerSpec|escape|below|ferry_pass|账本/);
  assert.deepEqual(structuredClone(plan), plan);
});

test('duplicate slots reject the whole supplement, including conflicting replacements', () => {
  for (const textZh of [enter.textZh, below.textZh]) {
    assert.throws(() => compile([enter, resolve, {...enter, textZh}]), /duplicate/);
  }
  assert.equal(read(compile([enter])).textZh, enter.textZh);
});

test('unknown nodes, terminal facts, scene IDs and noncanonical timings cannot become slots', () => {
  for (const patch of [{questId: 'missing'}, {questId: ['tide_marks']}, {stageId: 'dock'},
    {stageId: 'missing'}, {stageId: 'escape'}, {stageId: 'escape', when: 'resolve'},
    {stageId: 'expired'}, {stageId: 'steps '}, {when: 'exit'}, {when: 'Enter'}, {when: null}]) {
    assert.throws(() => compile([{...enter, ...patch}]), TypeError);
  }
});

test('malformed or ambiguous blueprint indexes are rejected at intake', () => {
  for (const catalog of [null, {}, [null], [quest, quest], [{...quest, id: 'bad/id'}],
    [{...quest, start: 'escape'}], [{...quest, scenes: [{id: 'dock'}]}],
    [{...quest, dialogues: [], stages: [{id: 'steps', dialogue: 'absent'}]}],
    [{...quest, stages: []}], [{...quest, stages: [null]}], [{...quest, stages: new Array(1)}],
    [{...quest, stages: [{id: 'expired'}]}], [{...quest, stages: [{id: 'steps'}, {id: 'steps'}]}]]) {
    assert.throws(() => compileSceneReading([], catalog), TypeError);
  }
});

test('the four-field supplement rejects hidden metadata, callbacks and non-data records', () => {
  const hidden = Object.defineProperty({...enter}, 'rewardId', {value: 'ferry_pass'});
  const inherited = Object.assign(Object.create({visible: true}), enter);
  for (const rows of [null, {}, new Array(1), [null], [hidden], [inherited], [{...enter, [Symbol()]: true}],
    [{...enter, visible: true}], [{...enter, confirmed: true}], [{...enter, endingId: 'escape'}],
    [{...enter, requires: ['lowTide']}], [{...enter, onRead() {}}], [{...enter, choices: []}],
    [{questId: quest.id, stageId: 'steps', when: 'enter'}]]) {
    assert.throws(() => compile(rows), TypeError);
  }
});

test('copy must be plain, well-formed Chinese prose with no placeholders or executable markup', () => {
  for (const textZh of ['', '   ', 12, '...', 'English only', ' 风停了。', '潮起了。\n', null, ['有风'],
    '潮起；风落。', '水面\u0000浮着树叶。', '水面\u202e浮着树叶。', '水面\ud800浮着树叶。',
    '门上有<b>红字</b>。', '水面浮着{item}。', '此段待补充。']) {
    assert.throws(() => compile([{...enter, textZh}]), TypeError, String(textZh));
  }
});

test('private triggers, stats, raw IDs and explicit spoilers are rejected even in resolution prose', () => {
  for (const textZh of ['隐藏幸运值为三。', '触发率为５０％。', '世 界 种 子藏在信封里。', '好感度增加了。', '信任＋３。',
    '门槛是ｍｉｎＨｉｄｄｅｎＬｕｃｋ。', '掷骰要看 triggerSpec。', '打开时写入 unlockFlag。', '出口是 escape。',
    '渡口在 x=12，z=37。', '你将获得 ferry_pass。', '奖励是旧船票。', '奖励：旧船票。', '下一幕会出现一条空船。',
    '结 局是渡船沉没。', '他不知道的是，船已经沉了。']) {
    assert.throws(() => compile([{...resolve, textZh}]), TypeError, textZh);
  }
});

test('a single sentence from an epilogue cannot pre-announce the outcome', () => {
  const draft = structuredClone(quest);
  draft.stages[2].text = '走吧！渡工把失踪的孩子送回了家。门外的脚印还没干。';
  const excerpt = {...enter, textZh: '风歇了。渡工把失踪的孩子，送回了家。'};
  assert.throws(() => compileSceneReading([excerpt], [draft]), /spoiler/);
  const local = {...enter, textZh: '水上传来一声“走吧”，听不出是谁在喊。'};
  assert.equal(read(compileSceneReading([local], [draft])).textZh, local.textZh);
});

test('copied unseen passages are detected independently of labels, punctuation and timing', () => {
  const ending = quest.stages[2];
  for (const textZh of [ending.text, ending.reactionZh, quest.stages[1].journalZh,
    quest.timeLimitSpec.expiredAftermath.journalZh, '远处传来了喊声。最后一班渡船，把失踪的孩子送回了家！']) {
    for (const row of [enter, resolve]) assert.throws(() => compile([{...row, textZh}]), /spoiler/);
  }
});

test('malformed runtime facts fail closed without coercion, lookup fallback or exceptions', () => {
  const plan = compile();
  for (const invalid of [null, undefined, [], 'steps', {}, Object.create(context)]) {
    assert.equal(projectSceneReading(plan, invalid), null);
    assert.equal(projectSceneReading(invalid, context), null);
  }
  for (const instance of ['', ' ', ' bad', 'run\n', null, undefined, {}, [], NaN, Infinity, () => 'run']) {
    assert.equal(read(plan, {instance}), null);
  }
  for (const patch of [{questId: [quest.id]}, {stageId: ['steps']}, {when: ['enter']},
    {when: 'constructor'}, {stageId: '__proto__'}, {questId: 'constructor'}]) {
    assert.equal(read(plan, patch), null);
  }
});

test('author and runtime accessors cannot execute or supply visibility or confirmation', () => {
  let calls = 0;
  const getter = {enumerable: true, get() { calls++; return true; }};
  assert.throws(() => compile([Object.defineProperty({...enter}, 'textZh', getter)]), TypeError);
  assert.throws(() => compile(Object.defineProperty([enter], 0, getter)), TypeError);
  assert.throws(() => compileSceneReading([enter], [Object.defineProperty({...quest}, 'stages', getter)]), TypeError);
  const plan = compile();
  for (const name of ['visible', 'confirmed', 'stageId', 'instance']) {
    const request = Object.defineProperty({...context, when: 'resolve', confirmed: true}, name, getter);
    assert.equal(projectSceneReading(plan, request), null);
  }
  assert.equal(calls, 0);
});
