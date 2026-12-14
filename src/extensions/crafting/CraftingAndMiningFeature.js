/**
 * @file src/extensions/crafting/CraftingAndMiningFeature.js
 * Tier-1 modular GameFeature (`src/contracts/Features.d.ts`) unifying 3D mineral
 * vein extraction, blast-furnace metallurgy smelting, blacksmith anvil forging,
 * and alchemy / 36-garment-dye distillation.
 *
 * Integrates:
 * - CommandBus (100% commandId-idempotent domain commands)
 * - WorldClock (game-second vein regeneration & timed furnace smelting)
 * - InteractionSocket (approach/contact/exit anchors & occupancy state machine for
 *   veins, blast furnaces, blacksmith anvils, and alchemy benches)
 * - ResourceScope (deterministic teardown with 0 residual THREE.Scene nodes)
 * - SaveEnvelope slice persistence via serialize() / restore() / hydrate()
 */

import * as THREE from 'three';
import { CONTRACT_VERSION, validateTextHygiene } from '../../contracts/validators.js';
import { ResourceScope } from '../../core/ResourceScope.js';
import {
  MiningAndGeologyDirector3D,
  MetallurgySmeltingDirector3D,
  AlchemyAndDyeDistilleryDirector3D,
  VEIN_DEPLETION_STAGES,
} from '../../systems/MiningMetallurgyAndAlchemy3D.js';
import { CraftingStationTransactionService } from './CraftingStationTransactionService.js';

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

export const CRAFTING_FEATURE_ID = 'crafting-mining-alchemy';

export const CRAFTING_COMMAND_TYPES = Object.freeze({
  MINE_VEIN: 'crafting.mine_vein',
  CRUSH_ORE: 'crafting.crush_ore',
  CHARGE_FURNACE: 'crafting.charge_furnace',
  PUMP_BELLOWS: 'crafting.pump_bellows',
  POUR_CRUCIBLE: 'crafting.pour_crucible',
  SMELT_FURNACE: 'crafting.smelt_furnace',
  START_SMELT_JOB: 'crafting.start_smelt_job',
  COLLECT_SMELT_JOB: 'crafting.collect_smelt_job',
  FORGE_ANVIL: 'crafting.forge_anvil',
  BREW_ALCHEMY: 'crafting.brew_alchemy',
  CANCEL_STATION: 'crafting.cancel_station',
});

export const CRAFTING_FEATURE_MANIFEST = Object.freeze({
  id: CRAFTING_FEATURE_ID,
  tier: 1,
  tierTag: 'tier1',
  dependencies: Object.freeze(['coreTime', 'coreWorld', 'coreInventory', 'coreEconomy']),
  enabledByDefault: true,
  saveSliceKey: 'craftingMiningAlchemy',
});

export class CraftingAndMiningFeature {
  /**
   * @param {object} [options]
   * @param {string} [options.id]
   * @param {1 | 'tier1'} [options.tier]
   * @param {readonly string[]} [options.dependencies]
   * @param {import('three').Object3D | null} [options.scene]
   * @param {import('../../core/CommandBus.js').CommandBus | null} [options.commandBus]
   * @param {import('../../domain/inventory/InventoryService.js').InventoryService | null} [options.inventoryService]
   * @param {import('../../domain/economy/ProductionService.js').ProductionService | null} [options.productionService]
   * @param {import('../../domain/economy/EconomyLedger.js').EconomyLedger | null} [options.economyLedger]
   * @param {object | null} [options.equipmentService]
   * @param {CraftingStationTransactionService | null} [options.transactionService]
   * @param {(x: number, z: number) => number} [options.getTerrainHeight]
   */
  constructor(options = {}) {
    this.id = isNonEmptyString(options.id) ? options.id.trim() : CRAFTING_FEATURE_ID;
    // FeatureTier contract (`0 | 1 | 2`) with explicit tierTag `'tier1'`
    this.tier = 1;
    this.tierTag = 'tier1';
    this.dependencies = Object.freeze(
      Array.isArray(options.dependencies)
        ? [...options.dependencies]
        : [...CRAFTING_FEATURE_MANIFEST.dependencies]
    );

    this._state = 'UNLOADED';
    this._options = { ...options };
    this._ctx = null;
    this._sceneParent = options.scene ?? null;
    this._commandBus = options.commandBus ?? null;
    this._ownResourceScope = null;
    this._resourceScope = null;

    this._transactionService = options.transactionService ?? null;
    this._ownsTransactionService = false;

    this.sceneRoot = null;
    this.miningDirector = null;
    this.metallurgyDirector = null;
    this.alchemyDirector = null;

    /** @type {Map<string, object>} socketId -> InteractionSocket */
    this._sockets = new Map();
    /** @type {Array<() => void>} */
    this._cleanupCallbacks = [];
    this._clockUnsubscribe = null;
  }

  get state() {
    return this._state;
  }

  get transactionService() {
    return this._transactionService;
  }

  /**
   * Initialize 3D directors, atomic transaction service, WorldClock listener,
   * CommandBus handlers, InteractionSocket registry, and ResourceScope handles.
   *
   * @param {import('../../contracts/Features.js').FeatureContext & Record<string, any>} [ctx]
   */
  async initialize(ctx = {}) {
    if (this._state === 'DISPOSED') {
      throw new Error(`Cannot initialize disposed feature "${this.id}"`);
    }
    if (this._state === 'READY' || this._state === 'ACTIVE' || this._state === 'SUSPENDED') {
      return;
    }

    this._state = 'LOADING';
    try {
      this._ctx = ctx || {};
      const sessionId = isNonEmptyString(this._ctx.sessionId)
        ? this._ctx.sessionId.trim()
        : 'default_session';
      const sceneParent = this._ctx.scene ?? this._sceneParent ?? null;
      this._sceneParent = sceneParent;

      if (this._ctx.commandBus && !this._commandBus) {
        this._commandBus = this._ctx.commandBus;
      }

      if (this._ctx.resources && typeof this._ctx.resources.retain === 'function') {
        this._resourceScope = this._ctx.resources;
      } else {
        this._ownResourceScope = new ResourceScope({
          id: `scope_${this.id}`,
          sessionId,
          featureId: this.id,
        });
        this._resourceScope = this._ownResourceScope;
      }

      const inventoryService =
        this._options.inventoryService ?? this._ctx.inventoryService ?? null;
      const productionService =
        this._options.productionService ?? this._ctx.productionService ?? null;
      const economyLedger =
        this._options.economyLedger ?? this._ctx.economyLedger ?? null;
      const equipmentService =
        this._options.equipmentService ?? this._ctx.equipmentService ?? null;
      const eventBus = this._ctx.events ?? this._options.eventBus ?? null;

      if (!this._transactionService) {
        this._transactionService = new CraftingStationTransactionService({
          inventoryService: inventoryService || undefined,
          productionService: productionService || undefined,
          economyLedger,
          equipmentService,
          eventBus,
          sessionId,
        });
        this._ownsTransactionService = true;
      }

      // Build feature 3D scene root and directors
      this.sceneRoot = new THREE.Group();
      this.sceneRoot.name = 'feature_crafting_mining_alchemy_root';

      this.miningDirector = new MiningAndGeologyDirector3D({
        getTerrainHeight: this._options.getTerrainHeight,
        transactionService: this._transactionService,
      });
      this.metallurgyDirector = new MetallurgySmeltingDirector3D({
        transactionService: this._transactionService,
      });
      this.alchemyDirector = new AlchemyAndDyeDistilleryDirector3D({
        transactionService: this._transactionService,
      });

      this.sceneRoot.add(this.miningDirector.sceneRoot);
      this.sceneRoot.add(this.metallurgyDirector.sceneRoot);
      this.sceneRoot.add(this.alchemyDirector.sceneRoot);

      if (this._sceneParent && typeof this._sceneParent.add === 'function') {
        this._sceneParent.add(this.sceneRoot);
      }

      this._resourceScope.retain(this.sceneRoot, {
        id: `${this.id}_scene_root`,
        kind: 'mesh',
        disposeFn: () => {
          this._detachAndDisposeSceneObjects();
        },
      });

      // Subscribe to WorldClock for game-second vein regeneration & timed smelting
      const clock = this._ctx.clock ?? this._options.worldClock ?? null;
      if (clock && typeof clock.subscribe === 'function') {
        this._clockUnsubscribe = clock.subscribe({
          onTimeAdvanced: (interval) => {
            this._onWorldClockAdvanced(interval);
          },
        });
        this._cleanupCallbacks.push(() => {
          if (this._clockUnsubscribe) {
            this._clockUnsubscribe();
            this._clockUnsubscribe = null;
          }
        });
      }

      // Register authoritative CommandBus handlers
      if (this._commandBus && typeof this._commandBus.registerHandler === 'function') {
        this._registerCommandHandlers(this._commandBus);
      }

      // Register optional UI quick-actions
      if (this._ctx.ui && typeof this._ctx.ui.registerAction === 'function') {
        const unregUi = this._ctx.ui.registerAction({
          id: `${this.id}:cancel_active_station`,
          label: '离开当前工位',
          handler: () => {
            this.releaseAllStationSockets();
          },
        });
        if (typeof unregUi === 'function') {
          this._cleanupCallbacks.push(unregUi);
        }
      }

      this.refreshInteractionSockets();
      this._state = 'READY';
    } catch (err) {
      this._state = 'FAILED';
      throw err;
    }
  }

  async activate() {
    if (this._state === 'DISPOSED') {
      throw new Error(`Cannot activate disposed feature "${this.id}"`);
    }
    if (this._state === 'UNLOADED') {
      await this.initialize(this._ctx || {});
    }
    if (this.sceneRoot) {
      this.sceneRoot.visible = true;
    }
    this._state = 'ACTIVE';
  }

  suspend() {
    if (this._state === 'DISPOSED' || this._state === 'UNLOADED') {
      return;
    }
    // Cancel and free any occupied crafting/mining station sockets on suspend
    this.releaseAllStationSockets();
    if (this.sceneRoot) {
      this.sceneRoot.visible = false;
    }
    this._state = 'SUSPENDED';
  }

  /* ==========================================================================
   * Station Spawning & Canonical InteractionSocket Management
   * ======================================================================== */

  spawnMineralVein(veinId, position, options = {}) {
    const node = this.miningDirector.spawnMineralVeinNode(veinId, position, options);
    this.refreshInteractionSockets();
    return node;
  }

  spawnSmeltingFurnace(facilityType, position, options = {}) {
    const station = this.metallurgyDirector.registerSmeltingFacility(facilityType, position, options);
    this._transactionService.registerAnvilStation(`anvil_${station.facilityId}`, {
      position: {
        x: station.position.x + 0.95,
        y: station.position.y,
        z: station.position.z + 0.25,
      },
    });
    this.refreshInteractionSockets();
    return station;
  }

  spawnAlchemyBench(facilityType, position, options = {}) {
    const bench = this.alchemyDirector.registerAlchemyBench(facilityType, position, options);
    this.refreshInteractionSockets();
    return bench;
  }

  refreshInteractionSockets() {
    const exported = [
      ...(this.miningDirector ? this.miningDirector.exportInteractionSockets() : []),
      ...(this.metallurgyDirector ? this.metallurgyDirector.exportInteractionSockets() : []),
      ...(this.alchemyDirector ? this.alchemyDirector.exportInteractionSockets() : []),
    ];

    const seenIds = new Set();
    for (const sock of exported) {
      seenIds.add(sock.id);
      const prev = this._sockets.get(sock.id);
      if (prev) {
        this._sockets.set(sock.id, {
          ...sock,
          occupancy: prev.occupancy,
          ...(prev.occupantId ? { occupantId: prev.occupantId } : {}),
          revision: Math.max(prev.revision, sock.revision),
        });
      } else {
        this._sockets.set(sock.id, { ...sock });
      }
    }

    for (const existingId of Array.from(this._sockets.keys())) {
      if (!seenIds.has(existingId)) {
        this._sockets.delete(existingId);
      }
    }
    return this.getInteractionSockets();
  }

  getInteractionSockets() {
    return Array.from(this._sockets.values()).map((s) => ({
      ...s,
      approachLocal: { ...s.approachLocal },
      contactLocal: { ...s.contactLocal },
      exitLocal: { ...s.exitLocal },
      actorAnchor: {
        position: { ...s.actorAnchor.position },
        yawRad: s.actorAnchor.yawRad,
      },
    }));
  }

  getInteractionSocket(socketId) {
    const s = this._sockets.get(socketId);
    if (!s) return null;
    return {
      ...s,
      approachLocal: { ...s.approachLocal },
      contactLocal: { ...s.contactLocal },
      exitLocal: { ...s.exitLocal },
      actorAnchor: {
        position: { ...s.actorAnchor.position },
        yawRad: s.actorAnchor.yawRad,
      },
    };
  }

  occupyStationSocket(socketId, actorId, mode = 'occupied') {
    const sock = this._sockets.get(socketId);
    if (!sock) {
      return { ok: false, code: 'SOCKET_NOT_FOUND', reason: `Unknown socket "${socketId}"` };
    }
    if (sock.occupancy !== 'free' && sock.occupantId && sock.occupantId !== actorId) {
      return {
        ok: false,
        code: 'SOCKET_OCCUPIED',
        reason: `Socket "${socketId}" is already occupied by "${sock.occupantId}"`,
      };
    }
    sock.occupancy = mode === 'reserved' ? 'reserved' : 'occupied';
    sock.occupantId = actorId;
    sock.revision += 1;
    return { ok: true, socket: this.getInteractionSocket(socketId) };
  }

  releaseStationSocket(socketId, actorId = null) {
    const sock = this._sockets.get(socketId);
    if (!sock) {
      return { ok: false, code: 'SOCKET_NOT_FOUND', reason: `Unknown socket "${socketId}"` };
    }
    if (actorId && sock.occupantId && sock.occupantId !== actorId) {
      return {
        ok: false,
        code: 'OCCUPANT_MISMATCH',
        reason: `Socket "${socketId}" is owned by "${sock.occupantId}"`,
      };
    }
    if (sock.occupancy !== 'free' || sock.occupantId) {
      sock.occupancy = 'free';
      delete sock.occupantId;
      sock.revision += 1;
    }
    return { ok: true, socket: this.getInteractionSocket(socketId) };
  }

  releaseAllStationSockets() {
    for (const sock of this._sockets.values()) {
      if (sock.occupancy !== 'free' || sock.occupantId) {
        sock.occupancy = 'free';
        delete sock.occupantId;
        sock.revision += 1;
      }
    }
  }

  /* ==========================================================================
   * WorldClock Advancement & CommandBus Dispatch
   * ======================================================================== */

  _onWorldClockAdvanced(interval) {
    if (this._state === 'DISPOSED' || !this._transactionService) return;
    const elapsedSec =
      typeof interval === 'number'
        ? Math.max(0, interval)
        : Math.max(0, Number(interval?.elapsedSec) || 0);
    if (elapsedSec <= 0) return;

    const progress = this._transactionService.advanceGameTime(interval);

    // Sync 3D mineral vein stage meshes when depleted veins finish regenerating
    if (this.miningDirector) {
      this.miningDirector.advanceGeologicalTimeSeconds(elapsedSec);
      for (const rv of progress.regeneratedVeins) {
        const node = this.miningDirector.veinNodes.get(rv.nodeId);
        if (node) {
          node.regenRemainingSeconds = 0;
          node.regenRemainingDays = 0;
          node.stationRevision = rv.stationRevision;
          this.miningDirector._setVeinStage(node, VEIN_DEPLETION_STAGES.INTACT_FULL);
        }
      }
    }

    // Sync 3D furnace metadata when timed smelt jobs reach ready_to_collect
    if (this.metallurgyDirector) {
      for (const furnace of this.metallurgyDirector.facilities.values()) {
        const txState = this._transactionService.getFurnaceState(furnace.facilityId);
        if (txState) {
          furnace.activeSmeltJob = txState.activeSmeltJob ? { ...txState.activeSmeltJob } : null;
          furnace.stationRevision = txState.stationRevision;
        }
      }
    }
  }

  _syncDirectorAfterTx(domain, stationId) {
    if (domain === 'mining' && this.miningDirector && this._transactionService) {
      const node = this.miningDirector.veinNodes.get(stationId);
      const st = this._transactionService.getVeinState(stationId);
      if (node && st) {
        node.strikeProgress = st.strikeProgress;
        node.regenRemainingSeconds = st.regenRemainingSeconds;
        node.regenRemainingDays = st.regenRemainingDays;
        node.stationRevision = st.stationRevision;
        this.miningDirector._setVeinStage(node, st.stage);
      }
    } else if (domain === 'metallurgy' && this.metallurgyDirector && this._transactionService) {
      const fac = this.metallurgyDirector.facilities.get(stationId);
      const st = this._transactionService.getFurnaceState(stationId);
      if (fac && st) {
        fac.currentTempC = st.currentTempC;
        fac.chargedFuelId = st.chargedFuelId;
        fac.chargedFluxId = st.chargedFluxId;
        fac.chargedConcentrates = { ...st.chargedConcentrates };
        fac.activeSmeltJob = st.activeSmeltJob ? { ...st.activeSmeltJob } : null;
        fac.stationRevision = st.stationRevision;
      }
    } else if (domain === 'alchemy' && this.alchemyDirector && this._transactionService) {
      const bench = this.alchemyDirector.facilities.get(stationId);
      const st = this._transactionService.getAlchemyBenchState(stationId);
      if (bench && st) {
        bench.sortedTray = { ...st.sortedTray };
        bench.processedPowders = { ...st.processedPowders };
        bench.stationRevision = st.stationRevision;
      }
    }
    this.refreshInteractionSockets();
  }

  _wrapProductionToCommandResult(prodResult) {
    if (!prodResult.ok) {
      return {
        ok: false,
        code: prodResult.code || 'CRAFT_FAILED',
        message: prodResult.reason || 'Crafting operation rejected',
        recoverable: true,
        data: prodResult,
      };
    }
    return {
      ok: true,
      code: 'OK',
      committedRevision: prodResult.stationRevision,
      events: prodResult.events || [],
      data: prodResult,
    };
  }

  _registerCommandHandlers(bus) {
    const busPublishesEvents = Boolean(bus._eventBus);
    const txOpts = { suppressBusPublish: busPublishesEvents };

    const bindings = [
      [
        CRAFTING_COMMAND_TYPES.MINE_VEIN,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.mineMineralVein(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('mining', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.CRUSH_ORE,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.crushOre(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.CHARGE_FURNACE,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.chargeFurnace(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.PUMP_BELLOWS,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.pumpBellows(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.POUR_CRUCIBLE,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.pourCrucible(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.SMELT_FURNACE,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.smeltAtFurnace(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.START_SMELT_JOB,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.startSmeltJob(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.COLLECT_SMELT_JOB,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.collectSmeltJob(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('metallurgy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.FORGE_ANVIL,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.forgeAtAnvil(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.BREW_ALCHEMY,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          const res = this._transactionService.brewAtAlchemyBench(
            { ...payload, commandId: cmd.commandId, actorId: cmd.actorId },
            txOpts
          );
          this._syncDirectorAfterTx('alchemy', res.stationId);
          return this._wrapProductionToCommandResult(res);
        },
      ],
      [
        CRAFTING_COMMAND_TYPES.CANCEL_STATION,
        (cmd) => {
          const payload = isPlainObject(cmd.payload) ? cmd.payload : {};
          if (isNonEmptyString(payload.socketId)) {
            this.releaseStationSocket(payload.socketId, cmd.actorId);
          } else {
            this.releaseAllStationSockets();
          }
          // Cancel strictly produces 0 fallback items
          return {
            ok: true,
            code: 'OK',
            events: [],
            data: {
              ok: false,
              code: 'CANCELLED',
              stationId: payload.stationId || payload.socketId || 'station_cancelled',
              consumed: [],
              produced: [],
              toolDurabilityDelta: 0,
              stationRevision: 0,
              elapsedGameSeconds: 0,
              reason: 'Station panel closed; socket released to free with zero items produced',
            },
          };
        },
      ],
    ];

    for (const [cmdType, fn] of bindings) {
      const unreg = bus.registerHandler(cmdType, fn, this.id);
      this._cleanupCallbacks.push(unreg);
    }
  }

  /* ==========================================================================
   * Persistence (serialize / restore / hydrate) & Deterministic Teardown
   * ======================================================================== */

  serialize() {
    const snapshot = {
      schemaVersion: 1,
      contractVersion: CONTRACT_VERSION,
      featureId: this.id,
      tier: this.tier,
      tierTag: this.tierTag,
      miningDirector: this.miningDirector ? this.miningDirector.serialize() : null,
      metallurgyDirector: this.metallurgyDirector ? this.metallurgyDirector.serialize() : null,
      alchemyDirector: this.alchemyDirector ? this.alchemyDirector.serialize() : null,
      transactionService: this._transactionService ? this._transactionService.serialize() : null,
      sockets: Array.from(this._sockets.values()).map((s) => ({
        id: s.id,
        occupancy: s.occupancy,
        ...(s.occupantId ? { occupantId: s.occupantId } : {}),
        revision: s.revision,
      })),
    };

    const hygiene = validateTextHygiene(snapshot, 'craftingAndMiningFeatureSnapshot');
    if (!hygiene.ok) {
      throw new Error(`CraftingAndMiningFeature.serialize hygiene violation: ${hygiene.errors[0].message}`);
    }
    return snapshot;
  }

  async hydrate(snapshot) {
    if (!isPlainObject(snapshot)) {
      throw new TypeError('CraftingAndMiningFeature.hydrate requires a snapshot object');
    }
    if (this._state === 'UNLOADED') {
      await this.initialize(this._ctx || {});
    }

    if (this.miningDirector && isPlainObject(snapshot.miningDirector)) {
      this.miningDirector.hydrate(snapshot.miningDirector);
    }
    if (this.metallurgyDirector && isPlainObject(snapshot.metallurgyDirector)) {
      this.metallurgyDirector.hydrate(snapshot.metallurgyDirector);
    }
    if (this.alchemyDirector && isPlainObject(snapshot.alchemyDirector)) {
      this.alchemyDirector.hydrate(snapshot.alchemyDirector);
    }
    if (this._transactionService && isPlainObject(snapshot.transactionService)) {
      this._transactionService.hydrate(snapshot.transactionService);
    }

    // Ensure 3D director meshes reflect authoritative hydrated transactionService state
    if (this._transactionService && this.miningDirector) {
      for (const node of this.miningDirector.veinNodes.values()) {
        const st = this._transactionService.getVeinState(node.nodeId);
        if (st) {
          node.strikeProgress = st.strikeProgress;
          node.regenRemainingSeconds = st.regenRemainingSeconds;
          node.regenRemainingDays = st.regenRemainingDays;
          node.stationRevision = st.stationRevision;
          this.miningDirector._setVeinStage(node, st.stage);
        }
      }
    }
    if (this._transactionService && this.metallurgyDirector) {
      for (const fac of this.metallurgyDirector.facilities.values()) {
        const st = this._transactionService.getFurnaceState(fac.facilityId);
        if (st) {
          fac.currentTempC = st.currentTempC;
          fac.chargedFuelId = st.chargedFuelId;
          fac.chargedFluxId = st.chargedFluxId;
          fac.chargedConcentrates = { ...st.chargedConcentrates };
          fac.activeSmeltJob = st.activeSmeltJob ? { ...st.activeSmeltJob } : null;
          fac.stationRevision = st.stationRevision;
        }
      }
    }

    this.refreshInteractionSockets();
    if (Array.isArray(snapshot.sockets)) {
      for (const savedSock of snapshot.sockets) {
        const live = this._sockets.get(savedSock.id);
        if (live) {
          live.occupancy = savedSock.occupancy || 'free';
          if (savedSock.occupantId) {
            live.occupantId = savedSock.occupantId;
          } else {
            delete live.occupantId;
          }
          if (typeof savedSock.revision === 'number') {
            live.revision = savedSock.revision;
          }
        }
      }
    }
  }

  async restore(snapshot) {
    return this.hydrate(snapshot);
  }

  _detachAndDisposeSceneObjects() {
    if (this.miningDirector) {
      this.miningDirector.dispose();
    }
    if (this.metallurgyDirector) {
      this.metallurgyDirector.dispose();
    }
    if (this.alchemyDirector) {
      this.alchemyDirector.dispose();
    }
    if (this.sceneRoot) {
      if (this.sceneRoot.parent && typeof this.sceneRoot.parent.remove === 'function') {
        this.sceneRoot.parent.remove(this.sceneRoot);
      }
      while (this.sceneRoot.children.length > 0) {
        this.sceneRoot.remove(this.sceneRoot.children[this.sceneRoot.children.length - 1]);
      }
    }
  }

  async dispose() {
    if (this._state === 'DISPOSED') return;

    this.releaseAllStationSockets();

    while (this._cleanupCallbacks.length > 0) {
      const fn = this._cleanupCallbacks.pop();
      try {
        if (typeof fn === 'function') fn();
      } catch (_err) {
        // Isolate individual teardown failures
      }
    }

    this._detachAndDisposeSceneObjects();

    if (this._ownResourceScope && !this._ownResourceScope.disposed) {
      this._ownResourceScope.dispose();
    } else if (
      this._resourceScope &&
      !this._resourceScope.disposed &&
      typeof this._resourceScope.releaseById === 'function'
    ) {
      this._resourceScope.releaseById(`${this.id}_scene_root`);
    }

    if (this._ownsTransactionService && this._transactionService && !this._transactionService.disposed) {
      this._transactionService.dispose();
    }

    this._sockets.clear();
    this.miningDirector = null;
    this.metallurgyDirector = null;
    this.alchemyDirector = null;
    this.sceneRoot = null;
    this._ctx = null;
    this._state = 'DISPOSED';
  }
}

export function createFeature(options = {}) {
  return new CraftingAndMiningFeature(options);
}

export default CraftingAndMiningFeature;
