/**
 * @file src/domain/quests/DialogueSession.js
 * Authoritative NPC dialogue session controller producing normalized GameCommands
 * and DomainEvents (contractVersion = 1).
 *
 * Architectural red lines:
 * - Selecting dialogue options NEVER directly mutates player goldGp or inventory arrays;
 *   all state-changing intents emit canonical GameCommands / DomainEvents.
 * - Strictly ZERO numerical affinity scores, deltas, or percentages exposed anywhere
 *   in UI views, commands, or domain events.
 * - Over-the-shoulder camera pose integrates external spatial collision queries and
 *   maintains multi-turn side continuity without axis jumping unless occluded.
 */

import { CONTRACT_VERSION, validateTextHygiene } from '../../contracts/validators.js';
import {
  computeDialogueOverShoulderCameraPose,
  verifyUiPayloadZeroAffinityLeak
} from '../../systems/InteractiveNpcDialogueDirector.js';

const FORBIDDEN_AFFINITY_KEY_PATTERN =
  /(affinity|favorability|likability|loveScore|relationshipScore|affectionPoints|friendshipMeter|trustPercent|trustPct|affinityDelta|affinityScore)/i;

const FORBIDDEN_AFFINITY_TEXT_PATTERN =
  /(好感度|亲密度|信任度|好感值|关系值|\baffinity\b|\bfavorability\b|[+-]\s*\d+\s*(?:好感|亲密|信任)|\d+\s*%\s*(?:好感|亲密|信任)|(?:好感|亲密|信任)\s*\d+)/i;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sanitizeText(raw, fallback = '') {
  if (typeof raw !== 'string') return fallback;
  return raw.replace(/\s\u00b7|\u00b7\s/g, ' - ').trim() || fallback;
}

function deepFreeze(value, seen = new WeakSet()) {
  if (value === null || typeof value !== 'object') return value;
  if (seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      deepFreeze(value[i], seen);
    }
    return Object.freeze(value);
  }
  const proto = Object.getPrototypeOf(value);
  if (proto === Object.prototype || proto === null) {
    for (const key of Object.keys(value)) {
      deepFreeze(value[key], seen);
    }
    return Object.freeze(value);
  }
  return Object.freeze(value);
}

/**
 * Recursively asserts that an object (command payload, event payload, or UI view)
 * exposes zero numerical affinity fields, affinity deltas, or affinity percentage strings,
 * and upholds zero-emoji / zero-spaced-middle-dot text hygiene.
 */
export function assertZeroAffinityExposure(node, path = 'dialogue') {
  const seen = new WeakSet();

  function walk(curr, currPath) {
    if (curr === null || curr === undefined) return;
    if (typeof curr === 'string') {
      if (FORBIDDEN_AFFINITY_TEXT_PATTERN.test(curr)) {
        throw new Error(`Forbidden affinity number or percentage leaked at ${currPath}: "${curr}"`);
      }
      const hygiene = validateTextHygiene(curr, currPath);
      if (!hygiene.ok) {
        throw new Error(`Text hygiene violation at ${currPath}: ${hygiene.errors[0].message}`);
      }
      return;
    }
    if (typeof curr !== 'object') return;
    if (seen.has(curr)) return;
    seen.add(curr);
    if (Array.isArray(curr)) {
      for (let i = 0; i < curr.length; i += 1) {
        walk(curr[i], `${currPath}[${i}]`);
      }
      return;
    }
    for (const [k, v] of Object.entries(curr)) {
      if (FORBIDDEN_AFFINITY_KEY_PATTERN.test(k)) {
        throw new Error(`Forbidden affinity key "${k}" exposed at ${currPath}.${k}`);
      }
      walk(v, `${currPath}.${k}`);
    }
  }

  walk(node, path);
  return true;
}

function normalizeDialogueNodes(rawNodes, startNodeId, npcId, speakerNameZh) {
  if (!rawNodes) return null;
  const nodeMap = new Map();
  const list = Array.isArray(rawNodes)
    ? rawNodes
    : isPlainObject(rawNodes)
      ? Object.entries(rawNodes).map(([id, val]) => ({ id, ...val }))
      : [];

  for (let i = 0; i < list.length; i += 1) {
    const raw = list[i];
    if (!isPlainObject(raw)) continue;
    const nodeId = isNonEmptyString(raw.id) ? raw.id.trim() : `node_${i + 1}`;
    const choices = (Array.isArray(raw.choices) ? raw.choices : []).map((ch, idx) => {
      const chId = isNonEmptyString(ch.id) ? ch.id.trim() : `${nodeId}_choice_${idx + 1}`;
      const label = sanitizeText(ch.label || ch.labelZh || ch.text || chId, chId);
      assertZeroAffinityExposure(label, `node.${nodeId}.choices[${idx}].label`);
      return {
        id: chId,
        label,
        subtitleZh: sanitizeText(ch.subtitleZh || ch.hintZh || '', ''),
        enabled: ch.enabled !== false,
        requiredFlag: isNonEmptyString(ch.requiredFlag) ? ch.requiredFlag.trim() : null,
        nextNodeId: isNonEmptyString(ch.nextNodeId) ? ch.nextNodeId.trim() : null,
        endsDialogue: Boolean(ch.endsDialogue),
        responseLineZh: sanitizeText(ch.responseLineZh || ch.outcomeText || '', ''),
        effects: isPlainObject(ch.effects) ? { ...ch.effects } : { ...ch }
      };
    });

    const line = sanitizeText(
      raw.spokenLineZh || raw.text || raw.lineZh || raw.sceneText || '有何贵干？',
      '有何贵干？'
    );
    assertZeroAffinityExposure(line, `node.${nodeId}.spokenLineZh`);

    nodeMap.set(nodeId, {
      id: nodeId,
      speakerNpcId: isNonEmptyString(raw.speakerNpcId) ? raw.speakerNpcId.trim() : npcId,
      speakerNameZh: sanitizeText(raw.speakerNameZh || speakerNameZh, speakerNameZh),
      spokenLineZh: line,
      // Only the current beat's public copy travels with the dialogue.
      registers:Object.fromEntries(['objectiveZh','journalZh','clueFlavorZh']
        .filter(key=>isNonEmptyString(raw[key])).map(key=>[key,sanitizeText(raw[key])])),
      choices
    });
  }

  if (nodeMap.size === 0) return null;
  const resolvedStart =
    isNonEmptyString(startNodeId) && nodeMap.has(startNodeId.trim())
      ? startNodeId.trim()
      : nodeMap.keys().next().value;
  return { nodeMap, startNodeId: resolvedStart };
}

export class DialogueSession {
  /**
   * @param {object} [options]
   * @param {string} [options.sessionId='default']
   * @param {string} [options.dialogueSessionId]
   * @param {string} [options.actorId='player']
   * @param {import('../../systems/InteractiveNpcDialogueDirector.js').InteractiveNpcDialogueDirector | null} [options.director=null]
   * @param {import('../../core/CommandBus.js').CommandBus | null} [options.commandBus=null]
   * @param {import('../../core/EventBus.js').EventBus | null} [options.eventBus=null]
   * @param {object | null} [options.spatialWorld=null]
   * @param {Function | null} [options.raycastDistanceFn=null]
   * @param {Function | null} [options.sampleTerrainHeightFn=null]
   * @param {Function | null} [options.hasLineOfSight=null]
   * @param {Array<object> | null} [options.wallColliders=null]
   * @param {boolean} [options.autoSubmitCommands=false]
   */
  constructor(options = {}) {
    this._worldSessionId = isNonEmptyString(options.sessionId)
      ? options.sessionId.trim()
      : (options.commandBus?.sessionId || options.eventBus?.sessionId || 'default');
    this._dialogueSessionId = isNonEmptyString(options.dialogueSessionId)
      ? options.dialogueSessionId.trim()
      : `dlg_session_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    this._actorId = isNonEmptyString(options.actorId) ? options.actorId.trim() : 'player';
    this._director = options.director ?? null;
    this._commandBus = options.commandBus ?? null;
    this._eventBus = options.eventBus ?? null;
    this._autoSubmitCommands = Boolean(options.autoSubmitCommands);
    this._ownerTag = `DialogueSession:${this._dialogueSessionId}`;

    this._spatialConfig = {
      spatialWorld: options.spatialWorld ?? null,
      raycastDistanceFn: typeof options.raycastDistanceFn === 'function' ? options.raycastDistanceFn : null,
      sampleTerrainHeightFn:
        typeof options.sampleTerrainHeightFn === 'function' ? options.sampleTerrainHeightFn : null,
      hasLineOfSight:
        typeof options.hasLineOfSight === 'function'
          ? options.hasLineOfSight
          : typeof options.hasLineOfSightFn === 'function'
            ? options.hasLineOfSightFn
            : null,
      wallColliders: Array.isArray(options.wallColliders) ? [...options.wallColliders] : null
    };

    this._state = 'IDLE'; // 'IDLE' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'DISPOSED'
    this._npcId = null;
    this._speakerNameZh = '';
    this._speakerTitleZh = '';
    this._tree = null;
    this._currentNodeId = null;
    this._directorUiCard = null;
    this._cameraPose = null;
    this._playerContextSnapshot = {};
    this._worldFlagsSnapshot = {};
    this._turnIndex = 0;
    this._revision = 0;
    this._eventSequence = 0;
    this._emittedCommandHistory = [];
    this._releasePauseFn = null;
  }

  get state() {
    return this._state;
  }

  get sessionId() {
    return this._worldSessionId;
  }

  get dialogueSessionId() {
    return this._dialogueSessionId;
  }

  get npcId() {
    return this._npcId;
  }

  isActive() {
    return this._state === 'ACTIVE';
  }

  getCameraPose() {
    return this._cameraPose;
  }

  getCommandHistory() {
    return deepFreeze([...this._emittedCommandHistory]);
  }

  _nextRevision() {
    const busRev =
      this._commandBus && typeof this._commandBus.getRevision === 'function'
        ? this._commandBus.getRevision()
        : 0;
    this._revision = Math.max(this._revision, busRev) + 1;
    return this._revision;
  }

  _nextEventSequence() {
    const busSeq =
      this._eventBus && typeof this._eventBus.getLastSequence === 'function'
        ? this._eventBus.getLastSequence()
        : 0;
    this._eventSequence = Math.max(this._eventSequence, busSeq) + 1;
    return this._eventSequence;
  }

  _createDomainEvent(type, category, payload, revision) {
    const ev = {
      eventId: `evt_${this._dialogueSessionId}_${this._nextEventSequence()}`,
      type,
      category,
      sessionId: this._worldSessionId,
      sequence: this._eventSequence,
      revision,
      timestampMs: Date.now(),
      causedByCommandId: null,
      actorId: this._actorId,
      payload
    };
    assertZeroAffinityExposure(ev.payload, `event(${type}).payload`);
    return Object.freeze(ev);
  }

  _createDomainCommand(type, payload, suffix) {
    const expectedRev =
      this._commandBus && typeof this._commandBus.getRevision === 'function'
        ? this._commandBus.getRevision()
        : this._revision;
    const cmd = {
      contractVersion: CONTRACT_VERSION,
      commandId: `cmd_${this._dialogueSessionId}_t${this._turnIndex}_${suffix}`,
      actorId: this._actorId,
      sessionId: this._worldSessionId,
      expectedRevision: expectedRev,
      type,
      payload,
      issuedAtMs: Date.now()
    };
    assertZeroAffinityExposure(cmd.payload, `command(${type}).payload`);
    return deepFreeze(cmd);
  }

  _publishEvents(events) {
    if (!this._eventBus || this._eventBus.disposed || !Array.isArray(events) || events.length === 0) {
      return;
    }
    if (typeof this._eventBus.publishBatch === 'function') {
      this._eventBus.publishBatch(events);
    } else if (typeof this._eventBus.publish === 'function') {
      for (const ev of events) {
        this._eventBus.publish(ev);
      }
    }
  }

  _solveCameraPose(contextOverride = {}) {
    const ctx = { ...this._playerContextSnapshot, ...contextOverride };
    const npcPos = ctx.npcPosition || { x: 0, y: 0, z: 0 };
    const playerPos = ctx.playerPosition || { x: npcPos.x, y: npcPos.y, z: npcPos.z + 1.85 };
    const prevPreset = this._cameraPose?.framingPreset || '';

    const pose = computeDialogueOverShoulderCameraPose(playerPos, npcPos, {
      spatialWorld: ctx.spatialWorld || this._spatialConfig.spatialWorld,
      wallColliders: ctx.wallColliders || this._spatialConfig.wallColliders || [],
      raycastDistanceFn: ctx.raycastDistanceFn || this._spatialConfig.raycastDistanceFn,
      sampleTerrainHeightFn: ctx.sampleTerrainHeightFn || this._spatialConfig.sampleTerrainHeightFn,
      hasLineOfSight:
        ctx.hasLineOfSight || ctx.hasLineOfSightFn || this._spatialConfig.hasLineOfSight,
      previousFramingPreset: ctx.previousFramingPreset || prevPreset,
      continuityHysteresis: ctx.continuityHysteresis,
      npcEyeHeightM: ctx.npcEyeHeightM,
      playerEyeHeightM: ctx.playerEyeHeightM
    });

    this._cameraPose = pose;
    return pose;
  }

  _buildCurrentUiView(spokenLineOverride = null, gestureCueZh = '') {
    if (this._tree && this._currentNodeId) {
      const node = this._tree.nodeMap.get(this._currentNodeId);
      const choices = (node?.choices || []).map((ch) => {
        const flagOk = !ch.requiredFlag || Boolean(this._worldFlagsSnapshot[ch.requiredFlag]);
        return Object.freeze({
          choiceId: ch.id,
          labelZh: ch.label,
          subtitleZh: ch.subtitleZh || '',
          enabled: Boolean(ch.enabled && flagOk)
        });
      });
      const uiView = Object.freeze({
        speakerNpcId: node?.speakerNpcId || this._npcId,
        speakerNameZh: node?.speakerNameZh || this._speakerNameZh,
        speakerTitleZh: this._speakerTitleZh,
        gestureCueZh: sanitizeText(gestureCueZh, ''),
        ...node?.registers,
        spokenLineZh: sanitizeText(spokenLineOverride || node?.spokenLineZh || '', ''),
        choices: Object.freeze(choices)
      });
      verifyUiPayloadZeroAffinityLeak(uiView);
      assertZeroAffinityExposure(uiView, 'uiView');
      return uiView;
    }

    if (this._directorUiCard) {
      const chips = (this._directorUiCard.topicChips || []).map((ch) =>
        Object.freeze({
          choiceId: ch.chipId,
          labelZh: ch.labelZh,
          subtitleZh: ch.subtitleZh || '',
          voxelIconId: ch.voxelIconId || '',
          enabled: ch.enabled !== false
        })
      );
      const uiView = Object.freeze({
        speakerNpcId: this._directorUiCard.speakerNpcId || this._npcId,
        speakerNameZh: this._directorUiCard.speakerNameZh || this._speakerNameZh,
        speakerTitleZh: this._directorUiCard.speakerTitleZh || this._speakerTitleZh,
        gestureCueZh: sanitizeText(
          gestureCueZh || this._directorUiCard.workPauseCueZh || this._directorUiCard.gestureCueZh || '',
          ''
        ),
        spokenLineZh: sanitizeText(spokenLineOverride || this._directorUiCard.spokenLineZh || '', ''),
        choices: Object.freeze(chips)
      });
      verifyUiPayloadZeroAffinityLeak(uiView);
      assertZeroAffinityExposure(uiView, 'uiView');
      return uiView;
    }

    const fallbackView = Object.freeze({
      speakerNpcId: this._npcId || 'npc_unknown',
      speakerNameZh: this._speakerNameZh || '聚落居民',
      speakerTitleZh: this._speakerTitleZh || '',
      gestureCueZh: sanitizeText(gestureCueZh, ''),
      spokenLineZh: sanitizeText(spokenLineOverride || '愿炉火照亮你的旅途。', '愿炉火照亮你的旅途。'),
      choices: Object.freeze([])
    });
    verifyUiPayloadZeroAffinityLeak(fallbackView);
    return fallbackView;
  }

  /**
   * Starts the face-to-face dialogue session without mutating any external actor inventory or wallet.
   *
   * @param {object} [params]
   */
  start(params = {}) {
    if (this._state === 'DISPOSED') {
      return deepFreeze({
        ok: false,
        code: 'SESSION_DISPOSED',
        reason: '对话会话已销毁，无法重新启动。',
        commands: [],
        events: []
      });
    }

    if (this._state === 'ACTIVE') {
      this.cancel('RESTARTED');
    }

    const npcId = isNonEmptyString(params.npcId)
      ? params.npcId.trim()
      : isNonEmptyString(params.npc?.npcId || params.npc?.id)
        ? String(params.npc.npcId || params.npc.id).trim()
        : 'npc_villager';

    this._npcId = npcId;
    this._speakerNameZh = sanitizeText(params.speakerNameZh || params.npc?.nameZh || params.npc?.name || '聚落居民', '聚落居民');
    this._speakerTitleZh = sanitizeText(params.speakerTitleZh || params.npc?.titleZh || '', '');
    this._worldFlagsSnapshot = isPlainObject(params.worldFlags) ? { ...params.worldFlags } : {};

    // Shallow-copy only pure spatial/environment query fields so player wallet/inventory references are never stored or mutated
    this._playerContextSnapshot = {
      playerPosition: params.playerPosition
        ? { x: Number(params.playerPosition.x) || 0, y: Number(params.playerPosition.y) || 0, z: Number(params.playerPosition.z) || 0 }
        : (params.player?.position
            ? { x: Number(params.player.position.x) || 0, y: Number(params.player.position.y) || 0, z: Number(params.player.position.z) || 0 }
            : { x: 0, y: 0, z: 1.85 }),
      npcPosition: params.npcPosition
        ? { x: Number(params.npcPosition.x) || 0, y: Number(params.npcPosition.y) || 0, z: Number(params.npcPosition.z) || 0 }
        : (params.npc?.position
            ? { x: Number(params.npc.position.x) || 0, y: Number(params.npc.position.y) || 0, z: Number(params.npc.position.z) || 0 }
            : { x: 0, y: 0, z: 0 }),
      weatherId: params.weatherId || 'clear',
      hourOfDay: Number.isFinite(Number(params.hourOfDay)) ? Number(params.hourOfDay) : 10.5,
      dayIndex: Number.isInteger(params.dayIndex) ? params.dayIndex : 1,
      hasLeasedPremises: Boolean(params.hasLeasedPremises),
      leasedPremises: Array.isArray(params.leasedPremises)
        ? params.leasedPremises.map((p) => ({ id: p.id, nameZh: p.nameZh }))
        : [],
      spatialWorld: params.spatialWorld || this._spatialConfig.spatialWorld,
      wallColliders: params.wallColliders || this._spatialConfig.wallColliders,
      raycastDistanceFn: params.raycastDistanceFn || this._spatialConfig.raycastDistanceFn,
      sampleTerrainHeightFn: params.sampleTerrainHeightFn || this._spatialConfig.sampleTerrainHeightFn,
      hasLineOfSight:
        params.hasLineOfSight || params.hasLineOfSightFn || this._spatialConfig.hasLineOfSight
    };

    if (params.clock && typeof params.clock.acquirePause === 'function') {
      this._releasePauseFn = params.clock.acquirePause(this._ownerTag);
    }

    this._tree = normalizeDialogueNodes(
      params.nodes || params.dialogueTree?.nodes || null,
      params.startNodeId || params.dialogueTree?.startNodeId || null,
      this._npcId,
      this._speakerNameZh
    );
    this._currentNodeId = this._tree ? this._tree.startNodeId : null;

    if (this._director) {
      const started = this._director.startDialogueSession(params.npc || this._npcId, this._playerContextSnapshot);
      this._directorUiCard = started.uiCard;
      this._speakerNameZh = started.uiCard.speakerNameZh || this._speakerNameZh;
      this._speakerTitleZh = started.uiCard.speakerTitleZh || this._speakerTitleZh;
      this._cameraPose = started.cameraPose;
    } else {
      this._directorUiCard = null;
      this._solveCameraPose();
    }

    this._state = 'ACTIVE';
    this._turnIndex = 0;

    if (this._eventBus) {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
      this._eventBus.subscribe(
        'combat/encounter_started',
        () => {
          if (this.isActive()) {
            this.cancel('COMBAT_INTERRUPTED');
          }
        },
        this._ownerTag
      );
    }

    const rev = this._nextRevision();
    const uiView = this._buildCurrentUiView();
    const startEvent = this._createDomainEvent(
      'dialogue/started',
      'dialogue',
      {
        dialogueSessionId: this._dialogueSessionId,
        npcId: this._npcId,
        speakerNameZh: this._speakerNameZh,
        nodeId: this._currentNodeId || 'director_root',
        framingPreset: this._cameraPose?.framingPreset || 'right_shoulder'
      },
      rev
    );

    const events = [startEvent];
    this._publishEvents(events);

    return deepFreeze({
      ok: true,
      dialogueSessionId: this._dialogueSessionId,
      state: this._state,
      npcId: this._npcId,
      nodeId: this._currentNodeId || 'director_root',
      cameraPose: this._cameraPose,
      uiView,
      commands: [],
      events
    });
  }

  /**
   * Selects a dialogue option or topic chip, emitting ONLY normalized GameCommands and
   * DomainEvents without touching player goldGp or inventory arrays.
   *
   * @param {string} choiceId
   * @param {object} [choiceContext={}]
   */
  choose(choiceId, choiceContext = {}) {
    if (this._state === 'DISPOSED') {
      return deepFreeze({
        ok: false,
        code: 'SESSION_DISPOSED',
        reason: '对话会话已销毁。',
        commands: [],
        events: []
      });
    }
    if (this._state !== 'ACTIVE') {
      return deepFreeze({
        ok: false,
        code: 'SESSION_NOT_ACTIVE',
        reason: '当前没有激活中的对话会话。',
        commands: [],
        events: []
      });
    }
    if (!isNonEmptyString(choiceId)) {
      return deepFreeze({
        ok: false,
        code: 'INVALID_CHOICE',
        reason: '缺少有效的对话选项标识 choiceId。',
        commands: [],
        events: []
      });
    }

    const cleanChoiceId = choiceId.trim();

    if (this._tree && this._currentNodeId) {
      return this._chooseTreeBranch(cleanChoiceId, choiceContext);
    }
    if (this._director) {
      return this._chooseDirectorTopicChip(cleanChoiceId, choiceContext);
    }

    return deepFreeze({
      ok: false,
      code: 'INVALID_CHOICE',
      reason: `未找到对话选项：${cleanChoiceId}。`,
      commands: [],
      events: []
    });
  }

  _extractCommandsAndEventsFromEffects(cleanChoiceId, eff, rev) {
    const commands = [];
    const events = [];

    // 1. Accept Quest Command
    const acceptQuestId = eff.acceptQuestId || eff.questAcceptId || null;
    if (isNonEmptyString(acceptQuestId)) {
      commands.push(
        this._createDomainCommand(
          'quest/accept',
          {
            questId: acceptQuestId.trim(),
            npcId: this._npcId,
            ...(isPlainObject(eff.questDef) ? { questDef: eff.questDef } : {})
          },
          `accept_${acceptQuestId.trim()}`
        )
      );
    }

    // 2. Turn In Quest Command
    const turnInQuestId = eff.turnInQuestId || null;
    if (isNonEmptyString(turnInQuestId)) {
      commands.push(
        this._createDomainCommand(
          'quest/turn-in',
          {
            questId: turnInQuestId.trim(),
            npcId: this._npcId,
            ...(isNonEmptyString(eff.rewardStageId) ? { rewardStageId: eff.rewardStageId.trim() } : {})
          },
          `turnin_${turnInQuestId.trim()}`
        )
      );
    }

    // 3. Advance Narrative / Quest Talk Event Command
    const setWorldFlags = Array.isArray(eff.setWorldFlags)
      ? eff.setWorldFlags.filter(isNonEmptyString).map((f) => f.trim())
      : [];
    for (const fl of setWorldFlags) {
      this._worldFlagsSnapshot[fl] = true;
    }

    if (eff.advanceQuest !== false) {
      events.push(
        this._createDomainEvent(
          'dialogue/choice_selected',
          'dialogue',
          {
            dialogueSessionId: this._dialogueSessionId,
            npcId: this._npcId,
            targetId: isNonEmptyString(eff.questTargetId) ? eff.questTargetId.trim() : this._npcId,
            choiceId: cleanChoiceId,
            setWorldFlags
          },
          rev
        )
      );
    }

    if (isNonEmptyString(eff.narrativeEventId) || setWorldFlags.length > 0) {
      commands.push(
        this._createDomainCommand(
          'quest/apply-event',
          {
            type: 'talk',
            npcId: this._npcId,
            targetId: isNonEmptyString(eff.questTargetId) ? eff.questTargetId.trim() : this._npcId,
            choiceId: cleanChoiceId,
            narrativeEventId: isNonEmptyString(eff.narrativeEventId) ? eff.narrativeEventId.trim() : null,
            setWorldFlags
          },
          `narrative_${cleanChoiceId}`
        )
      );
      events.push(
        this._createDomainEvent(
          'dialogue/narrative_advanced',
          'dialogue',
          {
            dialogueSessionId: this._dialogueSessionId,
            npcId: this._npcId,
            choiceId: cleanChoiceId,
            narrativeEventId: isNonEmptyString(eff.narrativeEventId) ? eff.narrativeEventId.trim() : null,
            setWorldFlags
          },
          rev
        )
      );
    }

    // 4. Request Open Shop / Service Panel Command (NEVER mutating money or inventory directly!)
    const shopId = eff.openShopId || eff.shopId || eff.servicePanelType || null;
    if (isNonEmptyString(shopId) || eff.openShop === true) {
      const resolvedShopId = isNonEmptyString(shopId) ? shopId.trim() : `shop_${this._npcId}`;
      commands.push(
        this._createDomainCommand(
          'shop/open',
          {
            npcId: this._npcId,
            shopId: resolvedShopId,
            serviceNameZh: sanitizeText(eff.serviceNameZh || '', '')
          },
          `shop_${resolvedShopId}`
        )
      );
      events.push(
        this._createDomainEvent(
          'dialogue/shop_requested',
          'dialogue',
          {
            dialogueSessionId: this._dialogueSessionId,
            npcId: this._npcId,
            shopId: resolvedShopId
          },
          rev
        )
      );
    }

    // 5. Gift / Item Transfer Command (delegated to InventoryService, zero local array mutation!)
    if (isNonEmptyString(eff.giftItemId)) {
      const giftItemId = eff.giftItemId.trim();
      commands.push(
        this._createDomainCommand(
          'inventory/consume-gift-item',
          {
            npcId: this._npcId,
            itemId: giftItemId,
            quantity: Math.max(1, Math.round(Number(eff.giftQuantity ?? 1) || 1))
          },
          `gift_${giftItemId}`
        )
      );
    }

    // 6. Implicit Qualitative Relationship Deed Event (STRICTLY ZERO numbers / percentages!)
    const deedTag = eff.relationshipDeedTag || eff.deedTag || eff.implicitBondCue || null;
    if (isNonEmptyString(deedTag)) {
      const cleanDeed = deedTag.trim();
      assertZeroAffinityExposure(cleanDeed, 'relationshipDeedTag');
      events.push(
        this._createDomainEvent(
          'relationship/deed_recorded',
          'dialogue',
          {
            npcId: this._npcId,
            actorId: this._actorId,
            deedTag: cleanDeed,
            demeanorCueZh: sanitizeText(eff.demeanorCueZh || '神色微动，将这份情谊默默记在心里', '')
          },
          rev
        )
      );
    }

    return { commands, events };
  }

  _chooseTreeBranch(cleanChoiceId, choiceContext = {}) {
    const node = this._tree.nodeMap.get(this._currentNodeId);
    const matched = (node?.choices || []).find((c) => c.id === cleanChoiceId);
    if (!matched) {
      return deepFreeze({
        ok: false,
        code: 'INVALID_CHOICE',
        reason: `当前对话节点不存在选项：${cleanChoiceId}。`,
        commands: [],
        events: []
      });
    }

    const flagSatisfied = !matched.requiredFlag || Boolean(this._worldFlagsSnapshot[matched.requiredFlag]);
    if (!matched.enabled || !flagSatisfied) {
      return deepFreeze({
        ok: false,
        code: 'CHOICE_LOCKED',
        reason: '当前选项条件尚未满足。',
        commands: [],
        events: []
      });
    }

    this._turnIndex += 1;
    const rev = this._nextRevision();
    const { commands, events } = this._extractCommandsAndEventsFromEffects(
      cleanChoiceId,
      matched.effects,
      rev
    );

    let ended = false;
    if (matched.endsDialogue) {
      ended = true;
    } else if (matched.nextNodeId && this._tree.nodeMap.has(matched.nextNodeId)) {
      this._currentNodeId = matched.nextNodeId;
    } else if (!matched.nextNodeId) {
      ended = true;
    }

    const cameraPose = this._solveCameraPose(choiceContext);
    const uiView = this._buildCurrentUiView(
      ended && matched.responseLineZh ? matched.responseLineZh : (matched.nextNodeId ? null : matched.responseLineZh)
    );

    if (ended) {
      this._state = 'COMPLETED';
      this._releaseClockPause();
      events.push(
        this._createDomainEvent(
          'dialogue/completed',
          'dialogue',
          {
            dialogueSessionId: this._dialogueSessionId,
            npcId: this._npcId,
            finalChoiceId: cleanChoiceId
          },
          rev
        )
      );
    }

    this._emittedCommandHistory.push(...commands);
    this._publishEvents(events);

    const commandSubmissions = [];
    if (this._autoSubmitCommands && this._commandBus) {
      for (const cmd of commands) {
        commandSubmissions.push(this._commandBus.submit(cmd));
      }
    }

    return deepFreeze({
      ok: true,
      dialogueSessionId: this._dialogueSessionId,
      state: this._state,
      npcId: this._npcId,
      choiceId: cleanChoiceId,
      nodeId: this._currentNodeId,
      ended,
      cameraPose,
      uiView,
      commands,
      events,
      ...(commandSubmissions.length > 0 ? { commandSubmissions } : {})
    });
  }

  _chooseDirectorTopicChip(cleanChipId, choiceContext = {}) {
    const currentChips = this._directorUiCard?.topicChips || [];
    const chipEntry = currentChips.find((c) => c.chipId === cleanChipId);
    if (currentChips.length > 0 && !chipEntry) {
      return deepFreeze({
        ok: false,
        code: 'INVALID_CHOICE',
        reason: `未知的话题选项：${cleanChipId}。`,
        commands: [],
        events: []
      });
    }
    if (chipEntry && chipEntry.enabled === false) {
      return deepFreeze({
        ok: false,
        code: 'CHOICE_LOCKED',
        reason: '该话题当前尚不可选。',
        commands: [],
        events: []
      });
    }

    this._turnIndex += 1;
    const rev = this._nextRevision();

    const safeDirectorPayload = {
      weatherId: choiceContext.weatherId || this._playerContextSnapshot.weatherId,
      hourOfDay: choiceContext.hourOfDay ?? this._playerContextSnapshot.hourOfDay,
      dayIndex: choiceContext.dayIndex ?? this._playerContextSnapshot.dayIndex,
      giftId: choiceContext.giftId || choiceContext.giftItem || undefined,
      targetPremises: choiceContext.targetPremises || undefined
    };

    const uiResponse = this._director.selectTopicChip(this._npcId, cleanChipId, safeDirectorPayload);
    this._directorUiCard = {
      ...this._directorUiCard,
      spokenLineZh: uiResponse.spokenLineZh,
      gestureCueZh: uiResponse.gestureCueZh,
      topicChips: uiResponse.topicChips
    };

    const cameraPose = this._director.resolveSessionCameraPose
      ? this._director.resolveSessionCameraPose(this._npcId, {
          ...this._playerContextSnapshot,
          ...choiceContext
        })
      : this._solveCameraPose(choiceContext);
    this._cameraPose = cameraPose;

    const commands = [];
    const events = [
      this._createDomainEvent(
        'dialogue/topic_selected',
        'dialogue',
        {
          dialogueSessionId: this._dialogueSessionId,
          npcId: this._npcId,
          targetId: this._npcId,
          choiceId: cleanChipId,
          topicChipId: cleanChipId
        },
        rev
      )
    ];

    const out = uiResponse.outcome || {};
    if (out.opensServicePanel && isNonEmptyString(out.servicePanelType)) {
      commands.push(
        this._createDomainCommand(
          'shop/open',
          {
            npcId: this._npcId,
            shopId: out.servicePanelType,
            serviceNameZh: sanitizeText(out.serviceNameZh || '', ''),
            revealsUnderCounterStock: Boolean(out.revealsUnderCounterStock)
          },
          `shop_${out.servicePanelType}`
        )
      );
      events.push(
        this._createDomainEvent(
          'dialogue/shop_requested',
          'dialogue',
          {
            dialogueSessionId: this._dialogueSessionId,
            npcId: this._npcId,
            shopId: out.servicePanelType
          },
          rev
        )
      );
    }

    if (out.giftAccepted && isNonEmptyString(safeDirectorPayload.giftId)) {
      commands.push(
        this._createDomainCommand(
          'inventory/consume-gift-item',
          {
            npcId: this._npcId,
            itemId: String(safeDirectorPayload.giftId),
            quantity: 1
          },
          `gift_${safeDirectorPayload.giftId}`
        )
      );
      events.push(
        this._createDomainEvent(
          'relationship/deed_recorded',
          'dialogue',
          {
            npcId: this._npcId,
            actorId: this._actorId,
            deedTag: out.giftReactionTone || 'warmly_appreciated',
            demeanorCueZh: sanitizeText(uiResponse.gestureCueZh, '')
          },
          rev
        )
      );
    } else if (cleanChipId === 'casual_chat') {
      events.push(
        this._createDomainEvent(
          'relationship/deed_recorded',
          'dialogue',
          {
            npcId: this._npcId,
            actorId: this._actorId,
            deedTag: out.conversationStageTag || 'polite_daily_chat',
            demeanorCueZh: sanitizeText(uiResponse.gestureCueZh, '')
          },
          rev
        )
      );
    }

    if (out.hireAccepted && isNonEmptyString(out.targetPremisesId)) {
      commands.push(
        this._createDomainCommand(
          'premises/assign-hireling',
          {
            npcId: this._npcId,
            premisesId: out.targetPremisesId,
            staffRoleId: out.assignedStaffRoleId || 'general_shopkeeper'
          },
          `hire_${out.targetPremisesId}`
        )
      );
    }

    if (out.masteredComplete && isNonEmptyString(out.learnedTechniqueId)) {
      commands.push(
        this._createDomainCommand(
          'narrative/unlock-technique',
          {
            npcId: this._npcId,
            techniqueId: out.learnedTechniqueId,
            assetId: out.learnedAssetId || out.learnedTechniqueId
          },
          `tech_${out.learnedTechniqueId}`
        )
      );
    }

    const uiView = this._buildCurrentUiView(uiResponse.spokenLineZh, uiResponse.gestureCueZh);
    this._emittedCommandHistory.push(...commands);
    this._publishEvents(events);

    const commandSubmissions = [];
    if (this._autoSubmitCommands && this._commandBus) {
      for (const cmd of commands) {
        commandSubmissions.push(this._commandBus.submit(cmd));
      }
    }

    return deepFreeze({
      ok: true,
      dialogueSessionId: this._dialogueSessionId,
      state: this._state,
      npcId: this._npcId,
      choiceId: cleanChipId,
      nodeId: 'director_root',
      ended: false,
      cameraPose,
      uiView,
      commands,
      events,
      ...(commandSubmissions.length > 0 ? { commandSubmissions } : {})
    });
  }

  _releaseClockPause() {
    if (typeof this._releasePauseFn === 'function') {
      const fn = this._releasePauseFn;
      this._releasePauseFn = null;
      fn();
    }
  }

  /**
   * Cancels an active dialogue session cleanly, restoring NPC routine state and releasing locks.
   */
  cancel(reason = 'USER_CANCELLED') {
    if (this._state === 'DISPOSED') {
      return deepFreeze({
        ok: false,
        code: 'SESSION_DISPOSED',
        state: this._state,
        events: []
      });
    }
    if (this._state !== 'ACTIVE') {
      return deepFreeze({
        ok: true,
        state: this._state,
        alreadyEnded: true,
        events: []
      });
    }

    this._state = 'CANCELLED';
    this._releaseClockPause();

    let farewellCard = null;
    if (this._director && this._npcId) {
      farewellCard = this._director.endDialogueSession(this._npcId);
    }
    if (this._eventBus) {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
    }

    const rev = this._nextRevision();
    const cancelReason = sanitizeText(String(reason || 'USER_CANCELLED'), 'USER_CANCELLED');
    const ev = this._createDomainEvent(
      'dialogue/cancelled',
      'dialogue',
      {
        dialogueSessionId: this._dialogueSessionId,
        npcId: this._npcId,
        reason: cancelReason
      },
      rev
    );
    const events = [ev];
    this._publishEvents(events);

    return deepFreeze({
      ok: true,
      dialogueSessionId: this._dialogueSessionId,
      state: this._state,
      npcId: this._npcId,
      reason: cancelReason,
      farewellCard,
      events
    });
  }

  /**
   * Disposes all listeners, pause tokens, and session state deterministically.
   */
  dispose() {
    if (this._state === 'DISPOSED') return;
    if (this._state === 'ACTIVE') {
      this.cancel('SESSION_TEARDOWN');
    }
    this._releaseClockPause();
    if (this._eventBus) {
      this._eventBus.unsubscribeByOwner(this._ownerTag);
    }
    this._state = 'DISPOSED';
    this._tree = null;
    this._directorUiCard = null;
    this._playerContextSnapshot = {};
  }
}

export function createDialogueSession(options = {}) {
  return new DialogueSession(options);
}

export default DialogueSession;
