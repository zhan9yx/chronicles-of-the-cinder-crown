//! Shop leasing, camps, merchant guilds, minor-unit tax invoices, farm-to-table
//! dining/shop receipts, and once-only offline estate settlement for M3 Wave 307 (Seat 307B).
//!
//! Connects 302A leases & transfers, 303B minor-unit economy conservation, and 307B
//! traceable lots into end-to-end farm-to-table receipts with zero cash drift and
//! strict deceased-steward reassignment guards.

use crate::economy::{
    EconomyError, MinorCurrency, MinorEconomyLedger, MinorSettlement, compute_bps_minor,
};
use crate::harvest::{LotSpoilageReason, TrackedLot};
use crate::inventory::Transfer;
use crate::leases::{LeaseRejectReason, LeaseTable, PortLease};
use crate::world_life::CrewMemberStatus;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Errors returned by shop leasing, guild fees, camp management, and estate settlement.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum EstateError {
    #[error("order id must not be empty")]
    EmptyOrderId,
    #[error("shop lease '{lease_id}' is inactive or expired at tick {now_tick}")]
    ShopLeaseInactive { lease_id: String, now_tick: u64 },
    #[error("shop port lease rejected: {0}")]
    PortLeaseRejected(LeaseRejectReason),
    #[error("custodian or steward '{actor_id}' is deceased and requires reassignment")]
    CustodianDeceased { actor_id: String },
    #[error("lot '{lot_id}' cannot be sold or served: {reason:?}")]
    LotUnusable {
        lot_id: String,
        reason: LotSpoilageReason,
    },
    #[error("insufficient lot quantity on '{lot_id}': available {available}, requested {requested}")]
    InsufficientLotQty {
        lot_id: String,
        available: u64,
        requested: u64,
    },
    #[error("invalid unit price {0}: must be positive")]
    InvalidPrice(MinorCurrency),
    #[error("minor-unit economy settlement failed: {0}")]
    SettlementFailed(String),
}

/// Leased retail shop or tavern stall bound to a 302A counter/station port lease.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShopLease {
    pub lease_id: String,
    pub shop_id: String,
    pub landlord_id: String,
    pub tenant_id: String,
    pub tenant_status: CrewMemberStatus,
    pub guild_id: Option<String>,
    pub jurisdiction_id: String,
    pub port_id: String,
    pub port_lease: PortLease,
    pub port_rev: u64,
    pub rent_minor_per_cycle: MinorCurrency,
    pub tax_bps: u32,
    pub active: bool,
}

/// Merchant guild charter governing member shops and guild fee basis points.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MerchantGuild {
    pub guild_id: String,
    pub charter_polity_id: String,
    pub guild_fee_bps: u32,
    pub member_shop_ids: BTreeSet<String>,
    pub treasury_minor: MinorCurrency,
}

impl MerchantGuild {
    /// Construct a new merchant guild charter.
    pub fn new(
        guild_id: impl Into<String>,
        charter_polity_id: impl Into<String>,
        guild_fee_bps: u32,
    ) -> Self {
        Self {
            guild_id: guild_id.into(),
            charter_polity_id: charter_polity_id.into(),
            guild_fee_bps: guild_fee_bps.min(5_000),
            member_shop_ids: BTreeSet::new(),
            treasury_minor: 0,
        }
    }

    /// Enroll a shop into this merchant guild.
    pub fn enroll_shop(&mut self, shop_id: impl Into<String>) {
        self.member_shop_ids.insert(shop_id.into());
    }
}

/// Frontier or expedition camp tracking its steward, residents, and stored food lots.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CampSite {
    pub camp_id: String,
    pub region_id: String,
    pub steward_id: String,
    pub steward_status: CrewMemberStatus,
    pub resident_ids: Vec<String>,
    pub stored_lots: BTreeMap<String, TrackedLot>,
}

impl CampSite {
    /// Create a new camp site with a living steward.
    pub fn new(
        camp_id: impl Into<String>,
        region_id: impl Into<String>,
        steward_id: impl Into<String>,
        resident_ids: Vec<String>,
    ) -> Self {
        Self {
            camp_id: camp_id.into(),
            region_id: region_id.into(),
            steward_id: steward_id.into(),
            steward_status: CrewMemberStatus::Active,
            resident_ids,
            stored_lots: BTreeMap::new(),
        }
    }

    /// Store a verified lot into camp supply; fails closed if steward is deceased or lot unusable.
    pub fn store_lot(&mut self, lot: TrackedLot, now_tick: u64) -> Result<(), EstateError> {
        if self.steward_status == CrewMemberStatus::Deceased {
            return Err(EstateError::CustodianDeceased {
                actor_id: self.steward_id.clone(),
            });
        }
        if let Err(reason) = lot.validate_usable(now_tick) {
            return Err(EstateError::LotUnusable {
                lot_id: lot.lot_id.clone(),
                reason,
            });
        }
        self.stored_lots.insert(lot.lot_id.clone(), lot);
        Ok(())
    }

    /// Reassign a deceased camp steward to a living replacement.
    pub fn reassign_steward(&mut self, replacement_steward_id: impl Into<String>) {
        self.steward_id = replacement_steward_id.into();
        self.steward_status = CrewMemberStatus::Active;
    }
}

/// Itemized tax invoice emitted on every retail shop or farm-to-table sale.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TaxInvoice {
    pub invoice_id: String,
    pub order_id: String,
    pub shop_id: String,
    pub payer_id: String,
    pub jurisdiction_id: String,
    pub taxable_minor: MinorCurrency,
    pub tax_bps: u32,
    pub tax_minor: MinorCurrency,
    pub guild_fee_minor: MinorCurrency,
    pub issued_tick: u64,
}

/// Completed shop or dining table receipt with exact minor-unit cash conservation.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShopSaleReceipt {
    pub receipt_id: String,
    pub order_id: String,
    pub shop_id: String,
    pub buyer_id: String,
    pub seller_id: String,
    pub lot_id: String,
    pub item_id: String,
    pub qty: u64,
    pub unit_price_minor: MinorCurrency,
    pub subtotal_minor: MinorCurrency,
    pub tax_minor: MinorCurrency,
    pub freight_minor: MinorCurrency,
    pub guild_fee_minor: MinorCurrency,
    pub total_buyer_paid_minor: MinorCurrency,
    pub tax_invoice: TaxInvoice,
    pub transfer: Transfer,
    pub completed_tick: u64,
    pub offline_settled: bool,
}

/// Outcome of an idempotent offline shop sale settlement attempt.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OfflineSaleOutcome {
    pub settled: bool,
    pub was_duplicate: bool,
    pub receipt: Option<ShopSaleReceipt>,
}

/// End-to-end farm-to-table provenance trace linking harvest, processing, voyage, and table sale.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct FarmToTableTrace {
    pub order_id: String,
    pub harvest_receipt_id: String,
    pub production_order_id: String,
    pub substituted_from_lot_id: Option<String>,
    pub voyage_id: String,
    pub shop_receipt_id: String,
    pub tax_invoice_id: String,
    pub total_weather_delay_ticks: u64,
    pub final_delivered_qty: u64,
    pub total_tax_minor: MinorCurrency,
    pub total_freight_minor: MinorCurrency,
    pub cash_conserved: bool,
}

/// Deterministic ledger for shop sales, rent, tax invoices, and once-only offline settlement.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct EstateLedger {
    settled_sales: BTreeSet<String>,
    settled_rents: BTreeSet<String>,
    receipt_seq: u64,
}

impl EstateLedger {
    /// Create a new empty estate ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Number of unique offline sales settled.
    pub fn offline_sale_count(&self) -> usize {
        self.settled_sales.len()
    }

    /// Settle a shop or dining table sale from `lot` to `buyer_id`, enforcing:
    /// - Active shop lease and verified 302A port lease.
    /// - Living tenant (deceased tenant fails closed until reassigned).
    /// - Usable lot (unexpired, safe temperature, sufficient quantity).
    /// - Exact integer minor-unit cash conservation in `economy_ledger`.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_shop_sale(
        &mut self,
        order_id: impl Into<String>,
        shop: &ShopLease,
        guild: Option<&mut MerchantGuild>,
        lease_table: &mut LeaseTable,
        economy_ledger: &mut MinorEconomyLedger,
        lot: &mut TrackedLot,
        buyer_id: impl Into<String>,
        qty: u64,
        unit_price_minor: MinorCurrency,
        freight_minor: MinorCurrency,
        now_tick: u64,
        offline_settled: bool,
    ) -> Result<ShopSaleReceipt, EstateError> {
        let order_id = order_id.into();
        let buyer_id = buyer_id.into();
        if order_id.trim().is_empty() {
            return Err(EstateError::EmptyOrderId);
        }
        if !shop.active {
            return Err(EstateError::ShopLeaseInactive {
                lease_id: shop.lease_id.clone(),
                now_tick,
            });
        }
        if shop.tenant_status == CrewMemberStatus::Deceased {
            return Err(EstateError::CustodianDeceased {
                actor_id: shop.tenant_id.clone(),
            });
        }
        if unit_price_minor <= 0 {
            return Err(EstateError::InvalidPrice(unit_price_minor));
        }
        lease_table
            .verify(
                shop.port_lease.lease_id,
                &shop.tenant_id,
                shop.port_rev,
                now_tick,
            )
            .map_err(EstateError::PortLeaseRejected)?;

        if let Err(reason) = lot.validate_usable(now_tick) {
            return Err(EstateError::LotUnusable {
                lot_id: lot.lot_id.clone(),
                reason,
            });
        }
        if qty == 0 || lot.qty < qty {
            return Err(EstateError::InsufficientLotQty {
                lot_id: lot.lot_id.clone(),
                available: lot.qty,
                requested: qty,
            });
        }

        let qty_i64 = i64::try_from(qty).unwrap_or(i64::MAX);
        let subtotal_minor = unit_price_minor.saturating_mul(qty_i64);
        let tax_minor = compute_bps_minor(subtotal_minor, shop.tax_bps);
        let guild_fee_minor = match guild.as_ref() {
            Some(g) if g.member_shop_ids.contains(&shop.shop_id) => {
                compute_bps_minor(subtotal_minor, g.guild_fee_bps)
            }
            _ => 0,
        };
        let safe_freight = freight_minor.max(0);
        let combined_tax_and_guild = tax_minor.saturating_add(guild_fee_minor);

        let settlement = MinorSettlement::for_trade(
            subtotal_minor,
            combined_tax_and_guild,
            safe_freight,
            0,
        )
        .ok_or_else(|| {
            EstateError::SettlementFailed("overflow computing MinorSettlement".to_string())
        })?;

        economy_ledger
            .apply_settlement(&buyer_id, &shop.tenant_id, settlement)
            .map_err(|err: EconomyError| EstateError::SettlementFailed(err.to_string()))?;

        if let Some(g) = guild {
            if g.member_shop_ids.contains(&shop.shop_id) {
                g.treasury_minor = g.treasury_minor.saturating_add(guild_fee_minor);
            }
        }

        let from_custodian = lot.custodian_id.clone();
        lot.qty = lot.qty.saturating_sub(qty);
        lot.rev = lot.rev.saturating_add(1);

        self.receipt_seq = self.receipt_seq.saturating_add(1);
        let receipt_id = format!("srcpt:{}:{}", order_id, self.receipt_seq);
        let invoice_id = format!("tax:{}:{}", order_id, self.receipt_seq);

        let tax_invoice = TaxInvoice {
            invoice_id,
            order_id: order_id.clone(),
            shop_id: shop.shop_id.clone(),
            payer_id: buyer_id.clone(),
            jurisdiction_id: shop.jurisdiction_id.clone(),
            taxable_minor: subtotal_minor,
            tax_bps: shop.tax_bps,
            tax_minor,
            guild_fee_minor,
            issued_tick: now_tick,
        };

        let transfer = Transfer {
            lot: lot.lot_id.clone(),
            qty,
            from: from_custodian,
            to: buyer_id.clone(),
            reason: format!("shop_sale:{}:{}", shop.shop_id, order_id),
            rev: lot.rev,
        };

        let total_buyer_paid_minor = subtotal_minor
            .saturating_add(tax_minor)
            .saturating_add(guild_fee_minor)
            .saturating_add(safe_freight);

        Ok(ShopSaleReceipt {
            receipt_id,
            order_id,
            shop_id: shop.shop_id.clone(),
            buyer_id,
            seller_id: shop.tenant_id.clone(),
            lot_id: lot.lot_id.clone(),
            item_id: lot.item_id.clone(),
            qty,
            unit_price_minor,
            subtotal_minor,
            tax_minor,
            freight_minor: safe_freight,
            guild_fee_minor,
            total_buyer_paid_minor,
            tax_invoice,
            transfer,
            completed_tick: now_tick,
            offline_settled,
        })
    }

    /// Settle an offline/dormant shop sale strictly once per `(shop_id, order_id, cycle_id)`.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_offline_sale_once(
        &mut self,
        cycle_id: u64,
        order_id: impl Into<String>,
        shop: &ShopLease,
        guild: Option<&mut MerchantGuild>,
        lease_table: &mut LeaseTable,
        economy_ledger: &mut MinorEconomyLedger,
        lot: &mut TrackedLot,
        buyer_id: impl Into<String>,
        qty: u64,
        unit_price_minor: MinorCurrency,
        freight_minor: MinorCurrency,
        now_tick: u64,
    ) -> Result<OfflineSaleOutcome, EstateError> {
        let order_id = order_id.into();
        if order_id.trim().is_empty() {
            return Err(EstateError::EmptyOrderId);
        }
        let key = format!("{}:{}:{}", shop.shop_id, order_id, cycle_id);
        if self.settled_sales.contains(&key) {
            return Ok(OfflineSaleOutcome {
                settled: false,
                was_duplicate: true,
                receipt: None,
            });
        }
        let receipt = self.settle_shop_sale(
            order_id,
            shop,
            guild,
            lease_table,
            economy_ledger,
            lot,
            buyer_id,
            qty,
            unit_price_minor,
            freight_minor,
            now_tick,
            true,
        )?;
        self.settled_sales.insert(key);
        Ok(OfflineSaleOutcome {
            settled: true,
            was_duplicate: false,
            receipt: Some(receipt),
        })
    }

    /// Collect periodic shop lease rent strictly once per `(lease_id, cycle_id)`.
    pub fn collect_rent_once(
        &mut self,
        cycle_id: u64,
        shop: &ShopLease,
        economy_ledger: &mut MinorEconomyLedger,
    ) -> Result<bool, EstateError> {
        if !shop.active {
            return Err(EstateError::ShopLeaseInactive {
                lease_id: shop.lease_id.clone(),
                now_tick: cycle_id,
            });
        }
        let key = format!("rent:{}:{}", shop.lease_id, cycle_id);
        if self.settled_rents.contains(&key) {
            return Ok(false);
        }
        let settlement = MinorSettlement::for_trade(shop.rent_minor_per_cycle.max(0), 0, 0, 0)
            .ok_or_else(|| {
                EstateError::SettlementFailed("overflow computing rent settlement".to_string())
            })?;
        economy_ledger
            .apply_settlement(&shop.tenant_id, &shop.landlord_id, settlement)
            .map_err(|err: EconomyError| EstateError::SettlementFailed(err.to_string()))?;
        self.settled_rents.insert(key);
        Ok(true)
    }
}
