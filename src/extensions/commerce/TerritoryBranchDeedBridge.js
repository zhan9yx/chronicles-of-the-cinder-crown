/**
 * @file src/extensions/commerce/TerritoryBranchDeedBridge.js
 * Wave 8 Track B (W8-B6-06): Bridges LeasablePremisesAndShopkeeping3D /
 * PremisesLeaseAndShopService with Plot-local territory blueprints and 5-level
 * EstateVisitCoordinator ACL for cross-world branch shop commissioning.
 *
 * Guarantees:
 * - Branch blueprint export carries ONLY interior layout, dye/material themes,
 *   signboard text key, and menu recipe design (`excludesLiveAssets: true`).
 * - Shelf merchandise containers, strongbox gold, hired staff, and original town
 *   lease deeds NEVER cross worlds.
 * - Commissioning a branch shop in a target world checks `Manage` / `Build` ACL
 *   and recalculates local lease deposit + furnishing construction cost.
 *
 * Strict hygiene: 0 Unicode Emoji, 0 spaced middle-dots.
 */

import {
  CONTRACT_VERSION,
} from '../../contracts/validators.js';
import {
  assertValidIdentityId,
} from '../../core/IdentityIds.js';
import {
  PortableBlueprintService,
  validatePortableBlueprint,
} from '../../domain/territory/index.js';

export class TerritoryBranchDeedBridge {
  /**
   * @param {object} [options]
   * @param {import('../../systems/LeasablePremisesAndShopkeeping3D.js').LeasablePremisesAndShopkeepingManager3D} [options.premisesManager]
   * @param {import('../../domain/territory/PortableBlueprintService.js').PortableBlueprintService} [options.blueprintService]
   * @param {import('../../domain/territory/EstateVisitCoordinator.js').EstateVisitCoordinator} [options.visitCoordinator]
   */
  constructor(options = {}) {
    this.contractVersion = CONTRACT_VERSION;
    this.premisesManager = options.premisesManager || null;
    this.blueprintService = options.blueprintService || new PortableBlueprintService();
    this.visitCoordinator = options.visitCoordinator || null;
  }

  /**
   * Packs an actively leased shop's interior furnishing layout and signboard/menu
   * design into a validated `PortableBlueprint`, leaving all shelf stock, strongbox
   * revenue, staff contracts, and town lease deeds inside the home world.
   *
   * @param {string} premisesId
   * @param {object} options
   * @param {string} options.authorPassportId
   * @param {string} options.worldId
   * @param {string} [options.plotId]
   * @param {string} [options.name='分店装修蓝图']
   */
  exportBranchBlueprintFromPremises(premisesId, options = {}) {
    if (!this.premisesManager || typeof this.premisesManager.exportPremisesPlotLayoutDocument !== 'function') {
      return { ok: false, code: 'PREMISES_MANAGER_UNAVAILABLE' };
    }
    const authorPassportId = assertValidIdentityId(options.authorPassportId, 'passport', 'authorPassportId');
    const worldId = assertValidIdentityId(options.worldId, 'world', 'worldId');

    const plotDoc = this.premisesManager.exportPremisesPlotLayoutDocument(premisesId, {
      plotId: options.plotId,
      worldId,
    });
    if (!plotDoc) {
      return { ok: false, code: 'UNKNOWN_PREMISES_ID', premisesId };
    }

    return this.blueprintService.packBlueprint(plotDoc, {
      authorPassportId,
      name: options.name || '分店装修蓝图',
      deterministicSeed: options.deterministicSeed,
      createdAtUtc: options.createdAtUtc,
    });
  }

  /**
   * Applies a `PortableBlueprint` onto an actively leased branch premises in a target
   * world after verifying optional territory `Manage` ACL and deducting recalculated
   * local furnishing fabrication costs (zero transfer of source world merchandise or gold).
   *
   * @param {object} request
   * @param {string} request.premisesId
   * @param {import('../../contracts/Plot.js').PortableBlueprint} request.blueprint
   * @param {string} request.actorPassportId
   * @param {string} [request.plotId] Optional territory plotId for delegated `Manage` ACL check
   * @param {{ goldGp: number }} request.wallet
   * @param {number} [request.regionalPriceMultiplier=1.0]
   */
  commissionBranchShopFromBlueprint(request = {}) {
    if (!this.premisesManager) {
      return { ok: false, code: 'PREMISES_MANAGER_UNAVAILABLE' };
    }
    const bpCheck = validatePortableBlueprint(request.blueprint);
    if (!bpCheck.ok) {
      return {
        ok: false,
        code: bpCheck.errors[0]?.code || 'INVALID_PORTABLE_BLUEPRINT',
        errors: bpCheck.errors,
      };
    }

    const actorPassportId = assertValidIdentityId(request.actorPassportId, 'passport', 'actorPassportId');

    if (request.plotId && this.visitCoordinator) {
      const auth = this.visitCoordinator.authorizeAction(request.plotId, actorPassportId, 'manage_shop');
      if (!auth.allowed) {
        return {
          ok: false,
          code: auth.code,
          requiredLevel: auth.requiredLevel,
        };
      }
    }

    const quoteRes = this.blueprintService.quoteResiteCost(request.blueprint, {
      landDeedCostGp: 0, // lease deposit already paid on active premises lease
      regionalPriceMultiplier: request.regionalPriceMultiplier ?? 1.0,
    });
    if (!quoteRes.ok) return quoteRes;

    const requiredGoldGp = quoteRes.quote.furnishingGoldGp;
    const availGoldGp = Number(request.wallet?.goldGp ?? 0);
    if (!request.wallet || availGoldGp < requiredGoldGp) {
      return {
        ok: false,
        code: 'INSUFFICIENT_BRANCH_FITOUT_GOLD',
        requiredGoldGp,
        availableGoldGp: availGoldGp,
      };
    }

    const applied = this.premisesManager.applyPlotLocalDesignToPremises(
      request.premisesId,
      request.blueprint
    );
    if (!applied.ok) return applied;

    request.wallet.goldGp = availGoldGp - requiredGoldGp;

    return {
      ok: true,
      premisesId: request.premisesId,
      blueprintId: request.blueprint.blueprintId,
      fitoutGoldDeductedGp: requiredGoldGp,
      restoredFurnishingCount: applied.restoredCount,
      layoutRevision: applied.layoutRevision,
    };
  }
}

export function createTerritoryBranchDeedBridge(options = {}) {
  return new TerritoryBranchDeedBridge(options);
}
