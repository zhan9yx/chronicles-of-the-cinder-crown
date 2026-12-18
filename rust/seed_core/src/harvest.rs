//! Traceable harvest lots, weather-delayed gathering (farming, ranching, fishing,
//! hunting, mining), and idempotent offline harvest settlement for M3 Wave 307 (Seat 307B).
//!
//! Every [`TrackedLot`] carries ownership, shelf life, temperature, provenance source,
//! and custodian accountability. Zero `.unwrap()`, zero `.expect()`, zero `unsafe`,
//! and zero wall-clock dependencies.

use crate::inventory::{ItemLot, Transfer};
use crate::weather_cells::WeatherFrame;
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use thiserror::Error;

/// Maximum storm severity permille (`1000` = 100%).
pub const MAX_STORM_SEVERITY_PM: u32 = 1_000;

/// Wind speed threshold (in 0.1 m/s) above which weather is considered stormy (`12.0 m/s`).
pub const STORM_WIND_THRESHOLD_TENTHS: u32 = 120;

/// Rain flux threshold (in 0.1 mm/h) above which weather is considered stormy (`10.0 mm/h`).
pub const STORM_RAIN_THRESHOLD_TENTHS: u32 = 100;

/// Snow flux threshold (in 0.1 mm/h) above which weather is considered stormy (`5.0 mm/h`).
pub const STORM_SNOW_THRESHOLD_TENTHS: u32 = 50;

/// Primary resource extraction domain covered by `harvest.rs`.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum HarvestKind {
    Farming,
    Ranching,
    Fishing,
    Hunting,
    Mining,
}

/// Reason a tracked lot cannot be used for production, shipping, or sale.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
pub enum LotSpoilageReason {
    ExpiredShelfLife,
    TemperatureTooLow,
    TemperatureTooHigh,
    MissingOwnershipOrCustodian,
    ZeroQuantity,
}

/// Errors returned by harvest scheduling, lot validation, and custody transfers.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Error)]
pub enum HarvestError {
    #[error("harvest order id must not be empty")]
    EmptyOrderId,
    #[error("harvest node '{0}' has insufficient stock: available {1}, requested {2}")]
    InsufficientNodeStock(String, u64, u64),
    #[error("harvest worker '{worker_id}' is deceased and requires reassignment")]
    WorkerDeceased { worker_id: String },
    #[error("tracked lot '{lot_id}' is unusable: {reason:?}")]
    LotUnusable {
        lot_id: String,
        reason: LotSpoilageReason,
    },
    #[error("missing owner or custodian on lot '{lot_id}'")]
    MissingAccountability { lot_id: String },
    #[error("invalid transfer quantity {qty} for lot '{lot_id}' (available {available})")]
    InvalidTransferQty {
        lot_id: String,
        qty: u64,
        available: u64,
    },
}

/// Deterministic integer weather snapshot derived from 212B [`WeatherFrame`] or direct fixture input.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct WeatherCondition {
    /// Wind speed in tenths of m/s (e.g., `150` = 15.0 m/s).
    pub wind_speed_mps_tenths: u32,
    /// Rain flux in tenths of mm/h (e.g., `140` = 14.0 mm/h).
    pub rain_flux_mm_h_tenths: u32,
    /// Snow flux in tenths of mm/h (e.g., `60` = 6.0 mm/h).
    pub snow_flux_mm_h_tenths: u32,
    /// Ambient air temperature in tenths of degrees Celsius (e.g., `180` = 18.0 C).
    pub temperature_c_tenths: i32,
}

impl Default for WeatherCondition {
    fn default() -> Self {
        Self::calm(180)
    }
}

impl WeatherCondition {
    /// Construct a calm weather snapshot at `temperature_c_tenths`.
    pub const fn calm(temperature_c_tenths: i32) -> Self {
        Self {
            wind_speed_mps_tenths: 20,
            rain_flux_mm_h_tenths: 0,
            snow_flux_mm_h_tenths: 0,
            temperature_c_tenths,
        }
    }

    /// Construct a deterministic weather snapshot from a 212B [`WeatherFrame`].
    pub fn from_weather_frame(frame: &WeatherFrame) -> Self {
        let to_tenths_u32 = |v: f32| -> u32 {
            if v.is_finite() && v > 0.0 {
                (f64::from(v) * 10.0).round().min(f64::from(u32::MAX)) as u32
            } else {
                0
            }
        };
        let temp_tenths = if frame.temperature_c.is_finite() {
            (f64::from(frame.temperature_c) * 10.0)
                .round()
                .clamp(f64::from(i32::MIN), f64::from(i32::MAX)) as i32
        } else {
            150
        };
        Self {
            wind_speed_mps_tenths: to_tenths_u32(frame.wind_speed_mps),
            rain_flux_mm_h_tenths: to_tenths_u32(frame.rain_flux_mm_h),
            snow_flux_mm_h_tenths: to_tenths_u32(frame.snow_flux_mm_h),
            temperature_c_tenths: temp_tenths,
        }
    }

    /// Returns `true` when wind, rain, or snow exceeds storm thresholds.
    pub fn is_stormy(&self) -> bool {
        self.wind_speed_mps_tenths >= STORM_WIND_THRESHOLD_TENTHS
            || self.rain_flux_mm_h_tenths >= STORM_RAIN_THRESHOLD_TENTHS
            || self.snow_flux_mm_h_tenths >= STORM_SNOW_THRESHOLD_TENTHS
    }

    /// Deterministic storm severity in permille `[0, 1000]`.
    pub fn storm_severity_pm(&self) -> u32 {
        if !self.is_stormy() {
            return 0;
        }
        let wind_excess = self
            .wind_speed_mps_tenths
            .saturating_sub(STORM_WIND_THRESHOLD_TENTHS);
        let rain_excess = self
            .rain_flux_mm_h_tenths
            .saturating_sub(STORM_RAIN_THRESHOLD_TENTHS);
        let snow_excess = self
            .snow_flux_mm_h_tenths
            .saturating_sub(STORM_SNOW_THRESHOLD_TENTHS);
        let raw = 250u32
            .saturating_add(wind_excess.saturating_mul(5))
            .saturating_add(rain_excess.saturating_mul(4))
            .saturating_add(snow_excess.saturating_mul(8));
        raw.min(MAX_STORM_SEVERITY_PM)
    }

    /// Computes deterministic delay ticks added to a harvest or voyage step under bad weather.
    pub fn delay_ticks(&self, base_delay_ticks: u64) -> u64 {
        let sev = u64::from(self.storm_severity_pm());
        if sev == 0 || base_delay_ticks == 0 {
            return 0;
        }
        let scaled = base_delay_ticks.saturating_mul(sev) / 500;
        scaled.max(1)
    }
}

/// Canonical traceable lot carrying ownership, shelf life, temperature, origin source,
/// and custodian accountability (Blueprint §3.4 `307B`).
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TrackedLot {
    pub lot_id: String,
    pub item_id: String,
    pub qty: u64,
    pub unit_weight_g: u64,
    pub owner_id: String,
    pub shelf_life_ticks: u64,
    pub created_tick: u64,
    pub expires_tick: u64,
    /// Current lot temperature in tenths of degrees Celsius.
    pub temperature_c_tenths: i32,
    pub min_safe_temp_c_tenths: i32,
    pub max_safe_temp_c_tenths: i32,
    pub source_id: String,
    pub custodian_id: String,
    pub rev: u64,
}

impl TrackedLot {
    /// Construct a new `TrackedLot` with explicit ownership, shelf life, temperature band,
    /// provenance source, and responsible custodian.
    #[allow(clippy::too_many_arguments)]
    pub fn new(
        lot_id: impl Into<String>,
        item_id: impl Into<String>,
        qty: u64,
        unit_weight_g: u64,
        owner_id: impl Into<String>,
        shelf_life_ticks: u64,
        created_tick: u64,
        temperature_c_tenths: i32,
        min_safe_temp_c_tenths: i32,
        max_safe_temp_c_tenths: i32,
        source_id: impl Into<String>,
        custodian_id: impl Into<String>,
    ) -> Self {
        let min_t = min_safe_temp_c_tenths.min(max_safe_temp_c_tenths);
        let max_t = min_safe_temp_c_tenths.max(max_safe_temp_c_tenths);
        Self {
            lot_id: lot_id.into(),
            item_id: item_id.into(),
            qty,
            unit_weight_g,
            owner_id: owner_id.into(),
            shelf_life_ticks,
            created_tick,
            expires_tick: created_tick.saturating_add(shelf_life_ticks),
            temperature_c_tenths,
            min_safe_temp_c_tenths: min_t,
            max_safe_temp_c_tenths: max_t,
            source_id: source_id.into(),
            custodian_id: custodian_id.into(),
            rev: 1,
        }
    }

    /// Total weight in grams (`qty * unit_weight_g`).
    pub fn total_weight_g(&self) -> u64 {
        self.qty.saturating_mul(self.unit_weight_g)
    }

    /// Returns `true` when `now_tick` has reached or passed `expires_tick`.
    pub fn is_expired(&self, now_tick: u64) -> bool {
        now_tick >= self.expires_tick
    }

    /// Returns `true` when current temperature is within `[min_safe_temp_c_tenths, max_safe_temp_c_tenths]`.
    pub fn is_temperature_safe(&self) -> bool {
        self.temperature_c_tenths >= self.min_safe_temp_c_tenths
            && self.temperature_c_tenths <= self.max_safe_temp_c_tenths
    }

    /// Validates that the lot has quantity, ownership/custodian accountability, valid shelf life,
    /// and safe temperature at `now_tick`.
    pub fn validate_usable(&self, now_tick: u64) -> Result<(), LotSpoilageReason> {
        if self.owner_id.trim().is_empty()
            || self.custodian_id.trim().is_empty()
            || self.source_id.trim().is_empty()
        {
            return Err(LotSpoilageReason::MissingOwnershipOrCustodian);
        }
        if self.qty == 0 {
            return Err(LotSpoilageReason::ZeroQuantity);
        }
        if self.is_expired(now_tick) {
            return Err(LotSpoilageReason::ExpiredShelfLife);
        }
        if self.temperature_c_tenths < self.min_safe_temp_c_tenths {
            return Err(LotSpoilageReason::TemperatureTooLow);
        }
        if self.temperature_c_tenths > self.max_safe_temp_c_tenths {
            return Err(LotSpoilageReason::TemperatureTooHigh);
        }
        Ok(())
    }

    /// Drifts lot temperature deterministically toward ambient weather temperature during exposure.
    pub fn apply_weather_exposure(&mut self, weather: &WeatherCondition, elapsed_ticks: u64) {
        if elapsed_ticks == 0 {
            return;
        }
        let step_weight = (elapsed_ticks / 200).clamp(1, 10) as i32;
        let diff = weather.temperature_c_tenths - self.temperature_c_tenths;
        let delta = (diff * step_weight) / 10;
        self.temperature_c_tenths = self.temperature_c_tenths.saturating_add(delta);
        // Stormy weather accelerates shelf-life degradation deterministically.
        let storm_pm = u64::from(weather.storm_severity_pm());
        if storm_pm > 0 {
            let extra_wear = elapsed_ticks.saturating_mul(storm_pm) / 2_000;
            self.expires_tick = self.expires_tick.saturating_sub(extra_wear);
        }
        self.rev = self.rev.saturating_add(1);
    }

    /// Converts this tracked lot into a 302A [`ItemLot`] preserving lot ID, item ID, qty, and weight.
    pub fn to_item_lot(&self, now_tick: u64) -> ItemLot {
        let quality_01 = if self.validate_usable(now_tick).is_ok() {
            let remaining = self.expires_tick.saturating_sub(now_tick);
            if self.shelf_life_ticks == 0 {
                1.0
            } else {
                ((remaining as f64) / (self.shelf_life_ticks as f64)).clamp(0.1, 1.0) as f32
            }
        } else {
            0.0
        };
        ItemLot::new(
            self.lot_id.clone(),
            self.item_id.clone(),
            self.qty,
            self.unit_weight_g,
            quality_01,
        )
    }

    /// Transfers ownership and custodian responsibility, emitting a 302A [`Transfer`] audit record.
    pub fn transfer_custody(
        &mut self,
        new_owner_id: impl Into<String>,
        new_custodian_id: impl Into<String>,
        reason: impl Into<String>,
    ) -> Result<Transfer, HarvestError> {
        let new_owner = new_owner_id.into();
        let new_custodian = new_custodian_id.into();
        if new_owner.trim().is_empty() || new_custodian.trim().is_empty() {
            return Err(HarvestError::MissingAccountability {
                lot_id: self.lot_id.clone(),
            });
        }
        let from = self.custodian_id.clone();
        self.owner_id = new_owner;
        self.custodian_id = new_custodian.clone();
        self.rev = self.rev.saturating_add(1);
        Ok(Transfer {
            lot: self.lot_id.clone(),
            qty: self.qty,
            from,
            to: new_custodian,
            reason: reason.into(),
            rev: self.rev,
        })
    }
}

/// Harvestable field, pasture, fishery, hunting ground, or mining vein.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HarvestNode {
    pub node_id: String,
    pub kind: HarvestKind,
    pub region_id: String,
    pub item_id: String,
    pub unit_weight_g: u64,
    pub base_yield: u64,
    pub stock_remaining: u64,
    pub shelf_life_ticks: u64,
    pub base_temp_c_tenths: i32,
    pub min_safe_temp_c_tenths: i32,
    pub max_safe_temp_c_tenths: i32,
    pub bad_weather_delay_ticks: u64,
    pub owner_id: String,
}

/// Audit receipt emitted for a completed farming, ranching, fishing, hunting, or mining order.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct HarvestReceipt {
    pub receipt_id: String,
    pub order_id: String,
    pub node_id: String,
    pub kind: HarvestKind,
    pub worker_id: String,
    pub lot: TrackedLot,
    pub scheduled_tick: u64,
    pub completed_tick: u64,
    pub weather_delay_ticks: u64,
    pub offline_settled: bool,
}

/// Result of an idempotent offline harvest settlement attempt.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct OfflineHarvestOutcome {
    pub settled: bool,
    pub was_duplicate: bool,
    pub receipt: Option<HarvestReceipt>,
}

/// Deterministic ledger tracking harvest receipts and guaranteeing once-only offline settlement.
#[derive(Debug, Clone, PartialEq, Eq, Default, Serialize, Deserialize)]
pub struct HarvestLedger {
    settled_keys: BTreeSet<String>,
    receipts: BTreeMap<String, HarvestReceipt>,
    next_seq: u64,
}

impl HarvestLedger {
    /// Create an empty harvest ledger.
    pub fn new() -> Self {
        Self::default()
    }

    /// Number of unique completed harvest receipts recorded.
    pub fn receipt_count(&self) -> usize {
        self.receipts.len()
    }

    /// Retrieve a recorded receipt by `order_id`.
    pub fn receipt(&self, order_id: &str) -> Option<&HarvestReceipt> {
        self.receipts.get(order_id)
    }

    /// Execute a live harvest or catch order on `node`, enforcing worker liveness, stock bounds,
    /// and deterministic bad-weather delay.
    #[allow(clippy::too_many_arguments)]
    pub fn execute_harvest(
        &mut self,
        order_id: impl Into<String>,
        node: &mut HarvestNode,
        worker_id: impl Into<String>,
        worker_alive: bool,
        requested_qty: u64,
        weather: &WeatherCondition,
        scheduled_tick: u64,
        offline_settled: bool,
    ) -> Result<HarvestReceipt, HarvestError> {
        let order_id = order_id.into();
        let worker_id = worker_id.into();
        if order_id.trim().is_empty() {
            return Err(HarvestError::EmptyOrderId);
        }
        if !worker_alive {
            return Err(HarvestError::WorkerDeceased { worker_id });
        }
        let qty = requested_qty.max(1);
        if node.stock_remaining < qty {
            return Err(HarvestError::InsufficientNodeStock(
                node.node_id.clone(),
                node.stock_remaining,
                qty,
            ));
        }
        let weather_delay = weather.delay_ticks(node.bad_weather_delay_ticks);
        let completed_tick = scheduled_tick.saturating_add(weather_delay);

        node.stock_remaining = node.stock_remaining.saturating_sub(qty);
        self.next_seq = self.next_seq.saturating_add(1);

        let lot_id = format!("lot:{}:{}:{}", node.node_id, order_id, self.next_seq);
        let mut lot = TrackedLot::new(
            lot_id,
            node.item_id.clone(),
            qty,
            node.unit_weight_g,
            node.owner_id.clone(),
            node.shelf_life_ticks,
            completed_tick,
            node.base_temp_c_tenths,
            node.min_safe_temp_c_tenths,
            node.max_safe_temp_c_tenths,
            node.node_id.clone(),
            worker_id.clone(),
        );
        if weather_delay > 0 {
            lot.apply_weather_exposure(weather, weather_delay);
        }

        let receipt = HarvestReceipt {
            receipt_id: format!("hrcpt:{}:{}", order_id, self.next_seq),
            order_id: order_id.clone(),
            node_id: node.node_id.clone(),
            kind: node.kind,
            worker_id,
            lot,
            scheduled_tick,
            completed_tick,
            weather_delay_ticks: weather_delay,
            offline_settled,
        };
        self.receipts.insert(order_id, receipt.clone());
        Ok(receipt)
    }

    /// Settle an offline/dormant harvest strictly once per `(node_id, order_id, cycle_id)`.
    #[allow(clippy::too_many_arguments)]
    pub fn settle_offline_harvest_once(
        &mut self,
        cycle_id: u64,
        order_id: impl Into<String>,
        node: &mut HarvestNode,
        worker_id: impl Into<String>,
        worker_alive: bool,
        requested_qty: u64,
        weather: &WeatherCondition,
        scheduled_tick: u64,
    ) -> Result<OfflineHarvestOutcome, HarvestError> {
        let order_id = order_id.into();
        if order_id.trim().is_empty() {
            return Err(HarvestError::EmptyOrderId);
        }
        let key = format!("{}:{}:{}", node.node_id, order_id, cycle_id);
        if self.settled_keys.contains(&key) {
            return Ok(OfflineHarvestOutcome {
                settled: false,
                was_duplicate: true,
                receipt: None,
            });
        }
        let receipt = self.execute_harvest(
            order_id,
            node,
            worker_id,
            worker_alive,
            requested_qty,
            weather,
            scheduled_tick,
            true,
        )?;
        self.settled_keys.insert(key);
        Ok(OfflineHarvestOutcome {
            settled: true,
            was_duplicate: false,
            receipt: Some(receipt),
        })
    }
}
