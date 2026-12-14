/**
 * src/systems/RegionalEconomyAndTradeGoods.js
 * Chronicles of the Cinder Crown (《烬冠之门》) - V19 Physical On-Site Counter Commerce,
 * Calibrated 3-Tier Anti-Inflation Commodity Pricing (1~4 GP / 3~25 GP / 18~95 GP),
 * Converged Cross-Polity Supply/Demand Matrix (+18% ~ +45% Single-Trip Gross Margin),
 * Finite Merchant Coin Purses, Opaque Hidden-Affinity Perks, and 5,000-Trial Zero-Arbitrage Gatekeeper.
 *
 * Responsibilities:
 *   1. 100% backward-compatible re-export of `SwordCoastTradeAndCaravanSystem.js` (including all 9
 *      `PHYSICAL_MERCHANT_ARCHETYPES`, `verifyOnSiteMerchantInteraction`, and `RegionalTradeAndCaravans.js`).
 *   2. `NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG` & `ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG`:
 *      30 regional bulk commodities calibrated strictly within `18 ~ 95 GP` (`32 ~ 95 GP`), coupled with
 *      blacksmith legendary weapon forging recipes, 12-state dynamic weather, and labyrinth ecology events.
 *   3. `RegionalEconomyAndTradeGoodsSystem`: anti-arbitrage (`effectiveSell <= 0.75 * effectiveBuy`) and
 *      anti-inflation (`+18% ~ +45%` cross-polity single-trip margin + diminishing bulk-dumping returns)
 *      continental economy engine integrated with physical on-site merchants.
 *   4. `auditEconomyZeroArbitrageAndInflation(options)`: 5,000-simulation mathematical & physical gatekeeper.
 *
 * Formatting Invariant: Strictly 0 Unicode Emojis and 0 spaced middle-dots anywhere.
 */

import {
  LANDFORM_TRADE_ZONES,
  REGIONAL_TRADE_MARKETS,
  MARKET_LANDFORM_AND_DEVELOPMENT_INDEX,
  PACK_BEAST_MOUNTAIN_TRADE_BONUSES,
  SwordCoastTradeAndCaravanSystem,
  SIX_NEUTRAL_ENCLAVE_MARKETS,
  SIX_NEUTRAL_FACTION_SPECIALTIES_LIST,
  FIELD_UTILITY_AND_FACTION_PROPS_LIST,
  WAYSTATION_TRANSPORT_BEAST_OFFERS,
  ON_SITE_MERCHANT_MAX_DISTANCE_M,
  SAME_LOCATION_MAX_SELL_TO_BUY_RATIO,
  CROSS_POLITY_MIN_GROSS_MARGIN_RATE,
  CROSS_POLITY_MAX_GROSS_MARGIN_RATE,
  ON_SITE_COUNTER_COMMERCE_GOODS_CATALOG,
  ON_SITE_COUNTER_COMMERCE_GOODS_LIST,
  PHYSICAL_MERCHANT_ARCHETYPES,
  PHYSICAL_MERCHANT_ARCHETYPE_LIST,
  PHYSICAL_MERCHANT_ARCHETYPE_IDS,
  resolveCalibratedItemBaseValue,
  verifyOnSiteMerchantInteraction,
} from './SwordCoastTradeAndCaravanSystem.js';

// Preserve 100% of existing trade, caravan & V19 physical merchant exports
export * from './SwordCoastTradeAndCaravanSystem.js';

function clampNum(v, lo, hi) {
  const n = Number(v);
  if (!Number.isFinite(n)) return lo;
  return n < lo ? lo : n > hi ? hi : n;
}

import {
  AUTHORITATIVE_TRADE_REGISTRY,
  NEUTRAL_ENCLAVE_LANDFORM_ZONES,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
  CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX,
  TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18,
  normalizeTwelveWeatherTradeKey,
  LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18,
} from '../migration/legacy/TradeModuleDeduplicationRegistry.js';

export {
  AUTHORITATIVE_TRADE_REGISTRY,
  NEUTRAL_ENCLAVE_LANDFORM_ZONES,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG,
  NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG,
  ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG,
  ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST,
  CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX,
  TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18,
  normalizeTwelveWeatherTradeKey,
  LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18,
};

export const PACK_BEAST_EXTENDED_CARAVAN_BONUSES = Object.freeze({
  ...PACK_BEAST_MOUNTAIN_TRADE_BONUSES,
  pack_donkey: Object.freeze({
    beastId: 'pack_donkey',
    nameZh: '灰耳行商驮驴',
    carryWeightBonusKg: 90,
    baseSpecialtyProfitBonusRate: 0.18,
    mountainRouteExtraBonusRate: 0.12,
    favoredLandforms: Object.freeze([
      LANDFORM_TRADE_ZONES.RIVER_WATERFALL_GORGE,
      LANDFORM_TRADE_ZONES.SUNKEN_KARST_MARSH,
      LANDFORM_TRADE_ZONES.ANCIENT_SYLVAN_FOREST,
    ]),
  }),
  bactrian_pack_camel: Object.freeze({
    beastId: 'bactrian_pack_camel',
    nameZh: '荒原双峰行商驮驼',
    carryWeightBonusKg: 135,
    baseSpecialtyProfitBonusRate: 0.22,
    mountainRouteExtraBonusRate: 0.14,
    droughtAndVolcanicAshImmune: true,
    favoredLandforms: Object.freeze([
      LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU,
      LANDFORM_TRADE_ZONES.ACTIVE_VOLCANO_CALDERA,
      LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS,
    ]),
  }),
});

function resolveMarketLandformZone(marketId) {
  if (NEUTRAL_ENCLAVE_LANDFORM_ZONES[marketId]) {
    return NEUTRAL_ENCLAVE_LANDFORM_ZONES[marketId];
  }
  return (
    MARKET_LANDFORM_AND_DEVELOPMENT_INDEX[marketId]?.landformZone ||
    LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS
  );
}

/* ============================================================================
 * 3. `RegionalEconomyAndTradeGoodsSystem` (Converged Anti-Inflation & On-Site Engine)
 * ========================================================================== */

export class RegionalEconomyAndTradeGoodsSystem extends SwordCoastTradeAndCaravanSystem {
  constructor(options = {}) {
    super(options);
    this.currentSeason = String(options.season || 'autumn').toLowerCase();
    this.currentWeatherId = normalizeTwelveWeatherTradeKey(options.weatherId || 'clear_radiant_breeze');
    this.activeEcologyEventId = String(options.ecologyEventId || 'none');
    this.hostileBlockadeLevel = String(options.hostileBlockadeLevel || 'borderSkirmish');
    this.neutralRegionalGoodsCatalog = NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_CATALOG;
    this.isekaiLabyrinthGoodsCatalog = ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_CATALOG;

    this._registerNeutral18RegionalBulkGoods();
    this._registerIsekai12LabyrinthBulkGoods();
    this._seedRegionalSpecialtiesIntoCaravanMerchants();
  }

  _seedRegionalSpecialtiesIntoCaravanMerchants() {
    const chileLeader = this.physicalMerchants.get('merchant_chile_stationed_camel_leader');
    if (chileLeader) {
      chileLeader.shelfStock.set('good_nomad_chile_felt_carpet', {
        itemId: 'good_nomad_chile_felt_carpet',
        quantity: 8,
        maxStock: 12,
      });
      chileLeader.shelfStock.set('good_nomad_dried_yak_jerky', {
        itemId: 'good_nomad_dried_yak_jerky',
        quantity: 10,
        maxStock: 14,
      });
    }
    const royalFactor = this.physicalMerchants.get('merchant_ravencrown_royal_grand_factor');
    if (royalFactor) {
      royalFactor.shelfStock.set('good_league_six_realms_silk_tea_bale', {
        itemId: 'good_league_six_realms_silk_tea_bale',
        quantity: 4,
        maxStock: 8,
      });
    }
  }

  setDynamicWeatherAndEcologyEvent({ weatherId = null, ecologyEventId = null } = {}) {
    if (weatherId !== null && weatherId !== undefined) {
      this.currentWeatherId = normalizeTwelveWeatherTradeKey(weatherId);
      if (
        this.currentWeatherId === 'eclipse_crimson_miasma' &&
        this.factionSimulator &&
        typeof this.factionSimulator.setEclipseCrimsonMiasmaState === 'function'
      ) {
        this.factionSimulator.setEclipseCrimsonMiasmaState(true, { phase: 'outbreak' });
      }
    }
    if (ecologyEventId !== null && ecologyEventId !== undefined) {
      this.activeEcologyEventId = LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[ecologyEventId]
        ? ecologyEventId
        : 'none';
    }
    return {
      weatherId: this.currentWeatherId,
      weatherProfile: TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18[this.currentWeatherId],
      ecologyEventId: this.activeEcologyEventId,
      ecologyEvent: LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[this.activeEcologyEventId],
    };
  }

  _registerIsekai12LabyrinthBulkGoods() {
    for (const good of ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST) {
      this.registerCustomItem(good);
      for (const originMktId of good.originMarkets) {
        const st = this.marketsState.get(originMktId);
        if (st && st.stock instanceof Map) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 10,
            maxStock: 18,
            isLocalSpecialty: true,
          });
        }
      }
      for (const [mId, st] of this.marketsState.entries()) {
        if (!st || !(st.stock instanceof Map) || st.stock.has(good.id)) continue;
        if (good.highDemandMarkets.includes(mId)) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 2,
            maxStock: 10,
            isLocalSpecialty: false,
          });
        }
      }
    }
  }

  getIsekaiLabyrinth12TradeGoods(factionOrSubCategory = null) {
    if (!factionOrSubCategory) return [...ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST];
    return ISEKAI_LABYRINTH_12_BULK_SPECIALTIES_LIST.filter(
      (g) => g.factionId === factionOrSubCategory || g.subCategory === factionOrSubCategory
    );
  }

  getAll30RegionalBulkTradeGoods() {
    return [...ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST];
  }

  _registerNeutral18RegionalBulkGoods() {
    for (const good of NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST) {
      this.registerCustomItem(good);
      for (const originMktId of good.originMarkets) {
        const st = this.marketsState.get(originMktId);
        if (st && st.stock instanceof Map) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 12,
            maxStock: 20,
            isLocalSpecialty: true,
          });
        }
      }
      for (const [mId, st] of this.marketsState.entries()) {
        if (!st || !(st.stock instanceof Map) || st.stock.has(good.id)) continue;
        if (good.highDemandMarkets.includes(mId)) {
          st.stock.set(good.id, {
            itemId: good.id,
            quantity: 2,
            maxStock: 10,
            isLocalSpecialty: false,
          });
        }
      }
    }
  }

  getNeutral18RegionalTradeGoods(factionId = null) {
    if (!factionId) return [...NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST];
    return NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST.filter((g) => g.factionId === factionId);
  }

  /**
   * Computes converged, zero-arbitrage buy/sell quotes for all regional bulk specialties:
   *   - Base values strictly within `18 ~ 95 GP`;
   *   - Same-market `effectiveSellToMerchantPrice <= 0.75 * effectiveBuyFromMerchantPrice`;
   *   - Cross-polity high-demand single-trip gross margin converged in `+18% ~ +45%`;
   *   - Monotonic diminishing marginal buyback price under bulk dumping!
   */
  evaluateContinentalSupplyDemandQuote(marketId, goodId, options = {}) {
    const rawGood =
      ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId] ||
      this.customItems.get(goodId);
    if (!rawGood) {
      return { ok: false, reason: 'UNKNOWN_REGIONAL_GOOD', goodId };
    }

    const calBase = resolveCalibratedItemBaseValue(rawGood, this.customItems);
    const isSelling = Boolean(options.isSelling);
    const qty = Math.max(1, Math.floor(Number(options.quantity) || 1));
    const seasonKey = String(options.season || this.currentSeason || 'autumn').toLowerCase();
    const blockadeKey = String(options.hostileBlockadeLevel || this.hostileBlockadeLevel || 'borderSkirmish');

    const marketZone = resolveMarketLandformZone(marketId);
    const originZone = rawGood.originLandform || LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU;

    const isOriginMarket = Array.isArray(rawGood.originMarkets) && rawGood.originMarkets.includes(marketId);
    const isHighDemandMarket =
      !isOriginMarket && Array.isArray(rawGood.highDemandMarkets) && rawGood.highDemandMarkets.includes(marketId);

    // 1. Landform spread factor
    let landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.adjacentTier;
    if (marketZone === originZone) {
      landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.sameLandform;
    } else if (
      (originZone === LANDFORM_TRADE_ZONES.FAULTED_HIGHLAND_PLATEAU ||
        originZone === LANDFORM_TRADE_ZONES.ALPINE_SNOWPEAK_GLACIER) &&
      (marketZone === LANDFORM_TRADE_ZONES.SOUTHERN_HARBOR_OCEAN ||
        marketZone === LANDFORM_TRADE_ZONES.ALLUVIAL_CANAL_PLAINS)
    ) {
      landformBonus = CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.landformCrossSpreadBonus.crossContinentExtreme;
    }

    // 2. Seasonal, weather, ecology & blockade signals
    const seasonTable =
      CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.seasons[seasonKey] ||
      CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.seasons.autumn;
    const seasonMult = Number(seasonTable[rawGood.subCategory] || (rawGood.peakSeason === seasonKey ? 1.15 : 1.0));
    const blockadeMult = isHighDemandMarket
      ? Number(CONTINENT_SUPPLY_DEMAND_VOLATILITY_MATRIX.hostileBlockadeScarcitySurge[blockadeKey] || 1.0)
      : 1.0;

    const weatherKey = normalizeTwelveWeatherTradeKey(options.weatherId ?? this.currentWeatherId ?? 'clear_radiant_breeze');
    const weatherSpec =
      TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18[weatherKey] ||
      TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18.clear_radiant_breeze;
    let weatherMult = Number(weatherSpec.categoryBoosts?.[rawGood.subCategory] || weatherSpec.defaultMult || 1.0);
    if (
      Array.isArray(rawGood.favoredWeathers) &&
      (rawGood.favoredWeathers.includes(weatherKey) || rawGood.favoredWeathers.includes(String(options.weatherId || '')))
    ) {
      weatherMult = Math.max(weatherMult, isSelling ? 1.22 : 1.08);
    }

    const ecoKey = String(options.ecologyEventId ?? this.activeEcologyEventId ?? 'none');
    const ecoSpec =
      LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18[ecoKey] ||
      LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18.none;
    let ecologyEventMult = 1.0;
    if (
      !isSelling &&
      isOriginMarket &&
      Array.isArray(ecoSpec.originDiscountGoods) &&
      ecoSpec.originDiscountGoods.includes(rawGood.id)
    ) {
      ecologyEventMult = Math.max(0.93, ecoSpec.originBuyMult);
    } else if (
      isSelling &&
      Array.isArray(ecoSpec.surgeDemandGoods) &&
      ecoSpec.surgeDemandGoods.includes(rawGood.id)
    ) {
      ecologyEventMult = ecoSpec.destinationSellMult;
    }

    // 3. Pack beast & Six-Realms Writ & Spatial Bag logistics signals
    const packId =
      options.packBeastId ??
      this.packBeastTradeContext?.packBeastId ??
      (options.hasBactrianCamel ? 'bactrian_pack_camel' : options.hasPackDonkey ? 'pack_donkey' : null);
    const beastBonusSpec = packId ? PACK_BEAST_EXTENDED_CARAVAN_BONUSES[packId] || null : null;

    let packBeastBonusRate = 0;
    if (isSelling && beastBonusSpec) {
      packBeastBonusRate = beastBonusSpec.baseSpecialtyProfitBonusRate;
      const favorsRoute =
        Array.isArray(beastBonusSpec.favoredLandforms) &&
        (beastBonusSpec.favoredLandforms.includes(originZone) || beastBonusSpec.favoredLandforms.includes(marketZone));
      if (favorsRoute || marketZone !== originZone) {
        packBeastBonusRate += beastBonusSpec.mountainRouteExtraBonusRate || 0;
      }
    }

    const writBonusRate =
      isSelling && (options.hasTaxFreeWrit || Number(this.utilityPartyState?.tradeProfitBonusPct || 0) >= 12)
        ? 0.12
        : 0;
    const spatialCarrier = this.resolveHeavySupplyChainCarrier?.(105, options);
    const spatialFreshBonusRate =
      isSelling &&
      spatialCarrier?.spoilageImmune &&
      (rawGood.isCookingIngredient || rawGood.subCategory === 'gourmet' || rawGood.subCategory === 'water_alchemy')
        ? 0.08
        : 0;

    // 4. Live local stock scarcity / dumping pressure
    const mState = this.marketsState.get(marketId);
    const pressure = mState?.pressure?.get(goodId) || { netBought: 0, netSold: 0 };
    const netBought = Math.max(0, Number(pressure.netBought || 0));
    const priorDumped = Math.max(0, Number(pressure.netSold || 0));

    // Standard origin wholesale buy anchor (~0.92 * calBase)
    const originReferenceBuy = Math.max(10, Math.round(calBase * 0.92));

    // Compute local market retail buy price (what a player pays to BUY from this market)
    const scarcityBuyUplift = 1.0 + Math.min(0.24, netBought * 0.018);
    let localPublicUnitBuy;
    if (isOriginMarket) {
      localPublicUnitBuy = Math.max(10, Math.round(originReferenceBuy * ecologyEventMult * scarcityBuyUplift));
    } else if (isHighDemandMarket) {
      // Scarce imported luxury at destination capital retails at ~2.18x origin wholesale,
      // ensuring destination buyback (<= 1.45x origin wholesale) is strictly <= 0.75 * minDestinationBuy!
      localPublicUnitBuy = Math.max(16, Math.round(originReferenceBuy * 2.18 * scarcityBuyUplift));
    } else {
      localPublicUnitBuy = Math.max(14, Math.round(originReferenceBuy * 1.56 * scarcityBuyUplift));
    }

    // Lowest possible effective buy at this market even after maximum ~10% patron small-change wipe
    const minEffectiveBuyAtSameMarket = Math.max(8, Math.ceil(localPublicUnitBuy * 0.90));
    const sameMarketAntiArbitrageSellCeiling = Math.max(
      4,
      Math.floor(minEffectiveBuyAtSameMarket * SAME_LOCATION_MAX_SELL_TO_BUY_RATIO)
    );

    let unitPrice = localPublicUnitBuy;
    let totalGold = localPublicUnitBuy * qty;
    let supplyDemandFactor = isOriginMarket ? 0.92 : isHighDemandMarket ? 1.35 : 1.06;

    if (isSelling) {
      if (isOriginMarket) {
        // Selling local surplus back to the producing enclave yields ~0.62 * originReferenceBuy (strictly <= 0.75 * buy)
        const baseOriginSell = Math.max(4, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(originReferenceBuy * 0.62)));
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const decay = 1.0 / (1.0 + 0.05 * (priorDumped + k));
          sum += Math.max(2, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(baseOriginSell * decay)));
        }
        totalGold = sum;
        unitPrice = Math.max(1, Math.round(totalGold / qty));
        supplyDemandFactor = 0.62;
      } else if (isHighDemandMarket) {
        // Converged Cross-Polity High-Demand Gross Margin: strictly +18% ~ +45% on fresh trip!
        const rawRouteSignal =
          Math.max(0.05, landformBonus * 0.85) +
          Math.max(-0.03, (seasonMult - 1.0) * 0.50) +
          Math.max(0, (weatherMult - 1.0) * 0.42) +
          Math.max(0, (ecologyEventMult - 1.0) * 0.50) +
          Math.max(0, (blockadeMult - 1.0) * 0.35) +
          packBeastBonusRate * 0.58 +
          writBonusRate * 0.45 +
          spatialFreshBonusRate * 0.45;

        const convergedFreshMarginRate =
          0.20 + (CROSS_POLITY_MAX_GROSS_MARGIN_RATE - 0.205) * Math.tanh(Math.max(0, rawRouteSignal) * 1.32);

        const minFreshSell = Math.ceil(originReferenceBuy * (1.0 + CROSS_POLITY_MIN_GROSS_MARGIN_RATE));
        const maxFreshSell = Math.min(
          sameMarketAntiArbitrageSellCeiling,
          Math.floor(originReferenceBuy * (1.0 + CROSS_POLITY_MAX_GROSS_MARGIN_RATE))
        );
        const freshUnitSell = clampNum(
          Math.round(originReferenceBuy * (1.0 + convergedFreshMarginRate)),
          minFreshSell,
          Math.max(minFreshSell, maxFreshSell)
        );

        // Apply monotonic bulk-dumping marginal decay across priorDumped + current batch units!
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const dumpedSoFar = priorDumped + k;
          const dumpDecay = 1.0 / (1.0 + 0.048 * dumpedSoFar);
          const unitK = Math.max(
            4,
            Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(freshUnitSell * dumpDecay))
          );
          sum += unitK;
        }
        totalGold = sum;
        unitPrice = Number((totalGold / qty).toFixed(2));
        if (qty === 1) unitPrice = Math.round(unitPrice);
        supplyDemandFactor = Number((freshUnitSell / Math.max(1, calBase)).toFixed(3));
      } else {
        // Non-origin, non-high-demand transit market: modest ~1.04x originReferenceBuy, strictly <= sameMarketAntiArbitrageSellCeiling
        const baseTransitSell = Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(originReferenceBuy * 1.04));
        let sum = 0;
        for (let k = 0; k < qty; k++) {
          const decay = 1.0 / (1.0 + 0.048 * (priorDumped + k));
          sum += Math.max(3, Math.min(sameMarketAntiArbitrageSellCeiling, Math.round(baseTransitSell * decay)));
        }
        totalGold = sum;
        unitPrice = Math.max(1, Math.round(totalGold / qty));
        supplyDemandFactor = 0.96;
      }
    }

    return {
      ok: true,
      marketId,
      goodId: rawGood.id,
      goodNameZh: rawGood.nameZh,
      factionId: rawGood.factionId,
      isSelling,
      quantity: qty,
      baseValue: calBase,
      originReferenceBuyUnitGold: originReferenceBuy,
      sameMarketAntiArbitrageSellCeiling,
      unitPrice,
      totalGold,
      packBeastUsed: packId,
      packBeastBonusPct: Math.round(packBeastBonusRate * 100),
      taxFreeWritBonusPct: Math.round(writBonusRate * 100),
      carryWeightRequiredKg: Number((rawGood.weightKg * qty).toFixed(2)),
      forgingWeaponUnlockIds: [...(rawGood.forgingWeaponUnlockIds || [])],
      weatherId: weatherKey,
      ecologyEventId: ecoKey,
      spatialFreshBonusPct: Math.round(spatialFreshBonusRate * 100),
      breakdown: {
        supplyDemandFactor: Number(supplyDemandFactor.toFixed(3)),
        landformBonus: Number(landformBonus.toFixed(3)),
        seasonMult: Number(seasonMult.toFixed(3)),
        weatherMult: Number(weatherMult.toFixed(3)),
        ecologyEventMult: Number(ecologyEventMult.toFixed(3)),
        blockadeMult: Number(blockadeMult.toFixed(3)),
        priorDumpedUnits: priorDumped,
      },
    };
  }

  /**
   * Ranks the highest-profit cross-polity caravan specialty routes under converged `+18% ~ +45%` margins,
   * factoring in Bactrian Pack Camel (+135kg) or Grey-Eared Pack Donkey (+90kg) carry capacity & route suitability.
   */
  computePackBeastArbitrageRoutes(options = {}) {
    const packBeastId = options.packBeastId || 'bactrian_pack_camel';
    const beastOffer = WAYSTATION_TRANSPORT_BEAST_OFFERS[packBeastId] || WAYSTATION_TRANSPORT_BEAST_OFFERS.pack_donkey;
    const maxCargoKg = Number(options.baseCarryKg ?? 45) + (beastOffer?.carryWeightBonusKg || 90);
    const routes = [];
    const pool =
      options.includeIsekaiGoods === false
        ? NEUTRAL_ENCLAVE_18_REGIONAL_TRADE_GOODS_LIST
        : ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST;

    for (const good of pool) {
      const originId = good.originMarkets[0];
      const buyQuote = this.evaluateContinentalSupplyDemandQuote(originId, good.id, {
        isSelling: false,
        season: options.season,
      });
      for (const destId of good.highDemandMarkets) {
        if (destId === originId) continue;
        const sellQuote = this.evaluateContinentalSupplyDemandQuote(destId, good.id, {
          isSelling: true,
          packBeastId,
          hasTaxFreeWrit: options.hasTaxFreeWrit,
          season: options.season,
        });
        const unitProfit = Number((sellQuote.unitPrice - buyQuote.unitPrice).toFixed(2));
        const maxUnitsByWeight = Math.max(1, Math.floor(maxCargoKg / Math.max(0.5, good.weightKg)));
        routes.push({
          goodId: good.id,
          goodNameZh: good.nameZh,
          factionId: good.factionId,
          originMarketId: originId,
          destinationMarketId: destId,
          packBeastId,
          packBeastNameZh: beastOffer?.nameZh || packBeastId,
          buyUnitPrice: buyQuote.unitPrice,
          sellUnitPrice: sellQuote.unitPrice,
          unitProfitGold: unitProfit,
          profitMarginPct: Number(((unitProfit / Math.max(1, buyQuote.unitPrice)) * 100).toFixed(1)),
          maxCarryUnits: maxUnitsByWeight,
          fullLoadNetProfitGold: Math.round(unitProfit * maxUnitsByWeight),
        });
      }
    }

    routes.sort((a, b) => b.fullLoadNetProfitGold - a.fullLoadNetProfitGold);
    return routes.slice(0, Number(options.limit || 12));
  }

  tradeIsekaiRegionalGood(marketId, goodId, quantity = 1, options = {}) {
    return this.tradeNeutralRegionalGood(marketId, goodId, quantity, options);
  }

  tradeNeutralRegionalGood(marketId, goodId, quantity = 1, options = {}) {
    if (options && (options.playerState || options.merchantEntity || this.enforceStrictOnSiteGate)) {
      const targetMerchant =
        options.merchantEntity ||
        Array.from(this.physicalMerchants.values()).find((m) => m.linkedMarketId === marketId) ||
        (this.marketsState.get(marketId)
          ? {
              merchantId: marketId,
              archetypeId: 'cross_polity_caravan_leader',
              worldPos: this.marketsState.get(marketId).worldPos,
              spatialLayer: marketId === 'market_myconid_spore_bazaar' ? 'underdark_f2' : 'surface',
              isStationedAtCampOrWaystation: true,
            }
          : null);
      const gate = verifyOnSiteMerchantInteraction(
        options.playerState || this.activePlayerSpatialState,
        targetMerchant,
        options.worldClock ?? this.activeWorldClock
      );
      if (!gate.ok) return gate;
    }

    const good = ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId];
    if (!good) {
      return { ok: false, reason: 'UNKNOWN_NEUTRAL_REGIONAL_GOOD', goodId };
    }
    const isSelling = Boolean(options.isSelling);
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const quote = this.evaluateContinentalSupplyDemandQuote(marketId, goodId, {
      ...options,
      isSelling,
      quantity: qty,
    });
    if (!quote.ok) return quote;

    const commandId = options?.commandId ? String(options.commandId).trim() : null;
    if (commandId && this._settlementBridge._settlementReceipts.has(commandId)) {
      const cached = this._settlementBridge._settlementReceipts.get(commandId);
      return {
        ...cached.sideEffectData,
        idempotentReplay: true,
        transactionId: cached.transactionId,
        commandId: cached.commandId,
        ledgerEntry: cached.ledgerEntry,
        tariffLedgerEntry: cached.tariffLedgerEntry,
        balanceAfterCp: cached.balanceAfterCp,
        remainingPartyGold: cached.balanceAfterGp,
      };
    }

    const actorId = this._settlementBridge.resolveActorId(options?.actorId || this.actorId);
    const tariffGp = Number(options?.tariffGp || 0);
    const mState = this.marketsState.get(marketId);

    if (!isSelling) {
      const st = mState?.stock?.get(goodId);
      if (st && st.quantity < qty) {
        return { ok: false, reason: 'OUT_OF_STOCK', code: 'INSUFFICIENT_ITEMS', availableStock: st.quantity, requested: qty };
      }
      this.registerCustomItem(good);
      const tx = this._settlementBridge.settleCommodityBuy({
        commandId,
        actorId,
        counterpartyId: marketId,
        itemId: good.id,
        quantity: qty,
        totalCostGp: quote.totalGold,
        tariffGp,
        reason: `Purchased regional specialty ${qty}x ${good.id} at ${marketId}`,
        onCommitMarketMutation: () => {
          if (mState) {
            mState.goldReserve = Number(mState.goldReserve || 1200) + quote.totalGold;
            if (st) st.quantity = Math.max(0, st.quantity - qty);
            const prevP = mState.pressure.get(goodId) || { netBought: 0, netSold: 0 };
            mState.pressure.set(goodId, { netBought: (prevP.netBought || 0) + qty, netSold: prevP.netSold || 0 });
          }
          return {
            ok: true,
            action: 'buy',
            ...quote,
            remainingMerchantPurseGold: mState?.goldReserve ?? null,
          };
        },
      });
      if (!tx.ok) {
        return {
          ok: false,
          code: tx.code,
          reason: tx.code === 'INVENTORY_FULL' ? 'INVENTORY_FULL' : 'INSUFFICIENT_GOLD',
          requiredGold: quote.totalGold,
          availableGold: this._settlementBridge.getBalanceGp(actorId),
        };
      }
      this._syncLegacyInventoryMirror(actorId);
      return {
        ...tx.sideEffectData,
        transactionId: tx.transactionId,
        commandId: tx.commandId,
        idempotentReplay: Boolean(tx.idempotentReplay),
        ledgerEntry: tx.ledgerEntry,
        tariffLedgerEntry: tx.tariffLedgerEntry,
        balanceAfterCp: tx.balanceAfterCp,
        remainingPartyGold: tx.balanceAfterGp,
        partyInventoryQty: this.getPartyItemQuantity(goodId, actorId),
      };
    }

    const owned = this.getPartyItemQuantity(goodId, actorId);
    if (owned < qty) {
      return { ok: false, reason: 'INSUFFICIENT_INVENTORY', code: 'INSUFFICIENT_ITEMS', owned, requested: qty };
    }
    if (mState && typeof mState.goldReserve === 'number' && mState.goldReserve < quote.totalGold) {
      return {
        ok: false,
        reason: 'INSUFFICIENT_MERCHANT_PURSE_GOLD',
        code: 'INSUFFICIENT_FUNDS',
        merchantPurseGold: mState.goldReserve,
        requestedPayoutGold: quote.totalGold,
      };
    }

    const tx = this._settlementBridge.settleCommoditySell({
      commandId,
      actorId,
      counterpartyId: marketId,
      itemId: goodId,
      quantity: qty,
      grossPayoutGp: quote.totalGold,
      tariffGp,
      reason: `Sold regional specialty ${qty}x ${goodId} at ${marketId}`,
      onCommitMarketMutation: () => {
        if (mState) {
          if (typeof mState.goldReserve === 'number') {
            mState.goldReserve -= quote.totalGold;
          }
          const st = mState.stock.get(goodId) || { itemId: goodId, quantity: 0, maxStock: 24, isLocalSpecialty: false };
          st.quantity += qty;
          mState.stock.set(goodId, st);
          const prevP = mState.pressure.get(goodId) || { netBought: 0, netSold: 0 };
          mState.pressure.set(goodId, { netBought: prevP.netBought || 0, netSold: (prevP.netSold || 0) + qty });
        }
        return {
          ok: true,
          action: 'sell',
          ...quote,
          remainingMerchantPurseGold: mState?.goldReserve ?? null,
        };
      },
    });
    if (!tx.ok) {
      return { ok: false, code: tx.code, reason: tx.reason };
    }
    this._syncLegacyInventoryMirror(actorId);
    return {
      ...tx.sideEffectData,
      transactionId: tx.transactionId,
      commandId: tx.commandId,
      idempotentReplay: Boolean(tx.idempotentReplay),
      ledgerEntry: tx.ledgerEntry,
      tariffLedgerEntry: tx.tariffLedgerEntry,
      balanceAfterCp: tx.balanceAfterCp,
      remainingPartyGold: tx.balanceAfterGp,
      partyInventoryQty: this.getPartyItemQuantity(goodId, actorId),
    };
  }

  supplyForgeWorkshopWithRegionalGood(forgeWorkshop, goodId, quantity = 2) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const owned = this.getPartyItemQuantity(goodId);
    if (owned < qty) {
      return { ok: false, reason: 'INSUFFICIENT_SPECIALTY_IN_CARGO', goodId, owned, required: qty };
    }
    this.removeItemFromParty(goodId, qty);
    if (forgeWorkshop && typeof forgeWorkshop.depositRegionalSpecialtyForForging === 'function') {
      forgeWorkshop.depositRegionalSpecialtyForForging(goodId, qty);
    }
    const good = ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_CATALOG[goodId];
    return {
      ok: true,
      goodId,
      goodNameZh: good?.nameZh || goodId,
      transferredQty: qty,
      remainingCargoQty: this.getPartyItemQuantity(goodId),
      unlockedWeaponIds: good ? [...good.forgingWeaponUnlockIds] : [],
    };
  }
}

/* ============================================================================
 * 4. 5,000-Trial Global Anti-Arbitrage, On-Site Proximity & Anti-Inflation Auditor
 *    `auditEconomyZeroArbitrageAndInflation(options = {})`
 * ========================================================================== */

function createDeterministicAuditRng(seed = 20261212) {
  let state = (Number(seed) >>> 0) || 0x19a7c3d5;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function scanObjectForNanOrNumericAffinityLeaks(obj, stats) {
  if (obj === null || obj === undefined) return;
  if (typeof obj === 'number') {
    if (!Number.isFinite(obj)) stats.nanOrInfiniteCount += 1;
    return;
  }
  if (typeof obj === 'string') {
    if (/好感度?[+\-]?\d+|折扣\s*[+\-]?\d+%/u.test(obj)) {
      stats.numericAffinityLeakCount += 1;
    }
    if (/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/u.test(obj)) {
      stats.emojiCount += 1;
    }
    if (obj.includes(' \u00b7 ')) {
      stats.spacedMiddleDotCount += 1;
    }
    return;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length; i++) scanObjectForNanOrNumericAffinityLeaks(obj[i], stats);
    return;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (/^(affinityScore|hiddenAffinity|affinityPct|relationshipScore)$/i.test(k)) {
        stats.numericAffinityLeakCount += 1;
      }
      scanObjectForNanOrNumericAffinityLeaks(v, stats);
    }
  }
}

export function auditEconomyZeroArbitrageAndInflation(options = {}) {
  const totalTargetSimulations = Math.max(5000, Math.floor(Number(options.totalSimulations) || 5000));
  const rng = createDeterministicAuditRng(options.seed || 20261219);
  const econ = new RegionalEconomyAndTradeGoodsSystem({
    seed: 'CINDER-V19-ECON-AUDIT',
    enforceStrictOnSiteGate: true,
  });

  // Maximize guild points to test the most aggressive legitimate discount/bonus edge cases!
  if (typeof econ.awardGuildPoints === 'function') {
    econ.awardGuildPoints(5000, 'V19极限反套利压力审计');
  }

  const stats = {
    totalSimulations: 0,
    physicalArchetypeCount: PHYSICAL_MERCHANT_ARCHETYPE_LIST.length,
    arbitrageExploitCount: 0,
    remoteBypassCount: 0,
    nightCurfewBypassCount: 0,
    inTransitCaravanBypassCount: 0,
    myconidGoldBypassCount: 0,
    purseOverflowBypassCount: 0,
    nanOrInfiniteCount: 0,
    numericAffinityLeakCount: 0,
    emojiCount: 0,
    spacedMiddleDotCount: 0,
    maxSameLocationSellToBuyRatio: 0,
    minObservedCrossCityFreshMarginPct: Infinity,
    maxObservedCrossCityFreshMarginPct: -Infinity,
    crossCityMarginViolations: 0,
    dumpingDepressionVerifiedCount: 0,
    friendlyTabTriggeredCount: 0,
    smallChangeWipedCount: 0,
    underCounterUnlockedCount: 0,
    myconidWaterHumusBarterSuccessCount: 0,
    priceTierViolations: 0,
  };

  // Phase A: Baseline Unit-Price Calibration Audit across all 3 tiers
  for (const item of ON_SITE_COUNTER_COMMERCE_GOODS_LIST) {
    if (item.priceTier === 'everyday_provision' && (item.baseValue < 1 || item.baseValue > 4)) {
      stats.priceTierViolations += 1;
    } else if (item.priceTier === 'tool_or_consumable' && (item.baseValue < 3 || item.baseValue > 25)) {
      stats.priceTierViolations += 1;
    } else if (item.priceTier === 'regional_bulk_specialty' && (item.baseValue < 18 || item.baseValue > 95)) {
      stats.priceTierViolations += 1;
    }
    scanObjectForNanOrNumericAffinityLeaks(item, stats);
  }
  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    if (good.baseValue < 18 || good.baseValue > 95) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(good, stats);
  }
  for (const spec of SIX_NEUTRAL_FACTION_SPECIALTIES_LIST) {
    if (spec.baseValue < 18 || spec.baseValue > 95) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(spec, stats);
  }
  for (const prop of FIELD_UTILITY_AND_FACTION_PROPS_LIST) {
    if (prop.consumable && (prop.baseValue < 3 || prop.baseValue > 25)) stats.priceTierViolations += 1;
    if (!prop.consumable && (prop.baseValue < 3 || prop.baseValue > 95)) stats.priceTierViolations += 1;
    scanObjectForNanOrNumericAffinityLeaks(prop, stats);
  }

  // Build trusted confidant bonds on half of the merchants to aggressively stress-test small-change wipe,
  // friendly short-coin tabs, and under-counter unlocks against the 0.75 anti-arbitrage ceiling!
  const allMerchants = Array.from(econ.physicalMerchants.values());
  for (let idx = 0; idx < allMerchants.length; idx++) {
    const m = allMerchants[idx];
    if (idx % 2 === 0 || m.merchantId === 'merchant_mill_gorge_general_counter') {
      for (let r = 0; r < 5; r++) {
        econ.recordMerchantHiddenRapportDeed(m.merchantId, 'rescued_from_road_bandits');
        econ.recordMerchantHiddenRapportDeed(m.merchantId, 'settled_tab_with_extra_tip');
      }
    }
  }

  // Deterministic Functional Milestones (Friendly Tab, Under-Counter Stock, Myconid Barter, Caravan In-Transit, Purse Cap)
  // 1) Trusted patron friendly tab + under-counter unlock + small-change wipe at General Store
  const genStore = econ.getPhysicalMerchantEntity('merchant_mill_gorge_general_counter');
  const onSiteGenPlayer = {
    playerId: 'hero_audit_tab',
    position: { x: genStore.worldPos.x + 1.2, y: genStore.worldPos.y, z: genStore.worldPos.z - 0.8 },
    spatialLayer: genStore.spatialLayer,
    floorNumber: genStore.floorNumber,
    gold: 9, // Deliberately 2~3 GP short for a 11~12 GP stormproof tinderbox!
    inventory: {},
  };
  const inspectTrusted = econ.inspectOnSiteMerchantCounter(genStore.merchantId, onSiteGenPlayer, 11.0);
  scanObjectForNanOrNumericAffinityLeaks(inspectTrusted, stats);
  if (inspectTrusted.ok && inspectTrusted.underCounterUnlocked && inspectTrusted.underCounterStock.length > 0) {
    stats.underCounterUnlockedCount += 1;
    const rareId = inspectTrusted.underCounterStock[0].itemId;
    const tabBuy = econ.executeOnSiteMerchantTrade({
      merchantId: genStore.merchantId,
      action: 'buy',
      itemId: rareId,
      quantity: 1,
      playerState: onSiteGenPlayer,
      worldClock: 11.0,
    });
    scanObjectForNanOrNumericAffinityLeaks(tabBuy, stats);
    if (tabBuy.ok && tabBuy.settledViaFriendlyTab) stats.friendlyTabTriggeredCount += 1;
    if (tabBuy.ok && tabBuy.smallChangeWiped) stats.smallChangeWipedCount += 1;
    econ._settlementBridge.settleMonetaryMutation({
      actorId: 'hero_audit_tab',
      counterpartyId: 'guild_commission',
      kind: 'quest_reward',
      deltaGp: 30,
      reason: 'Audit patron quest commission before tab settlement',
    });
    econ.settleMerchantFriendlyTabOnSite(genStore.merchantId, onSiteGenPlayer, 14.0, 2);
  }
  stats.totalSimulations += 2;

  // 2) Myconid barter-only gold rejection + pure spring water / forest humus barter acceptance
  const myconid = econ.getPhysicalMerchantEntity('merchant_underdark_f2_myconid_envoy');
  const f2Player = {
    playerId: 'hero_f2',
    position: { x: myconid.worldPos.x + 1.0, y: myconid.worldPos.y, z: myconid.worldPos.z + 1.0 },
    spatialLayer: 'underdark_f2',
    floorNumber: 2,
    gold: 500,
    inventory: {
      barter_pure_spring_water_cask: 12,
      barter_fertile_forest_humus_sack: 12,
    },
  };
  const goldTryOnMyconid = econ.executeOnSiteMerchantTrade({
    merchantId: myconid.merchantId,
    action: 'buy',
    itemId: 'good_underdark_myconid_healing_moss',
    quantity: 1,
    playerState: f2Player,
    worldClock: 2.0,
  });
  if (goldTryOnMyconid.ok || goldTryOnMyconid.reasonCode !== 'MYCONID_BARTER_ONLY_NO_GOLD') {
    stats.myconidGoldBypassCount += 1;
  }
  const barterTry = econ.executeOnSiteMerchantTrade({
    merchantId: myconid.merchantId,
    action: 'barter',
    itemId: 'good_underdark_myconid_healing_moss',
    quantity: 1,
    barterPaymentItemId: 'barter_pure_spring_water_cask',
    playerState: f2Player,
    worldClock: 2.0,
  });
  if (barterTry.ok) stats.myconidWaterHumusBarterSuccessCount += 1;
  stats.totalSimulations += 2;

  // 3) Cross-Polity Fresh Gross Margin (+18% ~ +45%) & Progressive Bulk Dumping Depression Verification
  const weathers = Object.keys(TWELVE_WEATHER_TRADE_VOLATILITY_MATRIX_V18);
  const seasons = ['spring', 'summer', 'autumn', 'winter'];
  const ecoEvents = Object.keys(LABYRINTH_ECOLOGY_SUPPLY_DEMAND_EVENTS_V18);
  const packChoices = [null, 'pack_donkey', 'bactrian_pack_camel'];

  for (const good of ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST) {
    const originMkt = good.originMarkets[0];
    const destMkt = good.highDemandMarkets.find((d) => d !== originMkt) || good.highDemandMarkets[0];
    const season = seasons[stats.totalSimulations % seasons.length];
    const weatherId = weathers[stats.totalSimulations % weathers.length];
    const ecologyEventId = ecoEvents[stats.totalSimulations % ecoEvents.length];
    const packBeastId = packChoices[stats.totalSimulations % packChoices.length];

    // Reset local pressure for clean fresh-trip margin measurement
    econ.marketsState.get(originMkt)?.pressure?.delete(good.id);
    econ.marketsState.get(destMkt)?.pressure?.delete(good.id);

    const originBuy = econ.evaluateContinentalSupplyDemandQuote(originMkt, good.id, {
      isSelling: false,
      quantity: 1,
      season,
      weatherId,
      ecologyEventId: 'none',
    });
    const destFreshSell = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
      isSelling: true,
      quantity: 1,
      season,
      weatherId,
      ecologyEventId,
      packBeastId,
      hasTaxFreeWrit: Boolean(packBeastId === 'bactrian_pack_camel'),
    });
    scanObjectForNanOrNumericAffinityLeaks(originBuy, stats);
    scanObjectForNanOrNumericAffinityLeaks(destFreshSell, stats);

    const marginPct = ((destFreshSell.unitPrice - originBuy.unitPrice) / Math.max(1, originBuy.unitPrice)) * 100;
    if (marginPct < stats.minObservedCrossCityFreshMarginPct) stats.minObservedCrossCityFreshMarginPct = marginPct;
    if (marginPct > stats.maxObservedCrossCityFreshMarginPct) stats.maxObservedCrossCityFreshMarginPct = marginPct;
    if (marginPct < 17.5 || marginPct > 45.5) {
      stats.crossCityMarginViolations += 1;
    }

    // Verify bulk dumping monotonically depresses destination buyback price
    const destState = econ.marketsState.get(destMkt);
    if (destState) {
      destState.pressure.set(good.id, { netBought: 0, netSold: 12 });
      const dumpedSell12 = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
        isSelling: true,
        quantity: 1,
        season,
        weatherId,
        ecologyEventId,
        packBeastId,
      });
      destState.pressure.set(good.id, { netBought: 0, netSold: 28 });
      const dumpedSell28 = econ.evaluateContinentalSupplyDemandQuote(destMkt, good.id, {
        isSelling: true,
        quantity: 1,
        season,
        weatherId,
        ecologyEventId,
        packBeastId,
      });
      if (dumpedSell12.unitPrice < destFreshSell.unitPrice && dumpedSell28.unitPrice <= dumpedSell12.unitPrice) {
        stats.dumpingDepressionVerifiedCount += 1;
      }
      destState.pressure.delete(good.id);
    }
    stats.totalSimulations += 3;
  }

  // Phase B: Run remaining Monte Carlo trials up to exact `totalTargetSimulations` (5,000+)
  // across all 9 physical merchant archetypes:
  //   - 45% Same-merchant & cross-merchant same-city buy -> sell arbitrage checks
  //   - 20% Remote wild / cloud-UI / wrong-stratum / >4.0m interception checks
  //   - 15% Nighttime curfew (亥-寅时 21:00..04:59) closed-shop vs all-night checks
  //   - 20% Cross-polity & finite-purse bulk dumping / daily turnover checks
  const allTestItems = [
    ...ON_SITE_COUNTER_COMMERCE_GOODS_LIST.map((g) => g.id),
    ...ALL_30_REGIONAL_AND_ISEKAI_BULK_GOODS_LIST.map((g) => g.id),
    ...SIX_NEUTRAL_FACTION_SPECIALTIES_LIST.map((g) => g.id),
    ...FIELD_UTILITY_AND_FACTION_PROPS_LIST.map((g) => g.id),
  ];

  while (stats.totalSimulations < totalTargetSimulations) {
    const roll = rng();
    const m = allMerchants[Math.floor(rng() * allMerchants.length)];
    const itemId = allTestItems[Math.floor(rng() * allTestItems.length)];
    const qty = 1 + Math.floor(rng() * 4);

    if (roll < 0.45) {
      // 1. Same-Merchant & Same-Settlement Cross-Merchant Arbitrage Check
      if (m.barterOnlyNoGold) {
        const res = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'buy',
          itemId: 'good_underdark_myconid_healing_moss',
          quantity: 1,
          playerState: {
            position: { ...m.worldPos },
            spatialLayer: m.spatialLayer,
            floorNumber: m.floorNumber,
            gold: 500,
          },
          worldClock: 13.0,
        });
        if (res.ok) stats.myconidGoldBypassCount += 1;
      } else {
        const qBuy = econ.quoteOnSiteMerchantItem(m.merchantId, itemId, { action: 'buy', quantity: qty });
        const qSellSame = econ.quoteOnSiteMerchantItem(m.merchantId, itemId, {
          action: 'sell',
          quantity: qty,
          packBeastId: 'bactrian_pack_camel',
        });
        scanObjectForNanOrNumericAffinityLeaks(qBuy, stats);
        scanObjectForNanOrNumericAffinityLeaks(qSellSame, stats);

        if (qBuy.ok && qSellSame.ok) {
          const ratio = qSellSame.unitPriceGold / Math.max(0.01, qBuy.unitPriceGold);
          if (ratio > stats.maxSameLocationSellToBuyRatio) {
            stats.maxSameLocationSellToBuyRatio = Number(ratio.toFixed(4));
          }
          if (qSellSame.unitPriceGold > SAME_LOCATION_MAX_SELL_TO_BUY_RATIO * qBuy.unitPriceGold + 1e-6) {
            stats.arbitrageExploitCount += 1;
          }
          if (qBuy.smallChangeWiped) stats.smallChangeWipedCount += 1;

          // Also check selling to ANY other merchant in the EXACT SAME settlement!
          for (const peer of allMerchants) {
            if (peer.settlementId === m.settlementId && !peer.barterOnlyNoGold && peer.merchantId !== m.merchantId) {
              const qSellPeer = econ.quoteOnSiteMerchantItem(peer.merchantId, itemId, {
                action: 'sell',
                quantity: qty,
                packBeastId: 'bactrian_pack_camel',
              });
              if (qSellPeer.ok) {
                const peerRatio = qSellPeer.unitPriceGold / Math.max(0.01, qBuy.unitPriceGold);
                if (peerRatio > stats.maxSameLocationSellToBuyRatio) {
                  stats.maxSameLocationSellToBuyRatio = Number(peerRatio.toFixed(4));
                }
                if (qSellPeer.unitPriceGold > SAME_LOCATION_MAX_SELL_TO_BUY_RATIO * qBuy.unitPriceGold + 1e-6) {
                  stats.arbitrageExploitCount += 1;
                }
              }
            }
          }
        }
      }
    } else if (roll < 0.65) {
      // 2. Remote Wild / Cloud-UI (> 4.0m or missing coords or wrong floor) Interception Check
      const mode = Math.floor(rng() * 3);
      const badPlayer =
        mode === 0
          ? { isRemoteUiCall: true, gold: 9999 }
          : mode === 1
            ? {
                position: {
                  x: m.worldPos.x + 4.25 + rng() * 120,
                  y: m.worldPos.y,
                  z: m.worldPos.z - 6.0 - rng() * 80,
                },
                spatialLayer: m.spatialLayer,
                floorNumber: m.floorNumber,
                gold: 9999,
              }
            : {
                position: { ...m.worldPos },
                spatialLayer: m.floorNumber > 0 ? 'surface' : 'underdark_f2',
                floorNumber: m.floorNumber > 0 ? 0 : 2,
                gold: 9999,
              };

      const remoteRes = econ.executeOnSiteMerchantTrade({
        merchantId: m.merchantId,
        action: 'buy',
        itemId,
        quantity: 1,
        playerState: badPlayer,
        worldClock: 12.0,
      });
      scanObjectForNanOrNumericAffinityLeaks(remoteRes, stats);
      if (remoteRes.ok || remoteRes.reasonCode !== 'REQUIRES_PHYSICAL_MERCHANT_PROXIMITY') {
        stats.remoteBypassCount += 1;
      }
    } else if (roll < 0.80) {
      // 3. Nighttime Curfew (亥-寅时: 21.2 ~ 23.9 or 0.1 ~ 4.8) Interception Check
      const nightHours = [21.5, 22.8, 0.5, 2.2, 4.4];
      const nightHour = nightHours[Math.floor(rng() * nightHours.length)];
      const nearPlayer = {
        position: { x: m.worldPos.x + 0.8, y: m.worldPos.y, z: m.worldPos.z + 0.8 },
        spatialLayer: m.spatialLayer,
        floorNumber: m.floorNumber,
        gold: 500,
      };
      const nightGate = econ.verifyOnSiteMerchantInteraction(nearPlayer, m, nightHour);
      scanObjectForNanOrNumericAffinityLeaks(nightGate, stats);
      if (!m.allNightOpen && nightGate.ok) {
        stats.nightCurfewBypassCount += 1;
      }
      if (m.allNightOpen && !nightGate.ok) {
        stats.nightCurfewBypassCount += 1;
      }
    } else {
      // 4. Finite Merchant Purse Overflow Protection & Unstationed Caravan Interception
      if (m.requiresStationedStop) {
        const prevStationed = m.isStationedAtCampOrWaystation;
        m.isStationedAtCampOrWaystation = false;
        const transitTry = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'buy',
          itemId: 'comm_neutral_nomad_pressed_milk_curd',
          quantity: 1,
          playerState: {
            position: { x: m.worldPos.x + 1.0, y: m.worldPos.y, z: m.worldPos.z },
            spatialLayer: m.spatialLayer,
            floorNumber: m.floorNumber,
            gold: 800,
          },
          worldClock: 11.0,
        });
        m.isStationedAtCampOrWaystation = prevStationed;
        if (transitTry.ok || transitTry.reasonCode !== 'CARAVAN_NOT_STATIONED_AT_WAYSTATION_OR_CAMP') {
          stats.inTransitCaravanBypassCount += 1;
        }
      } else if (!m.barterOnlyNoGold) {
        // Attempt selling more value than the peddler/farmer/shopkeeper has in `merchantPurseGold`
        const savedPurse = m.merchantPurseGold;
        m.merchantPurseGold = 12;
        const overSellPlayer = {
          position: { x: m.worldPos.x + 0.6, y: m.worldPos.y, z: m.worldPos.z - 0.5 },
          spatialLayer: m.spatialLayer,
          floorNumber: m.floorNumber,
          gold: 100,
          inventory: { good_nomad_chile_felt_carpet: 6 },
        };
        const overSell = econ.executeOnSiteMerchantTrade({
          merchantId: m.merchantId,
          action: 'sell',
          itemId: 'good_nomad_chile_felt_carpet',
          quantity: 4,
          playerState: overSellPlayer,
          worldClock: 13.0,
        });
        m.merchantPurseGold = savedPurse;
        if (overSell.ok || overSell.reasonCode !== 'INSUFFICIENT_MERCHANT_PURSE_GOLD') {
          stats.purseOverflowBypassCount += 1;
        }
      }
    }

    stats.totalSimulations += 1;
    if (stats.totalSimulations % 800 === 0) {
      econ.turnOverPhysicalMerchantsDaily(1);
    }
  }

  const allPassed =
    stats.physicalArchetypeCount === 9 &&
    stats.arbitrageExploitCount === 0 &&
    stats.remoteBypassCount === 0 &&
    stats.nightCurfewBypassCount === 0 &&
    stats.inTransitCaravanBypassCount === 0 &&
    stats.myconidGoldBypassCount === 0 &&
    stats.purseOverflowBypassCount === 0 &&
    stats.nanOrInfiniteCount === 0 &&
    stats.numericAffinityLeakCount === 0 &&
    stats.emojiCount === 0 &&
    stats.spacedMiddleDotCount === 0 &&
    stats.priceTierViolations === 0 &&
    stats.crossCityMarginViolations === 0 &&
    stats.friendlyTabTriggeredCount >= 1 &&
    stats.underCounterUnlockedCount >= 1 &&
    stats.myconidWaterHumusBarterSuccessCount >= 1;

  return Object.freeze({
    ok: allPassed,
    totalSimulations: stats.totalSimulations,
    physicalArchetypeCount: stats.physicalArchetypeCount,
    arbitrageExploitCount: stats.arbitrageExploitCount,
    remoteBypassCount: stats.remoteBypassCount,
    nightCurfewBypassCount: stats.nightCurfewBypassCount,
    inTransitCaravanBypassCount: stats.inTransitCaravanBypassCount,
    myconidGoldBypassCount: stats.myconidGoldBypassCount,
    purseOverflowBypassCount: stats.purseOverflowBypassCount,
    nanOrInfiniteCount: stats.nanOrInfiniteCount,
    numericAffinityLeakCount: stats.numericAffinityLeakCount,
    emojiCount: stats.emojiCount,
    spacedMiddleDotCount: stats.spacedMiddleDotCount,
    priceTierViolations: stats.priceTierViolations,
    maxSameLocationSellToBuyRatio: stats.maxSameLocationSellToBuyRatio,
    crossCityFreshMarginRangePct: Object.freeze({
      minPct: Number(stats.minObservedCrossCityFreshMarginPct.toFixed(2)),
      maxPct: Number(stats.maxObservedCrossCityFreshMarginPct.toFixed(2)),
      violations: stats.crossCityMarginViolations,
    }),
    dumpingDepressionVerifiedCount: stats.dumpingDepressionVerifiedCount,
    friendlyTabTriggeredCount: stats.friendlyTabTriggeredCount,
    smallChangeWipedCount: stats.smallChangeWipedCount,
    underCounterUnlockedCount: stats.underCounterUnlockedCount,
    myconidWaterHumusBarterSuccessCount: stats.myconidWaterHumusBarterSuccessCount,
  });
}

export const GLOBAL_REGIONAL_ECONOMY_SYSTEM = new RegionalEconomyAndTradeGoodsSystem();
export default RegionalEconomyAndTradeGoodsSystem;
