//! Daily job offers and deterministic interrupt stack with lease-safe suspension
//! and resumption for M3 Wave 304 (Seat 304B).

use crate::leases::{LeaseRejectReason, LeaseTable};
use serde::{Deserialize, Serialize};

/// No interrupt sources permitted.
pub const INTERRUPT_NONE: u32 = 0;
/// Acoustic alarm or sentinel warning interrupt bit.
pub const INTERRUPT_ALARM: u32 = 1 << 0;
/// Severe injury / severed limb emergency interrupt bit.
pub const INTERRUPT_INJURY: u32 = 1 << 1;
/// Frost-night hypothermia / warmth emergency interrupt bit.
pub const INTERRUPT_FROST: u32 = 1 << 2;
/// Direct visible threat interrupt bit.
pub const INTERRUPT_THREAT: u32 = 1 << 3;
/// Combined bitmask covering all emergency interrupt sources.
pub const INTERRUPT_ANY_EMERGENCY: u32 =
    INTERRUPT_ALARM | INTERRUPT_INJURY | INTERRUPT_FROST | INTERRUPT_THREAT;

/// Default maximum depth of suspended resumable work orders in [`InterruptStack`].
pub const DEFAULT_INTERRUPT_STACK_DEPTH: usize = 8;

/// Candidate daily job offer evaluated by the ecology AI planner.
#[derive(Debug, Clone, PartialEq, Serialize, Deserialize)]
pub struct JobOffer {
    pub offer_id: String,
    pub activity_id: String,
    pub target_id: String,
    pub port_lease_id: Option<u64>,
    pub utility: f64,
    pub cost: f64,
    pub risk: f64,
    pub deadline_tick: Option<u64>,
    pub interrupt_mask: u32,
    pub required_limb_intact: bool,
}

impl JobOffer {
    /// Returns `true` if `deadline_tick` is present and strictly earlier than `now_tick`.
    pub fn is_expired(&self, now_tick: u64) -> bool {
        match self.deadline_tick {
            Some(deadline) => now_tick > deadline,
            None => false,
        }
    }

    /// Returns `true` if this offer is eligible for an actor with `limb_intact` at `now_tick`.
    pub fn is_eligible(&self, limb_intact: bool, now_tick: u64) -> bool {
        if self.is_expired(now_tick) {
            return false;
        }
        if self.required_limb_intact && !limb_intact {
            return false;
        }
        true
    }

    /// Net utility score (`utility - cost - risk`), sanitized to `0.0` on non-finite inputs.
    pub fn net_score(&self) -> f64 {
        let u = sanitize_finite(self.utility, 0.0);
        let c = sanitize_finite(self.cost, 0.0).max(0.0);
        let r = sanitize_finite(self.risk, 0.0).max(0.0);
        (u - c - r).max(0.0)
    }

    /// Returns `true` if this offer permits interruption by `reason_mask`.
    pub fn allows_interrupt(&self, reason_mask: u32) -> bool {
        (self.interrupt_mask & reason_mask) != 0
    }
}

/// Active or suspended work order managed by [`InterruptStack`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct SavedJobOrder {
    pub offer_id: String,
    pub activity_id: String,
    pub target_id: String,
    pub port_id: Option<String>,
    pub port_lease_id: Option<u64>,
    pub interrupt_mask: u32,
    pub started_tick: u64,
    pub suspended_tick: Option<u64>,
    pub remaining_ticks: u64,
    pub released_lease_id: Option<u64>,
}

/// Audit summary emitted when an active job is interrupted and pushed onto [`InterruptStack`].
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InterruptRecord {
    pub interrupted_offer_id: String,
    pub reason: String,
    pub tick: u64,
    pub released_lease_id: Option<u64>,
    pub resumable: bool,
}

/// LIFO interrupt stack that saves resumable work orders, releases contended seat/food
/// port leases on emergency interrupt, and restores suspended jobs cleanly afterward.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct InterruptStack {
    max_depth: usize,
    active: Option<SavedJobOrder>,
    suspended: Vec<SavedJobOrder>,
}

impl Default for InterruptStack {
    fn default() -> Self {
        Self::new()
    }
}

impl InterruptStack {
    /// Creates an empty interrupt stack with default capacity [`DEFAULT_INTERRUPT_STACK_DEPTH`].
    pub fn new() -> Self {
        Self::with_max_depth(DEFAULT_INTERRUPT_STACK_DEPTH)
    }

    /// Creates an empty interrupt stack with bounded `max_depth` (minimum 1).
    pub fn with_max_depth(max_depth: usize) -> Self {
        Self {
            max_depth: max_depth.max(1),
            active: None,
            suspended: Vec::new(),
        }
    }

    /// Sets `job` as the currently active work order.
    pub fn begin_job(&mut self, job: SavedJobOrder) {
        self.active = Some(job);
    }

    /// Returns a reference to the currently active work order, if any.
    pub fn active_job(&self) -> Option<&SavedJobOrder> {
        self.active.as_ref()
    }

    /// Returns the slice of suspended work orders in bottom-to-top order.
    pub fn suspended_jobs(&self) -> &[SavedJobOrder] {
        &self.suspended
    }

    /// Returns the number of suspended resumable jobs currently saved on the stack.
    pub fn depth(&self) -> usize {
        self.suspended.len()
    }

    /// Returns `true` if the active job permits interruption by `reason_mask`.
    pub fn can_interrupt_active(&self, reason_mask: u32) -> bool {
        match &self.active {
            Some(job) => (job.interrupt_mask & reason_mask) != 0,
            None => false,
        }
    }

    /// Interrupts the active work order if its `interrupt_mask` allows `reason_mask`.
    ///
    /// Releases any held seat/food `port_lease_id` in `lease_table` so another actor
    /// is never deadlocked on a deserted campfire seat or food port, and saves the
    /// work order onto the LIFO stack for later resumption.
    pub fn interrupt_active(
        &mut self,
        reason: &str,
        reason_mask: u32,
        now_tick: u64,
        lease_table: Option<&mut LeaseTable>,
    ) -> Option<InterruptRecord> {
        let can_interrupt = self.can_interrupt_active(reason_mask);
        if !can_interrupt {
            return None;
        }

        let mut job = self.active.take()?;
        let elapsed = now_tick.saturating_sub(job.started_tick);
        job.remaining_ticks = job.remaining_ticks.saturating_sub(elapsed);
        job.suspended_tick = Some(now_tick);

        let mut released_lease_id = None;
        if let Some(lease_id) = job.port_lease_id.take() {
            if let Some(table) = lease_table {
                if table.release(lease_id).is_ok() {
                    released_lease_id = Some(lease_id);
                }
            } else {
                released_lease_id = Some(lease_id);
            }
            job.released_lease_id = released_lease_id;
        }

        let offer_id = job.offer_id.clone();
        let resumable = job.remaining_ticks > 0;
        if resumable {
            if self.suspended.len() >= self.max_depth {
                self.suspended.remove(0);
            }
            self.suspended.push(job);
        }

        Some(InterruptRecord {
            interrupted_offer_id: offer_id,
            reason: reason.to_string(),
            tick: now_tick,
            released_lease_id,
            resumable,
        })
    }

    /// Pops and restores the most recently suspended job from the stack.
    ///
    /// If the restored job requires a `port_id` and `lease_table` is provided,
    /// attempts to reserve a fresh lease on that port at `now_tick`. If the port
    /// is contended (`AlreadyLeased`), the job remains on the stack and the error
    /// is returned without corrupting state.
    pub fn resume_top(
        &mut self,
        now_tick: u64,
        lease_table: Option<&mut LeaseTable>,
        actor_id: &str,
        port_rev: u64,
        lease_duration_ticks: u64,
    ) -> Result<Option<SavedJobOrder>, LeaseRejectReason> {
        let Some(mut job) = self.suspended.pop() else {
            return Ok(None);
        };

        if let (Some(port_id), Some(table)) = (job.port_id.clone(), lease_table) {
            let expires_tick = now_tick.saturating_add(lease_duration_ticks.max(1));
            match table.reserve(port_id, actor_id, port_rev, expires_tick, now_tick) {
                Ok(new_lease) => {
                    job.port_lease_id = Some(new_lease.lease_id);
                }
                Err(err) => {
                    // Put job back on stack so caller can retry once port frees up.
                    self.suspended.push(job);
                    return Err(err);
                }
            }
        }

        job.started_tick = now_tick;
        job.suspended_tick = None;
        let restored = job.clone();
        self.active = Some(job);
        Ok(Some(restored))
    }

    /// Completes the active job and releases any held lease in `lease_table`.
    pub fn complete_active(
        &mut self,
        lease_table: Option<&mut LeaseTable>,
    ) -> Option<SavedJobOrder> {
        let mut job = self.active.take()?;
        if let Some(lease_id) = job.port_lease_id.take() {
            if let Some(table) = lease_table {
                let _ = table.release(lease_id);
            }
            job.released_lease_id = Some(lease_id);
        }
        job.remaining_ticks = 0;
        Some(job)
    }
}

fn sanitize_finite(value: f64, fallback: f64) -> f64 {
    if value.is_finite() { value } else { fallback }
}

/// Society time is measured in whole world minutes. All duty changes occur
/// on the hour, and timestamped external inputs may interrupt at any minute.
pub const SOCIETY_MINUTES_PER_HOUR: u64 = 60;
pub const SOCIETY_MINUTES_PER_DAY: u64 = 24 * SOCIETY_MINUTES_PER_HOUR;

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum SocietyWeather {
    #[default]
    Clear,
    Rain,
    Storm,
    Snow,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum WarAlert {
    #[default]
    Peace,
    Alert,
    Raid,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum Occupation {
    #[default]
    Townsfolk,
    Merchant,
    Artisan,
    Guard,
    Traveler,
}

#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DailyActivity {
    #[default]
    Sleep,
    CommuteOut,
    Work,
    Shop,
    Craft,
    Patrol,
    Travel,
    Market,
    CommuteHome,
    Social,
    Shelter,
    Evacuate,
    RespondToAlert,
    SeekSupplies,
    QuestDuty,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DutyHours {
    pub opens: u8,
    pub closes: u8,
}

impl Default for DutyHours {
    fn default() -> Self {
        Self {
            opens: 8,
            closes: 17,
        }
    }
}

impl DutyHours {
    pub fn is_valid(self) -> bool {
        self.opens >= 1 && self.opens < self.closes && self.closes <= 21
    }

    pub fn contains(self, hour: u8) -> bool {
        (self.opens..self.closes).contains(&hour)
    }

    pub fn is_due(self, hour: u8, every_hours: u8) -> bool {
        self.contains(hour) && (hour - self.opens) % every_hours.max(1) == 0
    }
}

/// One stall can carry several lines. Settlement supply is debited when a
/// line restocks, and a wholesale price ceiling can block procurement.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShopLine {
    pub desired_stock: u64,
    pub max_wholesale_cp: u64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ShopDuty {
    pub hours: DutyHours,
    pub restock_every_hours: u8,
    pub lines: std::collections::BTreeMap<String, ShopLine>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct CraftDuty {
    pub hours: DutyHours,
    pub batch_every_hours: u8,
    pub inputs: std::collections::BTreeMap<String, u64>,
    pub output_item: String,
    pub output_quantity: u64,
}

#[derive(Debug, Clone, Copy)]
pub struct ScheduleConditions {
    pub weather: SocietyWeather,
    pub alert: WarAlert,
    pub displaced: bool,
    pub supply_blocked: bool,
    pub quest_duty: bool,
}

/// Resolve intent in priority order. A raid can interrupt every ordinary
/// shift, while a local price shock affects the procurement phase of work.
pub fn daily_activity(
    hour: u8,
    occupation: Occupation,
    hours: DutyHours,
    conditions: ScheduleConditions,
) -> DailyActivity {
    use DailyActivity::*;
    if occupation == Occupation::Guard && conditions.alert >= WarAlert::Alert {
        return RespondToAlert;
    }
    if conditions.displaced || conditions.alert == WarAlert::Raid {
        return Evacuate;
    }
    if !(5..22).contains(&hour) {
        return Sleep;
    }
    if matches!(
        conditions.weather,
        SocietyWeather::Storm | SocietyWeather::Snow
    ) || (conditions.weather == SocietyWeather::Rain && occupation != Occupation::Guard)
    {
        return Shelter;
    }
    if conditions.quest_duty {
        return QuestDuty;
    }
    if hour < hours.opens {
        return CommuteOut;
    }
    if hours.contains(hour) {
        if conditions.supply_blocked {
            return SeekSupplies;
        }
        return match occupation {
            Occupation::Merchant => Shop,
            Occupation::Artisan => Craft,
            Occupation::Guard => Patrol,
            Occupation::Traveler => Travel,
            Occupation::Townsfolk if hour == 12 => Market,
            Occupation::Townsfolk => Work,
        };
    }
    if hour == hours.closes {
        CommuteHome
    } else {
        Social
    }
}
