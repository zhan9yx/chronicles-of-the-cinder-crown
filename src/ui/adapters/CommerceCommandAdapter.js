/**
 * @file src/ui/adapters/CommerceCommandAdapter.js
 * WP-04-06 Authoritative Commerce & Production Command Adapter (contractVersion = 1).
 *
 * Enforces strict UI view-only discipline across:
 *   1. Restaurant & Dining Table Ordering (`PurchaseMealCommand` -> `PurchaseMealResult`):
 *      - Strictly 1 command dispatch per user click (debounced / single-flight)
 *      - Zero UI self-debit (`state.gold -= price` prohibited)
 *      - Zero triple-plating (at most 1 visual plating per unique `transactionId`)
 *      - Zero default 360 balance or default 12 bill masking
 *   2. Gathering, Cooking, Metallurgy & Alchemy (`ProductionResult`):
 *      - Honest zero-output projection when `produced.length === 0`, `ok === false`, or `CANCELLED`
 *      - Zero fallback item fabrication in UI
 *   3. Royal Auction House (`settleAuction` -> authoritative `finalPriceGp` & `balanceAfterGp`):
 *      - Reads exact hammer/buyout `finalPriceGp` (zero `|| 80` fallback)
 *      - Reads exact post-settlement `balanceAfterGp` (zero `|| 360` / `2400` fallback)
 *      - Zero UI self-debit prior to authoritative settlement
 */

import { toDisplayItem } from './DisplayItemAdapter.js';

export const UNRESOLVED_BALANCE_LABEL = '--';

const _STATE_ADAPTER_META = new WeakMap();
let _globalCommerceSeq = 0;

function getOrCreateStateMeta(stateObj) {
  if (!stateObj || typeof stateObj !== 'object') {
    return {
      inFlightKeys: new Set(),
      completedCommandResults: new Map(),
      platedTransactionIds: new Set(),
      settledLotIds: new Set(),
    };
  }
  let meta = _STATE_ADAPTER_META.get(stateObj);
  if (!meta) {
    meta = {
      inFlightKeys: new Set(),
      completedCommandResults: new Map(),
      platedTransactionIds: new Set(),
      settledLotIds: new Set(),
    };
    _STATE_ADAPTER_META.set(stateObj, meta);
  }
  return meta;
}

function nextMonotonicCommandId(prefix, explicitId = '') {
  if (typeof explicitId === 'string' && explicitId.trim().length > 0) {
    return explicitId.trim();
  }
  _globalCommerceSeq += 1;
  return `${prefix}_${_globalCommerceSeq}`;
}

/**
 * Read the actor's authoritative gold balance (`gp`) without EVER fabricating
 * fallback numbers like `360`, `2400`, `80`, or `12`.
 * Legitimate `0` GP is 100% preserved (`hasAuthoritativeBalance: true, balanceGp: 0`).
 *
 * @param {Record<string, any>} [state={}]
 * @param {string} [actorId='player_leader']
 */
export function resolveAuthoritativeBalanceGp(state = {}, actorId = '') {
  if (!state || typeof state !== 'object') {
    return Object.freeze({
      hasAuthoritativeBalance: false,
      balanceGp: null,
      displayBalanceZh: UNRESOLVED_BALANCE_LABEL,
    });
  }

  const resolvedActorId = String(
    actorId || state.actorId || state.customerId || state.winnerActorId || 'player_leader'
  );

  // 1. Live EconomyLedgerContract read (`WP-02-08` EconomyLedger)
  const ledger =
    state.economyLedger ||
    state.ledger ||
    state.transactionCoordinator?.economyLedger ||
    state.transactionCoordinator?.ledger ||
    state.transactionCoordinator?._ledger ||
    null;
  if (ledger && typeof ledger.getBalanceGp === 'function') {
    const ledgerGp = Number(ledger.getBalanceGp(resolvedActorId));
    if (Number.isFinite(ledgerGp)) {
      return Object.freeze({
        hasAuthoritativeBalance: true,
        balanceGp: ledgerGp,
        displayBalanceZh: `${Math.round(ledgerGp * 100) / 100} GP`,
      });
    }
  }

  // 2. Explicit authoritative result / view-model fields
  const orderedFields = ['balanceAfterGp', 'goldGp', 'authoritativeGoldGp', 'partyGold', 'gold'];
  for (const key of orderedFields) {
    if (state[key] !== undefined && state[key] !== null && state[key] !== '') {
      const val = Number(state[key]);
      if (Number.isFinite(val) && val >= 0) {
        return Object.freeze({
          hasAuthoritativeBalance: true,
          balanceGp: val,
          displayBalanceZh: `${Math.round(val * 100) / 100} GP`,
        });
      }
    }
  }

  return Object.freeze({
    hasAuthoritativeBalance: false,
    balanceGp: null,
    displayBalanceZh: UNRESOLVED_BALANCE_LABEL,
  });
}

function resolveAuthoritativeRevision(state = {}, explicitRevision = undefined) {
  if (Number.isInteger(explicitRevision) && explicitRevision >= 0) {
    return explicitRevision;
  }
  const ledger =
    state.economyLedger ||
    state.ledger ||
    state.transactionCoordinator?.economyLedger ||
    state.transactionCoordinator?.ledger ||
    state.transactionCoordinator?._ledger ||
    null;
  if (ledger && typeof ledger.getRevision === 'function') {
    const rev = Number(ledger.getRevision());
    if (Number.isInteger(rev) && rev >= 0) return rev;
  }
  if (Number.isInteger(state.expectedRevision) && state.expectedRevision >= 0) {
    return state.expectedRevision;
  }
  if (Number.isInteger(state.economyRevision) && state.economyRevision >= 0) {
    return state.economyRevision;
  }
  return 0;
}

/**
 * Build a frozen `PurchaseMealCommand` conforming 100% to `src/contracts/Economy.d.ts`.
 */
export function buildPurchaseMealCommand(params = {}) {
  const commandId = nextMonotonicCommandId('cmd_purchase_meal', params.commandId);
  const actorId = String(params.actorId || 'player_leader').trim();
  const sessionId = String(params.sessionId || 'session_local').trim();
  const tableId = String(params.tableId || 'tavern_main_table_01').trim();
  const recipeId = String(params.recipeId || '').trim();
  const quantity = Math.max(1, Math.trunc(Number(params.quantity ?? 1) || 1));
  const expectedRevision = Math.max(0, Math.trunc(Number(params.expectedRevision ?? 0) || 0));

  if (!recipeId) {
    throw new TypeError('[CommerceCommandAdapter] buildPurchaseMealCommand requires non-empty recipeId');
  }

  return Object.freeze({
    commandId,
    actorId,
    sessionId,
    tableId,
    recipeId,
    quantity,
    expectedRevision,
  });
}

/**
 * Submit a single debounced `PurchaseMealCommand` and project the authoritative
 * `PurchaseMealResult` without UI self-debit (`state.gold -= price`) and without
 * firing duplicate plating callbacks.
 *
 * @param {Record<string, any>} state
 * @param {{
 *   recipeEntry: Record<string, any> | null,
 *   commandId?: string,
 *   debounceKey?: string,
 *   quantity?: number,
 *   distanceMeters?: number,
 *   maxDistanceMeters?: number,
 *   plateVisualOnce?: (result: any, command: any) => any,
 * }} options
 * @param {Record<string, any>} [callbacks={}]
 */
export function submitPurchaseMealIntent(state = {}, options = {}, callbacks = {}) {
  const meta = getOrCreateStateMeta(state);
  const recipeEntry = options.recipeEntry || null;
  const recipeId = String(recipeEntry?.id || recipeEntry?.recipeId || options.recipeId || '').trim();

  if (!recipeEntry || !recipeId) {
    return Object.freeze({
      ok: false,
      code: 'UNKNOWN_RECIPE',
      reason: '未找到所选菜品或饮品条目',
      commandDispatched: false,
      command: null,
      result: null,
    });
  }

  // Strictly forbid silent 12-GP or 6-GP fallback bills when price data is missing/corrupt
  const rawUnitPrice =
    recipeEntry.unitPriceGp ??
    recipeEntry.priceGp ??
    recipeEntry.basePriceGp ??
    recipeEntry.priceGold;
  const unitPriceGp = Number(rawUnitPrice);
  if (rawUnitPrice === undefined || rawUnitPrice === null || !Number.isFinite(unitPriceGp) || unitPriceGp <= 0) {
    return Object.freeze({
      ok: false,
      code: 'INVALID_RECIPE_PRICE',
      reason: `菜品价格缺失或非法 (${recipeId})`,
      commandDispatched: false,
      command: null,
      result: null,
    });
  }

  const actorId = String(state.actorId || state.customerId || 'player_leader').trim();
  const sessionId = String(state.sessionId || 'session_local').trim();
  const tableId = String(state.tableId || 'tavern_main_table_01').trim();
  const quantity = Math.max(1, Math.trunc(Number(options.quantity ?? 1) || 1));

  // Idempotent replay / rapid double-click suppression
  if (typeof options.commandId === 'string' && meta.completedCommandResults.has(options.commandId)) {
    const cached = meta.completedCommandResults.get(options.commandId);
    return Object.freeze({
      ...cached,
      commandDispatched: false,
      idempotentReplay: true,
    });
  }

  const flightKey = String(options.debounceKey || `${tableId}:${recipeId}:${options.commandId || ''}`);
  if (meta.inFlightKeys.has(flightKey)) {
    return Object.freeze({
      ok: false,
      code: 'COMMAND_IN_FLIGHT',
      reason: '点单请求处理中，请勿重复提交',
      commandDispatched: false,
      deduplicated: true,
      command: null,
      result: null,
    });
  }

  const command = buildPurchaseMealCommand({
    commandId: options.commandId,
    actorId,
    sessionId,
    tableId,
    recipeId,
    quantity,
    expectedRevision: resolveAuthoritativeRevision(state, options.expectedRevision),
  });

  meta.inFlightKeys.add(flightKey);
  try {
    let rawResult = null;
    let handledByExternalVisualCallback = false;

    // Priority 1: Explicit PurchaseMealCommand handler callback
    if (typeof callbacks.onSubmitPurchaseMealCommand === 'function') {
      rawResult = callbacks.onSubmitPurchaseMealCommand(command);
    } else if (
      state.transactionCoordinator &&
      typeof state.transactionCoordinator.purchaseMeal === 'function'
    ) {
      // Priority 2: Direct WP-02-08 TransactionCoordinator.purchaseMeal
      const distanceM = Number.isFinite(Number(options.distanceMeters))
        ? Number(options.distanceMeters)
        : 1.0;
      const maxRangeM = Number.isFinite(Number(options.maxDistanceMeters))
        ? Number(options.maxDistanceMeters)
        : 4.5;
      rawResult = state.transactionCoordinator.purchaseMeal({
        ...command,
        unitPriceGp,
        distanceM,
        maxRangeM,
      });
    } else if (state.commandBus && typeof state.commandBus.submit === 'function') {
      // Priority 3: Authoritative CommandBus (`economy.purchase_meal`)
      const cmdRes = state.commandBus.submit({
        id: command.commandId,
        type: 'economy.purchase_meal',
        actorId: command.actorId,
        sessionId: command.sessionId,
        expectedRevision: command.expectedRevision,
        payload: {
          ...command,
          unitPriceGp,
          distanceMeters: Number.isFinite(Number(options.distanceMeters)) ? Number(options.distanceMeters) : 1.0,
          maxDistanceMeters: Number.isFinite(Number(options.maxDistanceMeters))
            ? Number(options.maxDistanceMeters)
            : 4.5,
        },
      });
      rawResult = cmdRes?.data
        ? { ...cmdRes.data, ok: cmdRes.ok, code: cmdRes.code, reason: cmdRes.reason }
        : cmdRes;
    } else {
      // Priority 4: Legacy single-callback bridge (STRICTLY ONE callback, never both!)
      const singleLegacyHandler =
        (typeof callbacks.onPurchaseMeal === 'function' && callbacks.onPurchaseMeal) ||
        (typeof callbacks.onServeOrder === 'function' && callbacks.onServeOrder) ||
        (typeof callbacks.onOrderServedOntoTable3D === 'function' && callbacks.onOrderServedOntoTable3D) ||
        null;

      if (!singleLegacyHandler) {
        return Object.freeze({
          ok: false,
          code: 'MISSING_AUTHORITATIVE_HANDLER',
          reason: '未绑定权威点餐账本处理器',
          commandDispatched: false,
          command,
          result: null,
        });
      }

      const bal = resolveAuthoritativeBalanceGp(state, actorId);
      const totalNeededGp = Math.round(unitPriceGp * quantity * 100) / 100;
      if (bal.hasAuthoritativeBalance && bal.balanceGp < totalNeededGp) {
        return Object.freeze({
          ok: false,
          code: 'INSUFFICIENT_FUNDS',
          reason: '囊中金币不足点此佳肴。',
          commandDispatched: false,
          command,
          result: null,
        });
      }

      handledByExternalVisualCallback =
        singleLegacyHandler === callbacks.onServeOrder ||
        singleLegacyHandler === callbacks.onOrderServedOntoTable3D;

      const legacyOut = singleLegacyHandler({
        ...command,
        dishId: recipeEntry.isBeverage ? state.selectedDishId || recipeId : recipeId,
        drinkId: recipeEntry.isBeverage ? recipeId : state.selectedDrinkId || recipeId,
        dishVesselId: recipeEntry.vesselId,
        drinkVesselId: recipeEntry.vesselId,
        unitPriceGp,
      });

      if (legacyOut && typeof legacyOut === 'object' && 'ok' in legacyOut && legacyOut.ok === false) {
        rawResult = legacyOut;
      } else {
        const authoritativeAfter =
          legacyOut && Number.isFinite(Number(legacyOut.balanceAfterGp))
            ? Number(legacyOut.balanceAfterGp)
            : bal.balanceGp;
        rawResult = {
          ok: true,
          transactionId: String(legacyOut?.transactionId || `tx_${command.commandId}`),
          totalBillGp: Number.isFinite(Number(legacyOut?.totalBillGp))
            ? Number(legacyOut.totalBillGp)
            : totalNeededGp,
          balanceAfterGp: authoritativeAfter,
          servingIds:
            Array.isArray(legacyOut?.servingIds) && legacyOut.servingIds.length > 0
              ? legacyOut.servingIds
              : [String(legacyOut?.orderId || `srv_${command.commandId}_1`)],
          platedRecord: legacyOut?.orderId ? legacyOut : null,
        };
      }
    }

    if (!rawResult || rawResult.ok === false) {
      return Object.freeze({
        ok: false,
        code: String(rawResult?.code || 'PURCHASE_MEAL_REJECTED'),
        reason: String(rawResult?.reason || '点单未能通过权威账本校验'),
        commandDispatched: true,
        command,
        result: rawResult || null,
      });
    }

    const normalizedResult = Object.freeze({
      ok: true,
      transactionId: String(rawResult.transactionId || `tx_${command.commandId}`),
      totalBillGp: Number(rawResult.totalBillGp),
      balanceAfterGp: Number.isFinite(Number(rawResult.balanceAfterGp))
        ? Number(rawResult.balanceAfterGp)
        : resolveAuthoritativeBalanceGp(state, actorId).balanceGp,
      servingIds: Object.freeze(
        Array.isArray(rawResult.servingIds) && rawResult.servingIds.length > 0
          ? [...rawResult.servingIds]
          : [`srv_${command.commandId}_1`]
      ),
    });

    // Authoritative view projection (NO UI arithmetic subtraction!)
    if (Number.isFinite(normalizedResult.balanceAfterGp)) {
      state.balanceAfterGp = normalizedResult.balanceAfterGp;
      state.goldGp = normalizedResult.balanceAfterGp;
    }
    state.lastPurchaseMealCommand = command;
    state.lastPurchaseMealResult = normalizedResult;

    // Trigger 3D visual plating AT MOST ONCE for this unique transactionId
    let servedRecord = rawResult.platedRecord || null;
    if (
      !handledByExternalVisualCallback &&
      !meta.platedTransactionIds.has(normalizedResult.transactionId) &&
      typeof options.plateVisualOnce === 'function'
    ) {
      meta.platedTransactionIds.add(normalizedResult.transactionId);
      servedRecord = options.plateVisualOnce(normalizedResult, command);
    } else if (handledByExternalVisualCallback) {
      meta.platedTransactionIds.add(normalizedResult.transactionId);
    }

    const outcome = Object.freeze({
      ok: true,
      commandDispatched: true,
      command,
      result: normalizedResult,
      servedRecord,
    });
    meta.completedCommandResults.set(command.commandId, outcome);
    return outcome;
  } finally {
    meta.inFlightKeys.delete(flightKey);
  }
}

/**
 * Consume an authoritative `ProductionResult` (`src/contracts/Economy.d.ts` / `ProductionService.commit`)
 * without EVER fabricating fallback dishes, ores, ingots, or potions when `produced` is empty
 * or the action was cancelled / rejected.
 *
 * @param {any} rawResult
 * @param {{ catalogLookup?: any }} [options={}]
 */
export function consumeProductionResult(rawResult, options = {}) {
  if (!rawResult || typeof rawResult !== 'object') {
    return Object.freeze({
      ok: false,
      code: 'INVALID_PRODUCTION_RESULT',
      isZeroOutput: true,
      shouldMutateInventoryInUi: false,
      produced: Object.freeze([]),
      producedDisplayItems: Object.freeze([]),
      consumed: Object.freeze([]),
      feedbackZh: '未收到有效工序结果，未产出任何物品。',
    });
  }

  const code = rawResult.code ? String(rawResult.code) : undefined;
  const rawProduced = Array.isArray(rawResult.produced)
    ? rawResult.produced
    : rawResult.outputItemId && Number(rawResult.outputQty || 0) > 0
      ? [{ itemId: rawResult.outputItemId, quantity: Number(rawResult.outputQty) }]
      : rawResult.dish && rawResult.ok !== false
        ? [rawResult.dish]
        : [];

  const validProduced = rawProduced.filter((entry) => {
    if (!entry) return false;
    const qty = Number(entry.quantity ?? entry.qty ?? entry.count ?? 1);
    return Number.isFinite(qty) && qty > 0;
  });

  if (rawResult.ok === false || code === 'CANCELLED') {
    const reasonByCode = {
      CANCELLED: '工序已取消，未产出任何物品。',
      DEPLETED_NODE: '资源点已枯竭，本次作业无产出。',
      MISSING_MATERIALS: '所需原料不足，无法完成制作。',
      INVALID_STATION: '当前工坊台面不可用。',
      INVENTORY_FULL: '行囊空间或负重已满，产出已原子回滚。',
      TOOL_BROKEN: '工具耐久耗尽，无法继续作业。',
      CRAFT_FAILED: '工序火候失准，本次未产出成品。',
    };
    return Object.freeze({
      ok: false,
      code: code || 'CRAFT_FAILED',
      isZeroOutput: true,
      shouldMutateInventoryInUi: false,
      produced: Object.freeze([]),
      producedDisplayItems: Object.freeze([]),
      consumed: Object.freeze([]),
      feedbackZh: String(
        rawResult.reason ||
          rawResult.messageZh ||
          reasonByCode[code] ||
          '工序未完成，未产出任何物品。'
      ),
    });
  }

  if (validProduced.length === 0) {
    return Object.freeze({
      ok: true,
      code,
      isZeroOutput: true,
      shouldMutateInventoryInUi: false,
      produced: Object.freeze([]),
      producedDisplayItems: Object.freeze([]),
      consumed: Object.freeze(Array.isArray(rawResult.consumed) ? [...rawResult.consumed] : []),
      feedbackZh: String(rawResult.reason || rawResult.messageZh || '本次作业产出为空。'),
    });
  }

  const producedDisplayItems = Object.freeze(
    validProduced.map((item) => toDisplayItem(item, options.catalogLookup))
  );
  const firstItem = producedDisplayItems[0];

  return Object.freeze({
    ok: true,
    code,
    isZeroOutput: false,
    shouldMutateInventoryInUi: false,
    produced: Object.freeze(validProduced.map((p) => ({ ...p }))),
    producedDisplayItems,
    consumed: Object.freeze(Array.isArray(rawResult.consumed) ? [...rawResult.consumed] : []),
    feedbackZh: String(
      rawResult.messageZh ||
        rawResult.reason ||
        `制成：${firstItem.displayNameZh} x${firstItem.quantity}`
    ),
  });
}

/**
 * Build & submit a single authoritative Royal Auction settlement command
 * (`TransactionCoordinator.settleAuction` / `economy.settle_auction`), consuming
 * the exact `finalPriceGp` and `balanceAfterGp` without `|| 80` price fallback,
 * `|| 360` / `2400` balance fallback, or UI self-debit.
 */
export function submitAuctionSettlementIntent(state = {}, options = {}, callbacks = {}) {
  const meta = getOrCreateStateMeta(state);
  const lot = options.lot;
  const lotId = String(lot?.id || lot?.lotId || options.lotId || '').trim();
  if (!lot || !lotId) {
    return Object.freeze({
      ok: false,
      code: 'UNKNOWN_AUCTION_LOT',
      reason: '未找到指定拍品记录',
      commandDispatched: false,
    });
  }

  if (lot.soldToPlayer || meta.settledLotIds.has(lotId)) {
    return Object.freeze({
      ok: false,
      code: 'LOT_ALREADY_SETTLED',
      reason: '此拍品已落槌归入您的行囊。',
      commandDispatched: false,
    });
  }

  // Strictly validate explicit finalPriceGp (forbid `|| 80` fallback!)
  const rawPrice = options.finalPriceGp;
  const finalPriceGp = Number(rawPrice);
  if (rawPrice === undefined || rawPrice === null || !Number.isFinite(finalPriceGp) || finalPriceGp <= 0) {
    return Object.freeze({
      ok: false,
      code: 'INVALID_FINAL_PRICE',
      reason: `拍卖成交价缺失或非法 (${lotId})`,
      commandDispatched: false,
    });
  }

  const flightKey = `auction_settle:${lotId}`;
  if (meta.inFlightKeys.has(flightKey)) {
    return Object.freeze({
      ok: false,
      code: 'COMMAND_IN_FLIGHT',
      reason: '落槌结算处理中，请勿重复点击',
      commandDispatched: false,
      deduplicated: true,
    });
  }

  const winnerActorId = String(
    options.winnerActorId || state.winnerActorId || state.actorId || 'player_leader'
  ).trim();
  const sessionId = String(state.sessionId || 'session_local').trim();
  const itemId = String(lot.itemId || lot.garmentId || lot.id).trim();
  const itemQty = Math.max(1, Math.trunc(Number(lot.quantity ?? 1) || 1));
  const command = Object.freeze({
    commandId: nextMonotonicCommandId('cmd_settle_auction', options.commandId),
    sessionId,
    lotId,
    winnerId: winnerActorId,
    winnerActorId,
    finalPriceGp,
    itemId,
    quantity: itemQty,
    item: Object.freeze({
      id: itemId,
      itemId,
      quantity: itemQty,
    }),
    expectedRevision: resolveAuthoritativeRevision(state, options.expectedRevision),
  });

  meta.inFlightKeys.add(flightKey);
  try {
    let rawResult = null;

    if (typeof callbacks.onSettleAuctionCommand === 'function') {
      rawResult = callbacks.onSettleAuctionCommand(command);
    } else if (
      state.transactionCoordinator &&
      typeof state.transactionCoordinator.settleAuction === 'function'
    ) {
      rawResult = state.transactionCoordinator.settleAuction(command);
    } else if (state.commandBus && typeof state.commandBus.submit === 'function') {
      const cmdRes = state.commandBus.submit({
        id: command.commandId,
        type: 'economy.settle_auction',
        actorId: command.winnerActorId,
        sessionId: command.sessionId,
        expectedRevision: command.expectedRevision,
        payload: command,
      });
      rawResult = cmdRes?.data
        ? { ...cmdRes.data, ok: cmdRes.ok, code: cmdRes.code, reason: cmdRes.reason }
        : cmdRes;
    } else if (typeof callbacks.onAuctionLotWon === 'function') {
      const bal = resolveAuthoritativeBalanceGp(state, winnerActorId);
      if (bal.hasAuthoritativeBalance && bal.balanceGp < finalPriceGp) {
        return Object.freeze({
          ok: false,
          code: 'INSUFFICIENT_FUNDS',
          reason: '随身金币不足以结清此拍品。',
          commandDispatched: false,
          command,
        });
      }
      // Pass flat-compatible settlement payload so legacy main.js reads exact finalPriceGp (never 80!)
      const legacyPayload = {
        ...lot,
        lot,
        lotId,
        itemId,
        finalPriceGp,
        winningBidGp: finalPriceGp,
        currentBidGp: finalPriceGp,
        via: options.via || 'bid',
        commandId: command.commandId,
      };
      const legacyOut = callbacks.onAuctionLotWon(legacyPayload);
      if (legacyOut && typeof legacyOut === 'object' && legacyOut.ok === false) {
        rawResult = legacyOut;
      } else {
        rawResult = {
          ok: true,
          transactionId: String(legacyOut?.transactionId || `tx_${command.commandId}`),
          lotId,
          itemId,
          finalPriceGp: Number.isFinite(Number(legacyOut?.finalPriceGp))
            ? Number(legacyOut.finalPriceGp)
            : finalPriceGp,
          balanceAfterGp: Number.isFinite(Number(legacyOut?.balanceAfterGp))
            ? Number(legacyOut.balanceAfterGp)
            : bal.balanceGp,
        };
      }
    } else {
      return Object.freeze({
        ok: false,
        code: 'MISSING_AUTHORITATIVE_AUCTION_HANDLER',
        reason: '未绑定权威拍卖结算处理器',
        commandDispatched: false,
        command,
      });
    }

    if (!rawResult || rawResult.ok === false) {
      return Object.freeze({
        ok: false,
        code: String(rawResult?.code || 'AUCTION_SETTLEMENT_FAILED'),
        reason: String(rawResult?.reason || '拍卖结算未通过校验，未扣款'),
        commandDispatched: true,
        command,
        result: rawResult || null,
      });
    }

    const resolvedSettledPriceRaw =
      rawResult.finalPriceGp ??
      rawResult.ledgerEntry?.metadata?.finalPriceGp ??
      (Number.isFinite(Number(rawResult.deltaGp)) && Number(rawResult.deltaGp) !== 0
        ? Math.abs(Number(rawResult.deltaGp))
        : undefined);
    const authoritativeFinalPriceGp = Number(resolvedSettledPriceRaw);
    if (!Number.isFinite(authoritativeFinalPriceGp) || authoritativeFinalPriceGp <= 0) {
      return Object.freeze({
        ok: false,
        code: 'INVALID_SETTLED_PRICE',
        reason: '权威结算返回的成交价非法',
        commandDispatched: true,
        command,
        result: rawResult,
      });
    }

    const authoritativeBalanceAfterGp = Number.isFinite(Number(rawResult.balanceAfterGp))
      ? Number(rawResult.balanceAfterGp)
      : resolveAuthoritativeBalanceGp(state, winnerActorId).balanceGp;

    meta.settledLotIds.add(lotId);
    lot.soldToPlayer = true;
    lot.highestBidder = 'player';
    lot.currentBidGp = authoritativeFinalPriceGp;
    lot.finalPriceGp = authoritativeFinalPriceGp;

    if (Number.isFinite(authoritativeBalanceAfterGp)) {
      state.balanceAfterGp = authoritativeBalanceAfterGp;
      state.goldGp = authoritativeBalanceAfterGp;
    }

    const settlement = Object.freeze({
      ok: true,
      transactionId: String(rawResult.transactionId || `tx_${command.commandId}`),
      lotId,
      itemId,
      finalPriceGp: authoritativeFinalPriceGp,
      balanceAfterGp: authoritativeBalanceAfterGp,
      via: options.via || 'bid',
    });
    state.lastAuctionSettlement = settlement;

    return Object.freeze({
      ok: true,
      commandDispatched: true,
      command,
      settlement,
    });
  } finally {
    meta.inFlightKeys.delete(flightKey);
  }
}
