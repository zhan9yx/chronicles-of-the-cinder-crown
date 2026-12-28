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

// ============================================================================
// W6-2: Deterministic NPC Action Choreography Across Daily Life & Context
// ============================================================================

/// Expanded NPC professions mapping onto vivid non-monotonous station and idle actions.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NpcProfession {
    Blacksmith,
    Cook,
    Woodcutter,
    Miner,
    Fisher,
    Farmer,
    Scholar,
    Bard,
    Guard,
    Merchant,
    Innkeeper,
    Sweeper,
    Courier,
    Alchemist,
    Healer,
    Townsfolk,
}

impl NpcProfession {
    pub const ALL: [Self; 16] = [
        Self::Blacksmith,
        Self::Cook,
        Self::Woodcutter,
        Self::Miner,
        Self::Fisher,
        Self::Farmer,
        Self::Scholar,
        Self::Bard,
        Self::Guard,
        Self::Merchant,
        Self::Innkeeper,
        Self::Sweeper,
        Self::Courier,
        Self::Alchemist,
        Self::Healer,
        Self::Townsfolk,
    ];

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Blacksmith => "blacksmith",
            Self::Cook => "cook",
            Self::Woodcutter => "woodcutter",
            Self::Miner => "miner",
            Self::Fisher => "fisher",
            Self::Farmer => "farmer",
            Self::Scholar => "scholar",
            Self::Bard => "bard",
            Self::Guard => "guard",
            Self::Merchant => "merchant",
            Self::Innkeeper => "innkeeper",
            Self::Sweeper => "sweeper",
            Self::Courier => "courier",
            Self::Alchemist => "alchemist",
            Self::Healer => "healer",
            Self::Townsfolk => "townsfolk",
        }
    }
}

impl From<Occupation> for NpcProfession {
    fn from(occ: Occupation) -> Self {
        match occ {
            Occupation::Townsfolk => Self::Townsfolk,
            Occupation::Merchant => Self::Merchant,
            Occupation::Artisan => Self::Blacksmith,
            Occupation::Guard => Self::Guard,
            Occupation::Traveler => Self::Courier,
        }
    }
}

/// Five canonical daily schedule phases for NPC choreography.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NpcSchedulePhase {
    Dawn,
    Morning,
    Midday,
    Evening,
    Night,
}

impl NpcSchedulePhase {
    pub const ALL: [Self; 5] = [
        Self::Dawn,
        Self::Morning,
        Self::Midday,
        Self::Evening,
        Self::Night,
    ];

    pub const fn from_hour(hour: u8) -> Self {
        match hour % 24 {
            5..=7 => Self::Dawn,
            8..=11 => Self::Morning,
            12..=16 => Self::Midday,
            17..=21 => Self::Evening,
            _ => Self::Night,
        }
    }

    pub const fn as_str(self) -> &'static str {
        match self {
            Self::Dawn => "dawn",
            Self::Morning => "morning",
            Self::Midday => "midday",
            Self::Evening => "evening",
            Self::Night => "night",
        }
    }
}

/// Interactive station or furniture prop currently occupied or adjacent to the NPC.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NpcStationKind {
    #[default]
    None,
    Anvil,
    CookingPot,
    TreeStump,
    OreVein,
    FishingDock,
    CropField,
    Lectern,
    TavernStage,
    Chair,
    Bed,
    Wall,
    Campfire,
    MarketStall,
    GuardPost,
    CrateStack,
    Lever,
    Chest,
}

/// Emotional/social demeanor driving facial expressions and gesture intensity.
#[derive(Debug, Clone, Copy, Default, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum NpcSocialMood {
    #[default]
    Neutral,
    Friendly,
    Cheerful,
    Focused,
    Stern,
    Suspicious,
    Tired,
    Fearful,
    Pained,
    Reverent,
}

/// Input context evaluated deterministically by [`choreograph_npc_action`].
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct NpcChoreographyContext {
    pub profession: NpcProfession,
    pub schedule_phase: NpcSchedulePhase,
    pub weather: SocietyWeather,
    #[serde(default)]
    pub is_cold: bool,
    #[serde(default)]
    pub station_kind: NpcStationKind,
    #[serde(default)]
    pub near_player: bool,
    #[serde(default)]
    pub in_dialogue: bool,
    #[serde(default)]
    pub social_mood: NpcSocialMood,
    #[serde(default)]
    pub injured: bool,
    #[serde(default)]
    pub variant_seed: u64,
}

impl Default for NpcChoreographyContext {
    fn default() -> Self {
        Self {
            profession: NpcProfession::Townsfolk,
            schedule_phase: NpcSchedulePhase::Morning,
            weather: SocietyWeather::Clear,
            is_cold: false,
            station_kind: NpcStationKind::None,
            near_player: false,
            in_dialogue: false,
            social_mood: NpcSocialMood::Neutral,
            injured: false,
            variant_seed: 0,
        }
    }
}

/// Choreographed NPC action plan emitted by [`choreograph_npc_action`].
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct NpcActionPlan {
    pub primary_action: &'static str,
    pub upper_overlay: Option<&'static str>,
    pub facial_expression: crate::action_vocab::HumanoidFacialExpression,
    pub head_look_mode: crate::action_vocab::HeadLookMode,
    pub transition_blend_ms: u32,
}

/// Deterministically map `(profession, schedule_phase, weather/cold, station_kind, near_player,
/// in_dialogue, social_mood, injured)` into a vivid humanoid action plan with optional
/// upper-body overlay, facial expression, head-look mode, and transition blend duration.
pub fn choreograph_npc_action(ctx: &NpcChoreographyContext) -> NpcActionPlan {
    use crate::action_vocab::{HeadLookMode, HumanoidFacialExpression};

    let mood_expr = match ctx.social_mood {
        NpcSocialMood::Neutral => HumanoidFacialExpression::Calm,
        NpcSocialMood::Friendly => HumanoidFacialExpression::Happy,
        NpcSocialMood::Cheerful => HumanoidFacialExpression::Victory,
        NpcSocialMood::Focused => HumanoidFacialExpression::Focused,
        NpcSocialMood::Stern => HumanoidFacialExpression::Stern,
        NpcSocialMood::Suspicious => HumanoidFacialExpression::Alert,
        NpcSocialMood::Tired => HumanoidFacialExpression::Drowsy,
        NpcSocialMood::Fearful => HumanoidFacialExpression::Fear,
        NpcSocialMood::Pained => HumanoidFacialExpression::Pain,
        NpcSocialMood::Reverent => HumanoidFacialExpression::Calm,
    };

    // 1. Injured safety fallback (never asks wounded NPC to hammer, chop, or cheer).
    if ctx.injured || ctx.social_mood == NpcSocialMood::Pained {
        let primary_action = if ctx.station_kind == NpcStationKind::Bed
            || ctx.schedule_phase == NpcSchedulePhase::Night
        {
            "sleep_bed"
        } else if ctx.station_kind == NpcStationKind::Chair {
            "sit_chair"
        } else if ctx.station_kind == NpcStationKind::Wall {
            "lean_wall"
        } else if ctx.social_mood == NpcSocialMood::Fearful {
            "stagger"
        } else {
            "sit_ground"
        };
        let upper_overlay = if ctx.in_dialogue
            && matches!(primary_action, "sit_chair" | "sit_ground" | "lean_wall")
        {
            Some("talk_gesture")
        } else {
            None
        };
        return NpcActionPlan {
            primary_action,
            upper_overlay,
            facial_expression: HumanoidFacialExpression::Pain,
            head_look_mode: if ctx.in_dialogue || ctx.near_player {
                HeadLookMode::TrackPlayer
            } else {
                HeadLookMode::Downcast
            },
            transition_blend_ms: 300,
        };
    }

    // 2. Active dialogue speaking always uses expressive gesture overlays and player eye contact.
    if ctx.in_dialogue {
        let gesture = match ctx.social_mood {
            NpcSocialMood::Cheerful | NpcSocialMood::Friendly if ctx.variant_seed % 3 == 0 => {
                "laugh_hearty"
            }
            NpcSocialMood::Stern | NpcSocialMood::Suspicious => {
                if ctx.variant_seed % 4 == 0 {
                    "shake_head"
                } else {
                    "talk_emphatic"
                }
            }
            NpcSocialMood::Focused
                if matches!(
                    ctx.profession,
                    NpcProfession::Guard | NpcProfession::Scholar | NpcProfession::Merchant
                ) && ctx.variant_seed % 2 == 0 =>
            {
                "point_direction"
            }
            NpcSocialMood::Fearful => "shrug",
            NpcSocialMood::Reverent => "bow_courtesy",
            _ => {
                if ctx.variant_seed % 2 == 0 {
                    "talk_gesture"
                } else {
                    "talk_emphatic"
                }
            }
        };

        let (primary_action, upper_overlay) = match ctx.station_kind {
            NpcStationKind::Chair => ("sit_chair", Some(gesture)),
            NpcStationKind::Wall => ("lean_wall", Some(gesture)),
            NpcStationKind::Campfire if ctx.is_cold => ("warm_hands_fire", Some("nod_agree")),
            _ => ("idle", Some(gesture)),
        };

        let expr = if matches!(ctx.social_mood, NpcSocialMood::Neutral) {
            HumanoidFacialExpression::Speak
        } else {
            mood_expr
        };
        return NpcActionPlan {
            primary_action,
            upper_overlay,
            facial_expression: expr,
            head_look_mode: HeadLookMode::TrackPlayer,
            transition_blend_ms: 190,
        };
    }

    // 3. Inclement rain/storm or cold snow responses.
    let rainy = matches!(ctx.weather, SocietyWeather::Rain | SocietyWeather::Storm);
    let cold_or_snow = ctx.is_cold || ctx.weather == SocietyWeather::Snow;
    if (rainy || cold_or_snow) && ctx.station_kind != NpcStationKind::Bed {
        if ctx.station_kind == NpcStationKind::Campfire || cold_or_snow {
            return NpcActionPlan {
                primary_action: "warm_hands_fire",
                upper_overlay: if ctx.near_player {
                    Some("nod_agree")
                } else {
                    None
                },
                facial_expression: if ctx.weather == SocietyWeather::Storm {
                    HumanoidFacialExpression::Fear
                } else {
                    HumanoidFacialExpression::Calm
                },
                head_look_mode: if ctx.near_player {
                    HeadLookMode::TrackPlayer
                } else {
                    HeadLookMode::FocusHands
                },
                transition_blend_ms: 280,
            };
        }
        if ctx.station_kind == NpcStationKind::Chair {
            return NpcActionPlan {
                primary_action: "sit_chair",
                upper_overlay: Some("drink_mug"),
                facial_expression: mood_expr,
                head_look_mode: if ctx.near_player {
                    HeadLookMode::TrackPlayer
                } else {
                    HeadLookMode::FocusHands
                },
                transition_blend_ms: 320,
            };
        }
        if ctx.profession == NpcProfession::Guard && ctx.weather == SocietyWeather::Rain {
            return NpcActionPlan {
                primary_action: if ctx.near_player {
                    "salute_guard"
                } else if ctx.station_kind == NpcStationKind::Wall {
                    "lean_wall"
                } else {
                    "walk"
                },
                upper_overlay: None,
                facial_expression: HumanoidFacialExpression::Stern,
                head_look_mode: if ctx.near_player {
                    HeadLookMode::TrackPlayer
                } else {
                    HeadLookMode::ScanHorizon
                },
                transition_blend_ms: 240,
            };
        }
        return NpcActionPlan {
            primary_action: "cower_rain",
            upper_overlay: None,
            facial_expression: if ctx.weather == SocietyWeather::Storm {
                HumanoidFacialExpression::Fear
            } else {
                HumanoidFacialExpression::Drowsy
            },
            head_look_mode: HeadLookMode::Downcast,
            transition_blend_ms: 220,
        };
    }

    // 4. Night rest & night watch.
    if ctx.schedule_phase == NpcSchedulePhase::Night || ctx.station_kind == NpcStationKind::Bed {
        if ctx.profession == NpcProfession::Guard && ctx.station_kind != NpcStationKind::Bed {
            return NpcActionPlan {
                primary_action: if ctx.near_player {
                    "salute_guard"
                } else if ctx.station_kind == NpcStationKind::Wall {
                    "lean_wall"
                } else {
                    "walk"
                },
                upper_overlay: if ctx.station_kind == NpcStationKind::GuardPost {
                    Some("point_direction")
                } else {
                    None
                },
                facial_expression: HumanoidFacialExpression::Alert,
                head_look_mode: if ctx.near_player {
                    HeadLookMode::TrackPlayer
                } else {
                    HeadLookMode::ScanHorizon
                },
                transition_blend_ms: 260,
            };
        }
        if ctx.station_kind == NpcStationKind::TavernStage && ctx.profession == NpcProfession::Bard {
            return NpcActionPlan {
                primary_action: "play_lute",
                upper_overlay: None,
                facial_expression: HumanoidFacialExpression::Happy,
                head_look_mode: if ctx.near_player {
                    HeadLookMode::TrackPlayer
                } else {
                    HeadLookMode::FocusHands
                },
                transition_blend_ms: 280,
            };
        }
        if ctx.station_kind == NpcStationKind::Chair && ctx.profession == NpcProfession::Innkeeper {
            return NpcActionPlan {
                primary_action: "sit_chair",
                upper_overlay: Some("drink_mug"),
                facial_expression: HumanoidFacialExpression::Drowsy,
                head_look_mode: HeadLookMode::Free,
                transition_blend_ms: 340,
            };
        }
        return NpcActionPlan {
            primary_action: "sleep_bed",
            upper_overlay: None,
            facial_expression: HumanoidFacialExpression::Sleeping,
            head_look_mode: HeadLookMode::Locked,
            transition_blend_ms: 480,
        };
    }

    // 5. Player proximity greeting when awake and clear.
    if ctx.near_player {
        let greeting = match ctx.profession {
            NpcProfession::Guard => "salute_guard",
            NpcProfession::Scholar | NpcProfession::Alchemist | NpcProfession::Healer => {
                "bow_courtesy"
            }
            NpcProfession::Merchant | NpcProfession::Innkeeper => {
                if ctx.social_mood == NpcSocialMood::Cheerful {
                    "beckon_follow"
                } else {
                    "wave_greet"
                }
            }
            NpcProfession::Bard => {
                if ctx.social_mood == NpcSocialMood::Cheerful {
                    "cheer_celebrate"
                } else {
                    "wave_greet"
                }
            }
            _ => match ctx.social_mood {
                NpcSocialMood::Cheerful => "cheer_celebrate",
                NpcSocialMood::Reverent => "bow_courtesy",
                NpcSocialMood::Stern | NpcSocialMood::Suspicious => "nod_agree",
                _ => {
                    if ctx.variant_seed % 2 == 0 {
                        "wave_greet"
                    } else {
                        "nod_agree"
                    }
                }
            },
        };
        let (primary_action, upper_overlay) = match ctx.station_kind {
            NpcStationKind::Chair => ("sit_chair", Some(greeting)),
            NpcStationKind::Wall => ("lean_wall", Some(greeting)),
            NpcStationKind::Campfire => ("warm_hands_fire", Some("nod_agree")),
            _ => (greeting, None),
        };
        return NpcActionPlan {
            primary_action,
            upper_overlay,
            facial_expression: if ctx.profession == NpcProfession::Guard {
                HumanoidFacialExpression::Stern
            } else if matches!(ctx.social_mood, NpcSocialMood::Neutral) {
                HumanoidFacialExpression::Happy
            } else {
                mood_expr
            },
            head_look_mode: HeadLookMode::TrackPlayer,
            transition_blend_ms: 200,
        };
    }

    // 6. Evening tavern, campfire, and leisure choreography.
    if ctx.schedule_phase == NpcSchedulePhase::Evening {
        return match ctx.station_kind {
            NpcStationKind::Chair => {
                let overlay = match ctx.profession {
                    NpcProfession::Scholar | NpcProfession::Alchemist => "read_book",
                    NpcProfession::Cook | NpcProfession::Farmer | NpcProfession::Townsfolk => {
                        if ctx.variant_seed % 2 == 0 {
                            "eat_seated"
                        } else {
                            "drink_mug"
                        }
                    }
                    _ => "drink_mug",
                };
                NpcActionPlan {
                    primary_action: "sit_chair",
                    upper_overlay: Some(overlay),
                    facial_expression: if ctx.social_mood == NpcSocialMood::Neutral {
                        HumanoidFacialExpression::Calm
                    } else {
                        mood_expr
                    },
                    head_look_mode: HeadLookMode::FocusHands,
                    transition_blend_ms: 340,
                }
            }
            NpcStationKind::Campfire => NpcActionPlan {
                primary_action: "warm_hands_fire",
                upper_overlay: None,
                facial_expression: HumanoidFacialExpression::Calm,
                head_look_mode: HeadLookMode::FocusHands,
                transition_blend_ms: 300,
            },
            NpcStationKind::Wall => NpcActionPlan {
                primary_action: "lean_wall",
                upper_overlay: None,
                facial_expression: mood_expr,
                head_look_mode: HeadLookMode::ScanHorizon,
                transition_blend_ms: 320,
            },
            NpcStationKind::TavernStage => NpcActionPlan {
                primary_action: "play_lute",
                upper_overlay: None,
                facial_expression: HumanoidFacialExpression::Happy,
                head_look_mode: HeadLookMode::FocusHands,
                transition_blend_ms: 280,
            },
            _ => {
                let action = match ctx.profession {
                    NpcProfession::Bard => "play_lute",
                    NpcProfession::Innkeeper => {
                        if ctx.variant_seed % 2 == 0 {
                            "sweep_broom"
                        } else {
                            "pour_bucket"
                        }
                    }
                    NpcProfession::Scholar => "read_book",
                    _ => match ctx.social_mood {
                        NpcSocialMood::Cheerful => "cheer_celebrate",
                        NpcSocialMood::Friendly => "laugh_hearty",
                        NpcSocialMood::Tired => "sit_ground",
                        _ => match ctx.variant_seed % 4 {
                            0 => "drink_mug",
                            1 => "eat_seated",
                            2 => "lean_wall",
                            _ => "warm_hands_fire",
                        },
                    },
                };
                let (primary_action, upper_overlay) = if action == "eat_seated" {
                    ("sit_chair", Some("eat_seated"))
                } else {
                    (action, None)
                };
                NpcActionPlan {
                    primary_action,
                    upper_overlay,
                    facial_expression: if ctx.social_mood == NpcSocialMood::Neutral {
                        HumanoidFacialExpression::Happy
                    } else {
                        mood_expr
                    },
                    head_look_mode: HeadLookMode::Free,
                    transition_blend_ms: 300,
                }
            }
        };
    }

    // 7. Active station choreography during Dawn / Morning / Midday.
    let station_action = match ctx.station_kind {
        NpcStationKind::Anvil => Some(("smith_hammer", None, HeadLookMode::FocusHands, 240)),
        NpcStationKind::CookingPot => Some(("cook_stir", None, HeadLookMode::FocusHands, 250)),
        NpcStationKind::TreeStump => Some(("chop_wood", None, HeadLookMode::FocusHands, 240)),
        NpcStationKind::OreVein => Some(("mine_pickaxe", None, HeadLookMode::FocusHands, 240)),
        NpcStationKind::FishingDock => Some(("fish_cast", None, HeadLookMode::ScanHorizon, 280)),
        NpcStationKind::CropField => Some(("harvest_gather", None, HeadLookMode::Downcast, 240)),
        NpcStationKind::Lectern => Some(("read_book", None, HeadLookMode::FocusHands, 260)),
        NpcStationKind::TavernStage => Some(("play_lute", None, HeadLookMode::FocusHands, 260)),
        NpcStationKind::CrateStack => Some(("carry_crate", None, HeadLookMode::Free, 250)),
        NpcStationKind::Lever => Some(("pull_lever", None, HeadLookMode::TrackTarget, 220)),
        NpcStationKind::Chest => Some(("open_chest", None, HeadLookMode::Downcast, 230)),
        NpcStationKind::MarketStall => {
            Some(("talk_gesture", None, HeadLookMode::ScanHorizon, 220))
        }
        NpcStationKind::GuardPost => {
            Some(("salute_guard", None, HeadLookMode::ScanHorizon, 230))
        }
        NpcStationKind::Chair => {
            let ov = if matches!(ctx.profession, NpcProfession::Scholar | NpcProfession::Alchemist)
            {
                Some("read_book")
            } else {
                Some("drink_mug")
            };
            Some(("sit_chair", ov, HeadLookMode::FocusHands, 340))
        }
        NpcStationKind::Wall => Some(("lean_wall", None, HeadLookMode::ScanHorizon, 320)),
        NpcStationKind::Campfire => Some(("warm_hands_fire", None, HeadLookMode::FocusHands, 280)),
        NpcStationKind::Bed => Some(("sleep_bed", None, HeadLookMode::Locked, 480)),
        NpcStationKind::None => None,
    };

    if let Some((primary_action, upper_overlay, head_look_mode, transition_blend_ms)) =
        station_action
    {
        return NpcActionPlan {
            primary_action,
            upper_overlay,
            facial_expression: if ctx.social_mood == NpcSocialMood::Neutral {
                HumanoidFacialExpression::Focused
            } else {
                mood_expr
            },
            head_look_mode,
            transition_blend_ms,
        };
    }

    // 8. Profession default choreography (never collapses to monotonous idle/walk).
    let (primary_action, default_expr, head_look_mode, transition_blend_ms) = match ctx.profession {
        NpcProfession::Blacksmith => (
            "smith_hammer",
            HumanoidFacialExpression::Focused,
            HeadLookMode::FocusHands,
            240,
        ),
        NpcProfession::Cook => (
            "cook_stir",
            HumanoidFacialExpression::Calm,
            HeadLookMode::FocusHands,
            250,
        ),
        NpcProfession::Woodcutter => (
            "chop_wood",
            HumanoidFacialExpression::Focused,
            HeadLookMode::FocusHands,
            240,
        ),
        NpcProfession::Miner => (
            "mine_pickaxe",
            HumanoidFacialExpression::Focused,
            HeadLookMode::FocusHands,
            240,
        ),
        NpcProfession::Fisher => (
            "fish_cast",
            HumanoidFacialExpression::Calm,
            HeadLookMode::ScanHorizon,
            280,
        ),
        NpcProfession::Farmer => (
            "harvest_gather",
            HumanoidFacialExpression::Calm,
            HeadLookMode::Downcast,
            250,
        ),
        NpcProfession::Scholar => (
            "read_book",
            HumanoidFacialExpression::Curious,
            HeadLookMode::FocusHands,
            260,
        ),
        NpcProfession::Bard => (
            "play_lute",
            HumanoidFacialExpression::Happy,
            HeadLookMode::FocusHands,
            260,
        ),
        NpcProfession::Guard => match ctx.schedule_phase {
            NpcSchedulePhase::Dawn => (
                "salute_guard",
                HumanoidFacialExpression::Stern,
                HeadLookMode::ScanHorizon,
                220,
            ),
            NpcSchedulePhase::Midday => (
                "point_direction",
                HumanoidFacialExpression::Alert,
                HeadLookMode::ScanHorizon,
                210,
            ),
            _ => (
                "walk",
                HumanoidFacialExpression::Alert,
                HeadLookMode::ScanHorizon,
                220,
            ),
        },
        NpcProfession::Merchant => match ctx.schedule_phase {
            NpcSchedulePhase::Dawn => (
                "open_chest",
                HumanoidFacialExpression::Focused,
                HeadLookMode::Downcast,
                240,
            ),
            NpcSchedulePhase::Midday => (
                "beckon_follow",
                HumanoidFacialExpression::Happy,
                HeadLookMode::ScanHorizon,
                220,
            ),
            _ => (
                "carry_crate",
                HumanoidFacialExpression::Focused,
                HeadLookMode::Free,
                250,
            ),
        },
        NpcProfession::Innkeeper => match ctx.schedule_phase {
            NpcSchedulePhase::Dawn => (
                "sweep_broom",
                HumanoidFacialExpression::Calm,
                HeadLookMode::Downcast,
                250,
            ),
            NpcSchedulePhase::Midday => (
                "pour_bucket",
                HumanoidFacialExpression::Happy,
                HeadLookMode::FocusHands,
                250,
            ),
            _ => (
                "drink_mug",
                HumanoidFacialExpression::Calm,
                HeadLookMode::FocusHands,
                240,
            ),
        },
        NpcProfession::Sweeper => (
            "sweep_broom",
            HumanoidFacialExpression::Calm,
            HeadLookMode::Downcast,
            240,
        ),
        NpcProfession::Courier => match ctx.schedule_phase {
            NpcSchedulePhase::Dawn => (
                "jog",
                HumanoidFacialExpression::Focused,
                HeadLookMode::ScanHorizon,
                190,
            ),
            NpcSchedulePhase::Midday => (
                "carry_crate",
                HumanoidFacialExpression::Focused,
                HeadLookMode::Free,
                230,
            ),
            _ => (
                "run",
                HumanoidFacialExpression::Focused,
                HeadLookMode::ScanHorizon,
                180,
            ),
        },
        NpcProfession::Alchemist => (
            "inspect_clue",
            HumanoidFacialExpression::Curious,
            HeadLookMode::FocusHands,
            240,
        ),
        NpcProfession::Healer => (
            "harvest_gather",
            HumanoidFacialExpression::Calm,
            HeadLookMode::FocusHands,
            240,
        ),
        NpcProfession::Townsfolk => match ctx.schedule_phase {
            NpcSchedulePhase::Dawn => (
                "sweep_broom",
                HumanoidFacialExpression::Calm,
                HeadLookMode::Downcast,
                250,
            ),
            NpcSchedulePhase::Midday => (
                "carry_crate",
                HumanoidFacialExpression::Focused,
                HeadLookMode::Free,
                250,
            ),
            _ => (
                "harvest_gather",
                HumanoidFacialExpression::Calm,
                HeadLookMode::Downcast,
                250,
            ),
        },
    };

    NpcActionPlan {
        primary_action,
        upper_overlay: None,
        facial_expression: if ctx.social_mood == NpcSocialMood::Neutral {
            default_expr
        } else {
            mood_expr
        },
        head_look_mode,
        transition_blend_ms,
    }
}

