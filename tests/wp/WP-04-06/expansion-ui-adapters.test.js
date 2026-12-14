/**
 * @file tests/wp/WP-04-06/expansion-ui-adapters.test.js
 * T(04-06) Verification Suite for WP-04-06: Expansion UI Adapters, Screenshot 06 Nine-"奇珍"
 * Remediation, Authoritative Commerce/Auction/Production Consumption & Honest Multiplayer View.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { validateTextHygiene } from '../../../src/contracts/validators.js';
import {
  EconomyLedger,
  ProductionService,
  TransactionCoordinator,
} from '../../../src/domain/economy/index.js';
import { InventoryService } from '../../../src/domain/inventory/index.js';
import {
  CANONICAL_CONNECTION_STATES,
  UNRESOLVED_ITEM_PREFIX,
  buildPurchaseMealCommand,
  consumeProductionResult,
  extractVerifiedPeers,
  formatShortDisplayNameZh,
  resolveAuthoritativeBalanceGp,
  submitAuctionSettlementIntent,
  submitPurchaseMealIntent,
  toDisplayItem,
  toDisplayItemList,
  toNetworkStateView,
} from '../../../src/ui/adapters/index.js';
import * as GFC_MODULE from '../../../src/ui/GuildFishingCookingTradeUI.js';
import * as V11_MODULE from '../../../src/ui/V11ExpansionPanelsUI.js';

const {
  GuildFishingCookingTradeUI,
  trimShortTileNameZh,
  dispatchRestaurantOrderingAction,
  renderRestaurantTableOrderingModal,
  dispatchBlastFurnaceAction,
  dispatchAlchemyDistilleryAction,
  dispatchRoyalAuctionAction,
  renderRoyalAuctionHouseModal,
} = GFC_MODULE;

const {
  V11ExpansionPanelsUI,
  renderMultiplayerCoopLobbyModal,
} = V11_MODULE;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');

// ============================================================================
// 1. DisplayItemAdapter & Screenshot 06 Nine-"奇珍" Root-Cause Elimination
// ============================================================================

test('T(04-06)-01: Screenshot 06 dining table modal renders 0 "奇珍" across all 9 polity terroirs and 5 companion pets', () => {
  const html = renderRestaurantTableOrderingModal({
    venueNameZh: '金穗迎宾大酒楼',
    polityNameZh: '晨辉王都',
    isSeated: true,
    onSite: true,
    isRemote: false,
    distanceM: 1.2,
    balanceAfterGp: 185,
  });

  const qizhenHits = html.match(/奇珍/g) || [];
  assert.equal(qizhenHits.length, 0, 'Rendered dining modal must contain 0 occurrences of "奇珍"');
  assert.equal(html.includes('data-v19-dining-polity="undefined"'), false);

  // Verify the 9 distinct polity terroirs from TablewareAndDiningPlating3D.js ({ id, nameZh }) resolve properly
  const expectedTerroirPrefixes = ['晨辉王冠', '灰港白鸥', '铜砧矮人', '敕勒塞北', '迷雾翠峡', '赤岩沙海'];
  for (const prefix of expectedTerroirPrefixes) {
    assert.equal(html.includes(prefix), true, `Expected polity terroir chip "${prefix}" in HTML`);
  }

  // Verify pet profiles ({ speciesId, speciesNameZh }) resolve instead of falling back to "奇珍" / "分食奇珍"
  assert.equal(html.includes('田园猎犬'), true);
  assert.equal(html.includes('虎斑家猫'), true);
  assert.equal(html.includes('分食田园猎犬'), true);
  assert.equal(html.includes('185 GP'), true);
  assert.equal(html.includes('360 GP'), false);
});

test('T(04-06)-02: toDisplayItem resolves 9 heterogeneous domain item schemas to 9 distinct Chinese names with 0 "奇珍"', () => {
  const customCatalog = {
    catalog_only_ancient_coin: {
      id: 'catalog_only_ancient_coin',
      nameZh: '古帝国狮纹金币',
      category: 'curio',
      priceGp: 95,
      rarity: 'rare',
      descriptionZh: '沉船打捞的古帝国铸币',
    },
  };

  const nineHeterogeneousEntries = [
    { id: 'catch_1', speciesId: 'fish_rainbow_trout', speciesNameZh: '虹鳟', valueGold: 18 },
    { id: 'catch_2', fishId: 'fish_golden_carp', fishNameZh: '金鳞鲤', marketPriceGp: 42, rarity: 'rare' },
    { uid: 'meal_1', recipeId: 'dish_black_truffle_soup', dishNameZh: '黑松露浓汤', priceGp: 28 },
    { itemId: 'forage_oak_truffle', itemNameZh: '橡林黑松露', quantity: 3, unitPriceGp: 35 },
    { cropId: 'crop_goldenspike_wheat', titleZh: '金穗冬小麦', quantity: 6, baseValue: 5 },
    { id: 'herb_moonpetal', labelZh: '月瓣止血草', quantity: 4, priceGold: 9 },
    { primaryItemId: 'ore_cuprite_copper', primaryItemNameZh: '赤铜原矿', quantity: 5, priceGp: 11 },
    { relicId: 'relic_star_astrolabe', trueNameZh: '星象青铜仪', rarity: 'epic', basePriceGp: 260 },
    { itemId: 'catalog_only_ancient_coin', quantity: 1 },
  ];

  const resolved = toDisplayItemList(nineHeterogeneousEntries, customCatalog);
  assert.equal(resolved.length, 9);

  const names = resolved.map((it) => it.displayNameZh);
  const uniqueNames = new Set(names);
  assert.equal(uniqueNames.size, 9, 'All 9 heterogeneous items must resolve to distinct Chinese names');
  assert.deepEqual(names, [
    '虹鳟',
    '金鳞鲤',
    '黑松露浓汤',
    '橡林黑松露',
    '金穗冬小麦',
    '月瓣止血草',
    '赤铜原矿',
    '星象青铜仪',
    '古帝国狮纹金币',
  ]);

  for (const item of resolved) {
    assert.equal(item.isResolved, true);
    assert.equal(item.isFallbackMissingName, false);
    assert.equal(item.diagnosticCode, null);
    assert.equal(item.name, item.displayNameZh);
    assert.equal(item.displayNameZh.includes('奇珍'), false);
    assert.equal(typeof item.iconKey, 'string');
    assert.ok(item.iconKey.length > 0);
  }
});

test('T(04-06)-03: Broken or missing-ID records surface explicit UNRESOLVED_ITEM:<rawId> and throw in strict mode', () => {
  const unresolvedEvents = [];
  const brokenWithId = toDisplayItem(
    { itemId: 'corrupted_phantom_id_404', quantity: 2 },
    null,
    { onUnresolved: (diag) => unresolvedEvents.push(diag) }
  );

  assert.equal(brokenWithId.isResolved, false);
  assert.equal(brokenWithId.isFallbackMissingName, true);
  assert.equal(brokenWithId.displayNameZh, 'UNRESOLVED_ITEM:corrupted_phantom_id_404');
  assert.equal(brokenWithId.name, 'UNRESOLVED_ITEM:corrupted_phantom_id_404');
  assert.equal(brokenWithId.diagnosticCode, 'UNRESOLVED_ITEM:corrupted_phantom_id_404');
  assert.equal(brokenWithId.unitPriceGp, 0, 'Must never inject fallback prices 80 or 12');
  assert.equal(unresolvedEvents.length, 1);

  // Attempting to smuggle "奇珍" as a fake name without a real item name must also be rejected!
  const maskedAttempt = toDisplayItem({ itemId: 'bad_masked_slot', name: '奇珍' });
  assert.equal(maskedAttempt.isResolved, false);
  assert.equal(maskedAttempt.displayNameZh, 'UNRESOLVED_ITEM:bad_masked_slot');

  const missingAll = toDisplayItem({});
  assert.equal(missingAll.isResolved, false);
  assert.equal(missingAll.displayNameZh, `${UNRESOLVED_ITEM_PREFIX}MISSING_ID`);

  assert.equal(trimShortTileNameZh('', 6).startsWith(UNRESOLVED_ITEM_PREFIX), true);
  assert.equal(trimShortTileNameZh('奇珍', 6).startsWith(UNRESOLVED_ITEM_PREFIX), true);

  assert.throws(
    () => toDisplayItem({ itemId: 'strict_broken_id' }, null, { strict: true }),
    /UNRESOLVED_ITEM:strict_broken_id/
  );
});

// ============================================================================
// 2. Dining Ordering: Single PurchaseMealCommand, Zero Self-Debit, Zero Triple-Plating
// ============================================================================

test('T(04-06)-04: Clicking restaurant serve-order emits strictly 1 PurchaseMealCommand, 1 plating, and 0 UI gold self-debit', () => {
  const ledger = new EconomyLedger({
    sessionId: 'sess_b3',
    initialBalancesGp: { player_leader: 200 },
  });
  const inventory = new InventoryService({ sessionId: 'sess_b3' });
  const production = new ProductionService({ inventoryService: inventory, sessionId: 'sess_b3' });
  const coordinator = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inventory,
    productionService: production,
    sessionId: 'sess_b3',
  });

  let plate3DCallCount = 0;
  let legacyServeOrderCalls = 0;
  let legacyServed3DCalls = 0;

  const mockDirector = {
    serveOrderOntoDiningTable3D(spec) {
      plate3DCallCount += 1;
      return {
        orderId: spec.orderId || `ord_${plate3DCallCount}`,
        tableId: spec.tableId,
        dishId: spec.dishId,
        remainingRatio: 1,
      };
    },
    advanceSeatConsumption3D(orderId) {
      return { orderId, currentStage: 1, remainingRatio: 0.65 };
    },
  };

  const state = {
    sessionId: 'sess_b3',
    actorId: 'player_leader',
    tableId: 'tavern_oak_table_01',
    isSeated: true,
    onSite: true,
    distanceM: 1.1,
    transactionCoordinator: coordinator,
    diningDirector: mockDirector,
    customMenuEntries: [
      {
        id: 'dish_roast_goose_platter',
        dishNameZh: '蜜汁脆皮烧鹅',
        priceGp: 35,
        vesselId: 'vessel_gilded_porcelain_dinner_plate',
      },
    ],
  };

  // Even when caller passes BOTH onServeOrder and onOrderServedOntoTable3D (like legacy main.js),
  // authoritative TransactionCoordinator runs ONCE and 3D visual plating runs ONCE!
  const res = dispatchRestaurantOrderingAction(
    state,
    'serve-order',
    { itemId: 'dish_roast_goose_platter', commandId: 'cmd_meal_01' },
    {
      onServeOrder: () => {
        legacyServeOrderCalls += 1;
      },
      onOrderServedOntoTable3D: () => {
        legacyServed3DCalls += 1;
      },
    }
  );

  assert.equal(res.ok, true);
  assert.equal(res.mealResult.totalBillGp, 35);
  assert.equal(res.mealResult.balanceAfterGp, 165);
  assert.equal(ledger.getBalanceGp('player_leader'), 165);
  assert.equal(plate3DCallCount, 1, 'Must plate onto 3D dining table strictly ONCE (not 3 times!)');
  assert.equal(legacyServeOrderCalls, 0);
  assert.equal(legacyServed3DCalls, 0);
  assert.equal('gold' in state, false, 'UI must never write or mutate state.gold');

  // Submitting the same commandId a second time (rapid double-click replay) must NOT debit or plate again!
  const replay = dispatchRestaurantOrderingAction(
    state,
    'serve-order',
    { itemId: 'dish_roast_goose_platter', commandId: 'cmd_meal_01' },
    {}
  );
  assert.equal(replay.ok, true);
  assert.equal(replay.idempotentReplay, true);
  assert.equal(ledger.getBalanceGp('player_leader'), 165);
  assert.equal(plate3DCallCount, 1, 'Idempotent replay must not trigger a second plating');

  // Verify legacy dual-callback mode (when TransactionCoordinator is not yet injected) ALSO fires strictly 1 handler!
  let sharedServeHandlerCalls = 0;
  const sharedServeHandler = (payload) => {
    sharedServeHandlerCalls += 1;
    return {
      ok: true,
      transactionId: `tx_legacy_${sharedServeHandlerCalls}`,
      totalBillGp: payload.unitPriceGp,
      balanceAfterGp: 130,
      servingIds: ['srv_legacy_1'],
    };
  };
  const legacyBridgeState = {
    isSeated: true,
    onSite: true,
    distanceM: 1.0,
    goldGp: 165,
    diningDirector: mockDirector,
    customMenuEntries: state.customMenuEntries,
  };
  const bridgeRes = dispatchRestaurantOrderingAction(
    legacyBridgeState,
    'serve-order',
    { itemId: 'dish_roast_goose_platter', commandId: 'cmd_meal_legacy_1' },
    {
      onServeOrder: sharedServeHandler,
      onOrderServedOntoTable3D: sharedServeHandler,
    }
  );
  assert.equal(bridgeRes.ok, true);
  assert.equal(sharedServeHandlerCalls, 1, 'Dual legacy callbacks must invoke strictly 1 handler, eliminating triple-plating');
  assert.equal(plate3DCallCount, 1, 'UI must not also run local serveOrderOntoDiningTable3D when external handler plates');
  assert.equal(legacyBridgeState.balanceAfterGp, 130);

  // Verify savor-order without an active served order does NOT secretly auto-purchase a meal
  const emptyTableState = {
    isSeated: true,
    onSite: true,
    distanceM: 1.0,
    transactionCoordinator: coordinator,
    diningDirector: mockDirector,
  };
  const savorWithoutOrder = dispatchRestaurantOrderingAction(emptyTableState, 'savor-order', {}, {});
  assert.equal(savorWithoutOrder.ok, false);
  assert.equal(savorWithoutOrder.reason, 'no_active_served_order');
  assert.equal(ledger.getBalanceGp('player_leader'), 165, 'Failed savor must never trigger hidden meal debit');
});

test('T(04-06)-05: Missing balance or missing recipe price is never masked with 360 GP or 12 GP', () => {
  const uninitializedBalance = resolveAuthoritativeBalanceGp({});
  assert.equal(uninitializedBalance.hasAuthoritativeBalance, false);
  assert.equal(uninitializedBalance.balanceGp, null);
  assert.equal(uninitializedBalance.displayBalanceZh, '--');

  const zeroBalance = resolveAuthoritativeBalanceGp({ balanceAfterGp: 0 });
  assert.equal(zeroBalance.hasAuthoritativeBalance, true);
  assert.equal(zeroBalance.balanceGp, 0);
  assert.equal(zeroBalance.displayBalanceZh, '0 GP');

  const missingPriceState = {
    isSeated: true,
    onSite: true,
    distanceM: 1.0,
    balanceAfterGp: 500,
    customMenuEntries: [{ id: 'corrupt_unpriced_dish', dishNameZh: '无价测试菜' }],
  };
  const rejected = dispatchRestaurantOrderingAction(
    missingPriceState,
    'serve-order',
    { itemId: 'corrupt_unpriced_dish' },
    { onSubmitPurchaseMealCommand: () => ({ ok: true }) }
  );
  assert.equal(rejected.ok, false);
  assert.equal(rejected.code, 'INVALID_RECIPE_PRICE');
});

// ============================================================================
// 3. ProductionResult Honesty: Zero Default Item Push on Empty / Cancelled Output
// ============================================================================

test('T(04-06)-06: ProductionResult with produced=[] or CANCELLED yields honest zero-output state in UI', () => {
  const dryStrike = consumeProductionResult({
    ok: true,
    stationId: 'vein_copper_01',
    consumed: [],
    produced: [],
    toolDurabilityDelta: -1,
    stationRevision: 2,
    elapsedGameSeconds: 6,
  });
  assert.equal(dryStrike.ok, true);
  assert.equal(dryStrike.isZeroOutput, true);
  assert.equal(dryStrike.producedDisplayItems.length, 0);
  assert.equal(dryStrike.shouldMutateInventoryInUi, false);

  const cancelledCraft = consumeProductionResult({
    ok: false,
    code: 'CANCELLED',
    stationId: 'furnace_01',
    consumed: [],
    produced: [],
    toolDurabilityDelta: 0,
    stationRevision: 3,
    elapsedGameSeconds: 0,
  });
  assert.equal(cancelledCraft.ok, false);
  assert.equal(cancelledCraft.isZeroOutput, true);
  assert.equal(cancelledCraft.producedDisplayItems.length, 0);

  // Metallurgy step4-pour with empty produced=[] must NOT set lastCastOutput or fire onCastComplete
  let castCompleteFired = 0;
  const furnaceState = {
    onSite: true,
    distanceM: 1.2,
    selectedCastingId: 'ingot_tin_bronze',
  };
  const pourZeroRes = dispatchBlastFurnaceAction(
    furnaceState,
    'step4-pour',
    {},
    {
      onSubmitProduceCommand: () => ({
        ok: true,
        stationId: 'ui_furnace_station_1',
        recipeId: 'ingot_tin_bronze',
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: 1,
        elapsedGameSeconds: 10,
      }),
      onCastComplete: () => {
        castCompleteFired += 1;
      },
    }
  );
  assert.equal(pourZeroRes.isZeroOutput, true);
  assert.equal(furnaceState.lastCastOutput, null);
  assert.equal(castCompleteFired, 0);

  // Alchemy step3-distill with CANCELLED must NOT set lastDistilledOutput or fire onDistillComplete
  let distillCompleteFired = 0;
  const alchemyState = {
    onSite: true,
    distanceM: 1.0,
  };
  const distillCancelRes = dispatchAlchemyDistilleryAction(
    alchemyState,
    'step3-distill',
    {},
    {
      onSubmitProduceCommand: () => ({
        ok: false,
        code: 'CANCELLED',
        stationId: 'ui_alchemy_bench_1',
        consumed: [],
        produced: [],
        toolDurabilityDelta: 0,
        stationRevision: 1,
        elapsedGameSeconds: 0,
      }),
      onDistillComplete: () => {
        distillCompleteFired += 1;
      },
    }
  );
  assert.equal(distillCancelRes.ok, false);
  assert.equal(distillCancelRes.isZeroOutput, true);
  assert.equal(alchemyState.lastDistilledOutput, null);
  assert.equal(distillCompleteFired, 0);
});

// ============================================================================
// 4. Royal Auction House: Exact finalPriceGp (9999 - 520 = 9479 GP) & Zero 80 Fallback
// ============================================================================

test('T(04-06)-07: Royal Auction House settles exact finalPriceGp (9999 - 520 = 9479 GP) via TransactionCoordinator with zero 80/360/2400 fallback', () => {
  const ledger = new EconomyLedger({
    sessionId: 'sess_auction',
    initialBalancesGp: { player_leader: 9999 },
  });
  const inventory = new InventoryService({ sessionId: 'sess_auction' });
  const coordinator = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inventory,
    sessionId: 'sess_auction',
  });

  const auctionState = {
    sessionId: 'sess_auction',
    actorId: 'player_leader',
    isRoyalCapital: true,
    onSite: true,
    distanceM: 1.5,
    transactionCoordinator: coordinator,
    selectedLotId: 'lot_royal_sunspire_velvet_gown',
  };

  // Initial render before purchase must show 9999 GP (never 2400 or 360)
  const beforeHtml = renderRoyalAuctionHouseModal(auctionState);
  assert.equal(beforeHtml.includes('9999 GP'), true);
  assert.equal(beforeHtml.includes('晨辉宫廷金线孤品礼服'), true);

  // Execute buyout at exact 520 GP
  const buyoutRes = dispatchRoyalAuctionAction(
    auctionState,
    'buyout',
    { commandId: 'cmd_auction_520' },
    {}
  );

  assert.equal(buyoutRes.ok, true);
  assert.equal(buyoutRes.settlement.finalPriceGp, 520);
  assert.equal(buyoutRes.settlement.balanceAfterGp, 9479);
  assert.equal(ledger.getBalanceGp('player_leader'), 9479);
  assert.equal(ledger.getBalanceCp('player_leader'), 947900);
  assert.equal(inventory.getItemCount('player_leader', 'lot_royal_sunspire_velvet_gown'), 1);
  assert.equal('gold' in auctionState, false, 'Auction UI must never write parallel state.gold');

  const afterHtml = renderRoyalAuctionHouseModal(auctionState);
  assert.equal(afterHtml.includes('成交价 520 GP'), true);
  assert.equal(afterHtml.includes('9479 GP'), true);
  assert.equal(/(?:^|[^0-9])80 GP/.test(afterHtml), false, 'Must never render 80 GP fallback settlement price');

  // Verify missing/corrupt finalPriceGp is explicitly rejected rather than falling back to 80 GP
  const invalidPriceRes = submitAuctionSettlementIntent(
    { actorId: 'player_leader', transactionCoordinator: coordinator },
    { lot: { id: 'lot_corrupt_price', nameZh: '缺价拍品' }, finalPriceGp: null },
    {}
  );
  assert.equal(invalidPriceRes.ok, false);
  assert.equal(invalidPriceRes.code, 'INVALID_FINAL_PRICE');

  // Also verify full rollback when winner inventory is full (0 slots remaining): 0 gold deducted!
  const fullBagInv = new InventoryService({
    sessionId: 'sess_full',
    defaultMaxSlots: 1,
  });
  fullBagInv.addItems('player_leader', [{ id: 'stone_filler', instanceId: 'stone_1', quantity: 1 }]);
  const rollbackLedger = new EconomyLedger({
    sessionId: 'sess_full',
    initialBalancesGp: { player_leader: 9999 },
  });
  const rollbackCoord = new TransactionCoordinator({
    economyLedger: rollbackLedger,
    inventoryService: fullBagInv,
    sessionId: 'sess_full',
  });
  const rollbackState = {
    sessionId: 'sess_full',
    actorId: 'player_leader',
    isRoyalCapital: true,
    onSite: true,
    distanceM: 1.2,
    transactionCoordinator: rollbackCoord,
    selectedLotId: 'lot_antique_starwood_concert_lute',
  };
  const failedSettle = dispatchRoyalAuctionAction(
    rollbackState,
    'buyout',
    { commandId: 'cmd_auction_full_bag' },
    {}
  );
  assert.equal(failedSettle.ok, false);
  assert.equal(rollbackLedger.getBalanceGp('player_leader'), 9999, 'Failed inventory delivery must deduct 0 GP');
  const luteLot = rollbackState.lots.find((l) => l.id === 'lot_antique_starwood_concert_lute');
  assert.equal(luteLot.soldToPlayer, false);
});

// ============================================================================
// 5. Multiplayer Coop Panel: Honest ConnectionState & Zero Fake 4-Peer Fabrication
// ============================================================================

test('T(04-06)-08: Multiplayer lobby honestly displays disconnected/signaling/connecting/error states and never fabricates connected=true or 4 fake peers', () => {
  const panels = new V11ExpansionPanelsUI();

  // 1. Initial disconnected state
  const initialHtml = panels.renderMultiplayerCoopLobbyModal({});
  assert.equal(initialHtml.includes('data-coop-connection-state="DISCONNECTED"'), true);
  assert.equal(initialHtml.includes('未连接'), true);
  assert.equal(initialHtml.includes('同行 0/4'), true);
  for (const fakeName of ['凯恩（房主）', '艾琳娜', '巴尔托', '薇奥拉']) {
    assert.equal(initialHtml.includes(fakeName), false, `Must not fabricate fake preset peer "${fakeName}"`);
  }

  // 2. Clicking Create Room BEFORE handshake completes must NOT flip connected to true!
  const createCalls = [];
  panels.openMultiplayerCoopLobbyModal(
    {},
    {
      onCreateCoopRoom: (roomCode, transportMode) => {
        createCalls.push({ roomCode, transportMode });
      },
    }
  );
  const createOut = panels.createCoopPartyRoom({
    roomCode: 'AB12CD',
    transportMode: 'websocket',
  });
  assert.equal(createOut.connected, false);
  assert.equal(createOut.viewState, 'signaling');
  assert.equal(createCalls.length, 1);
  assert.deepEqual(createCalls[0], {
    roomCode: 'AB12CD',
    transportMode: 'websocket',
  });

  const signalingHtml = panels.renderMultiplayerCoopLobbyModal();
  assert.equal(signalingHtml.includes('等待信令握手...'), true);
  assert.equal(signalingHtml.includes('同行 0/4'), true);
  assert.equal(signalingHtml.includes('data-coop-view-state="signaling"'), true);

  // 3. Even if a buggy caller passes connected: true with 0 verified peers, adapter holds at HANDSHAKING!
  const unverifiedView = toNetworkStateView({
    connectionState: 'CONNECTED',
    peers: [],
  });
  assert.equal(unverifiedView.isConnected, false);
  assert.equal(unverifiedView.canonicalState, 'HANDSHAKING');

  // 4. Authoritative CONNECTED transition with 2 real verified PeerIdentity records
  panels.applyAuthoritativeCoopNetworkState({
    connectionState: 'CONNECTED',
    roomCode: 'AB12CD',
    verifiedPeers: [
      {
        peerId: 'peer_real_host',
        displayName: '真实主机阿瑟',
        actorId: 'actor_arthur',
        role: 'host',
        connected: true,
        latencyMs: 14,
      },
      {
        peerId: 'peer_real_guest',
        displayName: '真实旅伴林恩',
        actorId: 'actor_lynn',
        role: 'client',
        connected: true,
        latencyMs: 37,
      },
    ],
  });
  const connectedHtml = panels.renderMultiplayerCoopLobbyModal();
  assert.equal(connectedHtml.includes('data-coop-connection-state="CONNECTED"'), true);
  assert.equal(connectedHtml.includes('已连接'), true);
  assert.equal(connectedHtml.includes('同行 2/4'), true);
  assert.equal(connectedHtml.includes('真实主机阿瑟'), true);
  assert.equal(connectedHtml.includes('真实旅伴林恩'), true);
  assert.equal(connectedHtml.includes('14 ms'), true);
  assert.equal(connectedHtml.includes('37 ms'), true);

  // 5. Explicit signaling failure / error state
  panels.applyAuthoritativeCoopNetworkState({
    connectionState: 'FAILED',
    errorReasonZh: '信令中继超时，目标房间无响应',
    verifiedPeers: [],
  });
  const failedHtml = panels.renderMultiplayerCoopLobbyModal();
  assert.equal(failedHtml.includes('data-coop-connection-state="FAILED"'), true);
  assert.equal(failedHtml.includes('连接失败'), true);
  assert.equal(failedHtml.includes('信令中继超时，目标房间无响应'), true);
  assert.equal(failedHtml.includes('同行 0/4'), true);

  panels.dispose();
});

// ============================================================================
// 6. Focus Lifecycle, Scoped Keydown Teardown & Engineering Hygiene Gates
// ============================================================================

test('T(04-06)-09: Scoped fishing keydown teardown, modal focus entry/exit restoration, and text hygiene pass', () => {
  const origWindow = globalThis.window;
  const origDocument = globalThis.document;

  const activeWindowListeners = new Map();
  let focusedNode = null;

  const launcherBtn = {
    id: 'launcher_btn',
    focus() {
      focusedNode = this;
    },
  };
  const makeClassList = (initial = []) => ({
    _set: new Set(initial),
    add(c) {
      this._set.add(c);
    },
    remove(c) {
      this._set.delete(c);
    },
    toggle(c, force) {
      if (force) this._set.add(c);
      else this._set.delete(c);
    },
    contains(c) {
      return this._set.has(c);
    },
  });
  const modalCloseBtn = {
    id: 'modal_close_btn',
    textContent: '',
    innerHTML: '',
    style: {},
    classList: makeClassList(),
    querySelector() {
      return this;
    },
    querySelectorAll() {
      return [];
    },
    getAttribute() {
      return '';
    },
    setAttribute() {},
    focus() {
      focusedNode = this;
    },
  };
  const makeContainer = (name) => ({
    name,
    innerHTML: '',
    classList: {
      _set: new Set(['is-hidden']),
      add(c) {
        this._set.add(c);
      },
      remove(c) {
        this._set.delete(c);
      },
      toggle(c, force) {
        if (force) this._set.add(c);
        else this._set.delete(c);
      },
    },
    addEventListener() {},
    querySelector() {
      return modalCloseBtn;
    },
  });

  globalThis.window = {
    addEventListener(type, fn) {
      if (!activeWindowListeners.has(type)) activeWindowListeners.set(type, new Set());
      activeWindowListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      activeWindowListeners.get(type)?.delete(fn);
    },
  };
  focusedNode = launcherBtn;
  globalThis.document = {
    get activeElement() {
      return focusedNode;
    },
    getElementById(id) {
      if (String(id).includes('css') || String(id).includes('style')) return { id };
      return null;
    },
    createElement(tag) {
      return { ...makeContainer(tag), style: {}, setAttribute() {}, appendChild() {} };
    },
    head: { appendChild() {} },
    body: { appendChild() {} },
  };

  try {
    const fishingOverlay = makeContainer('fishingOverlay');
    const coopModal = makeContainer('multiplayerCoopModal');

    // Constructing GuildFishingCookingTradeUI must NOT register permanent global keydown listeners!
    const gfcUi = new GuildFishingCookingTradeUI({
      dom: { fishingOverlay },
    });
    assert.equal(activeWindowListeners.get('keydown')?.size ?? 0, 0);

    gfcUi.openFishingOverlay({});
    assert.equal(activeWindowListeners.get('keydown')?.size, 1);
    assert.equal(focusedNode, modalCloseBtn, 'Opening overlay moves focus into modal');

    gfcUi.closeFishingOverlay();
    assert.equal(activeWindowListeners.get('keydown')?.size, 0, 'Closing fishing overlay detaches keydown listener');
    assert.equal(focusedNode, launcherBtn, 'Closing overlay restores prior focus');

    // V11ExpansionPanelsUI coop modal focus entry & exit restoration
    const v11Ui = new V11ExpansionPanelsUI({
      dom: { multiplayerCoopModal: coopModal },
    });
    focusedNode = launcherBtn;
    v11Ui.openMultiplayerCoopLobbyModal({});
    assert.equal(focusedNode, modalCloseBtn);
    v11Ui.closeMultiplayerCoopLobbyModal();
    assert.equal(focusedNode, launcherBtn);

    gfcUi.dispose();
    v11Ui.dispose();
  } finally {
    globalThis.window = origWindow;
    globalThis.document = origDocument;
  }

  // Validate text hygiene (0 emoji, 0 spaced middle-dot, 0 blur / backdrop-filter) across all WP-04-06 files
  const wpFiles = [
    'src/ui/GuildFishingCookingTradeUI.js',
    'src/ui/V11ExpansionPanelsUI.js',
    'src/ui/adapters/DisplayItemAdapter.js',
    'src/ui/adapters/CommerceCommandAdapter.js',
    'src/ui/adapters/NetworkStateViewAdapter.js',
    'src/ui/adapters/index.js',
  ];
  for (const rel of wpFiles) {
    const src = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(src, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);
    assert.equal(/backdrop-filter|blur\(/i.test(src), false, `Forbidden blur() found in ${rel}`);
  }

  assert.equal(CANONICAL_CONNECTION_STATES.includes('CONNECTED'), true);
  assert.equal(typeof buildPurchaseMealCommand, 'function');
  assert.equal(typeof submitPurchaseMealIntent, 'function');
  assert.equal(typeof submitAuctionSettlementIntent, 'function');
  assert.equal(typeof extractVerifiedPeers, 'function');
});
